import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { useQuery } from '@tanstack/react-query'
import { MdCalculate, MdArrowForward, MdPhone } from 'react-icons/md'
import { estimatorAPI } from '../services/api'
import { useSettings } from '../hooks/useSettings'
import { formatCurrency } from '../utils/formatters'
import toast from 'react-hot-toast'

export default function Estimator() {
  const { settings, currency } = useSettings()
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const [inputs, setInputs] = useState({ width: '', height: '', quantity: 1, length: '' })
  const [customerInfo, setCustomerInfo] = useState({ name: '', phone: '' })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const { data: templatesData } = useQuery({
    queryKey: ['estimator-templates'],
    queryFn: async function () {
      const res = await estimatorAPI.getTemplates()
      return res.data.data
    },
  })

  const templates = (templatesData || []).filter(function (t) { return t.is_active })

  async function handleCalculate(e) {
  e.preventDefault()
  if (!selectedTemplate) { toast.error('Select a service first'); return }

  // Calculate locally first as backup
  const w = parseFloat(inputs.width) || 0
  const h = parseFloat(inputs.height) || 0
  const l = parseFloat(inputs.length) || 0
  const qty = parseInt(inputs.quantity) || 1

  let area = 0
  if (w > 0 && h > 0) area = w * h
  if (l > 0 && w > 0) area = l * w

  let price = 0
  if (selectedTemplate.price_per_sqm > 0 && area > 0) {
    price += selectedTemplate.price_per_sqm * area * qty
  }
  if (selectedTemplate.price_per_length > 0 && l > 0) {
    price += selectedTemplate.price_per_length * l * qty
  }
  if (selectedTemplate.base_price > 0) {
    price += selectedTemplate.base_price * qty
  }
  if (selectedTemplate.installation_fee > 0) {
    price += selectedTemplate.installation_fee * qty
  }

  if (price === 0) {
    toast.error('Please enter valid measurements')
    return
  }

  setLoading(true)
  try {
    const res = await estimatorAPI.calculate({
      template_id: selectedTemplate._id,
      inputs,
      customer_name: customerInfo.name,
      customer_phone: customerInfo.phone,
    })
    setResult(res.data.data)
  } catch (err) {
    // Use local calculation if API fails
    setResult({
      estimated_price: price,
      disclaimer: selectedTemplate.disclaimer || 'This is an estimate. Final price confirmed after site visit.',
      breakdown: {
        material_cost: price - (selectedTemplate.installation_fee * qty || 0),
        installation_fee: selectedTemplate.installation_fee * qty || 0,
      },
    })
    toast('Showing local estimate. Contact us for formal quote.', { icon: 'ℹ️' })
  } finally {
    setLoading(false)
  }
}

  const waLink = settings.whatsapp
    ? 'https://wa.me/' + settings.whatsapp +
      '?text=Hello%20Essence%20Kapital%2C%20I%20used%20the%20cost%20estimator%20and%20would%20like%20a%20formal%20quote.'
    : '#'

  return (
    <>
      <Helmet>
        <title>Cost Estimator — Essence Kapital</title>
        <meta name="description" content="Get an instant cost estimate for aluminum windows, doors, pergolas and more from Essence Kapital." />
      </Helmet>

      {/* Hero */}
      <section className="relative py-28 bg-dark overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: 'url(https://res.cloudinary.com/dgttawbta/image/upload/v1777040524/POP3_miczgp.jpg)' }} />
        <div className="absolute inset-0 bg-gradient-to-r from-dark/90 to-dark/60" />
        <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary" />
        <div className="relative container-main">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="w-16 h-1 bg-primary rounded-full mb-6" />
            <p className="text-primary font-bold text-sm uppercase tracking-widest mb-3">Instant Pricing</p>
            <h1 className="text-4xl md:text-6xl font-black text-white leading-tight mb-4">
              Cost <span className="text-primary">Estimator</span>
            </h1>
            <p className="text-gray-300 text-lg max-w-xl leading-relaxed">
              Get an instant estimate for your aluminum or engineering project.
              Enter your measurements and we'll calculate the approximate cost.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding bg-gray-50">
        <div className="container-main max-w-4xl">
          <form onSubmit={handleCalculate}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

              {/* Left — form */}
              <div className="space-y-6">

                {/* Service selection */}
                <div className="bg-white rounded-2xl p-6 border border-gray-100">
                  <h3 className="font-black text-dark mb-4 flex items-center gap-2">
                    <MdCalculate size={22} className="text-primary" />
                    Select Service
                  </h3>
                  <div className="grid grid-cols-1 gap-3">
                    {templates.length === 0
                      ? <p className="text-gray-400 text-sm">No estimator templates configured yet.</p>
                      : templates.map(function (t) {
                          return (
                            <button
                              key={t._id}
                              type="button"
                              onClick={function () { setSelectedTemplate(t); setResult(null) }}
                              className={'w-full text-left p-4 rounded-xl border-2 transition-all ' +
                                (selectedTemplate?._id === t._id
                                  ? 'border-primary bg-primary-50'
                                  : 'border-gray-200 hover:border-gray-300')}
                            >
                              <p className={'font-bold text-sm ' + (selectedTemplate?._id === t._id ? 'text-primary' : 'text-dark')}>
                                {t.name}
                              </p>
                              {t.category && <p className="text-xs text-gray-400 mt-0.5">{t.category}</p>}
                            </button>
                          )
                        })
                    }
                  </div>
                </div>

                {/* Measurements */}
                {selectedTemplate && (
                  <div className="bg-white rounded-2xl p-6 border border-gray-100">
                    <h3 className="font-black text-dark mb-4">Measurements</h3>
                    <div className="grid grid-cols-2 gap-4">
                      {selectedTemplate.requires_width && (
                        <div>
                          <label className="text-sm font-semibold text-gray-700 block mb-1.5">Width (m)</label>
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            value={inputs.width}
                            onChange={function (e) { setInputs(function (p) { return { ...p, width: e.target.value } }) }}
                            placeholder="e.g. 1.2"
                            className="input-field"
                            required
                          />
                        </div>
                      )}
                      {selectedTemplate.requires_height && (
                        <div>
                          <label className="text-sm font-semibold text-gray-700 block mb-1.5">Height (m)</label>
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            value={inputs.height}
                            onChange={function (e) { setInputs(function (p) { return { ...p, height: e.target.value } }) }}
                            placeholder="e.g. 1.5"
                            className="input-field"
                            required
                          />
                        </div>
                      )}
                      {selectedTemplate.requires_length && (
                        <div>
                          <label className="text-sm font-semibold text-gray-700 block mb-1.5">Length (m)</label>
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            value={inputs.length}
                            onChange={function (e) { setInputs(function (p) { return { ...p, length: e.target.value } }) }}
                            placeholder="e.g. 3.0"
                            className="input-field"
                            required
                          />
                        </div>
                      )}
                      {selectedTemplate.requires_quantity && (
                        <div>
                          <label className="text-sm font-semibold text-gray-700 block mb-1.5">Quantity</label>
                          <input
                            type="number"
                            min="1"
                            value={inputs.quantity}
                            onChange={function (e) { setInputs(function (p) { return { ...p, quantity: e.target.value } }) }}
                            className="input-field"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Contact info */}
                <div className="bg-white rounded-2xl p-6 border border-gray-100">
                  <h3 className="font-black text-dark mb-4">Your Details (optional)</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-semibold text-gray-700 block mb-1.5">Name</label>
                      <input
                        value={customerInfo.name}
                        onChange={function (e) { setCustomerInfo(function (p) { return { ...p, name: e.target.value } }) }}
                        placeholder="Your name"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-gray-700 block mb-1.5">Phone</label>
                      <input
                        value={customerInfo.phone}
                        onChange={function (e) { setCustomerInfo(function (p) { return { ...p, phone: e.target.value } }) }}
                        placeholder="0XX XXX XXXX"
                        className="input-field"
                      />
                    </div>
                  </div>
                </div>

                <motion.button
                  type="submit"
                  disabled={loading || !selectedTemplate}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="btn-primary w-full py-4 text-base flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading
                    ? <><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Calculating...</>
                    : <><MdCalculate size={20} />Calculate Estimate</>
                  }
                </motion.button>
              </div>

              {/* Right — result */}
              <div>
                {result
                  ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm"
                    >
                      <div className="bg-primary p-6 text-white">
                        <p className="text-white/70 text-sm mb-1">Estimated Cost</p>
                        <p className="text-4xl font-black">{formatCurrency(result.estimated_price, currency)}</p>
                        <p className="text-white/70 text-xs mt-2">
                          {result.disclaimer || 'This is an estimate. Final price confirmed after site visit.'}
                        </p>
                      </div>

                      <div className="p-6 space-y-3">
                        {result.breakdown && Object.keys(result.breakdown).map(function (key) {
                          return (
                            <div key={key} className="flex justify-between text-sm">
                              <span className="text-gray-500 capitalize">{key.replace(/_/g, ' ')}</span>
                              <span className="font-semibold text-dark">{formatCurrency(result.breakdown[key], currency)}</span>
                            </div>
                          )
                        })}

                        <div className="pt-4 border-t border-gray-100 space-y-3">
                          <Link to="/contact">
                            <motion.button
                              whileHover={{ scale: 1.03 }}
                              className="w-full btn-primary flex items-center justify-center gap-2 mb-3"
                            >
                              Get Formal Quote
                              <MdArrowForward size={18} />
                            </motion.button>
                          </Link>
                          <a href={waLink} target="_blank" rel="noreferrer">
                            <motion.button
                              whileHover={{ scale: 1.03 }}
                              className="w-full flex items-center justify-center gap-2 border border-green-500 text-green-600 py-3 rounded-xl font-bold text-sm hover:bg-green-500 hover:text-white transition-all"
                            >
                              <MdPhone size={18} />
                              Discuss on WhatsApp
                            </motion.button>
                          </a>
                        </div>
                      </div>
                    </motion.div>
                  )
                  : (
                    <div className="bg-white rounded-2xl p-8 border border-gray-100 text-center h-full flex flex-col items-center justify-center">
                      <MdCalculate size={64} className="text-gray-200 mb-4" />
                      <h3 className="font-black text-dark text-xl mb-2">Get an Instant Estimate</h3>
                      <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
                        Select a service, enter your measurements, and we'll calculate an estimated price immediately.
                      </p>
                    </div>
                  )
                }
              </div>

            </div>
          </form>
        </div>
      </section>
    </>
  )
}