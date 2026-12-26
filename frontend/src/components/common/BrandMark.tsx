import React from 'react'

interface BrandMarkProps {
  variant?: 'patient' | 'clinical' | 'compact'
  subtitle?: string
  iconOnly?: boolean
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  variant = 'patient',
  subtitle,
  iconOnly = false,
}) => {
  const isClinical = variant === 'clinical'
  const outerStroke = isClinical ? '#E1ECEA' : '#1B4D4B'
  const accentStroke = isClinical ? '#DFAD9F' : '#B85A48'
  const textColor = isClinical ? 'text-white' : 'text-parchment-900'
  const subColor = isClinical ? 'text-cypress-300' : 'text-parchment-600'

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={variant === 'compact' ? 28 : 32}
        height={variant === 'compact' ? 28 : 32}
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle
          cx="20"
          cy="20"
          r="15"
          stroke={outerStroke}
          strokeWidth="2.2"
          strokeDasharray="66 28"
          strokeLinecap="round"
          transform="rotate(-110 20 20)"
        />
        <path
          d="M 24.8 8.2 A 12 12 0 0 1 30.8 23.2"
          stroke={accentStroke}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="24.8" cy="8.2" r="2.2" fill={accentStroke} />
      </svg>

      {!iconOnly && (
        <span className="flex flex-col leading-none">
          <span className={`font-serif font-medium tracking-[-0.025em] ${variant === 'compact' ? 'text-[19px]' : 'text-[21px]'} ${textColor}`}>
            CycleAware
          </span>
          {subtitle && (
            <span className={`text-[10.5px] font-semibold tracking-[0.08em] uppercase mt-1 ${subColor}`}>
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  )
}
