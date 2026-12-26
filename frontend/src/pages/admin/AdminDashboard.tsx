import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { LogOut, Play } from 'lucide-react'
import { api } from '../../services/api'
import { BrandMark } from '../../components/common/BrandMark'
import { useToast } from '../../components/common/ToastProvider'

interface AdminDashboardProps {
  user?: any
  onLogout?: () => void
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ user, onLogout }) => {
  const { notify } = useToast()
  const [health, setHealth] = useState<any | null>(null)
  const [auditEvents, setAuditEvents] = useState<any[]>([])
  const [models, setModels] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [infAge, setInfAge] = useState(26)
  const [infCycleLen, setInfCycleLen] = useState(42)
  const [infCycleStd, setInfCycleStd] = useState(8.5)
  const [infHirsutism, setInfHirsutism] = useState(3)
  const [inferenceResult, setInferenceResult] = useState<any | null>(null)
  const [isInferring, setIsInferring] = useState(false)

  useEffect(() => {
    async function loadAdminData() {
      try {
        const [hData, aData, mData] = await Promise.all([
          api.getSystemHealth(),
          api.getAdminAuditEvents(),
          api.getModelRegistry(),
        ])
        setHealth(hData)
        setAuditEvents(aData)
        setModels(mData.models || [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    loadAdminData()
  }, [])

  const handleRunInference = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsInferring(true)
    try {
      const res = await api.runExperimentalInference({
        age: infAge,
        years_post_menarche: Math.max(0, infAge - 13),
        mean_cycle_length: infCycleLen,
        cycle_length_std: infCycleStd,
        skipped_cycles_per_year: 3,
        hirsutism_score: infHirsutism,
        acne_severity: 3,
        hair_thinning_severity: 2,
        bmi: 24.5,
        waist_cm: 84,
        fasting_glucose: 98.0,
      })
      setInferenceResult(res)
      notify('Evaluation completed.', 'success')
    } catch (err: any) {
      notify(`Evaluation failed: ${err.message}`, 'error')
    } finally {
      setIsInferring(false)
    }
  }

  return (
    <div className="min-h-screen bg-clinical-100 text-clinical-900">
      {/* Governance Header */}
      <header className="h-[56px] bg-cypress-800 text-white px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
        <Link to="/" className="shrink-0">
          <BrandMark variant="clinical" subtitle="Administration & Governance" />
        </Link>
        <div className="flex items-center gap-4 text-[12.5px]">
          <span className="hidden sm:inline text-cypress-200">
            {user?.full_name || 'Administrator'}
          </span>
          <span className="inline-flex items-center gap-1.5 text-sage-200 font-medium">
            <span className="w-2 h-2 rounded-full bg-sage-400" />
            Healthy
          </span>
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-cypress-700 hover:bg-cypress-600 border border-cypress-600 text-white text-[12px] font-semibold"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-7 space-y-6">
        <div>
          <h1 className="font-serif text-[26px] font-medium text-clinical-900">
            Platform Operations &amp; Model Registry
          </h1>
          <p className="text-[13px] text-clinical-600">
            System metrics, research model cards, and append-only audit logs. Administrators do not receive unrestricted access to personal clinical notes.
          </p>
        </div>

        {/* Flat Hairline Metrics Strip */}
        <dl className="bg-white rounded-[8px] border border-clinical-300 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-clinical-200">
          <div className="p-5">
            <dt className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-clinical-500">Registered users</dt>
            <dd className="text-[24px] font-mono font-semibold text-clinical-900 mt-1 tabular-nums">
              {health?.statistics?.total_registered_users ?? '—'}
            </dd>
          </div>
          <div className="p-5">
            <dt className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-clinical-500">Cycle entries</dt>
            <dd className="text-[24px] font-mono font-semibold text-clinical-900 mt-1 tabular-nums">
              {health?.statistics?.total_menstrual_records ?? '—'}
            </dd>
          </div>
          <div className="p-5">
            <dt className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-clinical-500">Primary term</dt>
            <dd className="text-[24px] font-mono font-semibold text-clinical-900 mt-1">
              {health?.primary_terminology || 'PMOS'}
            </dd>
          </div>
          <div className="p-5">
            <dt className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-clinical-500">Autonomous diagnosis</dt>
            <dd className="text-[14px] font-semibold text-brick-700 mt-2">
              Disabled by policy
            </dd>
          </div>
        </dl>

        {/* Model Registry */}
        <section className="bg-white rounded-[8px] border border-clinical-300 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-clinical-200">
            <h2 className="text-[16px] font-semibold text-clinical-900">
              Model Registry &amp; Validation Cards
            </h2>
            <span className="text-[11px] font-mono font-semibold text-ochre-700 bg-ochre-50 px-2.5 py-1 rounded-[4px] border border-ochre-200">
              RESEARCH ONLY
            </span>
          </div>

          {loading ? (
            <p className="text-[13px] text-clinical-500">Loading registry...</p>
          ) : models.length === 0 ? (
            <p className="text-[13px] text-clinical-500">No models registered.</p>
          ) : (
            models.map((m) => (
              <div key={m.model_id} className="space-y-4 pb-5 border-b border-clinical-200 last:border-b-0 last:pb-0 text-[13px]">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <span className="font-semibold text-clinical-900 text-[15px]">{m.model_name}</span>
                    <span className="font-mono text-[11.5px] text-clinical-500 ml-2">
                      {m.model_id} · v{m.version} · {m.algorithm}
                    </span>
                  </div>
                </div>

                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3 border-y border-clinical-200">
                  <div>
                    <dt className="text-[11px] text-clinical-500">ROC-AUC (5-fold)</dt>
                    <dd className="font-mono font-semibold text-clinical-900 text-[15px]">{m.metrics?.roc_auc_mean}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-clinical-500">Sensitivity</dt>
                    <dd className="font-mono font-semibold text-clinical-900 text-[15px]">{m.metrics?.sensitivity_recall_mean}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-clinical-500">Specificity</dt>
                    <dd className="font-mono font-semibold text-clinical-900 text-[15px]">{m.metrics?.specificity_mean}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-clinical-500">Brier loss</dt>
                    <dd className="font-mono font-semibold text-clinical-900 text-[15px]">{m.metrics?.brier_score_loss_mean}</dd>
                  </div>
                </dl>

                {m.known_limitations && (
                  <p className="text-[12.5px] text-clinical-600 leading-relaxed">
                    <strong className="text-clinical-900">Limitations:</strong> {m.known_limitations.join(' ')}
                  </p>
                )}
              </div>
            ))
          )}

          {/* Research Playground */}
          <form onSubmit={handleRunInference} className="pt-4 border-t border-clinical-200 space-y-4">
            <h3 className="text-[14px] font-semibold text-clinical-900">
              Research Evaluation Sandbox
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[12.5px]">
              <div>
                <label className="block text-clinical-600 font-medium mb-1">Age</label>
                <input type="number" value={infAge} onChange={(e) => setInfAge(Number(e.target.value))} className="w-full min-h-[38px] px-2.5 border border-clinical-300 rounded-[6px] font-mono" />
              </div>
              <div>
                <label className="block text-clinical-600 font-medium mb-1">Mean cycle (d)</label>
                <input type="number" value={infCycleLen} onChange={(e) => setInfCycleLen(Number(e.target.value))} className="w-full min-h-[38px] px-2.5 border border-clinical-300 rounded-[6px] font-mono" />
              </div>
              <div>
                <label className="block text-clinical-600 font-medium mb-1">Cycle SD (d)</label>
                <input type="number" step="0.1" value={infCycleStd} onChange={(e) => setInfCycleStd(Number(e.target.value))} className="w-full min-h-[38px] px-2.5 border border-clinical-300 rounded-[6px] font-mono" />
              </div>
              <div>
                <label className="block text-clinical-600 font-medium mb-1">Hirsutism (0–5)</label>
                <input type="number" value={infHirsutism} onChange={(e) => setInfHirsutism(Number(e.target.value))} className="w-full min-h-[38px] px-2.5 border border-clinical-300 rounded-[6px] font-mono" />
              </div>
            </div>
            <button
              type="submit"
              disabled={isInferring}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] bg-cypress-700 hover:bg-cypress-800 text-white text-[13px] font-semibold disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5" />
              {isInferring ? 'Evaluating...' : 'Run research evaluation'}
            </button>

            {inferenceResult && (
              <div className="p-4 rounded-[6px] bg-clinical-50 border border-clinical-200 text-[12.5px] space-y-2">
                <div className="flex flex-wrap justify-between gap-2 font-mono">
                  <strong className="text-clinical-900">Score: {inferenceResult.experimental_score}</strong>
                  <span className="text-clinical-600">{inferenceResult.score_interpretation}</span>
                </div>
                <p className="text-brick-700 text-[12px]">{inferenceResult.disclaimer_banner}</p>
              </div>
            )}
          </form>
        </section>

        {/* Audit Events Table */}
        <section className="bg-white rounded-[8px] border border-clinical-300 p-6 space-y-4">
          <h2 className="text-[16px] font-semibold text-clinical-900">
            Security &amp; Consent Audit Log
          </h2>
          {auditEvents.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[12.5px]">
                <thead>
                  <tr className="border-b border-clinical-200 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-clinical-500">
                    <th className="py-2.5 pr-4">Timestamp</th>
                    <th className="py-2.5 px-4">Event</th>
                    <th className="py-2.5 px-4">Resource</th>
                    <th className="py-2.5 pl-4">Actor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-clinical-200">
                  {auditEvents.slice(0, 15).map((ev) => (
                    <tr key={ev.id} className="hover:bg-clinical-50">
                      <td className="py-2.5 pr-4 font-mono text-clinical-600 whitespace-nowrap">{ev.timestamp}</td>
                      <td className="py-2.5 px-4 font-semibold text-clinical-900 whitespace-nowrap">{ev.event_type}</td>
                      <td className="py-2.5 px-4 text-clinical-700 whitespace-nowrap">{ev.resource_type || '—'}</td>
                      <td className="py-2.5 pl-4 font-mono text-clinical-500 whitespace-nowrap">{ev.actor_id?.slice(0, 8)}...</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="py-6 text-[13px] text-clinical-500">No audit events recorded yet.</p>
          )}
        </section>
      </main>
    </div>
  )
}
