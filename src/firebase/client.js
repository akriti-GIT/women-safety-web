import { initializeApp, getApps } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getDatabase } from 'firebase/database'

function readConfig() {
  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  }
}

export function isFirebaseConfigured() {
  const c = readConfig()
  return Boolean(c.apiKey && c.authDomain && c.databaseURL && c.appId)
}

let appInstance = null
let authInstance = null
let dbInstance = null

export function getFirebaseApp() {
  if (!isFirebaseConfigured()) return null
  if (!appInstance) {
    const config = readConfig()
    appInstance = getApps().length ? getApps()[0] : initializeApp(config)
  }
  return appInstance
}

export function getFirebaseAuth() {
  const app = getFirebaseApp()
  if (!app) return null
  if (!authInstance) authInstance = getAuth(app)
  return authInstance
}

export function getRtdb() {
  const app = getFirebaseApp()
  if (!app) return null
  if (!dbInstance) dbInstance = getDatabase(app)
  return dbInstance
}