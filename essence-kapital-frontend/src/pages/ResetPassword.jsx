import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { MdLock, MdArrowBack, MdCheckCircle, MdVisibility, MdVisibilityOff } from 'react-icons/md'
import toast from 'react-hot-toast'
import { authAPI } from '../services/api'

const LOGO = 'https://res.cloudinary.com/dgttawbta/image/upload/v1777311128/logo_t0wbno.jpg'

export default function ResetPassword() {
  const { token } = useParams()
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()

    if (password.length < 8) {
      toast.error('Password must be at least 8 characters')
      return
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    setLoading(true)
    try {
      await authAPI.resetPassword(token, password)
      setDone(true)
      setTimeout(function () { navigate('/login') }, 2500)
    } catch (err) {
      toast.error(err.response?.data?.message || 'This link is invalid or has expired.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Helmet><title>Reset Password — Essence Kapital</title><meta name="robots" content="noindex" /></Helmet>
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">

          <div className="text-center mb-8">
            <Link to="/">
              <img src={LOGO} alt="Essence Kapital" className="h-16 w-auto mx-auto mb-4 rounded-xl" />
            </Link>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8"
          >
            <AnimatePresence mode="wait">
              {!done
                ? (
                  <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <div className="text-center mb-6">
                      <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <MdLock size={32} className="text-primary" />
                      </div>
                      <h1 className="text-2xl font-black text-dark mb-2">Set New Password</h1>
                      <p className="text-gray-400 text-sm leading-relaxed">
                        Choose a new password for your account.
                      </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-semibold text-gray-700">New Password</label>
                        <div className="relative">
                          <MdLock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={function (e) { setPassword(e.target.value) }}
                            placeholder="At least 8 characters"
                            className="input-field pl-10 pr-10"
                            required
                            disabled={loading}
                          />
                          <button
                            type="button"
                            onClick={function () { setShowPassword(!showPassword) }}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                          >
                            {showPassword ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-semibold text-gray-700">Confirm Password</label>
                        <div className="relative">
                          <MdLock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={confirmPassword}
                            onChange={function (e) { setConfirmPassword(e.target.value) }}
                            placeholder="Re-enter password"
                            className="input-field pl-10"
                            required
                            disabled={loading}
                          />
                        </div>
                      </div>

                      <motion.button
                        type="submit"
                        disabled={loading}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="btn-primary w-full py-3.5 flex items-center justify-center gap-2"
                      >
                        {loading
                          ? <><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Resetting...</>
                          : 'Reset Password'
                        }
                      </motion.button>
                    </form>
                  </motion.div>
                )
                : (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-4"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 200 }}
                      className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-5"
                    >
                      <MdCheckCircle size={44} className="text-green-500" />
                    </motion.div>
                    <h2 className="text-2xl font-black text-dark mb-2">Password Reset!</h2>
                    <p className="text-gray-400 text-sm leading-relaxed">
                      Redirecting you to sign in...
                    </p>
                  </motion.div>
                )
              }
            </AnimatePresence>

            <div className="mt-6 text-center border-t border-gray-100 pt-5">
              <Link
                to="/login"
                className="text-sm text-gray-400 hover:text-primary transition-colors flex items-center justify-center gap-1"
              >
                <MdArrowBack size={16} />
                Back to Sign In
              </Link>
            </div>
          </motion.div>

        </div>
      </div>
    </>
  )
}