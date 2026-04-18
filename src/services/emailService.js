import emailjs from '@emailjs/browser'

const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY
const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID
const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID

export function isEmailJsConfigured() {
  return Boolean(publicKey && serviceId && templateId)
}

/**
 * Sends one templated email. Template should accept variables like:
 * to_email, subject, message, user_name, maps_link (optional)
 */
export async function sendTemplatedEmail(toEmail, templateParams) {
  if (!isEmailJsConfigured()) {
    return { skipped: true, reason: 'EmailJS not configured' }
  }
  if (!toEmail || !String(toEmail).trim()) {
    return { skipped: true, reason: 'Recipient email missing' }
  }
  const response = await emailjs.send(
    serviceId,
    templateId,
    { to_email: toEmail, ...templateParams },
    { publicKey },
  )
  return {
    skipped: false,
    status: response?.status,
    text: response?.text,
  }
}
