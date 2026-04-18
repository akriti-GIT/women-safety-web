// src/components/SOSButton.jsx
import React, { useState } from 'react'
import { useAuth } from '../context/useAuth'
import { triggerSosAlert } from '../services/sosService'

function SOSButton() {
  const { user, profile } = useAuth()
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState('')

  const handleSOS = async () => {
    if (!user) {
      setMessage('Please log in to send SOS alerts')
      return
    }

    if (!window.confirm('🚨 Send SOS alert to all emergency contacts?')) {
      return
    }

    try {
      setSending(true)
      setMessage('Sending SOS alert...')
      const result = await triggerSosAlert(
        {
          uid: user.uid,
          email: user.email || '',
          displayName: user.displayName || profile?.displayName || '',
          locationEnabled: profile?.locationEnabled !== false,
          highAccuracy: profile?.highAccuracy !== false,
        },
        profile?.sosMode === 'quick' ? 'quick' : 'standard',
      )
      if (!result.emailConfigured) {
        setMessage('⚠ SOS logged, but EmailJS is not configured.')
      } else if (result.recipientsAttempted === 0) {
        setMessage('⚠ SOS logged, but no recipients found. Add contacts/police email first.')
      } else if (result.deliveredCount === 0) {
        const uniqueErrors = [...new Set(result.emailResults.filter((x) => !x.ok).map((x) => x.error))]
        const detail = uniqueErrors.length ? ` ${uniqueErrors.join(' || ')}` : ''
        setMessage(`❌ Delivery failed for all recipients.${detail}`)
      } else if (result.failedCount > 0) {
        setMessage(
          `⚠ Partially delivered: ${result.deliveredCount}/${result.recipientsAttempted} succeeded.`,
        )
      } else {
        setMessage(`✅ Delivered to ${result.deliveredCount} recipient(s).`)
      }
      setTimeout(() => setMessage(''), 5000)
    } catch (err) {
      setMessage(`❌ Failed to send SOS: ${err.message}`)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="flex flex-col items-center gap-4 p-8">
      <button
        onClick={handleSOS}
        disabled={sending || !user}
        className="bg-red-600 hover:bg-red-700 text-white font-bold py-6 px-12 rounded-full text-2xl shadow-lg transform transition hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
      >
        {sending ? '⏳ SENDING...' : '🚨 SOS ALERT'}
      </button>
      
      {message && (
        <div className={`mt-4 p-4 rounded-lg ${
          message.includes('❌') ? 'bg-red-100 text-red-800' : 
          message.includes('✅') ? 'bg-green-100 text-green-800' : 
          'bg-blue-100 text-blue-800'
        }`}>
          <p className="font-semibold">{message}</p>
        </div>
      )}

      {!user && (
        <p className="text-gray-600 text-sm">
          Please log in to use the SOS feature
        </p>
      )}
    </div>
  )
}

export default SOSButton