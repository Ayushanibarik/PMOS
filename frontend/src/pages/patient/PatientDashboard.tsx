import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, FileText, Share2 } from 'lucide-react'
import { api } from '../../services/api'
import { CycleAnalytics, SymptomTrendItem, ObservationSummary } from '../../types'
import { CrisisSupportBanner } from '../../components/common/CrisisSupportBanner'
import { CycleArcRing } from '../../components/common/CycleArcRing'
import { CycleCadenceChart } from '../../components/common/CycleCadenceChart'
import { PatternAlignmentCard } from '../../components/dashboard/PatternAlignmentCard'
import { PhaseCheckinWidget } from '../../components/dashboard/PhaseCheckinWidget'

export const PatientDashboard: React.FC = () => {
  const [analytics, setAnalytics] = useState<CycleAnalytics | null>(null)
  const [symptomTrends, setSymptomTrends] = useState<SymptomTrendItem[]>([])
  const [observations, setObservations] = useState<ObservationSummary | null>(null)
  const [userName, setUserName] = useState<string>('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    try {
      const raw = localStorage.getItem('cycleaware_user')
      if (raw) {
        const parsed = JSON.parse(raw)
        setUserName((parsed.full_name || '').split(' ')[0])
      }
    } catch {
      // ignore malformed local cache
    }

    async function loadDashboardData() {
      try {
        const [aData, sData, oData] = await Promise.all([
          api.getCycleAnalytics(),
          api.getSymptomTrends(),
          api.getObservations(),
        ])
        setAnalytics(aData)
        setSymptomTrends(sData)
        setObservations(oData)
      } catch (err) {
        console.error('Failed to load dashboard:', err)
      } finally {
        setLoading(false)
      }
    }
    loadDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-[220px] rounded-[16px] bg-parchment-200/70" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 h-[280px] rounded-[16px] bg-parchment-200/70" />
          <div className="lg:col-span-4 h-[280px] rounded-[16px] bg-parchment-200/70" />
        </div>
      </div>
    )
  }

  // Determine current cycle day from the newest recorded period start date (prefer API's value if available)
  const sortedStarts = (analytics?.cycle_history || [])
    .map((c) => c.cycle_end_date || c.cycle_start_date)
    .filter(Boolean)
    .sort()
  const latestStart = sortedStarts.length > 0 ? sortedStarts[sortedStarts.length - 1] : null
  const currentCycleDay = latestStart
    ? Math.max(1, Math.floor((Date.now() - new Date(latestStart).getTime()) / (1000 * 60 * 60 * 24)) + 1)
    : null

  const cadencePoints = (analytics?.cycle_history || [])
    .slice(0, 6)
    .reverse()
    .map((c, i) => ({
      label: `C${i + 1}`,
      days: c.cycle_length_days,
      irregular: c.is_irregular_by_guideline,
    }))

  const irregularCount = analytics?.irregular_cycles_count || 0
  const totalCycles = analytics?.total_recorded_cycles || 0

  const headlineCopy =
    totalCycles === 0
      ? 'Your personal cycle record is ready.'
      : irregularCount > 0
      ? 'Some of your cycles have been longer or more varied lately.'
      : 'Your recent cycles look steady and consistent.'

  const subCopy =
    totalCycles === 0
      ? 'Start by recording your most recent period dates. Over time, CycleAware summarizes patterns in calm, plain language.'
      : irregularCount > 0
      ? `${irregularCount} of your ${totalCycles} recorded cycles fell outside the typical 21–35 day window. This app does not diagnose — consider sharing this summary at your next checkup.`
      : 'Continue logging cycles and symptoms so your longitudinal history stays accurate for future visits.'

  const paiScore = observations?.pattern_alignment_index?.pai_score
  const statusLabel =
    totalCycles === 0
      ? { text: 'Gathering history', dot: 'bg-parchment-400', fg: 'text-parchment-700' }
      : paiScore !== undefined && paiScore >= 65
      ? { text: 'Worth discussing', dot: 'bg-ochre-500', fg: 'text-ochre-700' }
      : paiScore !== undefined && paiScore >= 35
      ? { text: 'Mild overlap', dot: 'bg-ochre-500', fg: 'text-ochre-700' }
      : { text: 'Typical rhythm', dot: 'bg-sage-500', fg: 'text-sage-700' }

  return (
    <div className="space-y-6">
      {/* Hero Focal Card: Cycle Arc Ring + Calm Plain-Language Greeting */}
      <section className="bg-white rounded-[16px] border border-parchment-300 shadow-surface p-6 sm:p-8 flex flex-col md:flex-row items-center md:items-start gap-7">
        <CycleArcRing
          currentDay={currentCycleDay}
          expectedLength={analytics?.median_cycle_length || analytics?.average_cycle_length || 30}
        />

        <div className="flex-1 min-w-0 space-y-4 text-center md:text-left">
          <div className="space-y-1.5">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.09em] text-cypress-600">
              {userName ? `Welcome back, ${userName}` : 'Your health overview'}
            </p>
            <h1 className="font-serif text-[26px] sm:text-[32px] leading-[1.18] font-medium text-parchment-900">
              {headlineCopy}
            </h1>
            <p className="text-[14.5px] text-parchment-700 leading-relaxed max-w-2xl">
              {subCopy}
            </p>
          </div>

          {/* Inline Hairline Summary Strip (Replaces 4 identical boxes) */}
          <dl className="pt-4 border-t border-parchment-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-left">
            <div>
              <dt className="text-[12px] text-parchment-600">Recorded cycles</dt>
              <dd className="text-[16px] font-semibold text-parchment-900 tabular-nums mt-0.5">
                {totalCycles} {totalCycles === 1 ? 'cycle' : 'cycles'}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-parchment-600">Typical length</dt>
              <dd className="text-[16px] font-semibold text-parchment-900 tabular-nums mt-0.5">
                {analytics?.average_cycle_length ? `${analytics.average_cycle_length}d` : '—'}
                {analytics?.median_cycle_length ? (
                  <span className="text-[12.5px] font-normal text-parchment-600 ml-1">
                    (med {analytics.median_cycle_length}d)
                  </span>
                ) : null}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-parchment-600">Next window</dt>
              <dd className="text-[16px] font-semibold text-cypress-700 tabular-nums mt-0.5">
                {analytics?.prediction?.window_start_date
                  ? `${analytics.prediction.window_start_date.slice(5)} – ${analytics.prediction.window_end_date?.slice(5)}`
                  : 'Needs 3 cycles'}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-parchment-600">Pattern summary</dt>
              <dd className={`inline-flex items-center gap-1.5 text-[15px] font-semibold mt-0.5 ${statusLabel.fg}`}>
                <span className={`w-2 h-2 rounded-full ${statusLabel.dot}`} />
                {statusLabel.text}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Main Grid: Cycle Cadence Curve + Check-in & Share Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-[16px] border border-parchment-300 shadow-surface p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="font-serif text-[21px] font-medium text-parchment-900">
                Cycle rhythm over time
              </h2>
              <p className="text-[13px] text-parchment-600 mt-0.5">
                Shaded band marks the typical 21–35 day reference range for adults.
              </p>
            </div>
            <Link to="/app/cycles" className="text-[13px] font-semibold text-cypress-600 hover:underline whitespace-nowrap">
              Open calendar &rarr;
            </Link>
          </div>

          <CycleCadenceChart points={cadencePoints} height={220} />

          {analytics?.guideline_status && (
            <p className="pt-3 border-t border-parchment-200 text-[13px] text-parchment-700">
              <strong className="text-parchment-900">Summary note:</strong> {analytics.guideline_status}
            </p>
          )}
        </div>

        <div className="lg:col-span-4 space-y-5 flex flex-col">
          <PhaseCheckinWidget />

          <div className="bg-white rounded-[16px] border border-parchment-300 shadow-surface p-6 space-y-4 flex-1 flex flex-col justify-between">
            <div className="space-y-2">
              <h3 className="font-serif text-[19px] font-medium text-parchment-900">
                Share with your doctor
              </h3>
              <p className="text-[13.5px] text-parchment-700 leading-relaxed">
                Download a clean clinical summary or grant temporary read-only access for your next appointment.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <a
                href="/api/v1/reports/download/pdf"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[9px] bg-cypress-600 hover:bg-cypress-700 text-white text-[13px] font-semibold transition-colors"
              >
                <FileText className="w-3.5 h-3.5" />
                Export PDF
              </a>
              <Link
                to="/app/sharing"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[9px] border border-parchment-300 bg-parchment-50 hover:bg-parchment-200 text-parchment-900 text-[13px] font-semibold transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                Manage access
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Properly Wired Plain-Language Pattern Overview (Fixes missing prop bug!) */}
      <PatternAlignmentCard pai={observations?.pattern_alignment_index} />

      {/* Recent Symptoms & Observations Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white rounded-[16px] border border-parchment-300 shadow-surface p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-[20px] font-medium text-parchment-900">
              Recent observations
            </h2>
            <Link to="/app/observations" className="text-[13px] font-semibold text-cypress-600 hover:underline">
              View all <ArrowRight className="w-3.5 h-3.5 inline" />
            </Link>
          </div>
          {observations?.observations && observations.observations.length > 0 ? (
            <ul className="divide-y divide-parchment-200">
              {observations.observations.slice(0, 3).map((obs) => (
                <li key={obs.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                  <p className="text-[14px] font-semibold text-parchment-900">{obs.title}</p>
                  <p className="text-[13px] text-parchment-700 leading-relaxed">{obs.description}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-[13.5px] text-parchment-600">
              No notable pattern observations right now.
            </p>
          )}
        </div>

        <div className="lg:col-span-6 bg-white rounded-[16px] border border-parchment-300 shadow-surface p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-[20px] font-medium text-parchment-900">
              Frequently logged symptoms
            </h2>
            <Link to="/app/symptoms" className="text-[13px] font-semibold text-cypress-600 hover:underline">
              Open journal <ArrowRight className="w-3.5 h-3.5 inline" />
            </Link>
          </div>
          {symptomTrends.length > 0 ? (
            <ul className="divide-y divide-parchment-200">
              {symptomTrends.slice(0, 4).map((trend, i) => (
                <li key={i} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-parchment-900 truncate">
                      {trend.symptom_name}
                    </p>
                    <p className="text-[12.5px] text-parchment-600 capitalize">
                      {trend.category} · Avg severity {trend.average_severity} / 5
                    </p>
                  </div>
                  <span className="text-[12.5px] font-semibold text-terracotta-700 bg-terracotta-50 px-2.5 py-1 rounded-full tabular-nums shrink-0">
                    {trend.frequency_count}×
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-[13.5px] text-parchment-600">
              No symptoms logged yet. Record entries in your journal to spot patterns.
            </p>
          )}
        </div>
      </div>

      {/* Calm, Accessible Emotional Support Footer Strip */}
      <CrisisSupportBanner />
    </div>
  )
}
