import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { get, ref, set } from 'firebase/database'
import { getFirebaseAuth, getRtdb, isFirebaseConfigured } from '../firebase/client'
import { AuthContext } from './authContext'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(() => isFirebaseConfigured())

  const refreshProfile = useCallback(async (firebaseUser) => {
    const db = getRtdb()
    if (!firebaseUser || !db) {
      setProfile(null)
      return
    }
    const profileRef = ref(db, `users/${firebaseUser.uid}/profile`)
    const snap = await get(profileRef)
    if (snap.exists()) {
      setProfile(snap.val())
      return
    }
    const seed = {
      email: firebaseUser.email || '',
      displayName: firebaseUser.displayName || '',
      role: 'user',
      locationEnabled: true,
      highAccuracy: true,
      sosMode: 'standard',
      createdAt: new Date().toISOString(),
    }
    await set(profileRef, seed)
    setProfile(seed)
  }, [])

  useEffect(() => {
    if (!isFirebaseConfigured()) return undefined
    const auth = getFirebaseAuth()
    if (!auth) return undefined
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u)
      if (u) await refreshProfile(u)
      else setProfile(null)
      setLoading(false)
    })
    return () => unsub()
  }, [refreshProfile])

  const register = useCallback(
    async ({ email, password, displayName }) => {
      const auth = getFirebaseAuth()
      const db = getRtdb()
      if (!auth || !db) throw new Error('Firebase is not configured.')
      const cred = await createUserWithEmailAndPassword(auth, email, password)
      if (displayName) {
        await updateProfile(cred.user, { displayName })
      }
      await set(ref(db, `users/${cred.user.uid}/profile`), {
        email,
        displayName: displayName || '',
        role: 'user',
        locationEnabled: true,
        highAccuracy: true,
        sosMode: 'standard',
        createdAt: new Date().toISOString(),
      })
      await refreshProfile(cred.user)
    },
    [refreshProfile],
  )

  const login = useCallback(async ({ email, password }) => {
    const auth = getFirebaseAuth()
    if (!auth) throw new Error('Firebase is not configured.')
    await signInWithEmailAndPassword(auth, email, password)
  }, [])

  const logout = useCallback(async () => {
    const auth = getFirebaseAuth()
    if (!auth) return
    await signOut(auth)
  }, [])

  const value = useMemo(
    () => ({
      firebaseReady: isFirebaseConfigured(),
      user,
      profile,
      loading,
      register,
      login,
      logout,
      refreshProfile,
    }),
    [user, profile, loading, register, login, logout, refreshProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
