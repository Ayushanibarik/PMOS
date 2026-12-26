import React, { useState } from 'react'
import { TrendingUp, TrendingDown, Minus, ChevronDown, ChevronUp } from 'lucide-react'
import { BetaDriftInfo } from '../../types'

interface Props {
  betaDrift?: BetaDriftInfo
}

export const BetaDriftCard: React.FC<Props> = ({ betaDrift }) => {
  const [showStats, setShowStats] = useState(false)

  if (!betaDrift) return null

  const direction = betaDrift.trend_direction
  const icon =
    direction === 'lengthening' ? (
      <TrendingUp className="w-4 h-4 text-terracotta-600" />
    ) : direction === 'shortening' ? (
      <TrendingDown className="w-4 h-4 text-cypress-600" />
    ) : (
      <Minus className="w-4 h-4 text-sage-600" />
    )

  const badge =
    direction === 'lengthening'
      ? { label: 'Gradual lengthening', cls: 'bg-terracotta-50 text-terracotta-700' }
      : direction === 'shortening'
      ? { label: 'Gradual shortening', cls: 'bg-cypress-50 text-cypress-700' }
      : direction === 'stable'
      ? { label: 'Consistent intervals', cls: 'bg-sage-50 text-sage-700' }
      : { label: 'More history needed', cls: 'bg-parchment-200 text-parchment-700' }

  return (
    <section className="bg-white rounded-[16px] border border-parchment-300 shadow-surface p-6 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="space-y-0.5">
          <h2 className="font-serif text-[20px] font-medium text-parchment-900">
            Cycle length variation over time
          </h2>
          <p className="text-[13px] text-parchment-600">
            Across your last {betaDrift.cycles_evaluated} recorded cycles
          </p>
        </div>

        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12.5px] font-semibold shrink-0 self-start sm:self-center ${badge.cls}`}>
          {icon}
          <span>{badge.label}</span>
        </span>
      </div>

      <p className="text-[14px] text-parchment-800 leading-relaxed">{betaDrift.explanation}</p>

      <div className="pt-2 border-t border-parchment-200 space-y-2">
        <button
          type="button"
          onClick={() => setShowStats((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-cypress-600 hover:text-cypress-700"
        >
          <span>{showStats ? 'Hide measurement details' : 'View measurement details'}</span>
          {showStats ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {showStats && (
          <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px] text-parchment-700">
            <div>
              <span className="text-parchment-600 block text-[12px]">Estimated change per cycle</span>
              <span className="font-mono font-semibold text-parchment-900">
                {betaDrift.beta_drift_slope !== null && betaDrift.beta_drift_slope !== undefined
                  ? `${betaDrift.beta_drift_slope > 0 ? '+' : ''}${betaDrift.beta_drift_slope} days / cycle`
                  : 'Not enough data'}
              </span>
            </div>
            <div>
              <span className="text-parchment-600 block text-[12px]">Evaluated sequence</span>
              <span className="font-semibold text-parchment-900">
                {betaDrift.cycles_evaluated} consecutive cycles
              </span>
            </div>
            {betaDrift.is_outlier_detected && (
              <p className="sm:col-span-2 text-[12.5px] text-ochre-700">
                One or more unusually short or long cycles were softened so they do not skew the overall trend.
              </p>
            )}
          </div>
        )}

        <p className="text-[12px] text-parchment-600">
          {(betaDrift.scientific_disclaimer || '').replace(/Beta_drift/gi, 'This trend indicator')}
        </p>
      </div>
    </section>
  )
}
