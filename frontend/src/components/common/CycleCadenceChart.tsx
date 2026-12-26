import React from 'react'

export interface CadencePoint {
  label: string
  days: number
  irregular?: boolean
}

interface CycleCadenceChartProps {
  points: CadencePoint[]
  height?: number
}

export const CycleCadenceChart: React.FC<CycleCadenceChartProps> = ({
  points,
  height = 200,
}) => {
  if (!points || points.length === 0) {
    return (
      <div className="py-12 text-center text-[13.5px] text-parchment-600">
        Log two or more periods to view your cycle rhythm over time.
      </div>
    )
  }

  const width = 560
  const padL = 48
  const padR = 26
  const padT = 28
  const padB = 34
  const plotW = width - padL - padR
  const plotH = height - padT - padB

  const values = points.map((p) => p.days)
  const minY = Math.min(18, Math.floor(Math.min(...values) / 5) * 5)
  const maxY = Math.max(46, Math.ceil((Math.max(...values) + 4) / 5) * 5)
  const rangeY = Math.max(10, maxY - minY)

  const xOf = (i: number) =>
    points.length === 1 ? padL + plotW / 2 : padL + 14 + ((plotW - 28) * i) / (points.length - 1)
  const yOf = (v: number) => padT + plotH - ((v - minY) / rangeY) * plotH

  const refTop = yOf(Math.min(maxY, 35))
  const refBottom = yOf(Math.max(minY, 21))

  const coords = points.map((p, i) => ({ x: xOf(i), y: yOf(p.days), ...p }))

  // Smooth cubic bezier curve through consecutive points
  const pathD = coords.reduce((acc, pt, i) => {
    if (i === 0) return `M ${pt.x} ${pt.y}`
    const prev = coords[i - 1]
    const cx = (prev.x + pt.x) / 2
    return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`
  }, '')

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto max-h-[240px]"
        role="img"
        aria-label="Cycle length curve compared against the typical 21 to 35 day reference band"
      >
        {/* Reference band (21–35d) */}
        <rect
          x={padL}
          y={refTop}
          width={plotW}
          height={Math.max(2, refBottom - refTop)}
          fill="#F2F7F4"
          rx="3"
        />
        <line x1={padL} y1={refTop} x2={width - padR} y2={refTop} stroke="#C2D9D6" strokeDasharray="4 4" />
        <line x1={padL} y1={refBottom} x2={width - padR} y2={refBottom} stroke="#C2D9D6" strokeDasharray="4 4" />

        {/* Y-axis ticks */}
        <text x={padL - 8} y={refTop + 4} textAnchor="end" fontSize="11" fill="#3B7059" fontWeight="600">
          35d
        </text>
        <text x={padL - 8} y={refBottom + 4} textAnchor="end" fontSize="11" fill="#3B7059" fontWeight="600">
          21d
        </text>

        {/* Trend line */}
        {coords.length > 1 && (
          <path d={pathD} fill="none" stroke="#1B4D4B" strokeWidth="2.4" strokeLinecap="round" />
        )}

        {/* Data nodes & labels */}
        {coords.map((pt, i) => {
          const isOut = pt.irregular ?? (pt.days < 21 || pt.days > 35)
          const nodeColor = isOut ? '#B85A48' : '#3B7059'
          const labelY = pt.y < padT + 20 ? pt.y + 19 : pt.y - 11
          return (
            <g key={i}>
              <circle cx={pt.x} cy={pt.y} r="5.5" fill={nodeColor} stroke="#FFFFFF" strokeWidth="2" />
              <text
                x={pt.x}
                y={labelY}
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fill="#1C2321"
                className="tabular-nums"
              >
                {pt.days}d
              </text>
              <text
                x={pt.x}
                y={height - 10}
                textAnchor="middle"
                fontSize="11"
                fill="#666056"
              >
                {pt.label}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
