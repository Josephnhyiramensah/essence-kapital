import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { MdAdd, MdClose, MdEdit, MdDelete, MdCalculate, MdPerson } from 'react-icons/md'
import { estimatorAPI } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { formatCurrency, timeAgo } from '../../utils/formatters'
import toast from 'react-hot-toast'

const emptyForm = {
  name: '', category: '', description: '',
  price_per_sqm: '', price_per_length: '', base_price: '', installation_fee: '',
  unit_label: '', disclaimer: '', notes: '',
  requires_width: true, requires_height: true, requires_quantity: true, requires_length: false,
  is_active: true, sort_order: 0,
}

export default function EstimatorManager() {
  const { can } = useAuth()
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [activeTab, setActiveTab] = useState('templates')

  const { data: templatesData, isLoading } = useQuery({
    queryKey: ['estimator-templates-admin'],
    queryFn: async function () { const res = await estimatorAPI.getTemplates(); return res.data.data },
  })

  const { data: resultsData } = useQuery({
    queryKey: ['estimator-results'],
    queryFn: async function () { const res = await estimatorAPI.getResults(); return res.data.data },
    enabled: activeTab === 'leads',
  })

  const saveMutation = useMutation({
    mutationFn: async function (data) {
      if (editing) return estimatorAPI.updateTemplate(editing._id, data)
      return estimatorAPI.createTemplate(data)
    },
    onSuccess: function () {
      qc.invalidateQueries({ queryKey: ['estimator-templates-admin'] })
      toast.success(editing ? 'Template updated' : 'Template created')
      setShowForm(false); setEditing(null); setForm(emptyForm)
    },
    onError: function () { toast.error('Failed to save') },
  })

  const deleteMutation = useMutation({
    mutationFn: estimatorAPI.deleteTemplate,
    onSuccess: function () { qc.invalidateQueries({ queryKey: ['estimator-templates-admin'] }); toast.success('Deleted') },
  })

  const templates = templatesData || []
  const results = resultsData || []

  function openEdit(t) {
    setEditing(t)
    setForm({
      name: t.name || '', category: t.category || '', description: t.description || '',
      price_per_sqm: t.price_per_sqm || '', price_per_length: t.price_per_length || '',
      base_price: t.base_price || '', installation_fee: t.installation_fee || '',
      unit_label: t.unit_label || '', disclaimer: t.disclaimer || '', notes: t.notes || '',
      requires_width: t.requires_width !== false, requires_height: t.requires_height !== false,
      requires_quantity: t.requires_quantity !== false, requires_length: t.requires_length || false,
      is_active: t.is_active !== false, sort_order: t.sort_order || 0,
    })
    setShowForm(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-dark">Cost Estimator</h2>
          <p className="text-gray-400 text-sm">Manage estimator templates and view leads</p>
        </div>
        {can('estimator', 'create') && (
          <button onClick={function () { setShowForm(true); setEditing(null); setForm(emptyForm) }} className="btn-primary flex items-center gap-2">
            <MdAdd size={20} />
            Add Template
          </button>
        )}
      </div>

      <div className="flex gap-2">
        {['templates', 'leads'].map(function (tab) {
          return (
            <button key={tab} onClick={function () { setActiveTab(tab) }}
              className={'px-5 py-2.5 rounded-xl text-sm font-semibold capitalize transition-all ' +
                (activeTab === tab ? 'bg-primary text-white' : 'bg-gray-100 text-gray-500')}>
              {tab} {tab === 'leads' && results.length > 0 && '(' + results.length + ')'}
            </button>
          )
        })}
      </div>

      {activeTab === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {isLoading
            ? [1,2,3].map(function(i){return <div key={i} className="bg-white rounded-xl h-40 animate-pulse border border-gray-100"/>})
            : templates.map(function (t) {
                return (
                  <div key={t._id} className={'bg-white rounded-xl border-2 p-5 ' + (t.is_active ? 'border-gray-100' : 'border-gray-200 opacity-60')}>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <MdCalculate size={18} className="text-primary" />
                          <p className="font-bold text-dark">{t.name}</p>
                        </div>
                        {t.category && <span className="text-xs bg-primary-50 text-primary px-2 py-0.5 rounded-full">{t.category}</span>}
                      </div>
                    </div>
                    <div className="space-y-1 text-xs text-gray-500 mb-4">
                      {t.price_per_sqm > 0 && <p>Per m²: {formatCurrency(t.price_per_sqm)}</p>}
                      {t.base_price > 0 && <p>Base: {formatCurrency(t.base_price)}</p>}
                      {t.installation_fee > 0 && <p>Install: {formatCurrency(t.installation_fee)}</p>}
                    </div>
                    <div className="flex gap-2">
                      {can('estimator', 'update') && (
                        <button onClick={function () { openEdit(t) }} className="flex-1 py-1.5 text-xs font-semibold bg-gray-100 hover:bg-primary-50 hover:text-primary rounded-lg transition-colors flex items-center justify-center gap-1">
                          <MdEdit size={13} /> Edit
                        </button>
                      )}
                      {can('estimator', 'delete') && (
                        <button onClick={function () { if (window.confirm('Delete?')) deleteMutation.mutate(t._id) }} className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg">
                          <MdDelete size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                )
              })
          }
        </div>
      )}

      {activeTab === 'leads' && (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Template', 'Customer', 'Inputs', 'Estimate', 'Date'].map(function (h) {
                  return <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {results.map(function (r) {
                return (
                  <tr key={r._id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-medium text-dark">{r.template_name}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <MdPerson size={16} className="text-gray-300" />
                        <div>
                          <p className="text-dark text-sm">{r.customer_name || 'Anonymous'}</p>
                          {r.customer_phone && <p className="text-xs text-gray-400">{r.customer_phone}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-gray-500">
                      {r.inputs?.width && <span>W:{r.inputs.width} </span>}
                      {r.inputs?.height && <span>H:{r.inputs.height} </span>}
                      {r.inputs?.quantity && <span>Qty:{r.inputs.quantity}</span>}
                    </td>
                    <td className="px-5 py-4 font-bold text-primary">{formatCurrency(r.estimated_price)}</td>
                    <td className="px-5 py-4 text-xs text-gray-400">{timeAgo(r.createdAt)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {results.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <MdCalculate size={40} className="mx-auto mb-3 opacity-30" />
              <p>No estimates generated yet</p>
            </div>
          )}
        </div>
      )}

      {/* Form modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={function () { setShowForm(false) }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={function (e) { e.stopPropagation() }}
              className="bg-white rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-black text-dark text-lg">{editing ? 'Edit Template' : 'Add Template'}</h3>
                <button onClick={function () { setShowForm(false) }} className="p-2 hover:bg-gray-100 rounded-xl"><MdClose size={20} /></button>
              </div>
              <form onSubmit={function (e) { e.preventDefault(); saveMutation.mutate(form) }} className="space-y-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1.5">Name *</label>
                  <input value={form.name} onChange={function(e){setForm(function(p){return{...p,name:e.target.value}})}} placeholder="e.g. Aluminum Sliding Window" className="input-field" required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">Category</label>
                    <input value={form.category} onChange={function(e){setForm(function(p){return{...p,category:e.target.value}})}} placeholder="e.g. Windows & Doors" className="input-field" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">Unit Label</label>
                    <input value={form.unit_label} onChange={function(e){setForm(function(p){return{...p,unit_label:e.target.value}})}} placeholder="e.g. per m²" className="input-field" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">Price per m² (GHS)</label>
                    <input type="number" value={form.price_per_sqm} onChange={function(e){setForm(function(p){return{...p,price_per_sqm:e.target.value}})}} placeholder="0" className="input-field" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">Base Price (GHS)</label>
                    <input type="number" value={form.base_price} onChange={function(e){setForm(function(p){return{...p,base_price:e.target.value}})}} placeholder="0" className="input-field" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">Per Length (GHS)</label>
                    <input type="number" value={form.price_per_length} onChange={function(e){setForm(function(p){return{...p,price_per_length:e.target.value}})}} placeholder="0" className="input-field" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">Install Fee (GHS)</label>
                    <input type="number" value={form.installation_fee} onChange={function(e){setForm(function(p){return{...p,installation_fee:e.target.value}})}} placeholder="0" className="input-field" />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1.5">Disclaimer</label>
                  <input value={form.disclaimer} onChange={function(e){setForm(function(p){return{...p,disclaimer:e.target.value}})}} placeholder="e.g. Final price confirmed after site visit" className="input-field" />
                </div>
                <div className="flex flex-wrap gap-3">
                  {[
                    { key: 'requires_width', label: 'Width input' },
                    { key: 'requires_height', label: 'Height input' },
                    { key: 'requires_quantity', label: 'Quantity input' },
                    { key: 'requires_length', label: 'Length input' },
                    { key: 'is_active', label: 'Active' },
                  ].map(function (f) {
                    return (
                      <label key={f.key} className="flex items-center gap-2 cursor-pointer text-sm">
                        <input type="checkbox" checked={form[f.key]} onChange={function(e){setForm(function(p){return{...p,[f.key]:e.target.checked}})}} className="w-4 h-4 accent-primary" />
                        {f.label}
                      </label>
                    )
                  })}
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={saveMutation.isPending} className="btn-primary flex-1 py-3">
                    {saveMutation.isPending ? 'Saving...' : (editing ? 'Update' : 'Create')}
                  </button>
                  <button type="button" onClick={function(){setShowForm(false)}} className="btn-outline px-5">Cancel</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}