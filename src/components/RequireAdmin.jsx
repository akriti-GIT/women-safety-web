import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export default function RequireAdmin({ children }) {
  const { user, profile, loading, firebaseReady } = useAuth()
  const location = useLocation()

  if (!firebaseReady) {
    return <Navigate to="/setup" replace state={{ from: location }} />
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-sm text-violet-100">
        Checking your session…
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (profile?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />
  }

  return children
}
