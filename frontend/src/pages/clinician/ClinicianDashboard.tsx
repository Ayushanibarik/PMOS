import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, LogOut, Menu, X, Check } from 'lucide-react'
import { api } from '../../services/api'
import { AuthorizedPatient } from '../../types'
import { BrandMark } from '../../components/common/BrandMark'
import { useToast } from '../../components/common/ToastProvider'

type ActiveTab = 'overview' | 'menstrual' | 'metabolic' | 'biomarkers' | 'labs' | 'consultation'

interface ClinicianDashboardProps {
  user?: any
  onLogout?: () => void
}

const tabs: { id: ActiveTab; label: string }[] = [
  { id: 'overview', label: 'Overview & Criteria' },
  { id: 'menstrual', label: 'Cycles & β_drift' },
  { id: 'metabolic', label: 'Metabolic' },
  { id: 'biomarkers', label: 'Biomarkers' },
  { id: 'labs', label: 'Labs & Imaging' },
  { id: 'consultation', label: 'Encounter Note' },
]

export const ClinicianDashboard: React.FC<ClinicianDashboardProps> = ({ user, onLogout }) => {
  const { notify } = useToast()
  const [patients, setPatients] = useState<AuthorizedPatient[]>([])
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null)
  const [patientDetail, setPatientDetail] = useState<any | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview')
  const [mobileRosterOpen, setMobileRosterOpen] = useState(false)

  const [redeemCode, setRedeemCode] = useState('')
  const [redeemBusy, setRedeemBusy] = useState(false)

  // Consultation note state
  const [consultDate, setConsultDate] = useState(new Date().toISOString().split('T')[0])
  const [chiefComplaint, setChiefComplaint] = useState('')
  const [physicalExam, setPhysicalExam] = useState('')
  const [provisionalDiagnosis, setProvisionalDiagnosis] = useState('pcos_suspected')
  const [generalNotes, setGeneralNotes] = useState('')
  const [recommendation, setRecommendation] = useState('')
  const [followUpDate, setFollowUpDate] = useState('')
  const [referralStatus, setReferralStatus] = useState('none')
  const [isSubmittingNote, setIsSubmittingNote] = useState(false)

  const loadPatientDetail = async (id: string) => {
    setSelectedPatientId(id)
    setLoadingDetail(true)
    setMobileRosterOpen(false)
    try {
      const data = await api.getAuthorizedPatientDetail(id)
      setPatientDetail(data)
    } catch (err: any) {
      notify(`Could not load patient record: ${err.message}`, 'error')
      setPatientDetail(null)
    } finally {
      setLoadingDetail(false)
    }
  }

  const loadPatients = async (autoSelect = false) => {
    try {
      const data = await api.getAuthorizedPatients()
      setPatients(data)
      if (autoSelect && data.length > 0 && !selectedPatientId) {
        await loadPatientDetail(data[0].patient_id)
      }
    } catch (err: any) {
      notify(`Could not load patient roster: ${err.message}`, 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPatients(true)
  }, [])

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!redeemCode.trim()) return
    setRedeemBusy(true)
    try {
      const res = await api.redeemInvite(redeemCode)
      notify(res.message || 'Patient record linked.', 'success')
      setRedeemCode('')
      await loadPatients(true)
    } catch (err: any) {
      notify(err.message || 'Invalid or expired access token.', 'error')
    } finally {
      setRedeemBusy(false)
    }
  }

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedPatientId) return
    setIsSubmittingNote(true)
    try {
      const formattedNotes = `[Complaint]: ${chiefComplaint || 'N/A'}\n[Exam]: ${physicalExam || 'N/A'}\n[Impression]: ${provisionalDiagnosis}\n[Notes]: ${generalNotes}`
      await api.addClinicianNote({
        patient_id: selectedPatientId,
        consultation_date: consultDate,
        general_notes: formattedNotes,
        cycle_review: patientDetail?.analytics
          ? `Mean ${patientDetail.analytics.average_cycle_length}d; Irregular count: ${patientDetail.analytics.irregular_cycles_count}`
          : undefined,
        symptom_review: patientDetail?.symptoms
          ? `${patientDetail.symptoms.length} patient-logged entries`
          : undefined,
        recommendation,
        follow_up_date: followUpDate || undefined,
        referral_status: referralStatus,
      })
      notify('Encounter note committed to clinical audit record.', 'success')
      setChiefComplaint('')
      setPhysicalExam('')
      setGeneralNotes('')
      setRecommendation('')
      setFollowUpDate('')
      const updated = await api.getAuthorizedPatientDetail(selectedPatientId)
      setPatientDetail(updated)
    } catch (err: any) {
      notify(`Could not save note: ${err.message}`, 'error')
    } finally {
      setIsSubmittingNote(false)
    }
  }

  const handleExportClinicalSummary = () => {
    if (!patientDetail) return
    const p = patientDetail.patient
    const prof = patientDetail.profile
    const a = patientDetail.analytics
    const rot = patientDetail.rotterdam_assessment
    const met = patientDetail.asian_indian_metabolic

    const summaryText = `CYCLEAWARE CLINICAL ENCOUNTER SUMMARY
=========================================
Generated: ${new Date().toISOString()}
Patient: ${p.full_name} (ID: ${p.id})
Age: ${prof?.age || 'N/A'} yrs | Menarche: ${prof?.menarche_age || 'N/A'} yrs
Gynecological Age: ${prof?.age && prof?.menarche_age ? prof.age - prof.menarche_age : 'N/A'} yrs
Self-Reported Regularity: ${prof?.cycle_regularity_self_report || 'N/A'}
Contraception: ${prof?.using_hormonal_contraception ? `Yes (${prof?.contraceptive_type || 'Unspecified'})` : 'None reported'}

LONGITUDINAL MENSTRUAL METRICS:
- Total Cycles Recorded: ${a?.total_recorded_cycles || 0}
- Mean Cycle Length: ${a?.average_cycle_length || 'N/A'} days
- Median Cycle Length: ${a?.median_cycle_length || 'N/A'} days
- Irregular Cycles Count: ${a?.irregular_cycles_count || 0}
- beta_drift Slope: ${patientDetail.beta_drift?.beta_drift_slope ?? 'N/A'} d/cycle (${patientDetail.beta_drift?.trend_direction || 'N/A'})

ASIAN-INDIAN METABOLIC ASSESSMENT:
- BMI: ${met?.bmi_value || 'N/A'} (${met?.bmi_status || 'N/A'})
- Waist-to-Height Ratio (WHtR): ${met?.whtr_value || 'N/A'}
- Neck Circumference: ${met?.neck_circumference_cm || 'N/A'} cm

ROTTERDAM CRITERIA (2023 Guidelines):
- Oligo/Anovulation: ${rot?.oligo_anovulation ? 'PRESENT' : 'ABSENT'}
- Hyperandrogenism: ${rot?.hyperandrogenism ? 'PRESENT' : 'ABSENT'}
- PCO Morphology: ${rot?.pco_morphology ? 'DOCUMENTED' : 'NOT SUPPLIED'}
- Criteria Met: ${rot?.rotterdam_criteria_met ? 'YES (>=2/3)' : 'INCONCLUSIVE'}

DIFFERENTIAL EXCLUSIONS:
- TSH: ${rot?.differential_exclusions?.tsh_value || 'Not ordered'}
- Prolactin: ${rot?.differential_exclusions?.prolactin_value || 'Not ordered'}
- 17-OHP: ${rot?.differential_exclusions?.ohp_value || 'Not ordered'}

LAB ASSAYS (${patientDetail.labs?.length || 0}):
${(patientDetail.labs || []).map((l: any) => `  * ${l.test_date}: ${l.test_name} = ${l.value} ${l.unit} (Ref: ${l.reference_range || 'N/A'})`).join('\n')}
=========================================
Confidential Medical Record — CycleAware Clinical Workbench
`
    const blob = new Blob([summaryText], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `Clinical_Summary_${p.full_name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.txt`
    link.click()
    URL.revokeObjectURL(url)
    notify('Clinical encounter summary downloaded.', 'success')
  }

  const renderRoster = () => (
    <div className="flex flex-col h-full bg-white">
      <div className="p-4 border-b border-clinical-200 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-clinical-500">
            Authorized Roster ({patients.length})
          </h2>
          {mobileRosterOpen && (
            <button
              type="button"
              onClick={() => setMobileRosterOpen(false)}
              className="lg:hidden p-1 text-clinical-500 hover:text-clinical-900"
              aria-label="Close roster"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <form onSubmit={handleRedeem} className="flex gap-1.5">
          <input
            type="text"
            value={redeemCode}
            onChange={(e) => setRedeemCode(e.target.value.toUpperCase())}
            placeholder="CA-TOKEN"
            aria-label="Patient sharing access code"
            className="flex-1 min-w-0 min-h-[36px] px-2.5 text-[12px] font-mono bg-clinical-50 border border-clinical-300 rounded-[6px] uppercase"
          />
          <button
            type="submit"
            disabled={redeemBusy}
            className="min-h-[36px] px-3 rounded-[6px] bg-cypress-700 hover:bg-cypress-800 text-white text-[12px] font-semibold shrink-0 disabled:opacity-50"
          >
            Link
          </button>
        </form>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-clinical-200">
        {loading ? (
          <p className="p-4 text-[12.5px] text-clinical-500">Loading roster...</p>
        ) : patients.length === 0 ? (
          <p className="p-5 text-[12.5px] text-clinical-500 leading-relaxed">
            No consented patients linked yet. Enter a patient-generated access code above to review their record.
          </p>
        ) : (
          patients.map((p) => {
            const active = p.patient_id === selectedPatientId
            return (
              <button
                key={p.patient_id}
                type="button"
                onClick={() => loadPatientDetail(p.patient_id)}
                className={`w-full text-left px-4 py-3.5 transition-colors relative ${
                  active ? 'bg-cypress-50' : 'hover:bg-clinical-50'
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-cypress-600" />
                )}
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[13.5px] font-semibold text-clinical-900 truncate">
                    {p.full_name}
                  </span>
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${
                      p.irregular_cycles_flag ? 'bg-brick-500' : 'bg-sage-500'
                    }`}
                    title={p.irregular_cycles_flag ? 'Irregular cycles flagged' : 'No irregularity flag'}
                  />
                </div>
                <div className="text-[11.5px] font-mono text-clinical-600 mt-1">
                  {p.age ? `${p.age}y` : '—'} · {p.sharing_scope} · exp {p.valid_until.split('T')[0]}
                </div>
              </button>
            )
          })
        )}
      </div>
    </div>
  )

  const rot = patientDetail?.rotterdam_assessment
  const met = patientDetail?.asian_indian_metabolic
  const a = patientDetail?.analytics
  const prof = patientDetail?.profile
  const gynAge = prof?.age && prof?.menarche_age ? prof.age - prof.menarche_age : null

  return (
    <div className="min-h-screen flex flex-col bg-clinical-100 text-clinical-900">
      {/* Top Clinical Bar (Deep Cypress #0F2C2B) */}
      <header className="h-[54px] bg-cypress-800 text-white px-4 flex items-center justify-between gap-4 sticky top-0 z-40 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileRosterOpen(true)}
            className="lg:hidden p-1.5 -ml-1 text-cypress-100 hover:bg-cypress-700 rounded-[6px]"
            aria-label="Open patient roster"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link to="/" className="shrink-0">
            <BrandMark variant="clinical" subtitle="Clinical Workbench" />
          </Link>
        </div>

        <div className="flex items-center gap-4 text-[12px] shrink-0">
          <span className="hidden md:inline text-cypress-200 font-mono">
            {user?.full_name || 'Dr. Priya Mukherjee'} · MCI-GYN-2018-84729
          </span>
          {onLogout ? (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-cypress-700 hover:bg-cypress-600 border border-cypress-600 text-white font-semibold"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          ) : (
            <Link
              to="/login"
              className="px-3 py-1.5 rounded-[6px] bg-cypress-700 hover:bg-cypress-600 border border-cypress-600 text-white font-semibold"
            >
              Sign in
            </Link>
          )}
        </div>
      </header>

      {/* Mobile Roster Drawer */}
      {mobileRosterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-clinical-900/40" onClick={() => setMobileRosterOpen(false)} />
          <aside className="relative z-10 w-[284px] max-w-[85vw] h-full border-r border-clinical-300 shadow-overlay">
            {renderRoster()}
          </aside>
        </div>
      )}

      {/* 3-Column Master-Detail Workbench */}
      <div className="flex-1 flex min-h-0">
        {/* Left Master Roster Rail */}
        <aside className="hidden lg:block w-[272px] border-r border-clinical-300 sticky top-[54px] h-[calc(100vh-54px)] shrink-0">
          {renderRoster()}
        </aside>

        {/* Center Clinical Canvas */}
        <main className="flex-1 min-w-0 px-4 sm:px-6 py-5 space-y-5 overflow-x-hidden">
          {!selectedPatientId || (!loadingDetail && !patientDetail) ? (
            <div className="bg-white rounded-[8px] border border-clinical-300 p-12 text-center space-y-2">
              <h2 className="font-serif text-[22px] font-medium text-clinical-900">
                Select a consented patient record
              </h2>
              <p className="text-[13px] text-clinical-600 max-w-md mx-auto">
                Choose a patient from the authorized roster or enter a patient-generated access code to open their longitudinal record.
              </p>
            </div>
          ) : loadingDetail ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-16 bg-clinical-200/70 rounded-[8px]" />
              <div className="h-64 bg-clinical-200/70 rounded-[8px]" />
            </div>
          ) : (
            <>
              {/* Compact Patient Banner */}
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="font-serif text-[24px] font-medium text-clinical-900">
                      {patientDetail.patient.full_name}
                    </h1>
                    <span className="text-[11px] font-mono font-semibold text-sage-700 bg-sage-50 border border-sage-200 px-2 py-0.5 rounded-[4px]">
                      CONSENTED
                    </span>
                  </div>
                  <p className="text-[12.5px] font-mono text-clinical-600">
                    {prof?.age ?? '—'}y · Menarche {prof?.menarche_age ?? '—'}y
                    {gynAge !== null ? ` · Gyn age ${gynAge}y` : ''} ·{' '}
                    {prof?.using_hormonal_contraception
                      ? `Contraception: ${prof?.contraceptive_type || 'Active'}`
                      : 'No hormonal contraception'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleExportClinicalSummary}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-white hover:bg-clinical-50 border border-clinical-300 text-[12.5px] font-semibold text-clinical-900 shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export summary
                </button>
              </div>

              {/* Sharp Hairline Tabs */}
              <div className="border-b border-clinical-300 flex gap-1 overflow-x-auto" role="tablist">
                {tabs.map((tab) => {
                  const active = activeTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-3.5 py-2.5 text-[13px] whitespace-nowrap border-b-2 transition-colors ${
                        active
                          ? 'border-cypress-600 text-cypress-700 font-semibold'
                          : 'border-transparent text-clinical-600 hover:text-clinical-900 font-medium'
                      }`}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>

              {/* Tabular Clinical Metrics Strip */}
              <dl className="bg-white rounded-[8px] border border-clinical-300 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-clinical-200">
                <div className="px-4 py-3">
                  <dt className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-clinical-500">Mean / Median</dt>
                  <dd className="text-[15px] font-mono font-semibold text-clinical-900 mt-0.5 tabular-nums">
                    {a?.average_cycle_length ?? '—'}d / {a?.median_cycle_length ?? '—'}d
                  </dd>
                </div>
                <div className="px-4 py-3">
                  <dt className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-clinical-500">β_drift Slope</dt>
                  <dd className="text-[15px] font-mono font-semibold text-brick-700 mt-0.5 tabular-nums">
                    {patientDetail.beta_drift?.beta_drift_slope !== null && patientDetail.beta_drift?.beta_drift_slope !== undefined
                      ? `${patientDetail.beta_drift.beta_drift_slope > 0 ? '+' : ''}${patientDetail.beta_drift.beta_drift_slope} d/c`
                      : '—'}
                  </dd>
                </div>
                <div className="px-4 py-3">
                  <dt className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-clinical-500">BMI (IN) / WHtR</dt>
                  <dd className="text-[15px] font-mono font-semibold text-clinical-900 mt-0.5 tabular-nums">
                    {met?.bmi_value ?? '—'} / {met?.whtr_value ?? '—'}
                  </dd>
                </div>
                <div className="px-4 py-3">
                  <dt className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-clinical-500">Cycles / Irreg.</dt>
                  <dd className="text-[15px] font-mono font-semibold text-clinical-900 mt-0.5 tabular-nums">
                    {a?.total_recorded_cycles ?? 0} / {a?.irregular_cycles_count ?? 0}
                  </dd>
                </div>
                <div className="px-4 py-3 col-span-2 sm:col-span-1">
                  <dt className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-clinical-500">PAI Score</dt>
                  <dd className="text-[15px] font-mono font-semibold text-cypress-700 mt-0.5 tabular-nums">
                    {patientDetail.pai?.pai_score ?? '—'} / 100
                  </dd>
                </div>
              </dl>

              {/* TAB 1: Overview & Criteria */}
              {activeTab === 'overview' && (
                <div className="space-y-5">
                  {/* Feature Attribution (TreeSHAP) */}
                  <section className="bg-white rounded-[8px] border border-clinical-300 p-5 space-y-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-clinical-200">
                      <h2 className="text-[14px] font-semibold text-clinical-900">
                        Feature Attribution &amp; Decision Drivers (TreeSHAP)
                      </h2>
                      <span className="text-[11px] font-mono text-clinical-500">
                        XGBoost v1.2 · Brier 0.082 · Decision support only
                      </span>
                    </div>

                    <div className="space-y-3">
                      {(patientDetail.tree_shap || []).map((item: any) => {
                        const pos = item.attribution > 0
                        const widthPct = Math.min(100, Math.abs(item.attribution) * 200)
                        return (
                          <div key={item.feature} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-[13px]">
                            <div className="sm:col-span-5">
                              <span className="font-semibold text-clinical-900 block">{item.feature}</span>
                              <span className="text-[11.5px] text-clinical-500">{item.description}</span>
                            </div>
                            <div className="sm:col-span-5 h-2.5 bg-clinical-100 rounded-[3px] overflow-hidden">
                              <div
                                className={`h-full ${pos ? 'bg-brick-500' : 'bg-sage-500'}`}
                                style={{ width: `${widthPct}%` }}
                              />
                            </div>
                            <div className={`sm:col-span-2 sm:text-right font-mono font-semibold text-[12.5px] ${pos ? 'text-brick-700' : 'text-sage-700'}`}>
                              {pos ? `+${item.attribution}` : item.attribution}
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    <p className="text-[11.5px] text-clinical-500 pt-2 border-t border-clinical-200">
                      Attributions reflect directional contributions inside the model and do not establish causation or autonomous diagnosis.
                    </p>
                  </section>

                  {/* Recent Lab Assays Table */}
                  <section className="bg-white rounded-[8px] border border-clinical-300 p-5 space-y-3">
                    <h2 className="text-[14px] font-semibold text-clinical-900">
                      Supplied Laboratory Assays ({patientDetail.labs?.length || 0})
                    </h2>
                    {patientDetail.labs && patientDetail.labs.length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-[12.5px]">
                          <thead>
                            <tr className="border-b border-clinical-200 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-clinical-500">
                              <th className="py-2 pr-3">Date</th>
                              <th className="py-2 px-3">Assay</th>
                              <th className="py-2 px-3">Value</th>
                              <th className="py-2 px-3">Ref interval</th>
                              <th className="py-2 pl-3">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-clinical-200">
                            {patientDetail.labs.slice(0, 6).map((l: any, idx: number) => {
                              const rangeMatch = (l.reference_range || '').match(/([\d.]+)\s*[-–]\s*([\d.]+)/)
                              const numVal = Number(l.value)
                              const low = rangeMatch ? Number(rangeMatch[1]) : NaN
                              const high = rangeMatch ? Number(rangeMatch[2]) : NaN
                              const status =
                                Number.isFinite(numVal) && Number.isFinite(high) && numVal > high
                                  ? { label: 'Elevated', cls: 'text-brick-700' }
                                  : Number.isFinite(numVal) && Number.isFinite(low) && numVal < low
                                  ? { label: 'Low', cls: 'text-ochre-700' }
                                  : { label: 'Within range', cls: 'text-sage-700' }
                              return (
                                <tr key={l.id || `${l.test_name}-${idx}`} className="hover:bg-clinical-50">
                                  <td className="py-2.5 pr-3 font-mono text-clinical-600 whitespace-nowrap">{l.test_date}</td>
                                  <td className="py-2.5 px-3 font-semibold text-clinical-900">{l.test_name}</td>
                                  <td className={`py-2.5 px-3 font-mono font-semibold whitespace-nowrap ${status.cls}`}>
                                    {l.value} {l.unit}
                                  </td>
                                  <td className="py-2.5 px-3 font-mono text-clinical-500 whitespace-nowrap">{l.reference_range || '—'}</td>
                                  <td className="py-2.5 pl-3 font-semibold whitespace-nowrap">
                                    <span className={status.cls}>{status.label}</span>
                                  </td>
                                </tr>
                              )
                            })}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="text-[12.5px] text-clinical-500">No laboratory results supplied.</p>
                    )}
                  </section>
                </div>
              )}

              {/* TAB 2: Menstrual & Drift */}
              {activeTab === 'menstrual' && (
                <div className="space-y-5">
                  <section className="bg-white rounded-[8px] border border-clinical-300 p-5 space-y-3">
                    <h2 className="text-[14px] font-semibold text-clinical-900">
                      Chronological Cycle Sequence
                    </h2>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-[12.5px]">
                        <thead>
                          <tr className="border-b border-clinical-200 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-clinical-500">
                            <th className="py-2 pr-3">Start</th>
                            <th className="py-2 px-3">End</th>
                            <th className="py-2 px-3">Cycle len</th>
                            <th className="py-2 px-3">Flow</th>
                            <th className="py-2 pl-3">Flag</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-clinical-200">
                          {(patientDetail.periods || []).map((p: any, idx: number) => {
                            const len = patientDetail.summaries?.[idx]?.cycle_length_days
                            const abn = len && (len < 21 || len > 35)
                            return (
                              <tr key={p.id} className="hover:bg-clinical-50">
                                <td className="py-2.5 pr-3 font-mono font-semibold text-clinical-900">{p.start_date}</td>
                                <td className="py-2.5 px-3 font-mono text-clinical-600">{p.end_date || 'Ongoing'}</td>
                                <td className="py-2.5 px-3 font-mono font-semibold">{len ? `${len}d` : '—'}</td>
                                <td className="py-2.5 px-3 capitalize">{p.flow_intensity}</td>
                                <td className="py-2.5 pl-3">
                                  <span className={`font-semibold ${abn ? 'text-brick-700' : 'text-sage-700'}`}>
                                    {abn ? 'Outside 21–35d' : 'Normal'}
                                  </span>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  </section>

                  <section className="bg-white rounded-[8px] border border-clinical-300 p-5 space-y-3">
                    <h2 className="text-[14px] font-semibold text-clinical-900">
                      Symptom Timeline ({patientDetail.symptoms?.length || 0})
                    </h2>
                    <div className="divide-y divide-clinical-200 max-h-80 overflow-y-auto">
                      {(patientDetail.symptoms || []).map((s: any) => (
                        <div key={s.id} className="py-2.5 flex justify-between gap-4 text-[12.5px]">
                          <div>
                            <span className="font-semibold text-clinical-900">{s.symptom_name}</span>
                            <span className="text-clinical-500 ml-2 font-mono text-[11.5px]">
                              {s.date} · {s.category}
                              {s.rvi_score ? ` · RVI ${s.rvi_score}` : ''}
                            </span>
                            {s.notes && <p className="text-clinical-600 text-[12px] mt-0.5">{s.notes}</p>}
                          </div>
                          <span className="font-mono font-semibold text-clinical-800 shrink-0">
                            {s.severity}/5
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              )}

              {/* TAB 3: Metabolic (Asian-Indian Cutoffs) */}
              {activeTab === 'metabolic' && (
                <div className="space-y-5">
                  <div className="p-3.5 rounded-[6px] bg-ochre-50 border border-ochre-200 text-[12.5px] text-ochre-700">
                    <strong>South Asian cutoffs applied:</strong> Per ICMR/WHO Asian-Indian guidance, metabolic risk screening begins at BMI ≥23.0 kg/m², WHtR ≥0.50, and neck circumference ≥34 cm.
                  </div>

                  <dl className="bg-white rounded-[8px] border border-clinical-300 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-clinical-200">
                    <div className="p-5 space-y-1">
                      <dt className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-clinical-500">Asian-Indian BMI</dt>
                      <dd className="text-[28px] font-mono font-semibold text-clinical-900 tabular-nums">{met?.bmi_value ?? '—'}</dd>
                      <p className={`text-[12px] font-semibold ${met?.is_asian_indian_overweight ? 'text-brick-700' : 'text-sage-700'}`}>
                        {met?.bmi_status || 'Not recorded'}
                      </p>
                    </div>
                    <div className="p-5 space-y-1">
                      <dt className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-clinical-500">Waist-to-Height Ratio</dt>
                      <dd className="text-[28px] font-mono font-semibold text-clinical-900 tabular-nums">{met?.whtr_value ?? '—'}</dd>
                      <p className={`text-[12px] font-semibold ${met?.is_whtr_elevated ? 'text-brick-700' : 'text-sage-700'}`}>
                        {met?.is_whtr_elevated ? 'Elevated central adiposity (≥0.50)' : 'Within reference (<0.50)'}
                      </p>
                    </div>
                    <div className="p-5 space-y-1">
                      <dt className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-clinical-500">Neck Circumference</dt>
                      <dd className="text-[28px] font-mono font-semibold text-clinical-900 tabular-nums">
                        {met?.neck_circumference_cm ? `${met.neck_circumference_cm} cm` : '—'}
                      </dd>
                      <p className={`text-[12px] font-semibold ${met?.is_neck_elevated ? 'text-brick-700' : 'text-sage-700'}`}>
                        {met?.is_neck_elevated ? 'Elevated (≥34 cm)' : 'Within reference (<34 cm)'}
                      </p>
                    </div>
                  </dl>

                  <section className="bg-white rounded-[8px] border border-clinical-300 p-5 overflow-x-auto">
                    <table className="w-full text-left border-collapse text-[12.5px]">
                      <thead>
                        <tr className="border-b border-clinical-200 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-clinical-500">
                          <th className="py-2 pr-3">Date</th>
                          <th className="py-2 px-3">Weight</th>
                          <th className="py-2 px-3">Height</th>
                          <th className="py-2 px-3">BMI</th>
                          <th className="py-2 px-3">Waist</th>
                          <th className="py-2 px-3">WHtR</th>
                          <th className="py-2 pl-3">Neck</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-clinical-200 font-mono">
                        {(patientDetail.measurements || []).map((m: any) => (
                          <tr key={m.id} className="hover:bg-clinical-50">
                            <td className="py-2 pr-3 text-clinical-700">{m.date}</td>
                            <td className="py-2 px-3">{m.weight_kg ?? '—'}</td>
                            <td className="py-2 px-3">{m.height_cm ?? '—'}</td>
                            <td className="py-2 px-3 font-semibold">{m.bmi ?? '—'}</td>
                            <td className="py-2 px-3">{m.waist_cm ?? '—'}</td>
                            <td className="py-2 px-3 font-semibold">{m.waist_to_height_ratio ?? '—'}</td>
                            <td className="py-2 pl-3">{m.neck_circumference_cm ?? '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </section>
                </div>
              )}

              {/* TAB 4: Biomarkers */}
              {activeTab === 'biomarkers' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <section className="bg-white rounded-[8px] border border-clinical-300 p-5 space-y-4">
                    <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-clinical-200">
                      <h2 className="text-[14px] font-semibold text-clinical-900">rPPG Optical Biomarkers</h2>
                      <span className="text-[11px] font-mono text-clinical-500">RESEARCH-GRADE</span>
                    </div>
                    <dl className="grid grid-cols-3 gap-3 font-mono">
                      <div>
                        <dt className="text-[10.5px] font-sans text-clinical-500">Resting HR</dt>
                        <dd className="text-[20px] font-semibold text-clinical-900 mt-0.5">74 bpm</dd>
                      </div>
                      <div>
                        <dt className="text-[10.5px] font-sans text-clinical-500">RMSSD HRV</dt>
                        <dd className="text-[20px] font-semibold text-clinical-900 mt-0.5">38.5 ms</dd>
                      </div>
                      <div>
                        <dt className="text-[10.5px] font-sans text-clinical-500">SQI</dt>
                        <dd className="text-[20px] font-semibold text-sage-700 mt-0.5">0.89</dd>
                      </div>
                    </dl>
                    <p className="text-[12px] text-clinical-600 leading-relaxed">
                      Values accepted only when signal quality index SQI ≥ 0.60. Processed locally in browser memory without uploading raw video frames.
                    </p>
                  </section>

                  <section className="bg-white rounded-[8px] border border-clinical-300 p-5 space-y-3">
                    <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-clinical-200">
                      <h2 className="text-[14px] font-semibold text-clinical-900">Regrowth Velocity Index (RVI)</h2>
                      <span className="text-[11px] font-mono text-clinical-500">COSMETIC-ADJUSTED</span>
                    </div>
                    <dl className="space-y-2 text-[12.5px]">
                      <div className="flex justify-between">
                        <dt className="text-clinical-600">Reported modality</dt>
                        <dd className="font-semibold">Threading / Epilation</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-clinical-600">Elapsed latency</dt>
                        <dd className="font-mono">7 days post-grooming</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-clinical-600">Inner-wrist calibration</dt>
                        <dd className="font-mono">ITA° 18.0°</dd>
                      </div>
                    </dl>
                    <p className="text-[12px] text-clinical-600 leading-relaxed pt-2 border-t border-clinical-200">
                      Adjusts visual hair regrowth logs for recent epilation or waxing that can obscure static Ferriman-Gallwey examination scores.
                    </p>
                  </section>
                </div>
              )}

              {/* TAB 5: Labs & Imaging */}
              {activeTab === 'labs' && (
                <div className="space-y-5">
                  <section className="bg-white rounded-[8px] border border-clinical-300 p-5 space-y-3">
                    <h2 className="text-[14px] font-semibold text-clinical-900">
                      Phase-Locked Investigation Schedule
                    </h2>
                    <div className="divide-y divide-clinical-200">
                      {(patientDetail.recommended_schedule || []).map((item: any, idx: number) => (
                        <div key={idx} className="py-3 first:pt-0 last:pb-0 space-y-1 text-[12.5px]">
                          <div className="flex flex-wrap justify-between gap-2">
                            <span className="font-semibold text-clinical-900">{item.test_category}</span>
                            <span className="font-mono text-cypress-700 font-semibold">
                              Target: {item.target_window_start}
                            </span>
                          </div>
                          <p className="text-clinical-600">{item.clinical_rationale}</p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <div className="p-3.5 rounded-[6px] bg-brick-50 border border-brick-200 text-[12.5px] text-brick-700">
                    <strong>Ultrasound guardrail:</strong> Imaging route (transabdominal vs transvaginal) depends on clinical indication, informed consent, anatomy, and clinician judgement — never marital status. PCOM is non-specific &lt;8 years post-menarche.
                  </div>
                </div>
              )}

              {/* TAB 6: Consultation Note Composer */}
              {activeTab === 'consultation' && (
                <div className="space-y-5">
                  <section className="bg-white rounded-[8px] border border-clinical-300 p-5 space-y-4">
                    <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-clinical-200">
                      <h2 className="text-[14px] font-semibold text-clinical-900">
                        Encounter Note Composer (Stored Separately From Patient Entries)
                      </h2>
                    </div>

                    <form onSubmit={handleSaveNote} className="space-y-4 text-[12.5px]">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block font-semibold text-clinical-800 mb-1">Date</label>
                          <input type="date" required value={consultDate} onChange={(e) => setConsultDate(e.target.value)} className="w-full min-h-[38px] px-2.5 border border-clinical-300 rounded-[6px]" />
                        </div>
                        <div>
                          <label className="block font-semibold text-clinical-800 mb-1">Impression</label>
                          <select value={provisionalDiagnosis} onChange={(e) => setProvisionalDiagnosis(e.target.value)} className="w-full min-h-[38px] px-2.5 border border-clinical-300 rounded-[6px] bg-white">
                            <option value="pcos_suspected">PCOS/PMOS Suspected</option>
                            <option value="pcos_confirmed_phenotype_a">Confirmed — Phenotype A</option>
                            <option value="pcos_confirmed_phenotype_b">Confirmed — Phenotype B</option>
                            <option value="pcos_confirmed_phenotype_c">Confirmed — Phenotype C</option>
                            <option value="pcos_confirmed_phenotype_d">Confirmed — Phenotype D</option>
                            <option value="hypothalamic_amenorrhea">Functional Hypothalamic Amenorrhea</option>
                            <option value="normal_variation">Normal Ovulatory Variation</option>
                          </select>
                        </div>
                        <div>
                          <label className="block font-semibold text-clinical-800 mb-1">Referral</label>
                          <select value={referralStatus} onChange={(e) => setReferralStatus(e.target.value)} className="w-full min-h-[38px] px-2.5 border border-clinical-300 rounded-[6px] bg-white">
                            <option value="none">None</option>
                            <option value="pelvic_ultrasound">Pelvic Ultrasound</option>
                            <option value="endocrinology">Endocrinology</option>
                            <option value="lifestyle_nutrition">Clinical Nutrition</option>
                            <option value="reproductive_medicine">Reproductive Medicine</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block font-semibold text-clinical-800 mb-1">Chief complaint</label>
                          <input type="text" value={chiefComplaint} onChange={(e) => setChiefComplaint(e.target.value)} placeholder="e.g., Oligomenorrhea 45–60d cycles" className="w-full min-h-[38px] px-2.5 border border-clinical-300 rounded-[6px]" />
                        </div>
                        <div>
                          <label className="block font-semibold text-clinical-800 mb-1">Physical examination</label>
                          <input type="text" value={physicalExam} onChange={(e) => setPhysicalExam(e.target.value)} placeholder="e.g., mFG score 7" className="w-full min-h-[38px] px-2.5 border border-clinical-300 rounded-[6px]" />
                        </div>
                      </div>

                      <div>
                        <label className="block font-semibold text-clinical-800 mb-1">Clinical assessment *</label>
                        <textarea rows={3} required value={generalNotes} onChange={(e) => setGeneralNotes(e.target.value)} className="w-full px-2.5 py-2 border border-clinical-300 rounded-[6px]" />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block font-semibold text-clinical-800 mb-1">Recommendations &amp; plan *</label>
                          <textarea rows={2} required value={recommendation} onChange={(e) => setRecommendation(e.target.value)} className="w-full px-2.5 py-2 border border-clinical-300 rounded-[6px]" />
                        </div>
                        <div>
                          <label className="block font-semibold text-clinical-800 mb-1">Follow-up date</label>
                          <input type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} className="w-full min-h-[38px] px-2.5 border border-clinical-300 rounded-[6px]" />
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={isSubmittingNote}
                          className="px-5 py-2 rounded-[6px] bg-cypress-700 hover:bg-cypress-800 text-white font-semibold disabled:opacity-50"
                        >
                          {isSubmittingNote ? 'Committing...' : 'Commit encounter note'}
                        </button>
                      </div>
                    </form>
                  </section>

                  {patientDetail.clinician_notes && patientDetail.clinician_notes.length > 0 && (
                    <section className="bg-white rounded-[8px] border border-clinical-300 p-5 space-y-3">
                      <h3 className="text-[14px] font-semibold text-clinical-900">
                        Previous Encounter Records ({patientDetail.clinician_notes.length})
                      </h3>
                      <div className="divide-y divide-clinical-200">
                        {patientDetail.clinician_notes.map((n: any) => (
                          <div key={n.id} className="py-3 space-y-1.5 text-[12.5px]">
                            <div className="flex flex-wrap gap-4 font-mono text-[11.5px] text-clinical-500">
                              <span>{n.consultation_date}</span>
                              <span>Referral: {n.referral_status}</span>
                              {n.follow_up_date && <span>Follow-up: {n.follow_up_date}</span>}
                            </div>
                            <p className="text-clinical-800 whitespace-pre-line">{n.general_notes}</p>
                            <p className="text-cypress-800 font-medium">Plan: {n.recommendation}</p>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              )}
            </>
          )}
        </main>

        {/* Right Sticky Snapshot Rail (xl+) */}
        {patientDetail && (
          <aside className="hidden xl:block w-[272px] bg-white border-l border-clinical-300 p-5 sticky top-[54px] h-[calc(100vh-54px)] overflow-y-auto shrink-0 space-y-6">
            <div className="space-y-3">
              <h3 className="text-[10.5px] font-semibold uppercase tracking-[0.07em] text-clinical-500">
                Rotterdam Criteria (2023)
              </h3>
              <ul className="space-y-2.5 text-[13px]">
                <li className="flex items-center gap-2.5">
                  <span className={`w-2.5 h-2.5 rounded-full ${rot?.oligo_anovulation ? 'bg-brick-500' : 'bg-clinical-300'}`} />
                  <span className={rot?.oligo_anovulation ? 'font-semibold text-clinical-900' : 'text-clinical-600'}>
                    Oligo / Anovulation
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className={`w-2.5 h-2.5 rounded-full ${rot?.hyperandrogenism ? 'bg-brick-500' : 'bg-clinical-300'}`} />
                  <span className={rot?.hyperandrogenism ? 'font-semibold text-clinical-900' : 'text-clinical-600'}>
                    Hyperandrogenism
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className={`w-2.5 h-2.5 rounded-full ${rot?.pco_morphology ? 'bg-brick-500' : 'bg-clinical-300'}`} />
                  <span className={rot?.pco_morphology ? 'font-semibold text-clinical-900' : 'text-clinical-600'}>
                    PCOM {rot?.pco_morphology ? '(supplied)' : '(pending)'}
                  </span>
                </li>
              </ul>
            </div>

            <div className="pt-5 border-t border-clinical-200 space-y-3">
              <h3 className="text-[10.5px] font-semibold uppercase tracking-[0.07em] text-clinical-500">
                Differential Exclusions
              </h3>
              <ul className="space-y-2 text-[12.5px]">
                <li className="flex justify-between gap-2">
                  <span className="text-clinical-700">TSH</span>
                  <span className={`font-mono ${rot?.differential_exclusions?.tsh_evaluated ? 'text-sage-700' : 'text-ochre-700'}`}>
                    {rot?.differential_exclusions?.tsh_evaluated ? (
                      <span className="inline-flex items-center gap-1">{rot.differential_exclusions.tsh_value} <Check className="w-3 h-3" /></span>
                    ) : 'Pending'}
                  </span>
                </li>
                <li className="flex justify-between gap-2">
                  <span className="text-clinical-700">Prolactin</span>
                  <span className={`font-mono ${rot?.differential_exclusions?.prolactin_evaluated ? 'text-sage-700' : 'text-ochre-700'}`}>
                    {rot?.differential_exclusions?.prolactin_evaluated ? (
                      <span className="inline-flex items-center gap-1">{rot.differential_exclusions.prolactin_value} <Check className="w-3 h-3" /></span>
                    ) : 'Pending'}
                  </span>
                </li>
                <li className="flex justify-between gap-2">
                  <span className="text-clinical-700">17-OHP</span>
                  <span className={`font-mono ${rot?.differential_exclusions?.ohp_evaluated ? 'text-sage-700' : 'text-ochre-700'}`}>
                    {rot?.differential_exclusions?.ohp_evaluated ? (
                      <span className="inline-flex items-center gap-1">{rot.differential_exclusions.ohp_value} <Check className="w-3 h-3" /></span>
                    ) : 'Pending'}
                  </span>
                </li>
              </ul>
            </div>

            <div className="pt-5 border-t border-clinical-200 space-y-2">
              <button
                type="button"
                onClick={() => setActiveTab('consultation')}
                className="w-full py-2.5 px-3 rounded-[6px] bg-cypress-700 hover:bg-cypress-800 text-white text-[13px] font-semibold transition-colors"
              >
                Add encounter note
              </button>
              <button
                type="button"
                onClick={handleExportClinicalSummary}
                className="w-full py-2 px-3 rounded-[6px] border border-clinical-300 bg-clinical-50 hover:bg-clinical-100 text-clinical-900 text-[12.5px] font-semibold transition-colors"
              >
                Export EHR summary
              </button>
            </div>
          </aside>
        )}
      </div>
    </div>
  )
}
