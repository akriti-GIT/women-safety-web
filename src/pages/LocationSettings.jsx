import { useState } from 'react'
import { update, ref } from 'firebase/database'
import { getRtdb } from '../firebase/client'
import { useAuth } from '../context/useAuth'

export default function LocationSettings() {
  const { user, profile, refreshProfile } = useAuth()
  const db = getRtdb()

  if (!profile) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-sm text-violet-100">
        Loading your profile…
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-white">Location &amp; SOS behaviour</h1>
        <p className="mt-2 text-sm text-violet-100/90">
          These settings mirror the use case “update location settings” and control how SOS tries to
          read coordinates.
        </p>
      </div>

      <LocationEditor
        key={`${profile.locationEnabled}-${profile.highAccuracy}-${profile.sosMode}`}
        user={user}
        profile={profile}
        db={db}
        refreshProfile={refreshProfile}
      />
    </div>
  )
}

function LocationEditor({ user, profile, db, refreshProfile }) {
  const [locationEnabled, setLocationEnabled] = useState(profile.locationEnabled !== false)
  const [highAccuracy, setHighAccuracy] = useState(profile.highAccuracy !== false)
  const [sosMode, setSosMode] = useState(profile.sosMode === 'quick' ? 'quick' : 'standard')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)

  async function save() {
    if (!user || !db) return
    setBusy(true)
    setStatus('')
    try {
      await update(ref(db, `users/${user.uid}/profile`), {
        locationEnabled,
        highAccuracy,
        sosMode,
      })
      await refreshProfile(user)
      setStatus('Saved.')
    } catch (e) {
      setStatus(e?.message || 'Could not save settings.')
    } finally {
      setBusy(false)
    }
  }

  async function testLocation() {
    setStatus('')
    if (!navigator.geolocation) {
      setStatus('Geolocation is not available in this browser.')
      return
    }
    setBusy(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setStatus(
          `Got a fix: ${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)} (accuracy ~${Math.round(
            pos.coords.accuracy,
          )}m)`,
        )
        setBusy(false)
      },
      (err) => {
        setStatus(err?.message || 'Permission denied or location unavailable.')
        setBusy(false)
      },
      { enableHighAccuracy: highAccuracy, maximumAge: 0, timeout: 20000 },
    )
  }

  return (
    <div className="space-y-5 rounded-2xl border border-white/10 bg-white/5 p-6">
      <Toggle
        label="Allow SOS to request device location"
        description="If disabled, SOS alerts will still be created but coordinates may be missing."
        checked={locationEnabled}
        onChange={setLocationEnabled}
      />
      <Toggle
        label="Prefer high accuracy GPS"
        description="May take longer and use more battery, but improves precision when permission is granted."
        checked={highAccuracy}
        onChange={setHighAccuracy}
      />

      <div className="rounded-xl border border-white/10 bg-black/20 p-4">
        <p className="text-sm font-semibold text-white">SOS trigger mode</p>
        <p className="mt-1 text-xs text-violet-100/80">
          Quick sends immediately. Standard asks for confirmation first.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <ChoicePill active={sosMode === 'standard'} onClick={() => setSosMode('standard')}>
            Standard
          </ChoicePill>
          <ChoicePill active={sosMode === 'quick'} onClick={() => setSosMode('quick')}>
            Quick
          </ChoicePill>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => void save()}
          className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-violet-950 hover:bg-violet-100 disabled:opacity-60"
        >
          Save settings
        </button>
        <button
          type="button"
          disabled={busy || !locationEnabled}
          onClick={() => void testLocation()}
          className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10 disabled:opacity-40"
        >
          Test location permission
        </button>
      </div>

      {status ? (
        <div className="rounded-xl border border-white/10 bg-black/30 p-3 text-sm text-violet-50">
          {status}
        </div>
      ) : null}
    </div>
  )
}

function Toggle({ label, description, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-white/10 bg-black/20 p-4">
      <div>
        <p className="text-sm font-semibold text-white">{label}</p>
        <p className="mt-1 text-xs text-violet-100/80">{description}</p>
      </div>
      <input
        type="checkbox"
        className="mt-1 h-5 w-5 accent-violet-400"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
    </label>
  )
}

function ChoicePill({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'rounded-full px-4 py-2 text-xs font-semibold',
        active ? 'bg-white text-violet-950' : 'bg-white/5 text-violet-100 hover:bg-white/10',
      ].join(' ')}
    >
      {children}
    </button>
  )
}
