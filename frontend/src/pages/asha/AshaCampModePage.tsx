import React, { useState, useEffect } from 'react'
import { Wifi, WifiOff, Plus, RefreshCw, X } from 'lucide-react'
import { api } from '../../services/api'
import { AshaCampIntake } from '../../types'
import { useToast } from '../../components/common/ToastProvider'

export const AshaCampModePage: React.FC = () => {
  const { notify } = useToast()
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const [records, setRecords] = useState<AshaCampIntake[]>([])
  const [offlineQueue, setOfflineQueue] = useState<any[]>([])
  const [showModal, setShowModal] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)

  const [location, setLocation] = useState('Rampur Gram Panchayat Sub-Centre')
  const [campDate, setCampDate] = useState(new Date().toISOString().split('T')[0])
  const [age, setAge] = useState<number | ''>(21)
  const [menarcheAge, setMenarcheAge] = useState<number | ''>(13)
  const [regularity, setRegularity] = useState('irregular')
  const [symptoms, setSymptoms] = useState<string[]>(['irregular_cycles'])
  const [waist, setWaist] = useState<number | ''>(82)
  const [height, setHeight] = useState<number | ''>(156)
  const [weight, setWeight] = useState<number | ''>(60)

  const loadRecords = async () => {
    try {
      const data = await api.listAshaCampRecords()
      setRecords(data)
    } catch (err) {
      console.warn('Could not fetch camp records:', err)
    }
  }

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    const queued = localStorage.getItem('cycleaware_offline_camp_queue')
    if (queued) {
      try {
        setOfflineQueue(JSON.parse(queued))
      } catch {
        // ignore corrupted queue
      }
    }

    loadRecords()
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  const toggleSymptom = (code: string) => {
    setSymptoms((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    )
  }

  const handleSubmitIntake = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload = {
      camp_location: location,
      camp_date: campDate,
      age: Number(age),
      menarche_age: Number(menarcheAge) || undefined,
      cycle_regularity: regularity,
      symptoms_reported: symptoms,
      waist_cm: Number(waist) || undefined,
      height_cm: Number(height) || undefined,
      weight_kg: Number(weight) || undefined,
    }

    if (!isOnline) {
      const updatedQueue = [...offlineQueue, { ...payload, offline_id: Date.now() }]
      setOfflineQueue(updatedQueue)
      localStorage.setItem('cycleaware_offline_camp_queue', JSON.stringify(updatedQueue))
      notify('Offline: screening saved to local queue for later sync.', 'info')
      setShowModal(false)
      return
    }

    try {
      await api.createAshaCampIntake(payload)
      notify('Screening intake saved and tokenized.', 'success')
      setShowModal(false)
      loadRecords()
    } catch (err: any) {
      notify(`Could not submit intake: ${err.message}`, 'error')
    }
  }

  const handleSyncOfflineQueue = async () => {
    if (offlineQueue.length === 0) return
    setIsSyncing(true)
    try {
      for (const item of offlineQueue) {
        await api.createAshaCampIntake(item)
      }
      setOfflineQueue([])
      localStorage.removeItem('cycleaware_offline_camp_queue')
      notify('All offline screening records synchronized.', 'success')
      loadRecords()
    } catch (err: any) {
      notify(`Sync error: ${err.message}`, 'error')
    } finally {
      setIsSyncing(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* High-Contrast Daylight Field Header */}
      <section className="bg-cypress-700 text-white rounded-[14px] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3 text-[12px] font-semibold">
            <span className="uppercase tracking-[0.08em] text-cypress-200">
              ASHA Community Outreach
            </span>
            <span className="inline-flex items-center gap-1.5 text-white">
              {isOnline ? (
                <><Wifi className="w-4 h-4 text-sage-300" /> Online · Records isolated</>
              ) : (
                <><WifiOff className="w-4 h-4 text-ochre-200" /> Offline queue active</>
              )}
            </span>
          </div>
          <h1 className="font-serif text-[26px] sm:text-[30px] font-medium text-white">
            Field Camp Screening
          </h1>
          <p className="text-[14px] text-cypress-100 max-w-xl leading-relaxed">
            Designed for bright outdoor use with large touch controls. Every intake receives an anonymous token so individual records remain separated.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          {offlineQueue.length > 0 && (
            <button
              type="button"
              onClick={handleSyncOfflineQueue}
              disabled={isSyncing || !isOnline}
              className="min-h-[48px] px-4 rounded-[10px] bg-ochre-500 hover:bg-ochre-600 text-white text-[14px] font-semibold inline-flex items-center gap-2 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
              Sync ({offlineQueue.length})
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="min-h-[48px] px-5 rounded-[10px] bg-white hover:bg-parchment-100 text-cypress-900 text-[14px] font-semibold inline-flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            New screening
          </button>
        </div>
      </section>

      {/* Records Table */}
      <section className="bg-white rounded-[14px] border border-parchment-400 p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="font-serif text-[21px] font-medium text-parchment-900">
            Session screening log
          </h2>
          <p className="text-[13px] text-parchment-600">
            Anonymous tokens only — personal names and historical charts are never exposed.
          </p>
        </div>

        {records.length === 0 ? (
          <div className="py-12 text-center text-[14px] text-parchment-600 border border-dashed border-parchment-400 rounded-[10px]">
            No screenings recorded in this session yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13.5px]">
              <thead>
                <tr className="border-b border-parchment-300 text-[11px] font-semibold uppercase tracking-[0.06em] text-parchment-600">
                  <th className="py-3 pr-4">Token</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Age</th>
                  <th className="py-3 px-4">Cycle</th>
                  <th className="py-3 px-4">Flag</th>
                  <th className="py-3 px-4">Guidance</th>
                  <th className="py-3 pl-4">Sync</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-parchment-200">
                {records.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 pr-4 font-mono font-semibold text-parchment-900 whitespace-nowrap">
                      {r.anonymous_patient_token}
                    </td>
                    <td className="py-3 px-4 text-parchment-800">{r.camp_location}</td>
                    <td className="py-3 px-4 tabular-nums whitespace-nowrap">{r.age} yrs</td>
                    <td className="py-3 px-4 capitalize whitespace-nowrap">{r.cycle_regularity}</td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1.5 text-[12.5px] font-semibold ${r.asian_indian_risk_flag ? 'text-terracotta-700' : 'text-parchment-600'}`}>
                        <span className={`w-2 h-2 rounded-full ${r.asian_indian_risk_flag ? 'bg-terracotta-500' : 'bg-parchment-400'}`} />
                        {r.asian_indian_risk_flag ? 'Follow-up' : 'Standard'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-parchment-800">{r.triage_recommendation}</td>
                    <td className="py-3 pl-4 font-semibold text-sage-700 capitalize whitespace-nowrap">{r.sync_status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-parchment-900/50 backdrop-blur-[2px]">
          <div className="bg-white rounded-[16px] max-w-lg w-full p-6 shadow-overlay border border-parchment-400 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-parchment-200 mb-5">
              <h3 className="font-serif text-[22px] font-medium text-parchment-900">
                Anonymous field intake
              </h3>
              <button type="button" onClick={() => setShowModal(false)} className="p-2 text-parchment-600 hover:text-parchment-900 rounded-[8px]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitIntake} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[13px] font-semibold text-parchment-900 block mb-1.5">Camp location</label>
                  <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} required className="w-full min-h-[48px] text-[14px] px-3.5 border border-parchment-400 rounded-[10px] bg-parchment-50" />
                </div>
                <div>
                  <label className="text-[13px] font-semibold text-parchment-900 block mb-1.5">Date</label>
                  <input type="date" value={campDate} onChange={(e) => setCampDate(e.target.value)} required className="w-full min-h-[48px] text-[14px] px-3.5 border border-parchment-400 rounded-[10px] bg-parchment-50" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[13px] font-semibold text-parchment-900 block mb-1.5">Age (yrs)</label>
                  <input type="number" min={10} max={65} value={age} onChange={(e) => setAge(Number(e.target.value))} required className="w-full min-h-[48px] text-[14px] px-3.5 border border-parchment-400 rounded-[10px] bg-parchment-50" />
                </div>
                <div>
                  <label className="text-[13px] font-semibold text-parchment-900 block mb-1.5">Menarche age</label>
                  <input type="number" min={8} max={20} value={menarcheAge} onChange={(e) => setMenarcheAge(Number(e.target.value))} className="w-full min-h-[48px] text-[14px] px-3.5 border border-parchment-400 rounded-[10px] bg-parchment-50" />
                </div>
                <div>
                  <label className="text-[13px] font-semibold text-parchment-900 block mb-1.5">Cycle pattern</label>
                  <select value={regularity} onChange={(e) => setRegularity(e.target.value)} className="w-full min-h-[48px] text-[14px] px-3 border border-parchment-400 rounded-[10px] bg-white">
                    <option value="regular">Regular (21–35d)</option>
                    <option value="irregular">Irregular (&gt;35d)</option>
                    <option value="absent">Absent (&gt;90d)</option>
                  </select>
                </div>
              </div>

              <div>
                <span className="text-[13px] font-semibold text-parchment-900 block mb-2">Reported indicators</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[13.5px]">
                  {[
                    { code: 'facial_acne', label: 'Persistent acne' },
                    { code: 'excess_facial_hair', label: 'Facial or chin hair' },
                    { code: 'hair_thinning', label: 'Scalp hair thinning' },
                    { code: 'weight_gain', label: 'Unexplained weight change' },
                    { code: 'dark_skin_patches', label: 'Dark neck skin folds' },
                    { code: 'cramps', label: 'Severe menstrual pain' },
                  ].map((s) => (
                    <label key={s.code} className="flex items-center gap-2.5 min-h-[44px] px-3 border border-parchment-300 rounded-[10px] cursor-pointer bg-parchment-50">
                      <input type="checkbox" checked={symptoms.includes(s.code)} onChange={() => toggleSymptom(s.code)} className="w-4 h-4 rounded accent-cypress-600" />
                      <span>{s.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[13px] font-semibold text-parchment-900 block mb-1.5">Waist (cm)</label>
                  <input type="number" value={waist} onChange={(e) => setWaist(Number(e.target.value))} className="w-full min-h-[48px] text-[14px] px-3 border border-parchment-400 rounded-[10px] bg-parchment-50" />
                </div>
                <div>
                  <label className="text-[13px] font-semibold text-parchment-900 block mb-1.5">Height (cm)</label>
                  <input type="number" value={height} onChange={(e) => setHeight(Number(e.target.value))} className="w-full min-h-[48px] text-[14px] px-3 border border-parchment-400 rounded-[10px] bg-parchment-50" />
                </div>
                <div>
                  <label className="text-[13px] font-semibold text-parchment-900 block mb-1.5">Weight (kg)</label>
                  <input type="number" value={weight} onChange={(e) => setWeight(Number(e.target.value))} className="w-full min-h-[48px] text-[14px] px-3 border border-parchment-400 rounded-[10px] bg-parchment-50" />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowModal(false)} className="min-h-[48px] px-5 border border-parchment-400 rounded-[10px] text-[14px] font-semibold text-parchment-900">
                  Cancel
                </button>
                <button type="submit" className="min-h-[48px] px-6 bg-cypress-700 hover:bg-cypress-800 text-white rounded-[10px] text-[14px] font-semibold">
                  Save &amp; generate token
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
