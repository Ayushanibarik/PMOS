import React from 'react'

interface CycleArcRingProps {
  currentDay: number | null
  expectedLength?: number
  bleedingDays?: number
  size?: number
}

export const CycleArcRing: React.FC<CycleArcRingProps> = ({
  currentDay,
  expectedLength = 32,
  bleedingDays = 5,
  size = 168,
}) => {
  const stroke = 9
  const r = (size - stroke * 2) / 2
  const c = 2 * Math.PI * r
  const safeExpected = Math.max(21, expectedLength || 30)
  const dayValue = currentDay && currentDay > 0 ? currentDay : null

  const progressFraction = dayValue ? Math.min(1, dayValue / safeExpected) : 0
  const bleedingFraction = Math.min(0.28, Math.max(0.08, bleedingDays / safeExpected))
  const bleedingDash = c * bleedingFraction
  const progressDash = Math.max(0, c * progressFraction - bleedingDash)

  return (
    <div
      className="relative shrink-0 flex items-center justify-center"
      style={{ width: size, height: size }}
      aria-label={dayValue ? `Cycle day ${dayValue}` : 'No active cycle day recorded'}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#EEEAE1"
          strokeWidth={stroke}
        />
        {/* Menstrual flow arc */}
        {dayValue && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="#B85A48"
            strokeWidth={stroke}
            strokeDasharray={`${bleedingDash} ${c - bleedingDash}`}
            strokeLinecap="round"
          />
        )}
        {/* Current cycle progress arc */}
        {dayValue && progressDash > 4 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="#1B4D4B"
            strokeWidth={stroke}
            strokeDasharray={`${progressDash} ${c - progressDash}`}
            strokeDashoffset={-bleedingDash}
            strokeLinecap="round"
          />
        )}
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
        {dayValue ? (
          <>
            <span className="font-serif text-[34px] leading-none font-medium text-parchment-900 tabular-nums">
              Day {dayValue}
            </span>
            <span className="text-[12px] text-parchment-600 mt-1.5">
              of current cycle
            </span>
          </>
        ) : (
          <>
            <span className="font-serif text-[22px] leading-tight font-medium text-parchment-900">
              Start log
            </span>
            <span className="text-[12px] text-parchment-600 mt-1">
              add first period
            </span>
          </>
        )}
      </div>
    </div>
  )
}
