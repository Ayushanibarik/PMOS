import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { BrandMark } from '../../components/common/BrandMark'
import { api } from '../../services/api'

interface RegisterPageProps {
  onRegisterSuccess: (user: any) => void
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ onRegisterSuccess }) => {
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('patient')
  const [ageConfirmed, setAgeConfirmed] = useState(true)
  const [consentService, setConsentService] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!consentService) {
      setError('Please accept the data processing consent to continue.')
      return
    }

    setError(null)
    setLoading(true)

    try {
      const res = await api.register({
        full_name: fullName,
        email,
        password,
        role,
        age_confirmed: ageConfirmed,
      })
      localStorage.setItem('cycleaware_token', res.access_token)
      localStorage.setItem('cycleaware_user', JSON.stringify(res))
      onRegisterSuccess(res)

      if (res.role === 'clinician') {
        navigate('/clinician')
      } else {
        navigate('/onboarding')
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please check your details.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[82vh] flex items-center justify-center py-12 px-4 sm:px-6">
      <div className="max-w-md w-full bg-white p-8 sm:p-10 rounded-[16px] border border-parchment-300 shadow-surface space-y-6">
        <div className="space-y-2">
          <BrandMark variant="compact" />
          <h1 className="font-serif text-[28px] font-medium text-parchment-900 pt-2">
            Create your record
          </h1>
          <p className="text-[14px] text-parchment-600">
            Start a confidential longitudinal record for your menstrual health.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-brick-50 border border-brick-200 text-brick-700 text-[13px] rounded-[8px]">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-[12.5px] font-semibold text-parchment-800 mb-1.5">
              Full or preferred name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Aanya Sharma"
              className="w-full min-h-[42px] text-[14px] px-3.5 py-2.5 border border-parchment-400 rounded-[8px] bg-parchment-50"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-[12.5px] font-semibold text-parchment-800 mb-1.5">
              Email address
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full min-h-[42px] text-[14px] px-3.5 py-2.5 border border-parchment-400 rounded-[8px] bg-parchment-50"
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-[12.5px] font-semibold text-parchment-800 mb-1.5">
              Password (minimum 8 characters)
            </label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              className="w-full min-h-[42px] text-[14px] px-3.5 py-2.5 border border-parchment-400 rounded-[8px] bg-parchment-50"
            />
          </div>

          <div>
            <label htmlFor="reg-role" className="block text-[12.5px] font-semibold text-parchment-800 mb-1.5">
              Account type
            </label>
            <select
              id="reg-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full min-h-[42px] text-[14px] px-3.5 py-2.5 border border-parchment-400 rounded-[8px] bg-white"
            >
              <option value="patient">Patient / Individual</option>
              <option value="clinician">Healthcare Professional</option>
            </select>
          </div>

          <div className="space-y-3 pt-3 border-t border-parchment-200 text-[12.5px] text-parchment-700">
            <label className="flex items-start gap-2.5 cursor-pointer leading-snug">
              <input
                type="checkbox"
                checked={ageConfirmed}
                onChange={(e) => setAgeConfirmed(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded accent-cypress-600 shrink-0"
              />
              <span>
                I confirm I am 18 or older. Users under 18 receive age-appropriate educational guidance without adult risk screening.
              </span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer leading-snug">
              <input
                type="checkbox"
                required
                checked={consentService}
                onChange={(e) => setConsentService(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded accent-cypress-600 shrink-0"
              />
              <span>
                I consent to processing my tracking entries under the{' '}
                <Link to="/privacy-policy" className="text-cypress-600 underline">Privacy Policy</Link> and{' '}
                <Link to="/medical-disclaimer" className="text-cypress-600 underline">Medical Disclaimer</Link>.
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[44px] bg-cypress-600 hover:bg-cypress-700 text-white rounded-[10px] text-[14px] font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            <span>{loading ? 'Creating account...' : 'Continue to onboarding'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-[13.5px] text-parchment-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-cypress-600 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
