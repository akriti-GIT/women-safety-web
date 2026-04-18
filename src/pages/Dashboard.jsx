import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import SOSButton from '../components/SOSButton'

export default function Dashboard() {
  const { user, profile } = useAuth()

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold text-white">Dashboard</h1>
          <p className="mt-2 text-sm text-violet-100/90">
            Signed in as <span className="font-semibold text-white">{user?.email}</span>
            {profile?.role === 'admin' ? (
              <span className="ml-2 rounded-full bg-amber-400/20 px-2 py-0.5 text-xs font-semibold text-amber-100">
                admin
              </span>
            ) : null}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/contacts"
            className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10"
          >
            Manage contacts
          </Link>
          <Link
            to="/location"
            className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10"
          >
            Location &amp; SOS mode
          </Link>
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-white/10 to-white/5 p-8">
        <h2 className="text-center text-lg font-semibold text-white">Emergency SOS</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-sm text-violet-100/90">
          Use only for demonstration. In a real emergency, contact local emergency services using the
          appropriate number for your region.
        </p>
        <div className="mt-8 flex justify-center">
          <SOSButton user={user} profile={profile} />
        </div>
      </div>
    </div>
  )
}
