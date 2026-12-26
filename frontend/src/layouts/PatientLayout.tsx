import React, { useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Calendar,
  Activity,
  Scale,
  FileSpreadsheet,
  Clock,
  AlertCircle,
  Share2,
  ShieldCheck,
  FileText,
  LogOut,
  Plus,
  X,
  Menu,
  Users,
} from 'lucide-react'
import { BrandMark } from '../components/common/BrandMark'
import { useToast } from '../components/common/ToastProvider'
import { api } from '../services/api'

interface PatientLayoutProps {
  user: any
  onLogout: () => void
}

const navGroups = [
  {
    heading: 'Track',
    items: [
      { name: 'Overview', path: '/app', icon: LayoutDashboard },
      { name: 'Cycle Calendar', path: '/app/cycles', icon: Calendar },
      { name: 'Symptom Journal', path: '/app/symptoms', icon: Activity },
      { name: 'Measurements', path: '/app/measurements', icon: Scale },
    ],
  },
  {
    heading: 'Records & Insights',
    items: [
      { name: 'Pattern Observations', path: '/app/observations', icon: AlertCircle },
      { name: 'Lab Reports', path: '/app/clinical-records', icon: FileSpreadsheet },
      { name: 'Health Timeline', path: '/app/timeline', icon: Clock },
      { name: 'Export Summaries', path: '/app/reports', icon: FileText },
    ],
  },
  {
    heading: 'Care & Privacy',
    items: [
      { name: 'Doctor Sharing', path: '/app/sharing', icon: Share2 },
      { name: 'Privacy & Consent', path: '/app/privacy', icon: ShieldCheck },
      { name: 'Field Camp Mode', path: '/app/asha-camp', icon: Users },
    ],
  },
]

