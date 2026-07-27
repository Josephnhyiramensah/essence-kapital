import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { MdAdd, MdClose, MdCardMembership } from 'react-icons/md'
import { subscriptionsAPI } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { formatCurrency, formatDate, getStatusColor } from '../../utils/formatters'
import toast from 'react-hot-toast'

export default function SubscriptionManager() {
  const { can } = useAuth()
  const qc = useQueryClient()
  const [activeTab, setActiveTab] = useState('subscriptions')
  const [showPlanForm, setShowPlanForm] = useState(false)
  const [planForm, setPlanForm] = useState({
    name: '', description: '', price: '', billing_cycle: 'annually', services_included: '',
  })

  const { data: subsData, isLoading } = useQuery({
    queryKey: ['subscriptions'],
    queryFn: async function () { const res = await subscriptionsAPI.getAll(); return res.data.data },
    enabled: activeTab === 'subscriptions',
  })

  const { data: plansData } = useQuery({
    queryKey: ['subscription-plans'],
    queryFn: async function () { const res = await subscriptionsAPI.getPlans(); return res.data.data },
  })

  const updateStatusMutation = useMutation({
    mutationFn: function (vars) {
      return subscriptionsAPI.updateStatus(vars.id, { status: vars.status })
    },
    onSuccess: function () {
      qc.invalidateQueries({ queryKey: ['subscriptions'] })
      toast.success('Updated')
    },
  })

  const createPlanMutation = useMutation({
    mutationFn: function (data) {
      return subscriptionsAPI.createPlan({
        ...data,
        services_included: data.services_included.split('\n').filter(Boolean),
      })
    },
    onSuccess: function () {
      qc.invalidateQueries({ queryKey: ['subscription-plans'] })
      toast.success('Plan created')
      setShowPlanForm(false)
      setPlanForm({ name: '', description: '', price: '', billing_cycle: 'annually', services_included: '' })
    },
    onError: function () { toast.error('Failed') },
  })

  const subs = subsData || []
  const plans = plansData || []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-dark">Subscriptions</h2>
          <p className="text-gray-400 text-sm">Manage service plans and client subscriptions</p>
        </div>
        {can('subscriptions', 'create') && (
          <button
            onClick={function () { setShowPlanForm(true) }}
            className="btn-primary flex items-center gap-2"
          >
            <MdAdd size={20} />
            New Plan
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {['subscriptions', 'plans'].map(function (tab) {
          return (
            <button
              key={tab}
              onClick={function () { setActiveTab(tab) }}
              className={'px-5 py-2.5 rounded-xl text-sm font-semibold capitalize transition-all ' +
                (activeTab === tab ? 'bg-primary text-white' : 'bg-gray-100 text-gray-500')}
            >
              {tab}
            </button>
          )
        })}
      </div>

      {/* ── SUBSCRIPTIONS TABLE ── */}
      {activeTab === 'subscriptions' && (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Sub ID', 'Client', 'Plan', 'Status', 'Payment', 'Start Date', 'Action'].map(function (h) {
                    return (
                      <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                        {h}
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {isLoading
                  ? [1, 2, 3].map(function (i) {
                      return (
                        <tr key={i}>
                          {[1, 2, 3, 4, 5, 6, 7].map(function (j) {
                            return (
                              <td key={j} className="px-5 py-4">
                                <div className="h-3 bg-gray-100 rounded animate-pulse" />
                              </td>
                            )
                          })}
                        </tr>
                      )
                    })
                  : subs.map(function (sub) {
                      return (
                        <tr key={sub._id} className="hover:bg-gray-50">

                          {/* ── Unique Subscription ID ── */}
                          <td className="px-5 py-4">
                            <span className="font-mono text-xs bg-primary-50 text-primary px-2 py-1 rounded-lg">
                              {sub.subscription_id || ('SUB-' + sub._id?.slice(-8).toUpperCase())}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <p className="font-medium text-dark">{sub.client_name}</p>
                            <p className="text-xs text-gray-400">{sub.client_phone}</p>
                            {sub.client_email && (
                              <p className="text-xs text-gray-400">{sub.client_email}</p>
                            )}
                          </td>

                          <td className="px-5 py-4">
                            <p className="text-sm text-dark">{sub.plan_name}</p>
                            <p className="text-xs text-primary font-semibold">{formatCurrency(sub.plan_price)}</p>
                          </td>

                          <td className="px-5 py-4">
                            <span className={'badge ' + getStatusColor(sub.status)}>
                              {sub.status}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <span className={
                              sub.payment_confirmed
                                ? 'text-green-600 text-xs font-semibold'
                                : 'text-yellow-600 text-xs font-semibold'
                            }>
                              {sub.payment_confirmed ? '✓ Confirmed' : '⏳ Pending'}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-xs text-gray-400">
                            {sub.start_date ? formatDate(sub.start_date) : '—'}
                          </td>

                          <td className="px-5 py-4">
                            <select
                              value={sub.status}
                              onChange={function (e) {
                                updateStatusMutation.mutate({ id: sub._id, status: e.target.value })
                              }}
                              className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary"
                            >
                              {['Pending Payment', 'Active', 'Expired', 'Cancelled'].map(function (s) {
                                return <option key={s} value={s}>{s}</option>
                              })}
                            </select>
                          </td>
                        </tr>
                      )
                    })
                }
              </tbody>
            </table>
          </div>

          {subs.length === 0 && !isLoading && (
            <div className="text-center py-12 text-gray-400">
              <MdCardMembership size={40} className="mx-auto mb-3 opacity-30" />
              <p>No subscriptions yet</p>
            </div>
          )}
        </div>
      )}

      {/* ── PLANS ── */}
      {activeTab === 'plans' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {plans.map(function (plan) {
            return (
              <div key={plan._id} className="bg-white rounded-2xl border border-gray-100 p-6">
                <MdCardMembership size={28} className="text-primary mb-3" />
                <h3 className="font-black text-dark text-lg mb-1">{plan.name}</h3>
                <p className="text-primary font-black text-2xl mb-2">
                  {formatCurrency(plan.price)}
                  <span className="text-sm text-gray-400 font-normal ml-1">/{plan.billing_cycle}</span>
                </p>
                {plan.description && (
                  <p className="text-gray-400 text-sm mb-4">{plan.description}</p>
                )}
                <ul className="space-y-1.5">
                  {(plan.services_included || []).map(function (s) {
                    return (
                      <li key={s} className="text-xs text-gray-500 flex items-center gap-2">
                        <span className="text-primary">✓</span>
                        {s}
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}
          {plans.length === 0 && (
            <div className="col-span-3 text-center py-16 bg-white rounded-xl border border-gray-100">
              <MdCardMembership size={48} className="mx-auto mb-4 text-gray-200" />
              <h3 className="font-black text-dark mb-2">No Plans Yet</h3>
              <p className="text-gray-400 text-sm">Create your first plan using the button above</p>
            </div>
          )}
        </div>
      )}

      {/* ── CREATE PLAN MODAL ── */}
      <AnimatePresence>
        {showPlanForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={function () { setShowPlanForm(false) }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={function (e) { e.stopPropagation() }}
              className="bg-white rounded-3xl w-full max-w-md p-6"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-black text-dark text-lg">Create Plan</h3>
                <button
                  onClick={function () { setShowPlanForm(false) }}
                  className="p-2 hover:bg-gray-100 rounded-xl"
                >
                  <MdClose size={20} />
                </button>
              </div>

              <form
                onSubmit={function (e) { e.preventDefault(); createPlanMutation.mutate(planForm) }}
                className="space-y-4"
              >
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                    Plan Name <span className="text-primary">*</span>
                  </label>
                  <input
                    value={planForm.name}
                    onChange={function (e) { setPlanForm(function (p) { return { ...p, name: e.target.value } }) }}
                    placeholder="e.g. AC Basic Maintenance"
                    className="input-field"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                      Price (GHS) <span className="text-primary">*</span>
                    </label>
                    <input
                      type="number"
                      value={planForm.price}
                      onChange={function (e) { setPlanForm(function (p) { return { ...p, price: e.target.value } }) }}
                      placeholder="0"
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">Billing Cycle</label>
                    <select
                      value={planForm.billing_cycle}
                      onChange={function (e) { setPlanForm(function (p) { return { ...p, billing_cycle: e.target.value } }) }}
                      className="input-field"
                    >
                      <option value="monthly">Monthly</option>
                      <option value="quarterly">Quarterly</option>
                      <option value="annually">Annually</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1.5">Description</label>
                  <input
                    value={planForm.description}
                    onChange={function (e) { setPlanForm(function (p) { return { ...p, description: e.target.value } }) }}
                    placeholder="Brief plan description"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                    Services Included <span className="text-gray-400 text-xs">(one per line)</span>
                  </label>
                  <textarea
                    value={planForm.services_included}
                    onChange={function (e) { setPlanForm(function (p) { return { ...p, services_included: e.target.value } }) }}
                    placeholder={'2x AC service visits\nFilter cleaning\nPriority support'}
                    rows={4}
                    className="input-field resize-none"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={createPlanMutation.isPending}
                    className="btn-primary flex-1 py-3"
                  >
                    {createPlanMutation.isPending ? 'Creating...' : 'Create Plan'}
                  </button>
                  <button
                    type="button"
                    onClick={function () { setShowPlanForm(false) }}
                    className="btn-outline px-5"
                  >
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