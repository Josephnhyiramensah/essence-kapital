import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { MdSave, MdAdd, MdDelete, MdAccountBalance } from 'react-icons/md'
import { settingsAPI, contentAPI } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import toast from 'react-hot-toast'

const socialPlatforms = ['facebook', 'instagram', 'linkedin', 'youtube', 'tiktok', 'twitter', 'whatsapp']

const legalPages = [
  { slug: 'privacy-policy',   label: 'Privacy Policy' },
  { slug: 'terms-conditions', label: 'Terms & Conditions' },
  { slug: 'refund-policy',    label: 'Refund Policy' },
  { slug: 'cookie-policy',    label: 'Cookie Policy' },
]

const paymentTypes = [
  { value: 'MOMO', label: 'Mobile Money' },
  { value: 'BANK', label: 'Bank Account' },
  { value: 'CASH', label: 'Cash' },
  { value: 'OTHER', label: 'Other' },
]

export default function Settings() {
  const { isSuperAdmin } = useAuth()
  const qc = useQueryClient()
  const [form, setForm] = useState(null)
const [legalTab, setLegalTab] = useState('privacy-policy')
const [legalContent, setLegalContent] = useState('')
const [activeSection, setActiveSection] = useState('company')

// Trackers for "adjust state during render" pattern
const [dataLoaded, setDataLoaded] = useState(false)
const [loadedLegalTab, setLoadedLegalTab] = useState(null)

  const { data } = useQuery({
    queryKey: ['settings'],
    queryFn: async function () { const res = await settingsAPI.get(); return res.data.data },
  })

  const { data: legalData } = useQuery({
    queryKey: ['legal', legalTab],
    queryFn: async function () { const res = await contentAPI.getLegal(legalTab); return res.data.data },
    enabled: activeSection === 'legal',
  })

  // Initialize form during render (React's recommended pattern for derived state)
if (data && !dataLoaded) {
  setDataLoaded(true)
  setForm({
    name: data.name || '',
    tagline: data.tagline || '',
    about_short: data.about_short || '',
    address: data.address || '',
    email: data.email || '',
    order_notification_email: data.order_notification_email || '',
    whatsapp: data.whatsapp || '',
    phones: (data.phones || []).join('\n'),
    currency: data.currency || 'GHS',
    default_delivery_fee: data.default_delivery_fee || 0,
    free_delivery_threshold: data.free_delivery_threshold || 0,
    tax_rate: data.tax_rate || 0,
    max_team_members: data.max_team_members || 4,
    maintenance_mode: data.maintenance_mode || false,
    allow_guest_checkout: data.allow_guest_checkout !== false,
    ga4_measurement_id: data.ga4_measurement_id || '',
    gtm_id: data.gtm_id || '',
    meta_pixel_id: data.meta_pixel_id || '',
    tiktok_pixel_id: data.tiktok_pixel_id || '',
    hotjar_id: data.hotjar_id || '',
    social_links: data.social_links || [],
    payment_methods: data.payment_methods || [],
    business_hours: data.business_hours || { monday_friday: '8:00 AM – 5:00 PM', saturday: '9:00 AM – 2:00 PM', sunday: 'Closed' },
    announcement_banner: data.announcement_banner || { text: '', is_active: false, bg_color: '#FF5500', text_color: '#ffffff' },
  })
}

// Sync legal content when tab changes and data is loaded
if (legalData && loadedLegalTab !== legalTab) {
  setLoadedLegalTab(legalTab)
  setLegalContent(legalData.content || '')
}

  const saveMutation = useMutation({
    mutationFn: async function (formData) {
      const payload = {
        ...formData,
        phones: formData.phones.split('\n').map(function (p) { return p.trim() }).filter(Boolean),
      }
      return settingsAPI.update(payload)
    },
    onSuccess: function () {
      qc.invalidateQueries({ queryKey: ['settings'] })
      toast.success('Settings saved')
    },
    onError: function (err) {
      toast.error(err.response?.data?.message || 'Failed to save settings')
    },
  })

  const saveLegalMutation = useMutation({
    mutationFn: function () {
      return contentAPI.saveLegal(legalTab, { content: legalContent })
    },
    onSuccess: function () {
      qc.invalidateQueries({ queryKey: ['legal', legalTab] })
      toast.success('Legal page saved')
    },
    onError: function () { toast.error('Failed to save') },
  })

  if (!form) return <div className="text-center py-20 text-gray-400">Loading settings...</div>

  function updateForm(key, value) { setForm(function (p) { return { ...p, [key]: value } }) }
  function updateHours(key, value) { setForm(function (p) { return { ...p, business_hours: { ...p.business_hours, [key]: value } } }) }
  function updateBanner(key, value) { setForm(function (p) { return { ...p, announcement_banner: { ...p.announcement_banner, [key]: value } } }) }

  function addPaymentMethod() {
    updateForm('payment_methods', [
      ...(form.payment_methods || []),
      {
        label: '',
        type: 'MOMO',
        account_number: '',
        account_name: 'Essence Kapital',
        bank_name: '',
        is_active: true,
        sort_order: (form.payment_methods || []).length,
      },
    ])
  }

  function updatePaymentMethod(index, key, value) {
    const updated = [...form.payment_methods]
    updated[index] = { ...updated[index], [key]: value }
    updateForm('payment_methods', updated)
  }

  function removePaymentMethod(index) {
    if (window.confirm('Remove this payment method?')) {
      updateForm('payment_methods', form.payment_methods.filter(function (_, i) { return i !== index }))
    }
  }

  function updateSocial(index, key, value) {
    const updated = [...form.social_links]
    updated[index] = { ...updated[index], [key]: value }
    updateForm('social_links', updated)
  }

  function removeSocial(index) {
    updateForm('social_links', form.social_links.filter(function (_, i) { return i !== index }))
  }

  function addSocial() {
    updateForm('social_links', [
      ...(form.social_links || []),
      { platform: 'facebook', url: '', is_active: true, sort_order: (form.social_links || []).length },
    ])
  }

  const sections = [
    { id: 'company',   label: 'Company Info' },
    { id: 'contact',   label: 'Contact & Hours' },
    { id: 'shop',      label: 'Shop Settings' },
    { id: 'payment',   label: 'Payment Methods' },
    { id: 'social',    label: 'Social Media' },
    { id: 'tracking',  label: 'Analytics' },
    { id: 'legal',     label: 'Legal Pages' },
    ...(isSuperAdmin ? [{ id: 'system', label: 'System' }] : []),
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black text-dark">Settings</h2>
        <p className="text-gray-400 text-sm">Manage your platform configuration</p>
      </div>

      {/* Section tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {sections.map(function (s) {
          return (
            <button
              key={s.id}
              onClick={function () { setActiveSection(s.id) }}
              className={'flex-shrink-0 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ' +
                (activeSection === s.id ? 'bg-primary text-white' : 'bg-gray-100 text-gray-500 hover:bg-primary-50')}
            >
              {s.label}
            </button>
          )
        })}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8">

        {/* COMPANY INFO */}
        {activeSection === 'company' && (
          <div className="space-y-5">
            <h3 className="font-black text-dark text-lg mb-5">Company Information</h3>
            {[
              { key: 'name', label: 'Company Name', placeholder: 'Essence Kapital' },
              { key: 'tagline', label: 'Tagline', placeholder: 'Engineering Precision. Aluminum Excellence.' },
            ].map(function (f) {
              return (
                <div key={f.key}>
                  <label className="text-sm font-semibold text-gray-700 block mb-1.5">{f.label}</label>
                  <input value={form[f.key]} onChange={function (e) { updateForm(f.key, e.target.value) }} placeholder={f.placeholder} className="input-field" />
                </div>
              )
            })}

            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1.5">About (short)</label>
              <textarea value={form.about_short} onChange={function (e) { updateForm('about_short', e.target.value) }} rows={3} placeholder="Brief company description for footer..." className="input-field resize-none" />
            </div>

            <div className="bg-gray-50 rounded-2xl p-5">
              <h4 className="font-bold text-dark mb-4">Announcement Banner</h4>
              <div className="space-y-3">
                <input value={form.announcement_banner?.text} onChange={function (e) { updateBanner('text', e.target.value) }} placeholder="e.g. Use code EKLAUNCH for 10% off!" className="input-field text-sm" />
                <div className="flex gap-4 items-center flex-wrap">
                  <label className="flex items-center gap-2 cursor-pointer text-sm">
                    <input type="checkbox" checked={form.announcement_banner?.is_active} onChange={function (e) { updateBanner('is_active', e.target.checked) }} className="w-4 h-4 accent-primary" />
                    Show banner
                  </label>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-gray-500">BG:</span>
                    <input type="color" value={form.announcement_banner?.bg_color || '#FF5500'} onChange={function (e) { updateBanner('bg_color', e.target.value) }} className="w-10 h-8 rounded cursor-pointer border border-gray-200" />
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-gray-500">Text:</span>
                    <input type="color" value={form.announcement_banner?.text_color || '#ffffff'} onChange={function (e) { updateBanner('text_color', e.target.value) }} className="w-10 h-8 rounded cursor-pointer border border-gray-200" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CONTACT & HOURS */}
        {activeSection === 'contact' && (
          <div className="space-y-5">
            <h3 className="font-black text-dark text-lg mb-5">Contact Information</h3>
            {[
              { key: 'address', label: 'Office Address', placeholder: 'P.O. Box GP 20399, Accra' },
              { key: 'email', label: 'Main Email', placeholder: 'info@essencekapital.com' },
              { key: 'order_notification_email', label: 'Order Alert Email', placeholder: 'orders@essencekapital.com' },
              { key: 'whatsapp', label: 'WhatsApp Number', placeholder: '233243010495 (no +)' },
            ].map(function (f) {
              return (
                <div key={f.key}>
                  <label className="text-sm font-semibold text-gray-700 block mb-1.5">{f.label}</label>
                  <input value={form[f.key]} onChange={function (e) { updateForm(f.key, e.target.value) }} placeholder={f.placeholder} className="input-field" />
                </div>
              )
            })}

            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1.5">Phone Numbers (one per line)</label>
              <textarea value={form.phones} onChange={function (e) { updateForm('phones', e.target.value) }} rows={4} placeholder={'+233243010495\n0545073435\n0242563081'} className="input-field resize-none font-mono text-sm" />
            </div>

            <div className="bg-gray-50 rounded-2xl p-5">
              <h4 className="font-bold text-dark mb-4">Business Hours</h4>
              <div className="space-y-3">
                {[
                  { key: 'monday_friday', label: 'Monday – Friday' },
                  { key: 'saturday', label: 'Saturday' },
                  { key: 'sunday', label: 'Sunday' },
                ].map(function (h) {
                  return (
                    <div key={h.key} className="flex items-center gap-4">
                      <span className="text-sm text-gray-500 w-36 flex-shrink-0">{h.label}</span>
                      <input
                        value={form.business_hours?.[h.key] || ''}
                        onChange={function (e) { updateHours(h.key, e.target.value) }}
                        placeholder="8:00 AM – 5:00 PM"
                        className="input-field flex-1 text-sm"
                      />
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* SHOP SETTINGS */}
        {activeSection === 'shop' && (
          <div className="space-y-5">
            <h3 className="font-black text-dark text-lg mb-5">Shop Configuration</h3>
            <div className="grid grid-cols-2 gap-5">
              {[
                { key: 'currency', label: 'Currency Code', placeholder: 'GHS' },
                { key: 'default_delivery_fee', label: 'Default Delivery Fee (GHS)', type: 'number' },
                { key: 'free_delivery_threshold', label: 'Free Delivery Above (GHS)', type: 'number' },
                { key: 'tax_rate', label: 'Tax Rate (%)', type: 'number' },
              ].map(function (f) {
                return (
                  <div key={f.key}>
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">{f.label}</label>
                    <input type={f.type || 'text'} value={form[f.key]} onChange={function (e) { updateForm(f.key, e.target.value) }} placeholder={f.placeholder} className="input-field" />
                  </div>
                )
              })}
            </div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" checked={form.allow_guest_checkout} onChange={function (e) { updateForm('allow_guest_checkout', e.target.checked) }} className="w-4 h-4 accent-primary" />
              <span className="text-sm font-medium text-dark">Allow guest checkout (no login required)</span>
            </label>
          </div>
        )}

        {/* PAYMENT METHODS */}
        {activeSection === 'payment' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-black text-dark text-lg">Payment Methods</h3>
                <p className="text-sm text-gray-400">These accounts appear at checkout when customers choose MoMo/Bank Transfer</p>
              </div>
              <button onClick={addPaymentMethod} className="btn-primary flex items-center gap-2 text-sm">
                <MdAdd size={18} />
                Add Method
              </button>
            </div>

            <div className="space-y-3">
              {(form.payment_methods || []).length === 0 && (
                <div className="bg-gray-50 rounded-2xl p-8 text-center">
                  <MdAccountBalance size={40} className="mx-auto mb-3 text-gray-300" />
                  <p className="text-gray-400 text-sm mb-3">No payment methods configured</p>
                  <button onClick={addPaymentMethod} className="text-primary text-sm font-bold hover:underline">
                    Add your first payment method
                  </button>
                </div>
              )}

              {(form.payment_methods || []).map(function (pm, i) {
                return (
                  <div key={i} className="bg-gray-50 rounded-2xl p-5 space-y-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <span className={'w-2 h-2 rounded-full ' + (pm.is_active ? 'bg-green-500' : 'bg-gray-300')} />
                        <h4 className="font-bold text-dark text-sm">{pm.label || 'New Payment Method'}</h4>
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            checked={pm.is_active}
                            onChange={function (e) { updatePaymentMethod(i, 'is_active', e.target.checked) }}
                            className="w-3.5 h-3.5 accent-primary"
                          />
                          Active
                        </label>
                        <button
                          onClick={function () { removePaymentMethod(i) }}
                          className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <MdDelete size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-semibold text-gray-500 block mb-1">Type</label>
                        <select
                          value={pm.type}
                          onChange={function (e) { updatePaymentMethod(i, 'type', e.target.value) }}
                          className="input-field text-sm"
                        >
                          {paymentTypes.map(function (t) {
                            return <option key={t.value} value={t.value}>{t.label}</option>
                          })}
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-500 block mb-1">Display Label</label>
                        <input
                          value={pm.label}
                          onChange={function (e) { updatePaymentMethod(i, 'label', e.target.value) }}
                          placeholder="e.g. MTN MoMo, Telecel Cash, GCB Bank"
                          className="input-field text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-500 block mb-1">Account Number</label>
                        <input
                          value={pm.account_number}
                          onChange={function (e) { updatePaymentMethod(i, 'account_number', e.target.value) }}
                          placeholder="0243010495 or bank account number"
                          className="input-field text-sm font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-500 block mb-1">Account Name</label>
                        <input
                          value={pm.account_name}
                          onChange={function (e) { updatePaymentMethod(i, 'account_name', e.target.value) }}
                          placeholder="Essence Kapital"
                          className="input-field text-sm"
                        />
                      </div>
                      {pm.type === 'BANK' && (
                        <div className="md:col-span-2">
                          <label className="text-xs font-semibold text-gray-500 block mb-1">Bank Name</label>
                          <input
                            value={pm.bank_name}
                            onChange={function (e) { updatePaymentMethod(i, 'bank_name', e.target.value) }}
                            placeholder="e.g. GCB Bank, Ecobank, Stanbic"
                            className="input-field text-sm"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 text-sm text-blue-700">
              💡 <strong>Tip:</strong> Add 2 MoMo accounts (MTN + Telecel) and 1 Bank account.
              Customers will see these at checkout when they choose "MoMo / Bank Transfer".
            </div>
          </div>
        )}

        {/* SOCIAL MEDIA */}
        {activeSection === 'social' && (
          <div className="space-y-5">
            <h3 className="font-black text-dark text-lg mb-5">Social Media Links</h3>
            <p className="text-sm text-gray-400">These links appear in the website footer.</p>

            <div className="space-y-3">
              {(form.social_links || []).map(function (social, i) {
                return (
                  <div key={i} className="flex gap-3 items-center">
                    <select
                      value={social.platform}
                      onChange={function (e) { updateSocial(i, 'platform', e.target.value) }}
                      className="input-field w-36 text-sm"
                    >
                      {socialPlatforms.map(function (p) { return <option key={p} value={p}>{p}</option> })}
                    </select>
                    <input
                      value={social.url}
                      onChange={function (e) { updateSocial(i, 'url', e.target.value) }}
                      placeholder="https://..."
                      className="input-field flex-1 text-sm"
                    />
                    <label className="flex items-center gap-1.5 cursor-pointer flex-shrink-0">
                      <input
                        type="checkbox"
                        checked={social.is_active}
                        onChange={function (e) { updateSocial(i, 'is_active', e.target.checked) }}
                        className="w-3.5 h-3.5 accent-primary"
                      />
                      <span className="text-xs text-gray-500">Active</span>
                    </label>
                    <button
                      type="button"
                      onClick={function () { removeSocial(i) }}
                      className="p-1.5 text-gray-300 hover:text-red-500 rounded-lg"
                    >
                      <MdDelete size={16} />
                    </button>
                  </div>
                )
              })}
            </div>

            <button
              type="button"
              onClick={addSocial}
              className="flex items-center gap-2 text-primary text-sm font-semibold"
            >
              <MdAdd size={18} />
              Add Social Link
            </button>
          </div>
        )}

        {/* ANALYTICS */}
        {activeSection === 'tracking' && (
          <div className="space-y-5">
            <h3 className="font-black text-dark text-lg mb-5">Analytics & Tracking</h3>
            <p className="text-sm text-gray-400 mb-5">These IDs are automatically injected into the frontend. Leave blank to disable.</p>

            <div className="space-y-4">
              <h4 className="font-bold text-sm uppercase tracking-wide text-gray-500">Google & Meta</h4>
              {[
                { key: 'ga4_measurement_id', label: 'GA4 Measurement ID', placeholder: 'G-XXXXXXXXXX' },
                { key: 'gtm_id', label: 'Google Tag Manager ID', placeholder: 'GTM-XXXXXXX' },
                { key: 'meta_pixel_id', label: 'Meta (Facebook) Pixel ID', placeholder: '123456789' },
              ].map(function (f) {
                return (
                  <div key={f.key}>
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">{f.label}</label>
                    <input value={form[f.key]} onChange={function (e) { updateForm(f.key, e.target.value) }} placeholder={f.placeholder} className="input-field font-mono text-sm" />
                  </div>
                )
              })}
            </div>

            <div className="space-y-4 pt-4 border-t border-gray-100">
              <h4 className="font-bold text-sm uppercase tracking-wide text-gray-500">TikTok & Hotjar</h4>
              {[
                { key: 'tiktok_pixel_id', label: 'TikTok Pixel ID', placeholder: 'Your TikTok pixel ID' },
                { key: 'hotjar_id', label: 'Hotjar Site ID', placeholder: '1234567' },
              ].map(function (f) {
                return (
                  <div key={f.key}>
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">{f.label}</label>
                    <input value={form[f.key]} onChange={function (e) { updateForm(f.key, e.target.value) }} placeholder={f.placeholder} className="input-field font-mono text-sm" />
                  </div>
                )
              })}
            </div>

            {/* <div className="bg-green-50 border border-green-200 rounded-2xl p-4 text-sm text-green-700 mt-4">
              💬 <strong>Live Chat:</strong> Your built-in chat system is already active.
              Customers can reach you via the chat widget — no Tawk.to or external service needed.
            </div> */}
          </div>
        )}

        {/* LEGAL PAGES */}
        {activeSection === 'legal' && (
          <div className="space-y-5">
            <div>
              <h3 className="font-black text-dark text-lg">Legal Pages</h3>
              <p className="text-sm text-gray-400">Edit legal page content. HTML is supported. Changes appear immediately on the website.</p>
            </div>

            <div className="flex gap-2 flex-wrap">
              {legalPages.map(function (page) {
                return (
                  <button
                    key={page.slug}
                    onClick={function () { setLegalTab(page.slug) }}
                    className={'px-4 py-2 rounded-xl text-sm font-semibold transition-all ' +
                      (legalTab === page.slug ? 'bg-primary text-white' : 'bg-gray-100 text-gray-500 hover:bg-primary-50')}
                  >
                    {page.label}
                  </button>
                )
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-2">Content (HTML supported)</label>
                <textarea
                  value={legalContent}
                  onChange={function (e) { setLegalContent(e.target.value) }}
                  rows={20}
                  className="input-field font-mono text-xs leading-relaxed"
                  placeholder={'<h2>Page Title</h2>\n<p>Your content here...</p>\n<h3>Section</h3>\n<ul>\n  <li>Point one</li>\n  <li>Point two</li>\n</ul>'}
                  style={{ minHeight: '480px' }}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-2">Live Preview</label>
                <div
                  className="prose prose-sm max-w-none bg-gray-50 border border-gray-200 rounded-2xl p-5 overflow-y-auto"
                  style={{ height: '480px' }}
                  dangerouslySetInnerHTML={{ __html: legalContent || '<p style="color: #aaa;">Preview will appear here...</p>' }}
                />
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={function () { saveLegalMutation.mutate() }}
              disabled={saveLegalMutation.isPending}
              className="btn-primary flex items-center gap-2"
            >
              <MdSave size={18} />
              {saveLegalMutation.isPending
                ? 'Saving...'
                : 'Save ' + (legalPages.find(function (p) { return p.slug === legalTab })?.label || 'Page')
              }
            </motion.button>
          </div>
        )}

        {/* SYSTEM (superadmin only) */}
        {activeSection === 'system' && isSuperAdmin && (
          <div className="space-y-5">
            <h3 className="font-black text-dark text-lg mb-5">System Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1.5">Max Team Members</label>
                <input type="number" value={form.max_team_members} onChange={function (e) { updateForm('max_team_members', e.target.value) }} min="1" max="50" className="input-field" />
                <p className="text-xs text-gray-400 mt-1">Current limit for staff + admin accounts (excludes superadmins)</p>
              </div>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-2xl p-5">
              <h4 className="font-bold text-red-700 mb-3 flex items-center gap-2">
                ⚠️ Maintenance Mode
              </h4>
              <p className="text-sm text-red-600 mb-4">
                When enabled, only superadmins can access the site. All public pages will show a maintenance message.
              </p>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.maintenance_mode || false}
                  onChange={function (e) { updateForm('maintenance_mode', e.target.checked) }}
                  className="w-5 h-5 accent-red-500"
                />
                <span className="font-bold text-red-700">
                  {form.maintenance_mode ? '🔴 Site is in maintenance mode' : '🟢 Site is live'}
                </span>
              </label>
            </div>
          </div>
        )}

        {/* Save button for all sections except legal */}
        {activeSection !== 'legal' && (
          <div className="pt-6 border-t border-gray-100 mt-6">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={function () { saveMutation.mutate(form) }}
              disabled={saveMutation.isPending}
              className="btn-primary flex items-center gap-2"
            >
              <MdSave size={18} />
              {saveMutation.isPending ? 'Saving...' : 'Save Settings'}
            </motion.button>
          </div>
        )}
      </div>
    </div>
  )
}