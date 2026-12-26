import React, { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { api } from '../../services/api'
import { PhaseCheckpoint } from '../../types'
import { useToast } from '../common/ToastProvider'

interface Props {
  onQuickLogSuccess?: () => void
}

export const PhaseCheckinWidget: React.FC<Props> = ({ onQuickLogSuccess }) => {
  const { notify } = useToast()
  const [checkpoint, setCheckpoint] = useState<PhaseCheckpoint | null>(null)
  const [loading, setLoading] = useState(true)
  const [dismissed, setDismissed] = useState(false)
  const [loggingCode, setLoggingCode] = useState<string | null>(null)

  useEffect(() => {
    const fetchCheckpoint = async () => {
      try {
        const res = await api.getCurrentCheckpoint()
        setCheckpoint(res)
      } catch (err) {
        console.warn('Could not load phase checkpoint:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchCheckpoint()
  }, [])

  const handleQuickLog = async (symptomCode: string) => {
    setLoggingCode(symptomCode)
    const label = symptomCode.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    try {
      await api.createSymptom({
        symptom_code: symptomCode,
        symptom_name: label,
        category: 'general',
        date: new Date().toISOString().split('T')[0],
        severity: 3,
        notes: `Logged via ${checkpoint?.estimated_phase || 'cycle'} check-in`,
      })
      notify(`${label} added to your journal.`, 'success')
      if (onQuickLogSuccess) onQuickLogSuccess()
    } catch (err: any) {
      notify(`Could not log symptom: ${err.message}`, 'error')
    } finally {
      setLoggingCode(null)
    }
  }

  if (loading || dismissed || !checkpoint) return null

  return (
    <section className="bg-cypress-700 text-white rounded-[16px] p-6 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-cypress-200">
            {(checkpoint.estimated_phase || 'cycle').replace(/_/g, ' ')} check-in
          </p>
          <h3 className="font-serif text-[20px] font-medium text-white leading-snug">
            {checkpoint.checkpoint_title || 'How are you feeling today?'}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss check-in"
          className="text-cypress-200 hover:text-white p-1 rounded-[6px] transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {checkpoint.checkpoint_prompt && (
        <p className="text-[13px] text-cypress-100 leading-relaxed">
          {checkpoint.checkpoint_prompt}
        </p>
      )}

      {checkpoint.suggested_symptom_codes && checkpoint.suggested_symptom_codes.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {checkpoint.suggested_symptom_codes.map((code) => (
            <button
              key={code}
              type="button"
              disabled={loggingCode !== null}
              onClick={() => handleQuickLog(code)}
              className="px-3 py-1.5 rounded-full bg-cypress-600 hover:bg-cypress-500 border border-cypress-500 text-[12.5px] font-medium text-white transition-colors disabled:opacity-50"
            >
              {loggingCode === code
                ? 'Saving...'
                : code.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
