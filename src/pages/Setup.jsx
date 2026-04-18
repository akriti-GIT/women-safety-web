import { isFirebaseConfigured } from '../firebase/client'
import { isEmailJsConfigured } from '../services/emailService'

export default function Setup() {
  const ok = isFirebaseConfigured()
  const emailOk = isEmailJsConfigured()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Run checklist</h1>
        <p className="mt-2 text-sm text-violet-100/90">
          This page helps you verify the environment variables needed for Firebase (required) and
          EmailJS (optional).
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Checklist
          title="Firebase (required)"
          ok={ok}
          items={[
            'VITE_FIREBASE_API_KEY',
            'VITE_FIREBASE_AUTH_DOMAIN',
            'VITE_FIREBASE_DATABASE_URL',
            'VITE_FIREBASE_PROJECT_ID',
            'VITE_FIREBASE_STORAGE_BUCKET',
            'VITE_FIREBASE_MESSAGING_SENDER_ID',
            'VITE_FIREBASE_APP_ID',
          ]}
        />
        <Checklist
          title="EmailJS (optional)"
          ok={emailOk}
          items={[
            'VITE_EMAILJS_PUBLIC_KEY',
            'VITE_EMAILJS_SERVICE_ID',
            'VITE_EMAILJS_TEMPLATE_ID',
          ]}
          footer="If EmailJS is not configured, SOS still writes to the sosAlerts path in Realtime Database."
        />
      </div>

      <div className="rounded-2xl border border-white/10 bg-black/25 p-5 text-sm text-violet-100/90">
        <p className="font-semibold text-white">Realtime Database rules</p>
        <p className="mt-2">
          Copy <code className="rounded bg-white/10 px-1 py-0.5">realtime-database.rules.json</code>{' '}
          from the project root into the Firebase console (Realtime Database → Rules) and publish.
        </p>
        <p className="mt-2">
          To grant admin access, set <code className="rounded bg-white/10 px-1 py-0.5">role</code>{' '}
          to <code className="rounded bg-white/10 px-1 py-0.5">admin</code> at{' '}
          <code className="rounded bg-white/10 px-1 py-0.5">users/&lt;your-uid&gt;/profile/role</code>.
        </p>
      </div>
    </div>
  )
}

function Checklist({ title, ok, items, footer }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        <span
          className={[
            'rounded-full px-3 py-1 text-xs font-semibold',
            ok ? 'bg-emerald-500/20 text-emerald-100' : 'bg-rose-500/20 text-rose-100',
          ].join(' ')}
        >
          {ok ? 'Looks good' : 'Missing values'}
        </span>
      </div>
      <ul className="mt-4 space-y-2 text-sm text-violet-100/90">
        {items.map((k) => (
          <li key={k} className="flex gap-2">
            <span className="text-violet-300">•</span>
            <code className="break-all rounded bg-black/30 px-2 py-0.5 text-xs text-white">{k}</code>
          </li>
        ))}
      </ul>
      {footer ? <p className="mt-4 text-xs text-violet-200/80">{footer}</p> : null}
    </div>
  )
}
