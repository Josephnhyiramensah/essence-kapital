import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import {
  MdPhone, MdEmail, MdLocationOn, MdWhatsapp,
  MdSend, MdAccessTime,
} from 'react-icons/md'
import { crmAPI } from '../services/api'
import { useSettings } from '../hooks/useSettings'
import { trackQuoteSubmit, trackContactSubmit } from '../utils/analytics'

const serviceOptions = [
  'Civil & Structural Engineering',
  'Building Construction & Renovation',
  'Aluminum Fabrication & Installation',
  'Pergolas, Louvers & Facades',
  'Air Conditioning',
  'Project Management',
  'Custom Engineering Solutions',
  'Other',
]

export default function Contact() {
  const { settings } = useSettings()
  const [activeTab, setActiveTab] = useState('quote')
  const [loading, setLoading] = useState(false)

  const quoteForm = useForm()
  const contactForm = useForm()

  const waLink = settings.whatsapp
    ? 'https://wa.me/' + settings.whatsapp + '?text=Hello%20Essence%20Kapital%2C%20I%20would%20like%20to%20request%20a%20quote.'
    : '#'

  async function submitQuote(data) {
    setLoading(true)
    try {
      await crmAPI.submitQuote(data)
      trackQuoteSubmit()
      toast.success('Quote request submitted! We will contact you shortly.')
      quoteForm.reset()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function submitContact(data) {
    setLoading(true)
    try {
      await crmAPI.submitContact(data)
      trackContactSubmit()
      toast.success('Message sent! We will get back to you soon.')
      contactForm.reset()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>Contact Us — Essence Kapital Engineering & Aluminum Works</title>
        <meta name="description" content="Get in touch with Essence Kapital. Request a free quote, send us a message or chat on WhatsApp." />
      </Helmet>

      {/* ── PAGE HERO ──────────────────────────────────────────────────── */}
      <section className="relative py-32 bg-dark overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1423666639041-f56000c27a9a?w=1400&q=80)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-dark to-dark/60" />
        <div className="relative container-main">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="w-16 h-1 bg-primary rounded-full mb-6" />
            <p className="text-primary font-semibold text-sm uppercase tracking-widest mb-3">Get In Touch</p>
            <h1 className="text-4xl md:text-6xl font-black text-white leading-tight mb-6">
              Contact <span className="text-primary">Us</span>
            </h1>
            <p className="text-gray-300 text-lg max-w-xl leading-relaxed">
              Ready to start your project? Request a free quote or send us a message.
              We respond within 24 hours.
            </p>
            <div className="flex gap-2 mt-6 text-sm text-gray-400">
              <Link to="/" className="hover:text-primary transition-colors">Home</Link>
              <span>/</span>
              <span className="text-white">Contact</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── MAIN CONTENT ───────────────────────────────────────────────── */}
      <section className="section-padding bg-gray-50">
        <div className="container-main">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

            {/* Left — Contact info */}
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-black text-dark mb-2">Get In Touch</h2>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Reach out through any channel. Our team is ready to assist you with
                  your engineering and aluminum needs.
                </p>
              </div>

              {/* Contact cards */}
              {settings.phones && settings.phones[0] && (
                <a href={'tel:' + settings.phones[0]}>
                  <div className="flex items-center gap-4 p-5 bg-white rounded-2xl border border-gray-100 hover:border-primary hover:shadow-md transition-all group">
                    <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-primary transition-colors">
                      <MdPhone size={22} className="text-primary group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-0.5">Phone</p>
                      <p className="font-semibold text-dark text-sm">{settings.phones[0]}</p>
                    </div>
                  </div>
                </a>
              )}

              {settings.email && (
                <a href={'mailto:' + settings.email}>
                  <div className="flex items-center gap-4 p-5 bg-white rounded-2xl border border-gray-100 hover:border-primary hover:shadow-md transition-all group">
                    <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-primary transition-colors">
                      <MdEmail size={22} className="text-primary group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-0.5">Email</p>
                      <p className="font-semibold text-dark text-sm">{settings.email}</p>
                    </div>
                  </div>
                </a>
              )}

              {settings.whatsapp && (
                <a href={waLink} target="_blank" rel="noreferrer">
                  <div className="flex items-center gap-4 p-5 bg-white rounded-2xl border border-gray-100 hover:border-green-500 hover:shadow-md transition-all group">
                    <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-green-500 transition-colors">
                      <MdWhatsapp size={22} className="text-green-500 group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-0.5">WhatsApp</p>
                      <p className="font-semibold text-dark text-sm">+{settings.whatsapp}</p>
                    </div>
                  </div>
                </a>
              )}

              {settings.address && (
                <div className="flex items-start gap-4 p-5 bg-white rounded-2xl border border-gray-100">
                  <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <MdLocationOn size={22} className="text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-0.5">Office</p>
                    <p className="font-semibold text-dark text-sm">{settings.address}</p>
                  </div>
                </div>
              )}

              {/* Business hours */}
              {settings.business_hours && (
                <div className="p-5 bg-dark text-white rounded-2xl">
                  <div className="flex items-center gap-2 mb-4">
                    <MdAccessTime size={18} className="text-primary" />
                    <p className="font-semibold text-sm">Business Hours</p>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Mon – Fri</span>
                      <span>{settings.business_hours.monday_friday}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Saturday</span>
                      <span>{settings.business_hours.saturday}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Sunday</span>
                      <span className="text-gray-400">{settings.business_hours.sunday}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right — Forms */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">

                {/* Tabs */}
                <div className="flex border-b border-gray-100">
                  <button
                    onClick={function () { setActiveTab('quote') }}
                    className={'flex-1 py-4 text-sm font-semibold transition-colors ' +
                      (activeTab === 'quote'
                        ? 'text-primary border-b-2 border-primary bg-primary-50'
                        : 'text-gray-400 hover:text-dark')}
                  >
                    Request a Quote
                  </button>
                  <button
                    onClick={function () { setActiveTab('contact') }}
                    className={'flex-1 py-4 text-sm font-semibold transition-colors ' +
                      (activeTab === 'contact'
                        ? 'text-primary border-b-2 border-primary bg-primary-50'
                        : 'text-gray-400 hover:text-dark')}
                  >
                    Send a Message
                  </button>
                </div>

                <div className="p-8">

                  {/* Quote Form */}
                  {activeTab === 'quote' && (
                    <motion.form
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      onSubmit={quoteForm.handleSubmit(submitQuote)}
                      className="space-y-5"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-sm font-medium text-gray-700">
                            Full Name <span className="text-red-500">*</span>
                          </label>
                          <input
                            {...quoteForm.register('full_name', { required: true })}
                            placeholder="Your full name"
                            className="input-field"
                          />
                          {quoteForm.formState.errors.full_name && (
                            <span className="text-xs text-red-500">Name is required</span>
                          )}
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-sm font-medium text-gray-700">
                            Phone Number <span className="text-red-500">*</span>
                          </label>
                          <input
                            {...quoteForm.register('phone', { required: true })}
                            placeholder="0XX XXX XXXX"
                            className="input-field"
                          />
                          {quoteForm.formState.errors.phone && (
                            <span className="text-xs text-red-500">Phone is required</span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-700">Email Address</label>
                        <input
                          {...quoteForm.register('email')}
                          type="email"
                          placeholder="your@email.com (optional)"
                          className="input-field"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-700">Service Type</label>
                        <select {...quoteForm.register('service_type')} className="input-field">
                          <option value="">Select a service...</option>
                          {serviceOptions.map(function (s) {
                            return <option key={s} value={s}>{s}</option>
                          })}
                        </select>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-700">
                          Project Description <span className="text-red-500">*</span>
                        </label>
                        <textarea
                          {...quoteForm.register('message', { required: true })}
                          rows={5}
                          placeholder="Describe your project — location, size, timeline, any specific requirements..."
                          className="input-field resize-none"
                        />
                        {quoteForm.formState.errors.message && (
                          <span className="text-xs text-red-500">Please describe your project</span>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={loading}
                        className="btn-primary w-full py-3.5 flex items-center justify-center gap-2"
                      >
                        {loading
                          ? (
                            <>
                              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              Submitting...
                            </>
                          )
                          : (
                            <>
                              <MdSend size={18} />
                              Submit Quote Request
                            </>
                          )
                        }
                      </button>
                    </motion.form>
                  )}

                  {/* Contact Form */}
                  {activeTab === 'contact' && (
                    <motion.form
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      onSubmit={contactForm.handleSubmit(submitContact)}
                      className="space-y-5"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-sm font-medium text-gray-700">
                            Full Name <span className="text-red-500">*</span>
                          </label>
                          <input
                            {...contactForm.register('full_name', { required: true })}
                            placeholder="Your full name"
                            className="input-field"
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-sm font-medium text-gray-700">Phone Number</label>
                          <input
                            {...contactForm.register('phone')}
                            placeholder="0XX XXX XXXX"
                            className="input-field"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-700">Email Address</label>
                        <input
                          {...contactForm.register('email')}
                          type="email"
                          placeholder="your@email.com"
                          className="input-field"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-700">Subject</label>
                        <input
                          {...contactForm.register('subject')}
                          placeholder="What is this about?"
                          className="input-field"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-700">
                          Message <span className="text-red-500">*</span>
                        </label>
                        <textarea
                          {...contactForm.register('message', { required: true })}
                          rows={5}
                          placeholder="Your message..."
                          className="input-field resize-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={loading}
                        className="btn-primary w-full py-3.5 flex items-center justify-center gap-2"
                      >
                        {loading
                          ? (
                            <>
                              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              Sending...
                            </>
                          )
                          : (
                            <>
                              <MdSend size={18} />
                              Send Message
                            </>
                          )
                        }
                      </button>
                    </motion.form>
                  )}

                </div>
              </div>

              {/* Google map placeholder */}
              {settings.map_link && (
                <div className="mt-6 rounded-3xl overflow-hidden h-64 border border-gray-100">
                  <iframe
                    src={settings.map_link}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    title="Essence Kapital Location"
                  />
                </div>
              )}
            </div>

          </div>
        </div>
      </section>

    </>
  )
}