import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import {
  MdEmail, MdLock, MdPerson, MdPhone,
  MdVisibility, MdVisibilityOff, MdCheckCircle,
} from 'react-icons/md'
import { authAPI } from '../services/api'
import { useAuth } from '../hooks/useAuth'
import toast from 'react-hot-toast'

const LOGO = 'https://res.cloudinary.com/dgttawbta/image/upload/v1777311128/logo_t0wbno.jpg'

function PasswordStrength({ password }) {
  if (!password) return null
  const checks = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /\d/.test(password),
  ]
  const score = checks.filter(Boolean).length
  const colors = ['bg-red-400', 'bg-yellow-400', 'bg-green-500']
  const labels = ['Weak', 'Fair', 'Strong']
  return (
    <div className="mt-2">
      <div className="flex gap-1.5 mb-1">
        {[0, 1, 2].map(function (i) {
          return (
            <div
              key={i}
              className={'h-1.5 flex-1 rounded-full transition-all ' +
                (i < score ? colors[score - 1] : 'bg-gray-200')}
            />
          )
        })}
      </div>
      <p className={'text-xs font-medium ' +
        (score === 1 ? 'text-red-500' : score === 2 ? 'text-yellow-600' : 'text-green-600')}>
        {labels[score - 1] || ''}
      </p>
    </div>
  )
}

export default function Register() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', confirmPassword: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [loading, setLoading] = useState(false)

  function update(key, value) {
    setForm(function (p) { return { ...p, [key]: value } })
  }

  async function handleSubmit(e) {
    e.preventDefault()

    // Validation
    if (!form.name.trim()) { toast.error('Please enter your full name'); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      toast.error('Please enter a valid email address'); return
    }
    if (form.phone.replace(/\D/g, '').length < 10) {
      toast.error('Please enter a valid phone number (min 10 digits)'); return
    }
    if (form.password.length < 8) {
      toast.error('Password must be at least 8 characters'); return
    }
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match'); return
    }
    if (!agreed) { toast.error('Please accept the terms and conditions'); return }

   
   setLoading(true)
    try {
      const res = await authAPI.register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      })

      // Save token and user directly from register response
      localStorage.setItem('ek_token', res.data.token)
      localStorage.setItem('ek_user', JSON.stringify(res.data.data))

      toast.success('Account created! Welcome to Essence Kapital.')
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create account')
    } finally {
      setLoading(false)
    }
}
  return (
    <>
      <Helmet><title>Create Account — Essence Kapital</title><meta name="robots" content="noindex" /></Helmet>
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">

          <div className="text-center mb-8">
            <Link to="/">
              <img src={LOGO} alt="Essence Kapital" className="h-16 w-auto mx-auto mb-4 rounded-xl" />
            </Link>
            <h1 className="text-2xl font-black text-dark">Create your free account</h1>
            <p className="text-gray-400 text-sm mt-1">Join Essence Kapital today</p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8"
          >
            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Full Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-gray-700">
                  Full Name <span className="text-primary">*</span>
                </label>
                <div className="relative">
                  <MdPerson size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={form.name}
                    onChange={function (e) { update('name', e.target.value) }}
                    placeholder="Joe Mensah"
                    className="input-field pl-10"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Email */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-gray-700">
                  Email Address <span className="text-primary">*</span>
                </label>
                <div className="relative">
                  <MdEmail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    value={form.email}
                    onChange={function (e) { update('email', e.target.value) }}
                    placeholder="joe@email.com"
                    className="input-field pl-10"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Phone */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-gray-700">
                  Phone Number <span className="text-primary">*</span>
                </label>
                <div className="relative">
                  <MdPhone size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={function (e) { update('phone', e.target.value) }}
                    placeholder="0508 211 310"
                    className={'input-field pl-10 ' +
                      (form.phone && form.phone.replace(/\D/g, '').length < 10 ? 'border-red-300' : '')}
                    required
                    disabled={loading}
                  />
                </div>
                {form.phone && form.phone.replace(/\D/g, '').length < 10 && (
                  <p className="text-xs text-red-500">Phone number must be at least 10 digits</p>
                )}
              </div>

              {/* Password */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-gray-700">
                  Password <span className="text-primary">*</span>
                </label>
                <div className="relative">
                  <MdLock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={function (e) { update('password', e.target.value) }}
                    placeholder="Min. 8 characters"
                    className="input-field pl-10 pr-12"
                    required
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={function () { setShowPassword(function (p) { return !p }) }}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
                  </button>
                </div>
                <PasswordStrength password={form.password} />
              </div>

              {/* Confirm Password */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-gray-700">
                  Confirm Password <span className="text-primary">*</span>
                </label>
                <div className="relative">
                  <MdLock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={form.confirmPassword}
                    onChange={function (e) { update('confirmPassword', e.target.value) }}
                    placeholder="Repeat your password"
                    className={'input-field pl-10 pr-12 ' +
                      (form.confirmPassword && form.password !== form.confirmPassword ? 'border-red-300' : '')}
                    required
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={function () { setShowConfirm(function (p) { return !p }) }}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  >
                    {showConfirm ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
                  </button>
                </div>
                {form.confirmPassword && form.password !== form.confirmPassword && (
                  <p className="text-xs text-red-500">Passwords do not match</p>
                )}
                {form.confirmPassword && form.password === form.confirmPassword && form.confirmPassword.length > 0 && (
                  <p className="text-xs text-green-600 flex items-center gap-1">
                    <MdCheckCircle size={13} /> Passwords match
                  </p>
                )}
              </div>

              {/* Terms */}
              <label className="flex items-start gap-3 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={function (e) { setAgreed(e.target.checked) }}
                  className="w-4 h-4 accent-primary mt-0.5 flex-shrink-0"
                />
                <span className="text-xs text-gray-500 leading-relaxed">
                  I agree to Essence Kapital's{' '}
                  <Link to="/terms-conditions" className="text-primary hover:underline font-medium">
                    Terms & Conditions
                  </Link>
                  {' '}and{' '}
                  <Link to="/privacy-policy" className="text-primary hover:underline font-medium">
                    Privacy Policy
                  </Link>
                </span>
              </label>

              {/* Submit */}
              <motion.button
                type="submit"
                disabled={loading || !agreed}
                whileHover={{ scale: loading ? 1 : 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn-primary w-full py-3.5 flex items-center justify-center gap-2 text-base disabled:opacity-50 mt-2"
              >
                {loading
                  ? (
                    <>
                      <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Creating Account...
                    </>
                  )
                  : 'Create Account →'
                }
              </motion.button>

            </form>

            <div className="mt-6 text-center border-t border-gray-100 pt-5">
              <p className="text-sm text-gray-400">
                Already have an account?{' '}
                <Link to="/login" className="text-primary font-semibold hover:underline">
                  Sign In
                </Link>
              </p>
            </div>

            <p className="text-center text-xs text-gray-400 mt-4">
              🔒 Your data is protected under Ghana's Data Protection Act (Act 843)
            </p>
          </motion.div>

          <p className="text-center text-xs text-gray-400 mt-6">
            <Link to="/" className="hover:text-primary transition-colors">← Back to website</Link>
          </p>

        </div>
      </div>
    </>
  )
}