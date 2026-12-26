import React, { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { PatternAlignmentIndex } from '../../types'

interface Props {
  pai?: PatternAlignmentIndex
}

export const PatternAlignmentCard: React.FC<Props> = ({ pai }) => {
  const [showDetails, setShowDetails] = useState(false)

  if (!pai) return null

  const isElevated = pai.alignment_level.includes('Elevated') || pai.pai_score >= 65
  const isModerate = !isElevated && (pai.alignment_level.includes('Moderate') || pai.pai_score >= 35)

  const summary = isElevated
    ? 'Some of your recorded symptoms and cycle changes overlap with patterns that may be worth discussing with a gynecologist.'
    : isModerate
    ? 'A few recurring patterns appeared across your recent logs. Continuing to track helps build clearer context over time.'
    : 'Your recorded cycles and symptom logs align with typical variation.'

  const status = isElevated
    ? { label: 'Discussion suggested', dot: 'bg-ochre-500', text: 'text-ochre-700', bg: 'bg-ochre-50' }
    : isModerate
    ? { label: 'Mild pattern overlap', dot: 'bg-ochre-500', text: 'text-ochre-700', bg: 'bg-ochre-50' }
    : { label: 'Typical variation', dot: 'bg-sage-500', text: 'text-sage-700', bg: 'bg-sage-50' }

  return (
    <section className="bg-white rounded-[16px] border border-parchment-300 shadow-surface p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="font-serif text-[21px] font-medium text-parchment-900">
            Hormonal health &amp; pattern overview
          </h2>
          <p className="text-[13px] text-parchment-600">
            Plain-language synthesis of your recent cycles, symptoms, and recorded context.
          </p>
        </div>

        <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[12.5px] font-semibold shrink-0 self-start sm:self-center ${status.bg} ${status.text}`}>
          <span className={`w-2 h-2 rounded-full ${status.dot}`} />
          {status.label}
        </span>
      </div>

      <p className="text-[14.5px] text-parchment-800 leading-relaxed max-w-3xl">
        {summary}
      </p>

      {(pai.developmental_modifier || pai.contraceptive_modifier) && (
        <div className="pt-3 border-t border-parchment-200 space-y-1.5 text-[13px] text-cypress-800">
          {pai.developmental_modifier && <p>• {pai.developmental_modifier}</p>}
          {pai.contraceptive_modifier && <p>• {pai.contraceptive_modifier}</p>}
        </div>
      )}

      <div className="pt-2 border-t border-parchment-200">
        <button
          type="button"
          onClick={() => setShowDetails((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-cypress-600 hover:text-cypress-700 transition-colors"
        >
          <span>{showDetails ? 'Hide contributing health factors' : 'View contributing health factors'}</span>
          {showDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showDetails && (
          <div className="mt-4 space-y-4">
            {pai.axes.map((axis) => (
              <div key={axis.axis_name} className="space-y-1.5">
                <div className="flex justify-between gap-2 text-[13px]">
                  <span className="font-semibold text-parchment-900">{axis.axis_name}</span>
                  <span className="text-parchment-600">
                    {axis.raw_score >= 60 ? 'Notable pattern' : axis.raw_score >= 30 ? 'Moderate' : 'Low overlap'}
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-parchment-200 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-cypress-600 transition-all duration-300 ease-calm"
                    style={{ width: `${Math.min(100, axis.raw_score)}%` }}
                  />
                </div>
                <p className="text-[12.5px] text-parchment-600">{axis.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-[12px] text-parchment-600 leading-relaxed">
        {pai.disclaimer}
      </p>
    </section>
  )
}
