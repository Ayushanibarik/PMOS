import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, ArrowRight } from 'lucide-react'
import { BrandMark } from '../../components/common/BrandMark'
import { api } from '../../services/api'

interface LoginPageProps {
  onLoginSuccess: (user: any) => void
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const res = await api.login({ email, password })
      localStorage.setItem('cycleaware_token', res.access_token)
      localStorage.setItem('cycleaware_user', JSON.stringify(res))
      onLoginSuccess(res)

      if (res.role === 'clinician') {
        navigate('/clinician')
      } else if (res.role === 'admin') {
        navigate('/admin')
      } else if (!res.onboarding_completed) {
        navigate('/onboarding')
      } else {
        navigate('/app')
      }
    } catch (err: any) {
      setError(err.message || 'Sign in failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail)
    setPassword(demoPass)
    setError(null)
  }

  return (
    <div className="min-h-[78vh] flex items-center justify-center py-12 px-4 sm:px-6">
      <div className="max-w-md w-full bg-white p-8 sm:p-10 rounded-[16px] border border-parchment-300 shadow-surface space-y-6">
        <div className="space-y-2">
          <BrandMark variant="compact" />
          <h1 className="font-serif text-[28px] font-medium text-parchment-900 pt-2">
            Welcome back
          </h1>
          <p className="text-[14px] text-parchment-600">
            Sign in to access your private hormonal health record.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-brick-50 border border-brick-200 text-brick-700 text-[13px] rounded-[8px]">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-[12.5px] font-semibold text-parchment-800 mb-1.5">
              Email address
            </label>
            <input
              id="login-email"
              type="text"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full min-h-[42px] text-[14px] px-3.5 py-2.5 border border-parchment-400 rounded-[8px] bg-parchment-50"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-[12.5px] font-semibold text-parchment-800 mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full min-h-[42px] text-[14px] pl-3.5 pr-11 py-2.5 border border-parchment-400 rounded-[8px] bg-parchment-50"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="text-parchment-600 hover:text-parchment-900 absolute right-3 top-1/2 -translate-y-1/2 p-1"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[44px] bg-cypress-600 hover:bg-cypress-700 text-white rounded-[10px] text-[14px] font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            <span>{loading ? 'Signing in...' : 'Sign in'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-5 border-t border-parchment-200 space-y-2.5">
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-parchment-600">
            Quick preview accounts
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('patient@cycleaware.local', 'DemoPatient123!')}
              className="py-2 px-2 bg-parchment-50 hover:bg-parchment-200 border border-parchment-300 text-parchment-900 rounded-[8px] text-[12.5px] font-semibold transition-colors"
            >
              Patient
            </button>
            <button
              type="button"
              onClick={() => fillDemo('doctor@cycleaware.local', 'DemoDoctor123!')}
              className="py-2 px-2 bg-parchment-50 hover:bg-parchment-200 border border-parchment-300 text-parchment-900 rounded-[8px] text-[12.5px] font-semibold transition-colors"
            >
              Doctor
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@cycleaware.local', 'DemoAdmin123!')}
              className="py-2 px-2 bg-parchment-50 hover:bg-parchment-200 border border-parchment-300 text-parchment-900 rounded-[8px] text-[12.5px] font-semibold transition-colors"
            >
              Admin
            </button>
          </div>
        </div>

        <p className="text-center text-[13.5px] text-parchment-600">
          New to CycleAware?{' '}
          <Link to="/register" className="font-semibold text-cypress-600 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
