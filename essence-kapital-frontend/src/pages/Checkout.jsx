import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import {
  MdPerson, MdEmail, MdPhone, MdLocationOn, MdMessage,
  MdCheckCircle, MdAccountBalance, MdLocalShipping,
  MdLock, MdArrowForward, MdArrowBack, MdContentCopy,
} from 'react-icons/md'
import { useCart } from '../hooks/useCart'
import { useSettings } from '../hooks/useSettings'
import { useAuth } from '../hooks/useAuth'
import { ordersAPI } from '../services/api'
import { formatCurrency } from '../utils/formatters'
import toast from 'react-hot-toast'

const PAYMENT_METHODS = [
  {
    id: 'CASH_ON_DELIVERY',
    name: 'Pay on Delivery',
    description: 'Pay with cash or MoMo when your order arrives',
    icon: MdLocalShipping,
    color: 'bg-green-500',
    badge: 'Recommended',
  },
  {
    id: 'MOMO_MANUAL',
    name: 'MoMo / Bank Transfer',
    description: 'Send payment now, upload proof, we confirm and ship',
    icon: MdAccountBalance,
    color: 'bg-blue-500',
  },
]

export default function Checkout() {
  const navigate = useNavigate()
  const { items, subtotal, promoCode, promoDiscount, total, clearCart } = useCart()
  const { settings, currency, deliveryFee, freeDeliveryThreshold } = useSettings()
  const { user } = useAuth()

  const [step, setStep] = useState(1)
  const [paymentMethod, setPaymentMethod] = useState('CASH_ON_DELIVERY')
  const [submitting, setSubmitting] = useState(false)
  const [paymentProof, setPaymentProof] = useState(null)
  const [info, setInfo] = useState({
    customer_name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    location: '',
    address_details: '',
    landmark: '',
    notes: '',
  })

  const finalDelivery = subtotal >= (freeDeliveryThreshold || 0) ? 0 : (deliveryFee || 0)
  const grandTotal = (total || subtotal) + finalDelivery

  if (items.length === 0 && !submitting) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-6xl mb-4">🛒</div>
          <h2 className="text-2xl font-black text-dark mb-3">Your cart is empty</h2>
          <Link to="/shop">
            <button className="btn-primary">Browse Products</button>
          </Link>
        </div>
      </div>
    )
  }

  function update(key, value) {
    setInfo(function (p) { return { ...p, [key]: value } })
  }

  function validateStep1() {
    if (!info.customer_name.trim()) { toast.error('Please enter your name'); return false }
    if (info.phone.replace(/\D/g, '').length < 10) {
      toast.error('Please enter a valid phone number'); return false
    }
    if (info.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.email)) {
      toast.error('Please enter a valid email'); return false
    }
    if (!info.location.trim()) { toast.error('Please enter delivery location'); return false }
    return true
  }

  async function placeOrder() {
    setSubmitting(true)
    try {
      const orderData = {
        customer_name: info.customer_name,
        email: info.email,
        phone: info.phone,
        location: info.location,
        address_details: info.address_details,
        landmark: info.landmark,
        notes: info.notes,
        payment_method: paymentMethod,
        items: items.map(function (i) {
          return {
            product_id: i._id,
            product: i._id,
            product_name: i.name,
            thumbnail: i.thumbnail || '',
            pricing_type: i.pricing?.pricing_type || 'FIXED',
            unit_price: i.unit_price,
            qty: i.qty,
            quantity: i.qty,
            measured_value: i.measured_value || null,
            item_total: i.unit_price * i.qty,
            subtotal: i.unit_price * i.qty,
          }
        }),
        subtotal,
        delivery_fee: finalDelivery,
        discount: promoDiscount || 0,
        promo_code: promoCode || '',
        promo_discount: promoDiscount || 0,
        total: grandTotal,
        status: paymentMethod === 'CASH_ON_DELIVERY' ? 'Pending Confirmation' : 'Awaiting Payment',
      }

      const res = await ordersAPI.create(orderData)
      const order = res.data.data

      toast.success('Order placed successfully!')
      clearCart()
      navigate('/order-confirmation?order=' + order.order_number, {
        state: { order, paymentMethod }
      })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order. Try again.')
      setSubmitting(false)
    }
  }

  function copyToClipboard(text, label) {
    navigator.clipboard.writeText(text)
    toast.success(label + ' copied')
  }

  // Default fallback payment methods if not configured in admin settings yet
  const paymentAccounts = (settings.payment_methods && settings.payment_methods.filter(function (m) { return m.is_active })) || [
    { label: 'MTN MoMo', account_number: settings.whatsapp || '0243010495', account_name: 'Essence Kapital' },
    { label: 'Telecel Cash', account_number: '0545073435', account_name: 'Essence Kapital' },
    { label: 'GCB Bank', account_number: '1234567890', account_name: 'Essence Kapital', bank_name: 'GCB Bank' },
  ]

  return (
    <>
      <Helmet>
        <title>{'Checkout — Essence Kapital'}</title>
      </Helmet>

      <div className="min-h-screen pt-20 pb-16 bg-gray-50">
        <div className="container-main max-w-6xl">

          <Link to="/cart" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary mb-6 transition-colors">
            <MdArrowBack size={16} />
            Back to Cart
          </Link>

          <h1 className="text-3xl font-black text-dark mb-2">Checkout</h1>
          <p className="text-gray-400 mb-8">Complete your order — site visits available across Ghana for installation services.</p>

          <div className="flex items-center justify-between max-w-md mb-10">
            {[
              { num: 1, label: 'Your Info' },
              { num: 2, label: 'Payment' },
              { num: 3, label: 'Review' },
            ].map(function (s, i, arr) {
              return (
                <div key={s.num} className="flex items-center flex-1">
                  <div className="flex flex-col items-center flex-shrink-0">
                    <motion.div
                      animate={{ scale: step === s.num ? 1.1 : 1 }}
                      className={'w-10 h-10 rounded-full flex items-center justify-center font-black text-sm transition-colors ' +
                        (step >= s.num ? 'bg-primary text-white' : 'bg-gray-200 text-gray-400')}
                    >
                      {step > s.num ? <MdCheckCircle size={18} /> : s.num}
                    </motion.div>
                    <span className={'text-xs font-semibold mt-2 ' + (step >= s.num ? 'text-dark' : 'text-gray-400')}>
                      {s.label}
                    </span>
                  </div>
                  {i < arr.length - 1 && (
                    <div className={'flex-1 h-0.5 mx-2 transition-colors ' + (step > s.num ? 'bg-primary' : 'bg-gray-200')} />
                  )}
                </div>
              )
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <AnimatePresence mode="wait">

                {/* STEP 1 */}
                {step === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100"
                  >
                    <h2 className="text-xl font-black text-dark mb-1">Delivery Information</h2>
                    <p className="text-sm text-gray-400 mb-6">We'll use these details to contact you and deliver your order.</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="md:col-span-2">
                        <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                          Full Name <span className="text-primary">*</span>
                        </label>
                        <div className="relative">
                          <MdPerson size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                          <input
                            value={info.customer_name}
                            onChange={function (e) { update('customer_name', e.target.value) }}
                            placeholder="Your full name"
                            className="input-field pl-10"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                          Phone <span className="text-primary">*</span>
                        </label>
                        <div className="relative">
                          <MdPhone size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                          <input
                            type="tel"
                            value={info.phone}
                            onChange={function (e) { update('phone', e.target.value) }}
                            placeholder="0XX XXX XXXX"
                            className="input-field pl-10"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                          Email <span className="text-gray-400 text-xs">(optional)</span>
                        </label>
                        <div className="relative">
                          <MdEmail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                          <input
                            type="email"
                            value={info.email}
                            onChange={function (e) { update('email', e.target.value) }}
                            placeholder="jnk@email.com"
                            className="input-field pl-10"
                          />
                        </div>
                      </div>

                      <div className="md:col-span-2">
                        <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                          City / Area <span className="text-primary">*</span>
                        </label>
                        <div className="relative">
                          <MdLocationOn size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                          <input
                            value={info.location}
                            onChange={function (e) { update('location', e.target.value) }}
                            placeholder="e.g. East Legon, Accra"
                            className="input-field pl-10"
                            required
                          />
                        </div>
                      </div>

                      <div className="md:col-span-2">
                        <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                          House Number / Street Address
                        </label>
                        <input
                          value={info.address_details}
                          onChange={function (e) { update('address_details', e.target.value) }}
                          placeholder="e.g. House #14, Ringway Estate"
                          className="input-field"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                          Landmark <span className="text-gray-400 text-xs">(helps us find you)</span>
                        </label>
                        <input
                          value={info.landmark}
                          onChange={function (e) { update('landmark', e.target.value) }}
                          placeholder="e.g. Near Total filling station"
                          className="input-field"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                          Order Notes <span className="text-gray-400 text-xs">(optional)</span>
                        </label>
                        <div className="relative">
                          <MdMessage size={18} className="absolute left-3.5 top-3 text-gray-400" />
                          <textarea
                            value={info.notes}
                            onChange={function (e) { update('notes', e.target.value) }}
                            placeholder="Any special instructions for your order..."
                            rows={3}
                            className="input-field pl-10 resize-none"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={function () { if (validateStep1()) setStep(2) }}
                      className="btn-primary w-full py-3.5 mt-6 flex items-center justify-center gap-2"
                    >
                      Continue to Payment
                      <MdArrowForward size={18} />
                    </button>
                  </motion.div>
                )}

                {/* STEP 2 */}
                {step === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100"
                  >
                    <h2 className="text-xl font-black text-dark mb-1">Payment Method</h2>
                    <p className="text-sm text-gray-400 mb-6">Choose how you'd like to pay for your order.</p>

                    <div className="space-y-3 mb-6">
                      {PAYMENT_METHODS.map(function (method) {
                        const Icon = method.icon
                        const selected = paymentMethod === method.id
                        return (
                          <motion.label
                            key={method.id}
                            whileHover={{ scale: 1.01 }}
                            className={'block cursor-pointer rounded-2xl p-5 border-2 transition-all ' +
                              (selected ? 'border-primary bg-primary-50' : 'border-gray-200 hover:border-gray-300')}
                          >
                            <input
                              type="radio"
                              name="payment"
                              value={method.id}
                              checked={selected}
                              onChange={function () { setPaymentMethod(method.id) }}
                              className="sr-only"
                            />
                            <div className="flex items-start gap-4">
                              <div className={'w-12 h-12 rounded-xl flex items-center justify-center text-white flex-shrink-0 ' + method.color}>
                                <Icon size={22} />
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1 flex-wrap">
                                  <h4 className="font-black text-dark">{method.name}</h4>
                                  {method.badge && (
                                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">
                                      {method.badge}
                                    </span>
                                  )}
                                </div>
                                <p className="text-sm text-gray-500 leading-relaxed">{method.description}</p>
                              </div>
                              <div className={'w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ' +
                                (selected ? 'border-primary bg-primary' : 'border-gray-300')}>
                                {selected && <MdCheckCircle size={16} className="text-white" />}
                              </div>
                            </div>
                          </motion.label>
                        )
                      })}
                    </div>

                    <AnimatePresence>
                      {paymentMethod === 'MOMO_MANUAL' && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden mb-6"
                        >
                          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5">
                            <h4 className="font-black text-dark mb-3 flex items-center gap-2">
                              <MdAccountBalance size={20} className="text-blue-500" />
                              Payment Details
                            </h4>
                            <p className="text-sm text-gray-600 mb-4">
                              Send <strong className="text-primary">{formatCurrency(grandTotal, currency)}</strong> to any of these accounts and upload proof below:
                            </p>

                            <div className="space-y-3">
                              {paymentAccounts.map(function (acc, i) {
                                return (
                                  <div key={i} className="bg-white rounded-xl p-3 flex items-center justify-between">
                                    <div>
                                      <p className="text-xs text-gray-400 font-semibold">{acc.label}</p>
                                      <p className="font-black text-dark">{acc.account_number}</p>
                                      <p className="text-xs text-gray-500">
                                        {acc.account_name}{acc.bank_name ? ' — ' + acc.bank_name : ''}
                                      </p>
                                    </div>
                                    <button
                                      onClick={function () { copyToClipboard(acc.account_number, acc.label) }}
                                      className="p-2 hover:bg-primary-50 hover:text-primary rounded-lg text-gray-400 transition-colors"
                                    >
                                      <MdContentCopy size={16} />
                                    </button>
                                  </div>
                                )
                              })}
                            </div>

                            <div className="mt-5">
                              <label className="text-sm font-semibold text-gray-700 block mb-2">
                                Upload Payment Screenshot <span className="text-primary">*</span>
                              </label>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={function (e) { setPaymentProof(e.target.files[0]) }}
                                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-100 file:text-blue-600 file:font-semibold hover:file:bg-blue-200"
                              />
                              {paymentProof && (
                                <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                                  <MdCheckCircle size={14} />
                                  {paymentProof.name}
                                </p>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="flex gap-3">
                      <button
                        onClick={function () { setStep(1) }}
                        className="btn-outline flex-shrink-0 px-5"
                      >
                        <MdArrowBack size={18} />
                        Back
                      </button>
                      <button
                        onClick={function () {
                          if (paymentMethod === 'MOMO_MANUAL' && !paymentProof) {
                            toast.error('Please upload payment proof')
                            return
                          }
                          setStep(3)
                        }}
                        className="btn-primary flex-1 py-3.5 flex items-center justify-center gap-2"
                      >
                        Review Order
                        <MdArrowForward size={18} />
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* STEP 3 */}
                {step === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-5"
                  >
                    <div className="bg-white rounded-2xl p-6 border border-gray-100">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-black text-dark">Delivery Information</h3>
                        <button
                          onClick={function () { setStep(1) }}
                          className="text-xs text-primary font-semibold hover:underline"
                        >
                          Edit
                        </button>
                      </div>
                      <div className="text-sm space-y-1 text-gray-600">
                        <p><strong className="text-dark">{info.customer_name}</strong></p>
                        <p>{info.phone}</p>
                        {info.email && <p>{info.email}</p>}
                        <p>{info.location}{info.address_details ? ' — ' + info.address_details : ''}</p>
                        {info.landmark && <p className="text-gray-400">📍 {info.landmark}</p>}
                        {info.notes && <p className="text-gray-400 italic mt-2">"{info.notes}"</p>}
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl p-6 border border-gray-100">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-black text-dark">Payment Method</h3>
                        <button
                          onClick={function () { setStep(2) }}
                          className="text-xs text-primary font-semibold hover:underline"
                        >
                          Edit
                        </button>
                      </div>
                      <p className="text-sm text-gray-600">
                        {paymentMethod === 'CASH_ON_DELIVERY'
                          ? '💵 Pay with cash or MoMo on delivery'
                          : '🏦 MoMo / Bank Transfer (proof uploaded)'
                        }
                      </p>
                    </div>

                    <div className="bg-dark rounded-2xl p-6 text-white">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-gray-300">Total to pay</span>
                        <span className="text-3xl font-black text-primary">
                          {formatCurrency(grandTotal, currency)}
                        </span>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={placeOrder}
                        disabled={submitting}
                        className="bg-primary text-white w-full py-4 rounded-xl font-black text-base flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors disabled:opacity-50"
                      >
                        {submitting
                          ? <><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Placing Order...</>
                          : <><MdLock size={18} />Place Order</>
                        }
                      </motion.button>
                      <p className="text-xs text-gray-400 text-center mt-3">
                        🔒 Your details are secure. We'll contact you to confirm.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Order summary sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl p-6 border border-gray-100 sticky top-24">
                <h3 className="font-black text-dark mb-4">Order Summary</h3>

                <div className="space-y-3 max-h-64 overflow-y-auto pb-3 border-b border-gray-100">
                  {items.map(function (item) {
                    return (
                      <div key={item._id} className="flex gap-3 items-start">
                        <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                          {item.thumbnail
                            ? <img src={item.thumbnail} alt={item.name} className="w-full h-full object-cover" />
                            : <div className="w-full h-full flex items-center justify-center">📦</div>
                          }
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-dark truncate">{item.name}</p>
                          <p className="text-xs text-gray-400">Qty: {item.qty}</p>
                        </div>
                        <p className="text-sm font-black text-dark">
                          {formatCurrency(item.unit_price * item.qty, currency)}
                        </p>
                      </div>
                    )
                  })}
                </div>

                <div className="space-y-2 py-4 border-b border-gray-100 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Subtotal</span>
                    <span className="font-semibold text-dark">{formatCurrency(subtotal, currency)}</span>
                  </div>
                  {promoDiscount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Promo ({promoCode})</span>
                      <span className="font-semibold">-{formatCurrency(promoDiscount, currency)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-500">Delivery</span>
                    <span className={'font-semibold ' + (finalDelivery === 0 ? 'text-green-600' : 'text-dark')}>
                      {finalDelivery === 0 ? 'FREE' : formatCurrency(finalDelivery, currency)}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-4">
                  <span className="font-bold text-dark">Total</span>
                  <span className="text-xl font-black text-primary">
                    {formatCurrency(grandTotal, currency)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}