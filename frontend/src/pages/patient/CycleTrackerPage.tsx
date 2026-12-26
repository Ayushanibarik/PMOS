import React, { useEffect, useState } from 'react'
import { Trash2, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { api } from '../../services/api'
import { MenstrualPeriod, CycleAnalytics } from '../../types'
import { BetaDriftCard } from '../../components/cycles/BetaDriftCard'
import { useToast } from '../../components/common/ToastProvider'

export const CycleTrackerPage: React.FC = () => {
  const { notify } = useToast()
  const [periods, setPeriods] = useState<MenstrualPeriod[]>([])
  const [analytics, setAnalytics] = useState<CycleAnalytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [showLogModal, setShowLogModal] = useState(false)

  // Always default dynamically to the current real month
  const [currentDate, setCurrentDate] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })

  const [startDate, setStartDate] = useState(() => new Date().toISOString().split('T')[0])
  const [endDate, setEndDate] = useState('')
  const [flow, setFlow] = useState('medium')
  const [spotting, setSpotting] = useState(false)
  const [notes, setNotes] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const loadData = async () => {
    try {
      const [pData, aData] = await Promise.all([
        api.getPeriods(),
        api.getCycleAnalytics(),
      ])
      setPeriods(pData)
      setAnalytics(aData)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleDelete = async (id: string) => {
    try {
      await api.deletePeriod(id)
      setConfirmDeleteId(null)
      notify('Period entry removed.', 'info')
      loadData()
    } catch (err: any) {
      notify(`Could not delete entry: ${err.message}`, 'error')
    }
  }

  const handleSavePeriod = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.createPeriod({
        start_date: startDate,
        end_date: endDate || undefined,
        flow_intensity: flow,
        has_spotting: spotting,
        notes: notes || undefined,
      })
      setShowLogModal(false)
      setEndDate('')
      setNotes('')
      setSpotting(false)
      notify('Period dates recorded.', 'success')
      loadData()
    } catch (err: any) {
      notify(`Could not save entry: ${err.message}`, 'error')
    }
  }

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()
  const firstDayOfMonth = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const todayStr = new Date().toISOString().split('T')[0]

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ]

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-serif text-[28px] sm:text-[32px] font-medium text-parchment-900">
          Cycle Calendar
        </h1>
        <p className="text-[14px] text-parchment-600">
          Record period dates and review how your cycle intervals evolve over time.
        </p>
      </div>

      {/* Properly Wired Cycle Variation Trend (Fixes missing prop bug!) */}
      <BetaDriftCard betaDrift={analytics?.beta_drift} />

      {/* Calendar */}
      <section className="bg-white rounded-[16px] border border-parchment-300 shadow-surface p-5 sm:p-8 space-y-5">
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-parchment-200">
          <h2 className="font-serif text-[22px] font-medium text-parchment-900">
            {monthNames[month]} {year}
          </h2>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCurrentDate(new Date())}
              className="px-3 py-1.5 text-[12.5px] font-semibold text-cypress-700 border border-parchment-300 rounded-[8px] hover:bg-parchment-50 transition-colors"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
              className="p-2 border border-parchment-300 rounded-[8px] text-parchment-700 hover:bg-parchment-50"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
              className="p-2 border border-parchment-300 rounded-[8px] text-parchment-700 hover:bg-parchment-50"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2 text-center text-[11px] font-semibold uppercase tracking-[0.06em] text-parchment-600">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="py-1">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {Array.from({ length: firstDayOfMonth }).map((_, i) => (
            <div key={`empty-${i}`} className="h-14 sm:h-20 rounded-[10px] bg-parchment-50/60" />
          ))}

          {Array.from({ length: daysInMonth }).map((_, i) => {
            const dayNum = i + 1
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`
            const isToday = dateStr === todayStr
            const isStart = periods.some((p) => p.start_date === dateStr)
            const isInSpan = periods.some((p) =>
              p.end_date ? dateStr >= p.start_date && dateStr <= p.end_date : p.start_date === dateStr
            )
            const pred = analytics?.prediction
            const isPredicted = Boolean(
              pred?.window_start_date && pred?.window_end_date &&
              dateStr >= pred.window_start_date && dateStr <= pred.window_end_date
            )

            return (
              <div
                key={dayNum}
                className={`h-14 sm:h-20 p-1.5 sm:p-2.5 rounded-[10px] flex flex-col justify-between text-[13px] transition-colors ${
                  isStart
                    ? 'bg-terracotta-500 text-white font-semibold'
                    : isInSpan
                    ? 'bg-terracotta-100 text-terracotta-800 font-medium'
                    : isPredicted
                    ? 'bg-cypress-50 border border-dashed border-cypress-300 text-cypress-800'
                    : isToday
                    ? 'bg-white border-2 border-cypress-600 text-parchment-900 font-semibold'
                    : 'bg-parchment-50/60 text-parchment-800 hover:bg-parchment-200/50'
                }`}
              >
                <span className="tabular-nums leading-none">{dayNum}</span>
                <span className="hidden sm:block text-[11px] truncate">
                  {isStart ? 'Day 1' : isInSpan ? 'Flow' : isPredicted ? 'Window' : isToday ? 'Today' : ''}
                </span>
              </div>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 border-t border-parchment-200 text-[12.5px] text-parchment-600">
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-[3px] bg-terracotta-500" /> Period start
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-[3px] bg-terracotta-100 border border-terracotta-200" /> Bleeding days
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-[3px] bg-cypress-50 border border-dashed border-cypress-300" /> Expected window
          </span>
        </div>
      </section>

      {/* Recorded History Table */}
      <section className="bg-white rounded-[16px] border border-parchment-300 shadow-surface p-5 sm:p-8 space-y-4">
        <div className="space-y-1">
          <h2 className="font-serif text-[21px] font-medium text-parchment-900">
            Recorded history
          </h2>
          <p className="text-[13px] text-parchment-600">
            Cycle lengths are calculated between consecutive start dates.
          </p>
        </div>

        {loading ? (
          <p className="py-8 text-center text-[13.5px] text-parchment-600">Loading history...</p>
        ) : periods.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13.5px]">
              <thead>
                <tr className="border-b border-parchment-300 text-[11px] font-semibold uppercase tracking-[0.06em] text-parchment-600">
                  <th className="py-3 pr-4">Start date</th>
                  <th className="py-3 px-4">End date</th>
                  <th className="py-3 px-4">Flow</th>
                  <th className="py-3 px-4">Spotting</th>
                  <th className="py-3 px-4">Notes</th>
                  <th className="py-3 pl-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-parchment-200">
                {periods.map((p) => (
                  <tr key={p.id} className="hover:bg-parchment-50">
                    <td className="py-3 pr-4 font-semibold text-parchment-900 tabular-nums whitespace-nowrap">{p.start_date}</td>
                    <td className="py-3 px-4 text-parchment-700 tabular-nums whitespace-nowrap">{p.end_date || '—'}</td>
                    <td className="py-3 px-4 capitalize text-parchment-800 whitespace-nowrap">{p.flow_intensity.replace('_', ' ')}</td>
                    <td className="py-3 px-4 whitespace-nowrap">{p.has_spotting ? 'Yes' : 'No'}</td>
                    <td className="py-3 px-4 text-parchment-600 max-w-xs truncate">{p.notes || '—'}</td>
                    <td className="py-3 pl-4 text-right whitespace-nowrap">
                      {confirmDeleteId === p.id ? (
                        <span className="inline-flex items-center gap-2 text-[12px]">
                          <button type="button" onClick={() => handleDelete(p.id)} className="font-semibold text-brick-700 hover:underline">
                            Confirm
                          </button>
                          <button type="button" onClick={() => setConfirmDeleteId(null)} className="text-parchment-600 hover:underline">
                            Cancel
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(p.id)}
                          aria-label="Delete period entry"
                          className="p-1.5 text-parchment-500 hover:text-brick-600 rounded-[6px] transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="py-10 text-center text-[14px] text-parchment-600">
            No periods recorded yet. Select &ldquo;Log period&rdquo; to add your first entry.
          </p>
        )}
      </section>

      {showLogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-parchment-900/40 backdrop-blur-[2px]">
          <div className="bg-white rounded-[16px] max-w-md w-full p-6 shadow-overlay border border-parchment-300">
            <div className="flex items-center justify-between pb-4 border-b border-parchment-200 mb-5">
              <h3 className="font-serif text-[22px] font-medium text-parchment-900">Record period dates</h3>
              <button type="button" onClick={() => setShowLogModal(false)} className="p-1.5 text-parchment-600 hover:text-parchment-900 rounded-[8px]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSavePeriod} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12.5px] font-semibold text-parchment-800 mb-1.5">Start date</label>
                  <input type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full min-h-[40px] shrink-0 text-[13.5px] px-3 py-2 border border-parchment-400 rounded-[8px] bg-parchment-50" />
                </div>
                <div>
                  <label className="block text-[12.5px] font-semibold text-parchment-800 mb-1.5">End date (optional)</label>
                  <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full min-h-[40px] shrink-0 text-[13.5px] px-3 py-2 border border-parchment-400 rounded-[8px] bg-parchment-50" />
                </div>
              </div>
              <div>
                <label className="block text-[12.5px] font-semibold text-parchment-800 mb-1.5">Flow intensity</label>
                <select value={flow} onChange={(e) => setFlow(e.target.value)} className="w-full min-h-[40px] text-[13.5px] px-3 py-2 border border-parchment-400 rounded-[8px] bg-white">
                  <option value="very_light">Very light</option>
                  <option value="light">Light</option>
                  <option value="medium">Medium</option>
                  <option value="heavy">Heavy</option>
                  <option value="very_heavy">Very heavy</option>
                </select>
              </div>
              <label className="flex items-center gap-2.5 text-[13.5px] text-parchment-700 cursor-pointer">
                <input type="checkbox" checked={spotting} onChange={(e) => setSpotting(e.target.checked)} className="w-4 h-4 rounded accent-cypress-600" />
                <span>Includes spotting</span>
              </label>
              <div>
                <label className="block text-[12.5px] font-semibold text-parchment-800 mb-1.5">Notes</label>
                <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full text-[13.5px] px-3 py-2 border border-parchment-400 rounded-[8px] bg-parchment-50" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowLogModal(false)} className="px-4 py-2 border border-parchment-300 rounded-[10px] text-[13px] font-semibold text-parchment-800 hover:bg-parchment-100">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-cypress-600 hover:bg-cypress-700 text-white rounded-[10px] text-[13px] font-semibold">Save entry</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