export const PatientLayout: React.FC<PatientLayoutProps> = ({ user, onLogout }) => {
  const location = useLocation()
  const { notify } = useToast()
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [logPeriodOpen, setLogPeriodOpen] = useState(false)

  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0])
  const [endDate, setEndDate] = useState('')
  const [flow, setFlow] = useState('medium')
  const [spotting, setSpotting] = useState(false)
  const [notes, setNotes] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  })

  const handleQuickLogPeriod = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await api.createPeriod({
        start_date: startDate,
        end_date: endDate || undefined,
        flow_intensity: flow,
        has_spotting: spotting,
        notes: notes || undefined,
      })
      notify('Period dates saved to your record.', 'success')
      setLogPeriodOpen(false)
      setEndDate('')
      setNotes('')
      setSpotting(false)
      window.location.reload()
    } catch (err: any) {
      notify(`Could not save period: ${err.message}`, 'error')
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderSidebarContent = (onNavigate?: () => void) => (
    <>
      <div className="px-5 h-[68px] flex items-center justify-between border-b border-parchment-200 shrink-0">
        <Link to="/" onClick={onNavigate} aria-label="CycleAware home">
          <BrandMark variant="compact" />
        </Link>
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close navigation menu"
            className="p-1.5 text-parchment-600 hover:text-parchment-900 rounded-[8px]"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 px-3 py-5 space-y-6 overflow-y-auto" aria-label="Patient navigation">
        {navGroups.map((group) => (
          <div key={group.heading} className="space-y-1">
            <div className="px-3 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-parchment-600">
              {group.heading}
            </div>
            {group.items.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={onNavigate}
                  className={`flex items-center gap-3 px-3 py-2 rounded-[8px] text-[13.5px] transition-colors ${
                    isActive
                      ? 'bg-cypress-50 text-cypress-700 font-semibold'
                      : 'text-parchment-700 hover:bg-parchment-200/60 hover:text-parchment-900 font-medium'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-cypress-600' : 'text-parchment-500'
                    }`}
                  />
                  <span className="truncate">{item.name}</span>
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-parchment-200 flex items-center justify-between gap-2 shrink-0">
        <div className="flex flex-col min-w-0">
          <span className="text-[13px] font-semibold text-parchment-900 truncate">
            {user?.full_name || 'Member'}
          </span>
          <span className="text-[11.5px] text-parchment-600 truncate">
            {user?.email}
          </span>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="p-2 text-parchment-600 hover:text-parchment-900 hover:bg-parchment-200/70 rounded-[8px] transition-colors shrink-0"
          title="Sign out"
          aria-label="Sign out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </>
  )

  return (
    <div className="min-h-screen flex bg-parchment-100 text-parchment-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-[248px] bg-parchment-50 border-r border-parchment-300 sticky top-0 h-screen shrink-0">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-parchment-900/35 backdrop-blur-[1px]"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative z-10 w-[272px] max-w-[82vw] bg-parchment-50 border-r border-parchment-300 h-full flex flex-col shadow-overlay">
            {renderSidebarContent(() => setMobileSidebarOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-[68px] bg-parchment-100/95 backdrop-blur-sm border-b border-parchment-300 px-4 sm:px-8 flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-parchment-800 hover:bg-parchment-200/70 rounded-[8px]"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden">
              <BrandMark variant="compact" />
            </div>
            <span className="hidden lg:block text-[13px] text-parchment-600 truncate">
              Personal health record · {todayLabel}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/app/symptoms"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] border border-parchment-300 bg-white hover:bg-parchment-50 text-[13px] font-semibold text-parchment-900 transition-colors whitespace-nowrap"
            >
              <span>Log symptom</span>
            </Link>
            <button
              type="button"
              onClick={() => setLogPeriodOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-terracotta-500 hover:bg-terracotta-600 text-white text-[13px] font-semibold transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Log period</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8 pb-24 lg:pb-12 max-w-[1200px] w-full mx-auto">
          <Outlet />
        </main>

        {/* Calm Bottom Mobile Navigation */}
        <nav
          aria-label="Mobile quick navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-sm border-t border-parchment-300 h-[64px] grid grid-cols-4"
        >
          {[
            { name: 'Home', path: '/app', icon: LayoutDashboard },
            { name: 'Calendar', path: '/app/cycles', icon: Calendar },
            { name: 'Journal', path: '/app/symptoms', icon: Activity },
          ].map((item) => {
            const Icon = item.icon
            const active = location.pathname === item.path
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${
                  active ? 'text-cypress-600 font-semibold' : 'text-parchment-600'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.name}</span>
              </Link>
            )
          })}
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            className="flex flex-col items-center justify-center gap-1 text-[11px] font-medium text-parchment-600"
          >
            <Menu className="w-5 h-5" />
            <span>More</span>
          </button>
        </nav>
      </div>

      {/* Quick Log Period Modal */}
      {logPeriodOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-parchment-900/40 backdrop-blur-[2px]">
          <div className="bg-white rounded-[16px] max-w-md w-full p-6 shadow-overlay border border-parchment-300">
            <div className="flex items-center justify-between pb-4 border-b border-parchment-200 mb-5">
              <h3 className="font-serif text-[22px] font-medium text-parchment-900">
                Record period dates
              </h3>
              <button
                type="button"
                onClick={() => setLogPeriodOpen(false)}
                className="p-1.5 text-parchment-600 hover:text-parchment-900 rounded-[8px]"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleQuickLogPeriod} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12.5px] font-semibold text-parchment-800 mb-1.5">
                    Start date
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full min-h-[40px] shrink-0 text-[13.5px] px-3 py-2 border border-parchment-400 rounded-[8px] bg-parchment-50"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-semibold text-parchment-800 mb-1.5">
                    End date (optional)
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full min-h-[40px] shrink-0 text-[13.5px] px-3 py-2 border border-parchment-400 rounded-[8px] bg-parchment-50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12.5px] font-semibold text-parchment-800 mb-1.5">
                  Flow intensity
                </label>
                <select
                  value={flow}
                  onChange={(e) => setFlow(e.target.value)}
                  className="w-full min-h-[40px] text-[13.5px] px-3 py-2 border border-parchment-400 rounded-[8px] bg-white"
                >
                  <option value="very_light">Very light</option>
                  <option value="light">Light</option>
                  <option value="medium">Medium</option>
                  <option value="heavy">Heavy</option>
                  <option value="very_heavy">Very heavy</option>
                </select>
              </div>

              <label className="flex items-center gap-2.5 text-[13.5px] text-parchment-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={spotting}
                  onChange={(e) => setSpotting(e.target.checked)}
                  className="w-4 h-4 rounded accent-cypress-600"
                />
                <span>Includes spotting</span>
              </label>

              <div>
                <label className="block text-[12.5px] font-semibold text-parchment-800 mb-1.5">
                  Personal note
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional details for your record"
                  className="w-full text-[13.5px] px-3 py-2 border border-parchment-400 rounded-[8px] bg-parchment-50"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setLogPeriodOpen(false)}
                  className="px-4 py-2 border border-parchment-300 rounded-[10px] text-[13px] font-semibold text-parchment-800 hover:bg-parchment-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-cypress-600 hover:bg-cypress-700 text-white rounded-[10px] text-[13px] font-semibold disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : 'Save period'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
