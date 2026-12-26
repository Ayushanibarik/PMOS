import React, { useState } from 'react'
import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export const MedicalDisclaimerBanner: React.FC = () => {
  const { t } = useTranslation()
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) return null

  return (
    <div className="bg-parchment-200 border-b border-parchment-300 text-parchment-700 px-4 py-1.5 text-[12px]">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <p className="flex-1 text-center leading-snug">
          <span className="font-semibold text-parchment-900">Health notice:</span>{' '}
          Non-diagnostic personal record &amp; early-pattern monitoring — always consult a qualified gynecologist or endocrinologist.
        </p>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="text-parchment-600 hover:text-parchment-900 p-1 rounded shrink-0 transition-colors"
          aria-label="Dismiss medical notice"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}
