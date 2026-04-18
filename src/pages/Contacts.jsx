import { useEffect, useMemo, useState } from 'react'
import { onValue, push, ref, remove, set } from 'firebase/database'
import { getRtdb } from '../firebase/client'
import { useAuth } from '../context/useAuth'

export default function Contacts() {
  const { user } = useAuth()
  const db = getRtdb()
  const [items, setItems] = useState([])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const contactsRef = useMemo(() => {
    if (!user || !db) return null
    return ref(db, `users/${user.uid}/emergencyContacts`)
  }, [user, db])

  useEffect(() => {
    if (!contactsRef) return undefined
    const unsub = onValue(contactsRef, (snap) => {
      const data = snap.val() || {}
      const next = Object.entries(data).map(([id, value]) => ({ id, ...(value || {}) }))
      next.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
      setItems(next)
    })
    return () => unsub()
  }, [contactsRef])

  async function addContact(e) {
    e.preventDefault()
    if (!contactsRef) return
    setBusy(true)
    setError('')
    try {
      const newRef = push(contactsRef)
      await set(newRef, {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        createdAt: new Date().toISOString(),
      })
      setName('')
      setEmail('')
    } catch (err) {
      setError(err?.message || 'Could not add contact.')
    } finally {
      setBusy(false)
    }
  }

  async function removeContact(id) {
    if (!user || !db) return
    setError('')
    try {
      await remove(ref(db, `users/${user.uid}/emergencyContacts/${id}`))
    } catch (err) {
      setError(err?.message || 'Could not delete contact.')
    }
  }

  async function renameContact(id, nextName) {
    if (!user || !db) return
    setError('')
    try {
      const contactPath = ref(db, `users/${user.uid}/emergencyContacts/${id}/name`)
      await set(contactPath, nextName.trim())
    } catch (err) {
      setError(err?.message || 'Could not update contact.')
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-white">Emergency contacts</h1>
        <p className="mt-2 text-sm text-violet-100/90">
          These contacts receive SOS emails when EmailJS is configured. They are also listed in the
          alert record stored in Realtime Database.
        </p>
      </div>

      <form
        onSubmit={addContact}
        className="grid gap-4 rounded-2xl border border-white/10 bg-white/5 p-6 sm:grid-cols-3"
      >
        <label className="block text-sm text-violet-100 sm:col-span-1">
          Name
          <input
            className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white outline-none ring-violet-400/40 focus:ring-4"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>
        <label className="block text-sm text-violet-100 sm:col-span-1">
          Email
          <input
            className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white outline-none ring-violet-400/40 focus:ring-4"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-white px-4 py-3 text-sm font-semibold text-violet-950 hover:bg-violet-100 disabled:opacity-60 sm:w-auto"
          >
            {busy ? 'Adding…' : 'Add contact'}
          </button>
        </div>
      </form>

      {error ? (
        <div className="rounded-xl border border-rose-400/30 bg-rose-950/40 p-4 text-sm text-rose-100">
          {error}
          <div className="mt-2 text-xs text-rose-100/80">
            Check Realtime Database rules if permissions are denied.
          </div>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-white/10">
        <table className="w-full text-left text-sm">
          <thead className="bg-black/30 text-xs uppercase tracking-wide text-violet-200">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {items.length ? (
              items.map((c) => (
                <tr key={c.id} className="bg-white/5">
                  <td className="px-4 py-3 font-medium text-white">
                    <InlineEdit
                      key={`${c.id}-${c.name}`}
                      value={c.name}
                      onSave={(next) => renameContact(c.id, next)}
                    />
                  </td>
                  <td className="px-4 py-3 text-violet-100">{c.email}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => void removeContact(c.id)}
                      className="rounded-lg border border-white/10 px-3 py-1 text-xs font-semibold text-rose-100 hover:bg-rose-500/10"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="px-4 py-6 text-center text-sm text-violet-100/80" colSpan={3}>
                  No contacts yet. Add at least one email contact to test SOS notifications.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function InlineEdit({ value, onSave }) {
  const [editing, setEditing] = useState(false)
  const [local, setLocal] = useState(value)

  if (!editing) {
    return (
      <button
        type="button"
        className="text-left hover:underline"
        onClick={() => setEditing(true)}
        title="Click to rename"
      >
        {value}
      </button>
    )
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <input
        className="w-44 max-w-full rounded-lg border border-white/10 bg-black/30 px-2 py-1 text-sm text-white"
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        autoFocus
      />
      <button
        type="button"
        className="rounded-lg bg-white/10 px-2 py-1 text-xs font-semibold text-white hover:bg-white/15"
        onClick={() => {
          void onSave(local)
          setEditing(false)
        }}
      >
        Save
      </button>
      <button
        type="button"
        className="rounded-lg px-2 py-1 text-xs text-violet-100 hover:bg-white/5"
        onClick={() => {
          setLocal(value)
          setEditing(false)
        }}
      >
        Cancel
      </button>
    </span>
  )
}
