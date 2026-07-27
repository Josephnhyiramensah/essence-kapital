import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { MdAdd, MdClose, MdDelete, MdLocalOffer } from 'react-icons/md'
import { promosAPI } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { formatDate, formatCurrency } from '../../utils/formatters'
import toast from 'react-hot-toast'

const emptyForm = {
  code: '', description: '', type: 'PERCENTAGE', value: '',
  minimum_order: '', max_uses: '', expires_at: '', is_referral: false,
}

export default function PromoManager() {
  const { can } = useAuth()
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)

  const { data, isLoading } = useQuery({
    queryKey: ['promos'],
    queryFn: async function () { const res = await promosAPI.getAll(); return res.data.data },
  })

  const createMutation = useMutation({
    mutationFn: promosAPI.create,
    onSuccess: function () { qc.invalidateQueries({ queryKey: ['promos'] }); toast.success('Promo created'); setShowForm(false); setForm(emptyForm) },
    onError: function (err) { toast.error(err.response?.data?.message || 'Failed') },
  })

  const toggleMutation = useMutation({
    mutationFn: function (vars) { return promosAPI.update(vars.id, { is_active: !vars.is_active }) },
    onSuccess: function () { qc.invalidateQueries({ queryKey: ['promos'] }); toast.success('Updated') },
  })

  const deleteMutation = useMutation({
    mutationFn: promosAPI.delete,
    onSuccess: function () { qc.invalidateQueries({ queryKey: ['promos'] }); toast.success('Deleted') },
  })

  const promos = data || []

  function generateCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let code = 'EK-'
    for (let i = 0; i < 6; i++) { code += chars[Math.floor(Math.random() * chars.length)] }
    setForm(function (p) { return { ...p, code } })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-dark">Promo Codes</h2>
          <p className="text-gray-400 text-sm">{promos.length} total codes</p>
        </div>
        {can('promos', 'create') && (
          <button onClick={function () { setShowForm(true) }} className="btn-primary flex items-center gap-2">
            <MdAdd size={20} />
            Create Promo
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {isLoading
          ? [1,2,3].map(function(i){return <div key={i} className="bg-white rounded-xl h-32 animate-pulse border border-gray-100"/>})
          : promos.map(function (promo) {
              return (
                <div key={promo._id} className={'bg-white rounded-xl border-2 p-5 ' + (promo.is_active ? 'border-gray-100' : 'border-gray-200 opacity-60')}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <MdLocalOffer size={16} className="text-primary" />
                        <span className="font-black text-dark font-mono tracking-wide">{promo.code}</span>
                      </div>
                      <span className={'text-xs px-2 py-0.5 rounded-full font-semibold ' +
                        (promo.type === 'PERCENTAGE' ? 'bg-blue-100 text-blue-700' :
                         promo.type === 'FIXED_AMOUNT' ? 'bg-green-100 text-green-700' :
                         'bg-purple-100 text-purple-700')}>
                        {promo.type === 'PERCENTAGE' ? promo.value + '% off' :
                         promo.type === 'FIXED_AMOUNT' ? formatCurrency(promo.value) + ' off' :
                         'Free Delivery'}
                      </span>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={function () { toggleMutation.mutate({ id: promo._id, is_active: promo.is_active }) }}
                        className={'text-xs px-2 py-1 rounded-lg font-semibold ' +
                          (promo.is_active ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-600')}
                      >
                        {promo.is_active ? 'Disable' : 'Enable'}
                      </button>
                      {can('promos', 'delete') && (
                        <button
                          onClick={function () { if (window.confirm('Delete?')) deleteMutation.mutate(promo._id) }}
                          className="p-1 text-gray-300 hover:text-red-500 rounded-lg"
                        >
                          <MdDelete size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                  {promo.description && <p className="text-xs text-gray-400 mb-3">{promo.description}</p>}
                  <div className="flex gap-3 text-xs text-gray-400">
                    <span>Used: {promo.used_count}/{promo.max_uses || '∞'}</span>
                    {promo.expires_at && <span>Expires: {formatDate(promo.expires_at)}</span>}
                    {promo.minimum_order > 0 && <span>Min: {formatCurrency(promo.minimum_order)}</span>}
                  </div>
                </div>
              )
            })
        }
      </div>

      {promos.length === 0 && !isLoading && (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
          <MdLocalOffer size={48} className="mx-auto mb-4 text-gray-200" />
          <h3 className="font-black text-dark mb-2">No Promo Codes</h3>
          <p className="text-gray-400 text-sm">Create discount codes for your customers</p>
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
              className="bg-white rounded-3xl w-full max-w-lg p-6"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-black text-dark text-lg">Create Promo Code</h3>
                <button onClick={function () { setShowForm(false) }} className="p-2 hover:bg-gray-100 rounded-xl">
                  <MdClose size={20} />
                </button>
              </div>
              <form
                onSubmit={function (e) { e.preventDefault(); createMutation.mutate(form) }}
                className="space-y-4"
              >
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">Code *</label>
                    <input
                      value={form.code}
                      onChange={function (e) { setForm(function(p){return{...p,code:e.target.value.toUpperCase()}}) }}
                      placeholder="e.g. SAVE20"
                      className="input-field font-mono"
                      required
                    />
                  </div>
                  <div className="pt-7">
                    <button type="button" onClick={generateCode} className="btn-outline text-sm py-3">
                      Generate
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1.5">Type *</label>
                  <div className="flex gap-2">
                    {['PERCENTAGE', 'FIXED_AMOUNT', 'FREE_DELIVERY'].map(function (t) {
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={function () { setForm(function(p){return{...p,type:t}}) }}
                          className={'flex-1 py-2 rounded-xl text-xs font-semibold border-2 transition-all ' +
                            (form.type === t ? 'bg-primary text-white border-primary' : 'border-gray-200 text-gray-500')}
                        >
                          {t === 'PERCENTAGE' ? '% Off' : t === 'FIXED_AMOUNT' ? 'Fixed' : 'Free Ship'}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {form.type !== 'FREE_DELIVERY' && (
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                      Value {form.type === 'PERCENTAGE' ? '(%)' : '(GHS)'}
                    </label>
                    <input
                      type="number"
                      value={form.value}
                      onChange={function (e) { setForm(function(p){return{...p,value:e.target.value}}) }}
                      placeholder={form.type === 'PERCENTAGE' ? '10' : '50'}
                      className="input-field"
                      required
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">Min Order (GHS)</label>
                    <input
                      type="number"
                      value={form.minimum_order}
                      onChange={function (e) { setForm(function(p){return{...p,minimum_order:e.target.value}}) }}
                      placeholder="0"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">Max Uses</label>
                    <input
                      type="number"
                      value={form.max_uses}
                      onChange={function (e) { setForm(function(p){return{...p,max_uses:e.target.value}}) }}
                      placeholder="Leave blank = unlimited"
                      className="input-field"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">Expiry Date</label>
                    <input
                      type="date"
                      value={form.expires_at}
                      onChange={function (e) { setForm(function(p){return{...p,expires_at:e.target.value}}) }}
                      className="input-field"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1.5">Description (optional)</label>
                  <input
                    value={form.description}
                    onChange={function (e) { setForm(function(p){return{...p,description:e.target.value}}) }}
                    placeholder="e.g. New customer discount"
                    className="input-field"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={createMutation.isPending} className="btn-primary flex-1 py-3">
                    {createMutation.isPending ? 'Creating...' : 'Create Promo Code'}
                  </button>
                  <button type="button" onClick={function () { setShowForm(false) }} className="btn-outline px-5">
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}