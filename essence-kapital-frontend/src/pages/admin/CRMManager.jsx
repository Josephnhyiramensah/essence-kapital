import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { MdClose, MdMail, MdDelete } from 'react-icons/md'
import { crmAPI } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { getStatusColor, timeAgo } from '../../utils/formatters'
import AdminChatPanel from '../../components/admin/AdminChatPanel'
import toast from 'react-hot-toast'


const tabs = ['Quotes', 'Messages', 'Chat']
const quoteStatuses = ['New', 'Contacted', 'Quoted', 'Won', 'Lost']

export default function CRMManager() {
  const { can } = useAuth()
  const qc = useQueryClient()
  const [activeTab, setActiveTab] = useState('Quotes')
  const [selectedItem, setSelectedItem] = useState(null)

  const { data: quotesData } = useQuery({
    queryKey: ['quotes'],
    queryFn: async function () { const res = await crmAPI.getQuotes(); return res.data.data },
    enabled: activeTab === 'Quotes',
  })

  const { data: messagesData } = useQuery({
    queryKey: ['contact-messages'],
    queryFn: async function () { const res = await crmAPI.getMessages(); return res.data.data },
    enabled: activeTab === 'Messages',
  })

  const updateQuoteMutation = useMutation({
    mutationFn: function (vars) { return crmAPI.updateQuoteStatus(vars.id, vars.data) },
    onSuccess: function () { qc.invalidateQueries({ queryKey: ['quotes'] }); toast.success('Quote updated') },
  })

  const markReadMutation = useMutation({
    mutationFn: crmAPI.markRead,
    onSuccess: function () { qc.invalidateQueries({ queryKey: ['contact-messages'] }) },
  })

  const quotes = quotesData || []
  const messages = messagesData || []

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black text-dark">CRM</h2>
        <p className="text-gray-400 text-sm">Quotes, messages and live chat conversations</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-0 bg-white rounded-xl border border-gray-100 overflow-hidden w-fit">
        {tabs.map(function (tab) {
          const newCount = tab === 'Quotes'
            ? quotes.filter(function (q) { return q.status === 'New' }).length
            : tab === 'Messages'
            ? messages.filter(function (m) { return !m.is_read }).length
            : 0

          return (
            <button
              key={tab}
              onClick={function () { setActiveTab(tab) }}
              className={'px-6 py-3 text-sm font-semibold transition-colors ' +
                (activeTab === tab ? 'bg-primary text-white' : 'text-gray-400 hover:text-dark')}
            >
              {tab}
              {newCount > 0 && (
                <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">
                  {newCount}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* ── QUOTES ── */}
      {activeTab === 'Quotes' && (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Client', 'Phone', 'Service', 'Status', 'Date', 'Action'].map(function (h) {
                    return (
                      <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                        {h}
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {quotes.map(function (quote) {
                  return (
                    <tr key={quote._id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-medium text-dark">{quote.full_name}</p>
                        {quote.email && <p className="text-xs text-gray-400">{quote.email}</p>}
                      </td>
                      <td className="px-5 py-4 text-gray-500">{quote.phone}</td>
                      <td className="px-5 py-4">
                        <span className="text-xs bg-primary-50 text-primary px-2 py-1 rounded-lg">
                          {quote.service_type || 'General'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={'badge ' + getStatusColor(quote.status)}>{quote.status}</span>
                      </td>
                      <td className="px-5 py-4 text-gray-400 text-xs">{timeAgo(quote.createdAt)}</td>
                      <td className="px-5 py-4">
                        <button
                          onClick={function () { setSelectedItem(quote) }}
                          className="text-primary text-xs font-semibold hover:underline"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {quotes.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <p className="text-4xl mb-2">📋</p>
              <p>No quote requests yet</p>
            </div>
          )}
        </div>
      )}

      {/* ── MESSAGES (contact form submissions) ── */}
      {activeTab === 'Messages' && (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="divide-y divide-gray-50">
            {messages.map(function (msg) {
              return (
                <div
                  key={msg._id}
                  className={'flex items-start gap-4 p-5 hover:bg-gray-50 cursor-pointer ' +
                    (!msg.is_read ? 'bg-primary-50/30' : '')}
                  onClick={function () {
                    setSelectedItem(msg)
                    if (!msg.is_read) markReadMutation.mutate(msg._id)
                  }}
                >
                  <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-primary font-bold text-sm">{msg.full_name.charAt(0).toUpperCase()}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-bold text-dark text-sm">{msg.full_name}</p>
                      <span className="text-xs text-gray-400">{timeAgo(msg.createdAt)}</span>
                    </div>
                    {msg.subject && <p className="text-xs text-primary mb-1">{msg.subject}</p>}
                    <p className="text-sm text-gray-500 line-clamp-2">{msg.message}</p>
                  </div>
                  {!msg.is_read && (
                    <div className="w-2.5 h-2.5 bg-primary rounded-full flex-shrink-0 mt-2" />
                  )}
                </div>
              )
            })}
            {messages.length === 0 && (
              <div className="text-center py-12 text-gray-400">
                <MdMail size={40} className="mx-auto mb-3 opacity-30" />
                <p>No messages yet</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── CHAT (live chat panel) ── */}
      {activeTab === 'Chat' && <AdminChatPanel />}

      {/* Quote / Message detail modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={function () { setSelectedItem(null) }}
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
                <h3 className="font-black text-dark text-lg">{selectedItem.full_name}</h3>
                <button onClick={function () { setSelectedItem(null) }} className="p-2 hover:bg-gray-100 rounded-xl">
                  <MdClose size={20} />
                </button>
              </div>

              <div className="space-y-3 mb-5">
                {[
                  { label: 'Phone', value: selectedItem.phone },
                  { label: 'Email', value: selectedItem.email || '—' },
                  { label: 'Service', value: selectedItem.service_type || selectedItem.subject || '—' },
                ].map(function (item) {
                  return (
                    <div key={item.label} className="flex gap-3">
                      <span className="text-gray-400 text-sm w-16 flex-shrink-0">{item.label}:</span>
                      <span className="text-dark text-sm font-medium">{item.value}</span>
                    </div>
                  )
                })}
                <div>
                  <p className="text-gray-400 text-sm mb-2">Message:</p>
                  <div className="bg-gray-50 rounded-xl p-4 text-sm text-dark leading-relaxed whitespace-pre-wrap">
                    {selectedItem.message}
                  </div>
                </div>
              </div>

              {/* Update quote status */}
              {selectedItem.status && can('crm', 'update') && (
                <div>
                  <p className="text-sm font-bold text-dark mb-3">Update Status</p>
                  <div className="flex gap-2 flex-wrap">
                    {quoteStatuses.map(function (s) {
                      return (
                        <button
                          key={s}
                          onClick={function () {
                            updateQuoteMutation.mutate({
                              id: selectedItem._id,
                              data: { status: s, is_read: true },
                            })
                            setSelectedItem(null)
                          }}
                          className={'px-4 py-2 rounded-xl text-xs font-semibold border-2 transition-all ' +
                            (selectedItem.status === s
                              ? 'bg-primary text-white border-primary'
                              : 'border-gray-200 text-gray-500 hover:border-primary hover:text-primary')}
                        >
                          {s}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}