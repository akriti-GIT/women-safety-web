import { Link } from 'react-router-dom'
import { FiHeart, FiMapPin, FiMail } from 'react-icons/fi'
import { useAuth } from '../context/useAuth'

export default function Landing() {
  const { user } = useAuth()

  return (
    <div className="space-y-10">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-8 sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-wide text-violet-200/80">
          Women Safety Web
        </p>
        <h1 className="mt-3 text-3xl font-semibold leading-tight text-white sm:text-4xl">
          A focused safety dashboard: contacts, location, and SOS alerts.
        </h1>
        <p className="mt-4 max-w-2xl text-base text-violet-100/90">
          Register, add emergency contacts, tune location behaviour, and trigger SOS alerts that log
          to Firebase and optionally email contacts and the nearest police station.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {user ? (
            <Link
              to="/dashboard"
              className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-violet-950 hover:bg-violet-100"
            >
              Go to dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/register"
                className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-violet-950 hover:bg-violet-100"
              >
                Create account
              </Link>
              <Link
                to="/login"
                className="rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                Log in
              </Link>
            </>
          )}
          <Link
            to="/setup"
            className="rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-violet-100 hover:bg-white/10"
          >
            Environment checklist
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Feature
          icon={<FiHeart className="h-5 w-5" aria-hidden />}
          title="Emergency contacts"
          body="Store trusted contacts with email addresses used during SOS notifications."
        />
        <Feature
          icon={<FiMapPin className="h-5 w-5" aria-hidden />}
          title="Location-aware routing"
          body="Capture coordinates when permitted and pick the nearest configured police station."
        />
        <Feature
          icon={<FiMail className="h-5 w-5" aria-hidden />}
          title="Email alerts"
          body="Optional EmailJS integration for real emails; Realtime Database stores an audit trail."
        />
      </div>
    </div>
  )
}

function Feature({ icon, title, body }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
      <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white">
        {icon}
      </div>
      <h2 className="mt-4 text-lg font-semibold text-white">{title}</h2>
      <p className="mt-2 text-sm text-violet-100/85">{body}</p>
    </div>
  )
}
