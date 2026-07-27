import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { MdSearch, MdFilterList, MdClose, MdVisibility, MdCheckCircle } from 'react-icons/md'
import { ordersAPI } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { formatCurrency, formatDateTime, getStatusColor } from '../../utils/formatters'
import toast from 'react-hot-toast'

const statusOptions = ['All', 'Pending', 'Confirmed', 'Processing', 'Completed', 'Cancelled']
const paymentOptions = ['All', 'MoMo', 'Bank', 'Cash', 'WhatsAppConfirm']

export default function OrderManager() {
  const { can } = useAuth()
  const qc = useQueryClient()
  const [activeStatus, setActiveStatus] = useState('All')
  const [activePayment, setActivePayment] = useState('All')
  const [search, setSearch] = useState('')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [newStatus, setNewStatus] = useState('')
  const [statusNote, setStatusNote] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['orders', activeStatus, activePayment, page],
    queryFn: async function () {
      const params = { page, limit: 20 }
      if (activeStatus !== 'All') params.status = activeStatus
      if (activePayment !== 'All') params.payment_method = activePayment
      const res = await ordersAPI.getAll(params)
      return res.data
    },
  })

  const updateMutation = useMutation({
    mutationFn: function (vars) {
      return ordersAPI.updateStatus(vars.id, vars.data)
    },
    onSuccess: function () {
      qc.invalidateQueries({ queryKey: ['orders'] })
      toast.success('Order updated')
      setSelectedOrder(null)
    },
    onError: function () { toast.error('Failed to update order') },
  })

  const deleteMutation = useMutation({
    mutationFn: ordersAPI.delete,
    onSuccess: function () {
      qc.invalidateQueries({ queryKey: ['orders'] })
      toast.success('Order deleted')
    },
  })

  const orders = data?.data || []
  const total = data?.total || 0
  const stats = data?.stats || []

  const filtered = search
    ? orders.filter(function (o) {
        return o.order_number.toLowerCase().includes(search.toLowerCase()) ||
          o.customer_name.toLowerCase().includes(search.toLowerCase()) ||
          o.phone.includes(search)
      })
    : orders

  function handleUpdateStatus() {
    if (!newStatus) { toast.error('Select a status'); return }
    updateMutation.mutate({
      id: selectedOrder._id,
      data: { status: newStatus, note: statusNote },
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-dark">Orders</h2>
          <p className="text-gray-400 text-sm">{total} total orders</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map(function (s) {
          return (
            <div key={s._id} className="bg-white rounded-xl p-4 border border-gray-100">
              <p className="text-2xl font-black text-dark">{s.count}</p>
              <p className="text-xs text-gray-400">{s._id}</p>
              <p className="text-sm font-semibold text-primary mt-1">{formatCurrency(s.revenue)}</p>
            </div>
          )
        })}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 border border-gray-100 flex flex-wrap gap-3 items-center">
        <div className="relative">
          <MdSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={function (e) { setSearch(e.target.value) }}
            placeholder="Search orders..."
            className="pl-8 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary w-48"
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          {statusOptions.map(function (s) {
            return (
              <button
                key={s}
                onClick={function () { setActiveStatus(s); setPage(1) }}
                className={'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ' +
                  (activeStatus === s ? 'bg-primary text-white' : 'bg-gray-100 text-gray-500 hover:bg-primary-50')}
              >
                {s}
              </button>
            )
          })}
        </div>

        <select
          value={activePayment}
          onChange={function (e) { setActivePayment(e.target.value) }}
          className="py-1.5 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        >
          {paymentOptions.map(function (p) {
            return <option key={p} value={p}>{p === 'All' ? 'All Payments' : p}</option>
          })}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Order', 'Customer', 'Items', 'Payment', 'Total', 'Status', 'Date', 'Actions'].map(function (h) {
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
                ? [1,2,3,4,5].map(function (i) {
                    return (
                      <tr key={i}>
                        {[1,2,3,4,5,6,7,8].map(function (j) {
                          return <td key={j} className="px-5 py-4"><div className="h-3 bg-gray-100 rounded animate-pulse" /></td>
                        })}
                      </tr>
                    )
                  })
                : filtered.map(function (order) {
                    return (
                      <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-5 py-4">
                          <span className="font-bold text-dark">{order.order_number}</span>
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-medium text-dark">{order.customer_name}</p>
                          <p className="text-xs text-gray-400">{order.phone}</p>
                        </td>
                        <td className="px-5 py-4 text-gray-500">
                          {order.items?.length || 0} item{order.items?.length !== 1 ? 's' : ''}
                        </td>
                        <td className="px-5 py-4">
                          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-lg">
                            {order.payment_method}
                          </span>
                        </td>
                        <td className="px-5 py-4 font-bold text-dark">
                          {formatCurrency(order.total)}
                        </td>
                        <td className="px-5 py-4">
                          <span className={'badge ' + getStatusColor(order.status)}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-gray-400 text-xs">
                          {formatDateTime(order.createdAt)}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={function () { setSelectedOrder(order); setNewStatus(order.status) }}
                              className="p-1.5 hover:bg-primary-50 rounded-lg transition-colors text-gray-400 hover:text-primary"
                            >
                              <MdVisibility size={18} />
                            </button>
                            {can('orders', 'delete') && (
                              <button
                                onClick={function () {
                                  if (window.confirm('Delete this order?')) {
                                    deleteMutation.mutate(order._id)
                                  }
                                }}
                                className="p-1.5 hover:bg-red-50 rounded-lg transition-colors text-gray-400 hover:text-red-500"
                              >
                                <MdClose size={18} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })
              }
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && !isLoading && (
          <div className="text-center py-12 text-gray-400">
            <p className="text-4xl mb-3">📋</p>
            <p className="font-medium">No orders found</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {total > 20 && (
        <div className="flex justify-center gap-3">
          <button onClick={function () { setPage(function(p){return Math.max(1,p-1)}) }} disabled={page===1} className="px-4 py-2 rounded-lg border border-gray-200 text-sm disabled:opacity-40">Previous</button>
          <span className="px-4 py-2 text-sm text-gray-500">Page {page}</span>
          <button onClick={function () { setPage(function(p){return p+1}) }} disabled={orders.length < 20} className="px-4 py-2 rounded-lg border border-gray-200 text-sm disabled:opacity-40">Next</button>
        </div>
      )}

      {/* Order detail modal */}
      <AnimatePresence>
        {selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={function () { setSelectedOrder(null) }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={function (e) { e.stopPropagation() }}
              className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h3 className="font-black text-dark text-lg">{selectedOrder.order_number}</h3>
                  <p className="text-gray-400 text-sm">{selectedOrder.customer_name}</p>
                </div>
                <button onClick={function () { setSelectedOrder(null) }} className="p-2 hover:bg-gray-100 rounded-xl">
                  <MdClose size={20} />
                </button>
              </div>

              <div className="p-6 space-y-5">
                {/* Customer info */}
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'Phone', value: selectedOrder.phone },
                    { label: 'Email', value: selectedOrder.email || '—' },
                    { label: 'Location', value: selectedOrder.location || '—' },
                    { label: 'Payment', value: selectedOrder.payment_method },
                  ].map(function (item) {
                    return (
                      <div key={item.label} className="bg-gray-50 rounded-xl p-3">
                        <p className="text-xs text-gray-400">{item.label}</p>
                        <p className="font-semibold text-dark text-sm">{item.value}</p>
                      </div>
                    )
                  })}
                </div>

                {/* Items */}
                <div>
                  <h4 className="font-bold text-dark mb-3">Order Items</h4>
                  <div className="space-y-2">
                    {(selectedOrder.items || []).map(function (item, i) {
                      return (
                        <div key={i} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl text-sm">
                          <div>
                            <p className="font-medium text-dark">{item.product_name}</p>
                            <p className="text-xs text-gray-400">x{item.qty}</p>
                          </div>
                          <span className="font-bold">{formatCurrency(item.item_total || item.unit_price * item.qty)}</span>
                        </div>
                      )
                    })}
                  </div>
                  <div className="flex justify-between mt-3 pt-3 border-t border-gray-100">
                    <span className="font-black text-dark">Total</span>
                    <span className="font-black text-primary text-lg">{formatCurrency(selectedOrder.total)}</span>
                  </div>
                </div>

                {/* Update status */}
                {can('orders', 'update_status') && (
                  <div className="bg-primary-50 rounded-2xl p-5">
                    <h4 className="font-bold text-dark mb-4">Update Order Status</h4>
                    <div className="flex gap-3 flex-wrap mb-3">
                      {['Pending', 'Confirmed', 'Processing', 'Completed', 'Cancelled'].map(function (s) {
                        return (
                          <button
                            key={s}
                            onClick={function () { setNewStatus(s) }}
                            className={'px-4 py-2 rounded-xl text-sm font-semibold transition-all ' +
                              (newStatus === s ? 'bg-primary text-white' : 'bg-white text-gray-500 hover:border-primary')}
                          >
                            {s}
                          </button>
                        )
                      })}
                    </div>
                    <input
                      value={statusNote}
                      onChange={function (e) { setStatusNote(e.target.value) }}
                      placeholder="Add a note (optional)..."
                      className="input-field mb-3 text-sm"
                    />
                    <button
                      onClick={handleUpdateStatus}
                      disabled={updateMutation.isPending}
                      className="btn-primary flex items-center gap-2"
                    >
                      <MdCheckCircle size={18} />
                      {updateMutation.isPending ? 'Updating...' : 'Update Status'}
                    </button>
                  </div>
                )}

                {/* Status history */}
                {selectedOrder.status_history && selectedOrder.status_history.length > 0 && (
                  <div>
                    <h4 className="font-bold text-dark mb-3">Status History</h4>
                    <div className="space-y-2">
                      {selectedOrder.status_history.map(function (h, i) {
                        return (
                          <div key={i} className="flex items-center gap-3 text-sm p-2.5 bg-gray-50 rounded-xl">
                            <span className={'badge ' + getStatusColor(h.status)}>{h.status}</span>
                            <span className="text-gray-400 text-xs">{formatDateTime(h.changed_at)}</span>
                            {h.note && <span className="text-gray-500 text-xs">{h.note}</span>}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}