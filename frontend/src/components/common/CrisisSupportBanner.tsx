import React from 'react'
import { PhoneCall } from 'lucide-react'

export const CrisisSupportBanner: React.FC = () => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 px-4 rounded-[12px] bg-parchment-200/70 border border-parchment-300 text-[12.5px] text-parchment-700">
      <p className="leading-snug">
        <span className="font-semibold text-parchment-900">Emotional wellbeing support:</span>{' '}
        Free, confidential 24/7 help is available whenever hormonal changes feel overwhelming.
      </p>
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <a
          href="tel:14416"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-white border border-parchment-300 text-parchment-900 font-semibold hover:bg-parchment-50 transition-colors whitespace-nowrap"
        >
          <PhoneCall className="w-3.5 h-3.5 text-cypress-600" />
          Tele-MANAS · 14416
        </a>
        <a
          href="tel:988"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-white border border-parchment-300 text-parchment-900 font-semibold hover:bg-parchment-50 transition-colors whitespace-nowrap"
        >
          <PhoneCall className="w-3.5 h-3.5 text-cypress-600" />
          988 Helpline
        </a>
      </div>
    </div>
  )
}
