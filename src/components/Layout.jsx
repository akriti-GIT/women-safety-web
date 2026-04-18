import { Link, NavLink, Outlet } from 'react-router-dom'
import * as Framer from 'framer-motion'
import { FiShield } from 'react-icons/fi'
import { useAuth } from '../context/useAuth'

function navClass({ isActive }) {
  return [
    'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive
      ? 'bg-white/15 text-white'
      : 'text-violet-100 hover:bg-white/10 hover:text-white',
  ].join(' ')
}

export default function Layout() {
  const { user, profile, logout } = useAuth()
  const isAdmin = profile?.role === 'admin'

  return (
    <div className="min-h-screen bg-gradient-to-b from-violet-950 via-slate-950 to-slate-950 text-slate-50">
      <header className="border-b border-white/10 bg-black/20 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
              <FiShield className="h-5 w-5" aria-hidden />
            </span>
            <span className="hidden sm:inline">Women Safety</span>
          </Link>

          <nav className="flex flex-wrap items-center justify-end gap-1 sm:gap-2">
            {user ? (
              <>
                <NavLink to="/dashboard" className={navClass}>
                  Dashboard
                </NavLink>
                <NavLink to="/contacts" className={navClass}>
                  Contacts
                </NavLink>
                <NavLink to="/location" className={navClass}>
                  Location
                </NavLink>
                {isAdmin ? (
                  <NavLink to="/admin/police" className={navClass}>
                    Admin
                  </NavLink>
                ) : null}
                <button
                  type="button"
                  onClick={() => logout()}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-violet-100 hover:bg-white/10 hover:text-white"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={navClass}>
                  Log in
                </NavLink>
                <NavLink to="/register" className={navClass}>
                  Register
                </NavLink>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10">
        <Framer.motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <Outlet />
        </Framer.motion.div>
      </main>

      <footer className="border-t border-white/10 py-8 text-center text-xs text-violet-200/70">
        Built with Vite, React, Tailwind CSS, and Firebase — for academic demonstration.
      </footer>
    </div>
  )
}
