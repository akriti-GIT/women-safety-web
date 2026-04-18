import { useEffect, useMemo, useState } from 'react'
import { onValue, push, ref, remove, update } from 'firebase/database'
import { getRtdb } from '../firebase/client'

export default function AdminPolice() {
  const db = getRtdb()
  const [items, setItems] = useState([])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [latitude, setLatitude] = useState('')
  const [longitude, setLongitude] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const colRef = useMemo(() => (db ? ref(db, 'policeStations') : null), [db])

  useEffect(() => {
    if (!colRef) return undefined
    return onValue(colRef, (snap) => {
      const data = snap.val() || {}
      const next = Object.entries(data).map(([id, value]) => ({ id, ...(value || {}) }))
      next.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
      setItems(next)
    })
  }, [colRef])

  async function addStation(e) {
    e.preventDefault()
    if (!colRef) return
    const lat = Number(latitude)
    const lng = Number(longitude)
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      setError('Latitude and longitude must be valid numbers.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const newRef = push(colRef)
      await update(newRef, {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        latitude: lat,
        longitude: lng,
        createdAt: new Date().toISOString(),
      })
      setName('')
      setEmail('')
      setLatitude('')
      setLongitude('')
    } catch (err) {
      setError(err?.message || 'Could not add police station.')
    } finally {
      setBusy(false)
    }
  }

  async function removeStation(id) {
    if (!db) return
    setError('')
    try {
      await remove(ref(db, `policeStations/${id}`))
    } catch (err) {
      setError(err?.message || 'Could not delete station.')
    }
  }

  async function updateCoords(id, lat, lng) {
    if (!db) return
    setError('')
    try {
      await update(ref(db, `policeStations/${id}`), { latitude: lat, longitude: lng })
    } catch (err) {
      setError(err?.message || 'Could not update station.')
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-white">Manage police stations</h1>
        <p className="mt-2 text-sm text-violet-100/90">
          Admin-only CRUD for station metadata used during SOS routing. Coordinates should be decimal
          degrees (WGS84), similar to your class diagram&apos;s{' '}
          <code className="rounded bg-white/10 px-1">latitude</code> /{' '}
          <code className="rounded bg-white/10 px-1">longitude</code> fields.
        </p>
      </div>

      <form
        onSubmit={addStation}
        className="grid gap-4 rounded-2xl border border-white/10 bg-white/5 p-6 lg:grid-cols-2"
      >
        <label className="block text-sm text-violet-100">
          Station name
          <input
            className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white outline-none ring-violet-400/40 focus:ring-4"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>
        <label className="block text-sm text-violet-100">
          Station email
          <input
            className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white outline-none ring-violet-400/40 focus:ring-4"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label className="block text-sm text-violet-100">
          Latitude
          <input
            className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white outline-none ring-violet-400/40 focus:ring-4"
            inputMode="decimal"
            value={latitude}
            onChange={(e) => setLatitude(e.target.value)}
            placeholder="e.g. 28.6139"
            required
          />
        </label>
        <label className="block text-sm text-violet-100">
          Longitude
          <input
            className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white outline-none ring-violet-400/40 focus:ring-4"
            inputMode="decimal"
            value={longitude}
            onChange={(e) => setLongitude(e.target.value)}
            placeholder="e.g. 77.2090"
            required
          />
        </label>
        <div className="lg:col-span-2">
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-white px-4 py-3 text-sm font-semibold text-violet-950 hover:bg-violet-100 disabled:opacity-60"
          >
            {busy ? 'Saving…' : 'Add station'}
          </button>
        </div>
      </form>

      {error ? (
        <div className="rounded-xl border border-rose-400/30 bg-rose-950/40 p-4 text-sm text-rose-100">
          {error}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-white/10">
        <table className="w-full text-left text-sm">
          <thead className="bg-black/30 text-xs uppercase tracking-wide text-violet-200">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Coordinates</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {items.length ? (
              items.map((s) => (
                <tr key={s.id} className="bg-white/5">
                  <td className="px-4 py-3 font-medium text-white">{s.name}</td>
                  <td className="px-4 py-3 text-violet-100">{s.email}</td>
                  <td className="px-4 py-3 text-violet-100">
                    <CoordEditor
                      key={`${s.id}-${s.latitude}-${s.longitude}`}
                      latitude={s.latitude}
                      longitude={s.longitude}
                      onSave={(lat, lng) => void updateCoords(s.id, lat, lng)}
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => void removeStation(s.id)}
                      className="rounded-lg border border-white/10 px-3 py-1 text-xs font-semibold text-rose-100 hover:bg-rose-500/10"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="px-4 py-6 text-center text-sm text-violet-100/80" colSpan={4}>
                  No stations yet. Add a few around your region to test nearest-station selection.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function CoordEditor({ latitude, longitude, onSave }) {
  const [lat, setLat] = useState(String(latitude ?? ''))
  const [lng, setLng] = useState(String(longitude ?? ''))

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <input
          className="w-28 rounded-lg border border-white/10 bg-black/30 px-2 py-1 text-xs text-white"
          value={lat}
          onChange={(e) => setLat(e.target.value)}
        />
        <input
          className="w-28 rounded-lg border border-white/10 bg-black/30 px-2 py-1 text-xs text-white"
          value={lng}
          onChange={(e) => setLng(e.target.value)}
        />
        <button
          type="button"
          className="rounded-lg bg-white/10 px-2 py-1 text-xs font-semibold text-white hover:bg-white/15"
          onClick={() => {
            const a = Number(lat)
            const b = Number(lng)
            if (!Number.isFinite(a) || !Number.isFinite(b)) return
            onSave(a, b)
          }}
        >
          Update
        </button>
      </div>
    </div>
  )
}
