import React, { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Globe, Menu, X, ChevronDown, LogOut } from 'lucide-react'
import { BrandMark } from './BrandMark'
import { useToast } from './ToastProvider'
import { api } from '../../services/api'

interface NavbarProps {
  user?: any
  onLogout?: () => void
}

export const Navbar: React.FC<NavbarProps> = ({ user, onLogout }) => {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const { notify } = useToast()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [demoMenuOpen, setDemoMenuOpen] = useState(false)
  const demoRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (demoRef.current && !demoRef.current.contains(e.target as Node)) {
        setDemoMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  const handleLanguageChange = (lang: string) => {
    i18n.changeLanguage(lang)
  }

  const quickDemoLogin = async (email: string, pass: string) => {
    try {
      const res = await api.login({ email, password: pass })
      localStorage.setItem('cycleaware_token', res.access_token)
      localStorage.setItem('cycleaware_user', JSON.stringify(res))
      setDemoMenuOpen(false)
      setMobileMenuOpen(false)
      if (res.role === 'clinician') {
        navigate('/clinician')
      } else if (res.role === 'admin') {
        navigate('/admin')
      } else {
        navigate('/app')
      }
      window.location.reload()
    } catch (err: any) {
      notify(`Could not sign into demo account: ${err.message}`, 'error')
    }
  }

  const navLinks = [
    { to: '/how-it-works', label: t('nav.howItWorks') },
    { to: '/education', label: t('nav.education') },
    { to: '/pcos-pmos-info', label: t('nav.pcosPmos') },
  ]

  return (
    <header className="bg-parchment-50/95 backdrop-blur-sm sticky top-0 z-40 border-b border-parchment-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-[68px] gap-4">
          <Link to="/" className="shrink-0" aria-label="CycleAware home">
            <BrandMark variant="patient" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7 text-[14px] font-medium text-parchment-700">
            {navLinks.map((link) => {
              const active = location.pathname === link.to
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`transition-colors whitespace-nowrap ${
                    active ? 'text-cypress-600 font-semibold' : 'hover:text-parchment-900'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>

          {/* Right Controls */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <div className="inline-flex items-center gap-1 text-[13px] text-parchment-700 px-2 py-1.5 rounded-[8px] hover:bg-parchment-200/60 transition-colors">
              <Globe className="w-3.5 h-3.5 text-parchment-600 shrink-0" />
              <select
                aria-label="Select Language"
                value={i18n.language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="bg-transparent border-none text-[13px] font-medium focus:outline-none cursor-pointer"
              >
                <option value="en">EN</option>
                <option value="hi">हिन्दी</option>
                <option value="or">ଓଡ଼ିଆ</option>
              </select>
            </div>

            <div className="relative" ref={demoRef}>
              <button
                type="button"
                onClick={() => setDemoMenuOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[13px] font-medium text-parchment-700 border border-parchment-300 bg-white hover:bg-parchment-50 transition-colors whitespace-nowrap"
              >
                <span>Preview accounts</span>
                <ChevronDown className="w-3.5 h-3.5 text-parchment-600" />
              </button>

              {demoMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-[12px] shadow-raised border border-parchment-300 py-1.5 z-50">
                  <div className="text-[11px] font-semibold text-parchment-600 px-3.5 py-1.5 uppercase tracking-[0.06em]">
                    Sample Profiles
                  </div>
                  <button
                    type="button"
                    onClick={() => quickDemoLogin('patient@cycleaware.local', 'DemoPatient123!')}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-parchment-100 transition-colors"
                  >
                    <div className="text-[13.5px] font-semibold text-parchment-900">Aanya Sharma</div>
                    <div className="text-[12px] text-parchment-600">Patient record · 6 cycles logged</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => quickDemoLogin('doctor@cycleaware.local', 'DemoDoctor123!')}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-parchment-100 transition-colors border-t border-parchment-200"
                  >
                    <div className="text-[13.5px] font-semibold text-parchment-900">Dr. Priya Mukherjee</div>
                    <div className="text-[12px] text-parchment-600">Physician clinical workbench</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => quickDemoLogin('admin@cycleaware.local', 'DemoAdmin123!')}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-parchment-100 transition-colors border-t border-parchment-200"
                  >
                    <div className="text-[13.5px] font-semibold text-parchment-900">Platform Admin</div>
                    <div className="text-[12px] text-parchment-600">System health &amp; governance</div>
                  </button>
                </div>
              )}
            </div>

            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to={user.role === 'clinician' ? '/clinician' : user.role === 'admin' ? '/admin' : '/app'}
                  className="px-4 py-2 bg-cypress-600 hover:bg-cypress-700 text-white rounded-[10px] text-[13px] font-semibold transition-colors whitespace-nowrap"
                >
                  {user.role === 'clinician' ? 'Workbench' : user.role === 'admin' ? 'Admin' : 'My record'}
                </Link>
                <button
                  type="button"
                  onClick={onLogout}
                  className="p-2 text-parchment-600 hover:text-parchment-900 rounded-[8px] transition-colors"
                  aria-label="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3 py-2 text-[13.5px] font-semibold text-cypress-600 hover:text-cypress-700 transition-colors whitespace-nowrap"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 bg-cypress-600 hover:bg-cypress-700 text-white rounded-[10px] text-[13.5px] font-semibold transition-colors whitespace-nowrap"
                >
                  {t('nav.register')}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile & Tablet Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="lg:hidden p-2 text-parchment-800 rounded-[8px] hover:bg-parchment-200/70"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-parchment-50 border-b border-parchment-300 px-4 pt-2 pb-5 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 text-[15px] font-medium text-parchment-900 border-b border-parchment-200"
            >
              {link.label}
            </Link>
          ))}

          <div className="pt-3 flex gap-2">
            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="flex-1 py-2.5 text-center rounded-[10px] border border-parchment-300 bg-white text-[14px] font-semibold text-parchment-900"
            >
              {t('nav.login')}
            </Link>
            <Link
              to="/register"
              onClick={() => setMobileMenuOpen(false)}
              className="flex-1 py-2.5 text-center rounded-[10px] bg-cypress-600 text-[14px] font-semibold text-white"
            >
              {t('nav.register')}
            </Link>
          </div>

          <div className="pt-4 space-y-2">
            <div className="text-[11px] font-semibold text-parchment-600 uppercase tracking-[0.06em]">
              Sample Accounts
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => quickDemoLogin('patient@cycleaware.local', 'DemoPatient123!')}
                className="py-2 rounded-[8px] border border-parchment-300 bg-white text-[12.5px] font-semibold text-parchment-900"
              >
                Patient
              </button>
              <button
                type="button"
                onClick={() => quickDemoLogin('doctor@cycleaware.local', 'DemoDoctor123!')}
                className="py-2 rounded-[8px] border border-parchment-300 bg-white text-[12.5px] font-semibold text-parchment-900"
              >
                Doctor
              </button>
              <button
                type="button"
                onClick={() => quickDemoLogin('admin@cycleaware.local', 'DemoAdmin123!')}
                className="py-2 rounded-[8px] border border-parchment-300 bg-white text-[12.5px] font-semibold text-parchment-900"
              >
                Admin
              </button>
            </div>
          </div>

          <div className="pt-3 flex items-center justify-between border-t border-parchment-200 mt-3">
            <span className="text-[13px] text-parchment-600">Language</span>
            <div className="flex gap-1.5 text-[12.5px]">
              {['en', 'hi', 'or'].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleLanguageChange(code)}
                  className={`px-2.5 py-1 rounded-[6px] uppercase font-semibold ${
                    i18n.language === code ? 'bg-cypress-600 text-white' : 'text-parchment-700 hover:bg-parchment-200'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
