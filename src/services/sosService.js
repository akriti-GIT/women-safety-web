import { get, push, ref, set, update } from 'firebase/database'
import { getRtdb } from '../firebase/client'
import { findNearestStation } from './geo'
import { isEmailJsConfigured, sendTemplatedEmail } from './emailService'

function normalizeEmailError(err) {
  if (!err) return 'Unknown EmailJS error'
  const parts = []
  if (typeof err.status !== 'undefined') parts.push(`status ${err.status}`)
  if (err.text) parts.push(String(err.text))
  if (err.message) parts.push(String(err.message))
  if (err.name) parts.push(String(err.name))
  const merged = parts.filter(Boolean).join(' | ')
  return merged || 'Unknown EmailJS error'
}

function getPosition(options) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser.'))
      return
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, options)
  })
}

async function loadEmergencyContacts(db, uid) {
  const snap = await get(ref(db, `users/${uid}/emergencyContacts`))
  const data = snap.val() || {}
  return Object.entries(data).map(([id, value]) => ({ id, ...(value || {}) }))
}

async function loadPoliceStations(db) {
  const snap = await get(ref(db, 'policeStations'))
  const data = snap.val() || {}
  return Object.entries(data).map(([id, value]) => ({
    id,
    psid: id,
    name: value?.name,
    email: value?.email,
    latitude: value?.latitude,
    longitude: value?.longitude,
  }))
}

function buildMapsLink(lat, lng) {
  if (lat == null || lng == null) return ''
  return `https://www.google.com/maps?q=${lat},${lng}`
}

/**
 * Triggers SOS: logs to Realtime DB and optionally sends emails via EmailJS.
 * @param {{ uid: string, displayName: string, email: string, highAccuracy?: boolean }} userCtx
 * @param {'quick'|'standard'} mode
 */
export async function triggerSosAlert(userCtx, mode) {
  const db = getRtdb()
  if (!db) throw new Error('Firebase is not configured.')

  const geoOptions = {
    enableHighAccuracy: Boolean(userCtx.highAccuracy),
    maximumAge: 0,
    timeout: 20000,
  }

  let latitude = null
  let longitude = null
  let geoError = null
  if (!userCtx.locationEnabled) {
    geoError = 'Location requests disabled in settings'
  } else {
    try {
      const pos = await getPosition(geoOptions)
      latitude = pos.coords.latitude
      longitude = pos.coords.longitude
    } catch (e) {
      geoError = e?.message || 'Location unavailable'
    }
  }

  const contacts = await loadEmergencyContacts(db, userCtx.uid)
  const stations = await loadPoliceStations(db)
  const nearest =
    latitude != null && longitude != null
      ? findNearestStation(latitude, longitude, stations)
      : null

  const policeStation = nearest?.station || null
  const mapsLink = buildMapsLink(latitude, longitude)

  const messageLines = [
    `SOS triggered (${mode})`,
    `User: ${userCtx.displayName || userCtx.email}`,
    `Time (device): ${new Date().toISOString()}`,
    latitude != null
      ? `Location: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`
      : `Location: not available (${geoError || 'unknown'})`,
    mapsLink ? `Map: ${mapsLink}` : '',
  ].filter(Boolean)

  const recipients = []
  for (const c of contacts) {
    if (c.email) recipients.push({ type: 'contact', email: c.email, name: c.name })
  }
  if (policeStation?.email) {
    recipients.push({
      type: 'police',
      email: policeStation.email,
      name: policeStation.name,
    })
  }

  const alertDoc = {
    userId: userCtx.uid,
    userEmail: userCtx.email,
    userDisplayName: userCtx.displayName || '',
    mode,
    latitude,
    longitude,
    geoError,
    nearestPoliceStationId: policeStation?.id || null,
    nearestPoliceDistanceKm: nearest?.distanceKm ?? null,
    recipientPreview: recipients.map((r) => ({ type: r.type, email: r.email })),
    createdAt: new Date().toISOString(),
    emailDelivery: 'pending',
  }

  const alertRef = push(ref(db, 'sosAlerts'))
  await set(alertRef, alertDoc)

  const emailResults = []
  const emailConfigured = isEmailJsConfigured()
  if (emailConfigured) {
    const templateBase = {
      subject: `SOS Alert — ${userCtx.displayName || userCtx.email}`,
      message: messageLines.join('\n'),
      user_name: userCtx.displayName || userCtx.email,
      maps_link: mapsLink,
    }
    for (const r of recipients) {
      try {
        const sent = await sendTemplatedEmail(r.email, {
          ...templateBase,
          recipient_label: r.name || r.email,
        })
        if (sent?.skipped) {
          emailResults.push({ email: r.email, ok: false, error: sent.reason || 'send skipped' })
        } else {
          emailResults.push({
            email: r.email,
            ok: true,
            status: sent?.status ?? null,
            text: sent?.text ?? null,
          })
        }
      } catch (err) {
        emailResults.push({
          email: r.email,
          ok: false,
          error: normalizeEmailError(err),
        })
      }
    }
  }

  const deliveredCount = emailResults.filter((r) => r.ok).length
  const failedCount = emailResults.filter((r) => !r.ok).length
  const emailDelivery =
    !emailConfigured
      ? 'not_configured'
      : recipients.length === 0
        ? 'no_recipients'
        : deliveredCount === recipients.length
          ? 'sent'
          : deliveredCount > 0
            ? 'partial'
            : 'failed'

  await update(ref(db, `sosAlerts/${alertRef.key}`), {
    emailDelivery,
    recipientsAttempted: recipients.length,
    deliveredCount,
    failedCount,
    emailConfigured,
    emailResults,
  })

  return {
    alertId: alertRef.key,
    latitude,
    longitude,
    geoError,
    policeStation,
    nearestPoliceDistanceKm: nearest?.distanceKm ?? null,
    contactsCount: contacts.length,
    recipientsAttempted: recipients.length,
    deliveredCount,
    failedCount,
    emailResults,
    emailConfigured,
    emailDelivery,
  }
}
