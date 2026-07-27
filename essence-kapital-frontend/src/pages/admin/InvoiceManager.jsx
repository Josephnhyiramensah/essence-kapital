import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { MdAdd, MdClose, MdPictureAsPdf, MdDelete, MdAddCircle, MdRemoveCircle } from 'react-icons/md'
import { invoicesAPI } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { formatCurrency, formatDate, getStatusColor } from '../../utils/formatters'
import toast from 'react-hot-toast'

const emptyItem = { description: '', quantity: 1, unit_price: '' }

export default function InvoiceManager() {
  const { can } = useAuth()
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    client_name: '', client_phone: '', client_email: '', client_address: '',
    notes: '', due_date: '', tax_rate: 0, discount: 0,
  })
  const [items, setItems] = useState([{ ...emptyItem }])

  const { data, isLoading } = useQuery({
    queryKey: ['invoices'],
    queryFn: async function () { const res = await invoicesAPI.getAll(); return res.data.data },
  })

  const createMutation = useMutation({
    mutationFn: function (data) { return invoicesAPI.create({ ...data, items }) },
    onSuccess: function () {
      qc.invalidateQueries({ queryKey: ['invoices'] })
      toast.success('Invoice created')
      setShowForm(false)
      setForm({ client_name:'',client_phone:'',client_email:'',client_address:'',notes:'',due_date:'',tax_rate:0,discount:0 })
      setItems([{ ...emptyItem }])
    },
    onError: function () { toast.error('Failed to create invoice') },
  })

  const updateStatusMutation = useMutation({
    mutationFn: function (vars) { return invoicesAPI.update(vars.id, { status: vars.status }) },
    onSuccess: function () { qc.invalidateQueries({ queryKey: ['invoices'] }); toast.success('Updated') },
  })

  const deleteMutation = useMutation({
    mutationFn: invoicesAPI.delete,
    onSuccess: function () { qc.invalidateQueries({ queryKey: ['invoices'] }); toast.success('Deleted') },
  })

  const invoices = data || []

  function addItem() { setItems(function (p) { return [...p, { ...emptyItem }] }) }
  function removeItem(i) { setItems(function (p) { return p.filter(function (_, idx) { return idx !== i }) }) }
  function updateItem(i, field, value) {
    setItems(function (p) {
      return p.map(function (item, idx) {
        return idx === i ? { ...item, [field]: value } : item
      })
    })
  }

  const subtotal = items.reduce(function (sum, item) {
    return sum + (Number(item.quantity) * Number(item.unit_price) || 0)
  }, 0)
  const taxAmt = subtotal * (Number(form.tax_rate) / 100)
  const total = subtotal + taxAmt - Number(form.discount || 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-dark">Invoices</h2>
          <p className="text-gray-400 text-sm">{invoices.length} invoices</p>
        </div>
        {can('invoices', 'generate') && (
          <button onClick={function () { setShowForm(true) }} className="btn-primary flex items-center gap-2">
            <MdAdd size={20} />
            Create Invoice
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {['Invoice', 'Client', 'Total', 'Status', 'Due Date', 'Actions'].map(function (h) {
                return <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {isLoading
              ? [1,2,3].map(function(i){return <tr key={i}>{[1,2,3,4,5,6].map(function(j){return <td key={j} className="px-5 py-4"><div className="h-3 bg-gray-100 rounded animate-pulse"/></td>})}</tr>})
              : invoices.map(function (invoice) {
                  return (
                    <tr key={invoice._id} className="hover:bg-gray-50">
                      <td className="px-5 py-4 font-bold text-dark">{invoice.invoice_number}</td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-dark">{invoice.client_name}</p>
                        <p className="text-xs text-gray-400">{invoice.client_phone}</p>
                      </td>
                      <td className="px-5 py-4 font-bold text-primary">{formatCurrency(invoice.total)}</td>
                      <td className="px-5 py-4">
                        <select
                          value={invoice.status}
                          onChange={function (e) { updateStatusMutation.mutate({ id: invoice._id, status: e.target.value }) }}
                          className={'text-xs font-semibold rounded-lg px-2 py-1 border-0 outline-none cursor-pointer ' + getStatusColor(invoice.status)}
                        >
                          {['Draft', 'Sent', 'Paid', 'Overdue', 'Cancelled'].map(function (s) {
                            return <option key={s} value={s}>{s}</option>
                          })}
                        </select>
                      </td>
                      <td className="px-5 py-4 text-gray-400 text-xs">
                        {invoice.due_date ? formatDate(invoice.due_date) : '—'}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex gap-2">
                          <a
                            href={invoicesAPI.getPDFUrl(invoice._id)}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary-50 rounded-lg transition-colors"
                            title="Download PDF"
                          >
                            <MdPictureAsPdf size={18} />
                          </a>
                          {can('invoices', 'delete') && (
                            <button
                              onClick={function () { if (window.confirm('Delete invoice?')) deleteMutation.mutate(invoice._id) }}
                              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
                            >
                              <MdDelete size={18} />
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

        {invoices.length === 0 && !isLoading && (
          <div className="text-center py-12 text-gray-400">
            <MdPictureAsPdf size={40} className="mx-auto mb-3 opacity-30" />
            <p>No invoices yet</p>
          </div>
        )}
      </div>

      {/* Create invoice modal */}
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
              className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
                <h3 className="font-black text-dark text-lg">Create Invoice</h3>
                <button onClick={function () { setShowForm(false) }} className="p-2 hover:bg-gray-100 rounded-xl"><MdClose size={20} /></button>
              </div>

              <form onSubmit={function (e) { e.preventDefault(); createMutation.mutate(form) }} className="p-6 space-y-5">

                <div className="grid grid-cols-2 gap-4">
                  {[
                    { key: 'client_name', label: 'Client Name', placeholder: 'Full name', req: true },
                    { key: 'client_phone', label: 'Phone', placeholder: '0XX XXX XXXX' },
                    { key: 'client_email', label: 'Email', placeholder: 'client@email.com' },
                    { key: 'client_address', label: 'Address', placeholder: 'Client location' },
                  ].map(function (f) {
                    return (
                      <div key={f.key}>
                        <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                          {f.label} {f.req && <span className="text-primary">*</span>}
                        </label>
                        <input
                          value={form[f.key]}
                          onChange={function(e){setForm(function(p){return{...p,[f.key]:e.target.value}})}}
                          placeholder={f.placeholder}
                          className="input-field text-sm"
                          required={f.req}
                        />
                      </div>
                    )
                  })}
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1.5">Due Date</label>
                  <input type="date" value={form.due_date} onChange={function(e){setForm(function(p){return{...p,due_date:e.target.value}})}} className="input-field" />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-bold text-dark">Line Items</h4>
                    <button type="button" onClick={addItem} className="flex items-center gap-1 text-primary text-sm font-semibold">
                      <MdAddCircle size={18} />
                      Add Item
                    </button>
                  </div>

                  <div className="space-y-3">
                    {items.map(function (item, i) {
                      return (
                        <div key={i} className="flex gap-3 items-start">
                          <input value={item.description} onChange={function (e) { updateItem(i, 'description', e.target.value) }} placeholder="Item description" className="input-field flex-1 text-sm" required />
                          <input type="number" value={item.quantity} onChange={function (e) { updateItem(i, 'quantity', e.target.value) }} min="1" className="input-field w-20 text-sm" placeholder="Qty" />
                          <input type="number" value={item.unit_price} onChange={function (e) { updateItem(i, 'unit_price', e.target.value) }} placeholder="Price" className="input-field w-28 text-sm" required />
                          {items.length > 1 && (
                            <button type="button" onClick={function () { removeItem(i) }} className="p-2 text-gray-300 hover:text-red-500">
                              <MdRemoveCircle size={20} />
                            </button>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="bg-gray-50 rounded-2xl p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <input type="number" value={form.tax_rate} onChange={function(e){setForm(function(p){return{...p,tax_rate:e.target.value}})}} className="input-field text-sm" />
                    <input type="number" value={form.discount} onChange={function(e){setForm(function(p){return{...p,discount:e.target.value}})}} className="input-field text-sm" />
                  </div>
                  <div className="flex justify-between font-bold text-primary text-lg">
                    {formatCurrency(total)}
                  </div>
                </div>

                <textarea value={form.notes} onChange={function(e){setForm(function(p){return{...p,notes:e.target.value}})}} className="input-field text-sm" />

                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={createMutation.isPending} className="btn-primary flex-1 py-3">
                    {createMutation.isPending ? 'Creating...' : 'Create Invoice'}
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