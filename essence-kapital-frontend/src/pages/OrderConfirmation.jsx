import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import {
  MdCheckCircle, MdArrowForward, MdHome,
  MdLocalShipping, MdPhone, MdEmail, MdContentCopy,
} from 'react-icons/md'
import { useSettings } from '../hooks/useSettings'
import { formatCurrency } from '../utils/formatters'
import toast from 'react-hot-toast'

export default function OrderConfirmation() {
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const { currency, settings } = useSettings()

  const order = location.state?.order
  const paymentMethod = location.state?.paymentMethod
  const orderNumber = searchParams.get('order') || order?.order_number || 'N/A'

  function copyOrderNumber() {
    navigator.clipboard.writeText(orderNumber)
    toast.success('Order number copied')
  }

  useEffect(function () {
    window.scrollTo(0, 0)
  }, [])

  return (
    <>
      <Helmet>
        <title>{'Order Confirmed — Essence Kapital'}</title>
      </Helmet>

      <div className="min-h-screen pt-20 pb-16 bg-gradient-to-br from-gray-50 to-white">
        <div className="container-main max-w-3xl">

          {/* Success animation */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
            className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.4, type: 'spring' }}
            >
              <MdCheckCircle size={56} className="text-green-500" />
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-center mb-8"
          >
            <h1 className="text-3xl md:text-4xl font-black text-dark mb-3">
              Order Confirmed!
            </h1>
            <p className="text-gray-500 max-w-md mx-auto leading-relaxed">
              Thank you for your order. We've sent the details to your phone and email.
              Our team will contact you within 24 hours.
            </p>
          </motion.div>

          {/* Order number card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm mb-5"
          >
            <div className="text-center pb-6 border-b border-gray-100">
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-2">
                Your Order Number
              </p>
              <div className="flex items-center justify-center gap-3">
                <p className="text-2xl md:text-3xl font-black text-primary font-mono">
                  {orderNumber}
                </p>
                <button
                  onClick={copyOrderNumber}
                  className="p-2 hover:bg-primary-50 hover:text-primary text-gray-400 rounded-xl transition-colors"
                  title="Copy"
                >
                  <MdContentCopy size={18} />
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-3">
                Save this number to track your order
              </p>
            </div>

            {order && (
              <div className="pt-6 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-400 text-xs mb-1">Total Paid</p>
                  <p className="font-black text-dark">
                    {formatCurrency(order.total || 0, currency)}
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">Status</p>
                  <p className="font-bold text-yellow-600">
                    {order.status || 'Pending'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">Delivery to</p>
                  <p className="font-bold text-dark text-xs truncate">
                    {order.location || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-1">Items</p>
                  <p className="font-bold text-dark">
                    {(order.items || []).length} item{(order.items || []).length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
            )}
          </motion.div>

          {/* What's next */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 mb-5"
          >
            <h3 className="font-black text-dark mb-5">What happens next?</h3>
            <div className="space-y-4">
              {[
                {
                  icon: MdPhone,
                  title: 'We confirm your order',
                  desc: 'Our team will call you within 24 hours to verify details and confirm availability.',
                },
                {
                  icon: MdLocalShipping,
                  title: paymentMethod === 'MOMO_MANUAL' ? 'We verify your payment' : 'We prepare for delivery',
                  desc: paymentMethod === 'MOMO_MANUAL'
                    ? 'Once we confirm payment, we prepare your order for shipping.'
                    : 'Your order is processed and prepared for delivery.',
                },
                {
                  icon: MdCheckCircle,
                  title: 'Delivery & installation',
                  desc: 'Our team delivers and installs (if applicable) at your specified location.',
                },
              ].map(function (step, i) {
                const Icon = step.icon
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.8 + i * 0.1 }}
                    className="flex gap-4"
                  >
                    <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Icon size={20} className="text-primary" />
                    </div>
                    <div>
                      <p className="font-bold text-dark text-sm">{step.title}</p>
                      <p className="text-xs text-gray-500 leading-relaxed mt-0.5">{step.desc}</p>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>

          {/* Contact */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="bg-primary-50 border border-primary/20 rounded-3xl p-6 md:p-8 mb-8"
          >
            <h3 className="font-black text-dark mb-4">Need help with your order?</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

              <a
                href={'tel:+' + (settings.whatsapp || '233243010495')}
                className="flex items-center gap-3 bg-white rounded-xl p-4 hover:bg-primary hover:text-white transition-colors group"
              >
                <MdPhone size={20} className="text-primary group-hover:text-white" />
                <div>
                  <p className="text-xs text-gray-400 group-hover:text-white/80">Call us</p>
                  <p className="font-bold text-dark group-hover:text-white text-sm">
                    {settings.whatsapp || '+233 243 010 495'}
                  </p>
                </div>
              </a>

              <a
                href={'mailto:' + (settings.email || 'Kapitaledge@gmail.com')}
                className="flex items-center gap-3 bg-white rounded-xl p-4 hover:bg-primary hover:text-white transition-colors group"
              >
                <MdEmail size={20} className="text-primary group-hover:text-white" />
                <div>
                  <p className="text-xs text-gray-400 group-hover:text-white/80">Email us</p>
                  <p className="font-bold text-dark group-hover:text-white text-sm truncate">
                    {settings.email || 'Kapitaledge@gmail.com'}
                  </p>
                </div>
              </a>

            </div>
          </motion.div>

          {/* Action buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1 }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <Link to="/" className="flex-1">
              <button className="btn-outline w-full py-3.5 flex items-center justify-center gap-2">
                <MdHome size={18} />
                Back to Home
              </button>
            </Link>
            <Link to="/track-project" className="flex-1">
              <button className="btn-primary w-full py-3.5 flex items-center justify-center gap-2">
                Track My Order
                <MdArrowForward size={18} />
              </button>
            </Link>
          </motion.div>

        </div>
      </div>
    </>
  )
}