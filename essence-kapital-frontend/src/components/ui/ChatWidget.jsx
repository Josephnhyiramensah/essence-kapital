import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  MdChat, MdClose, MdSend, MdPhone,
  MdEmail, MdSupportAgent, MdEdit, MdCheck, MdArrowBack,
} from 'react-icons/md'
import { FaWhatsapp } from 'react-icons/fa'
import { chatAPI } from '../../services/api'
import { useSettings } from '../../hooks/useSettings'
import toast from 'react-hot-toast'

function generateVisitorId() {
  return 'v_' + Math.random().toString(36).slice(2, 11) + '_' + Date.now().toString(36)
}


 export default function ChatWidget() {
  const { settings } = useSettings()
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState('chat')
  const [view, setView] = useState('form')
  const [sending, setSending] = useState(false)
  const [editingProfile, setEditingProfile] = useState(false)
  const [messages, setMessages] = useState([])
  const [unreadFromAdmin, setUnreadFromAdmin] = useState(0)
  const messagesEndRef = useRef(null)
  const pollingRef = useRef(null)

  // Lazy init from localStorage — no effect needed
  const [savedUser, setSavedUser] = useState(function () {
    try {
      const saved = localStorage.getItem('ek_chat_user')
      if (saved) return JSON.parse(saved)
    } catch (e) { /* ignore */ }
    return null
  })

  const [form, setForm] = useState(function () {
    try {
      const saved = localStorage.getItem('ek_chat_user')
      if (saved) {
        const parsed = JSON.parse(saved)
        return { name: parsed.name || '', phone: parsed.phone || '', message: '' }
      }
    } catch (e) { /* ignore */ }
    return { name: '', phone: '', message: '' }
  })


  // Get or create visitor_id
  const visitorId = (function () {
    let id = localStorage.getItem('ek_visitor_id')
    if (!id) {
      id = generateVisitorId()
      localStorage.setItem('ek_visitor_id', id)
    }
    return id
  })()

  
  // Load existing conversation if user is already saved
useEffect(function () {
  if (savedUser) loadMessages()
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [])

  // Poll for new messages every 5 seconds when chat is open and user has profile
  useEffect(function () {
    if (open && savedUser && view === 'thread') {
      pollingRef.current = setInterval(loadMessages, 5000)
      return function () { clearInterval(pollingRef.current) }
    }
  }, [open, savedUser, view])

  // Background poll for unread count when widget closed (every 30s)
  useEffect(function () {
    if (!open && savedUser) {
      const bgPoll = setInterval(function () {
        chatAPI.getMyMessages(visitorId)
          .then(function (res) {
            if (res.data.data.conversation) {
              setUnreadFromAdmin(res.data.data.conversation.unread_by_visitor || 0)
            }
          })
          .catch(function () { /* ignore */ })
      }, 30000)
      return function () { clearInterval(bgPoll) }
    }
  }, [open, savedUser])

  // Auto-scroll on new messages
  useEffect(function () {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  async function loadMessages() {
    try {
      const res = await chatAPI.getMyMessages(visitorId)
      const data = res.data.data
      if (data.conversation) {
        setMessages(data.messages || [])
        setUnreadFromAdmin(0) // reset since we just viewed
        if (data.messages && data.messages.length > 0) setView('thread')
      }
    } catch (e) { /* ignore */ }
  }

  const phoneNumber = settings.whatsapp || '233243010495'
  const emailAddr = settings.email || 'essencekapital39@gmail.com'
  const whatsappLink = 'https://wa.me/' + phoneNumber +
    '?text=' + encodeURIComponent('Hello Essence Kapital, I have a question.')

  function openWhatsapp() { window.open(whatsappLink, '_blank') }
  function makeCall() { window.location.href = 'tel:+' + phoneNumber }
  function sendEmail() { window.location.href = 'mailto:' + emailAddr }

  async function handleSend() {
    if (!form.message.trim()) {
      toast.error('Please type a message')
      return
    }

    const userName = savedUser?.name || form.name
    const userPhone = savedUser?.phone || form.phone

    if (!userName.trim()) { toast.error('Please enter your name'); return }
    if (userPhone.replace(/\D/g, '').length < 10) {
      toast.error('Please enter a valid phone number'); return
    }

    setSending(true)
    try {
      await chatAPI.sendMessage({
        visitor_id: visitorId,
        visitor_name: userName,
        visitor_phone: userPhone,
        visitor_email: savedUser?.email || '',
        content: form.message,
      })

      const userToSave = { name: userName, phone: userPhone }
      localStorage.setItem('ek_chat_user', JSON.stringify(userToSave))
      setSavedUser(userToSave)

      setForm(function (p) { return { ...p, message: '' } })
      setView('thread')
      await loadMessages()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send. Please try WhatsApp.')
    } finally {
      setSending(false)
    }
  }

  function clearProfile() {
    localStorage.removeItem('ek_chat_user')
    localStorage.removeItem('ek_visitor_id')
    setSavedUser(null)
    setMessages([])
    setForm({ name: '', phone: '', message: '' })
    setEditingProfile(false)
    setView('form')
  }

  function formatTime(date) {
    const d = new Date(date)
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <>
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 1.5, type: 'spring' }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={function () { setOpen(function (p) { return !p }) }}
        className="fixed bottom-5 right-5 w-14 h-14 bg-primary text-white rounded-full shadow-lg shadow-primary/30 flex items-center justify-center z-40 hover:shadow-xl transition-shadow"
        aria-label="Chat"
      >
        <AnimatePresence mode="wait">
          {open
            ? (
              <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
                <MdClose size={24} />
              </motion.div>
            )
            : (
              <motion.div key="chat" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
                <MdChat size={24} />
              </motion.div>
            )
          }
        </AnimatePresence>

        {!open && unreadFromAdmin > 0 && (
          <span className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 text-white text-xs font-black rounded-full flex items-center justify-center border-2 border-white">
            {unreadFromAdmin}
          </span>
        )}

        {!open && (
          <motion.span
            animate={{ scale: [1, 1.4, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute inset-0 rounded-full bg-primary opacity-30 -z-10"
          />
        )}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-4 left-4 sm:left-auto sm:right-5 sm:w-96 max-w-[calc(100vw-2rem)] bg-white rounded-3xl shadow-2xl border border-gray-100 z-40 overflow-hidden max-h-[calc(100vh-7rem)] flex flex-col"
          >

            {/* Header */}
            <div className="bg-gradient-to-br from-primary to-primary/80 text-white p-4 flex-shrink-0">
              <div className="flex items-center gap-3">
                {view === 'thread' && (
                  <button
                    onClick={function () { setView('form') }}
                    className="text-white hover:bg-white/10 p-1 rounded-lg"
                  >
                    <MdArrowBack size={20} />
                  </button>
                )}
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                  <MdSupportAgent size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-black text-sm">Essence Kapital Support</h3>
                  <p className="text-xs text-white/80 flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                    Online — replies within minutes
                  </p>
                </div>
              </div>
            </div>

            {/* Tabs (only show on form view) */}
            {view === 'form' && (
              <div className="flex border-b border-gray-100 flex-shrink-0">
                {[
                  { id: 'chat', label: '💬 Message' },
                  { id: 'contact', label: '📞 Contact' },
                ].map(function (t) {
                  return (
                    <button
                      key={t.id}
                      onClick={function () { setTab(t.id) }}
                      className={'flex-1 py-3 text-sm font-bold transition-colors relative ' +
                        (tab === t.id ? 'text-primary' : 'text-gray-400 hover:text-gray-600')}
                    >
                      {t.label}
                      {tab === t.id && (
                        <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                      )}
                    </button>
                  )
                })}
              </div>
            )}

            {/* THREAD VIEW (active conversation) */}
            {view === 'thread' && (
              <>
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
                  {messages.length === 0
                    ? (
                      <div className="text-center text-gray-400 text-sm py-8">
                        Start the conversation below 👋
                      </div>
                    )
                    : messages.map(function (msg) {
                        const isVisitor = msg.sender_type === 'visitor'
                        return (
                          <div
                            key={msg._id}
                            className={'flex ' + (isVisitor ? 'justify-end' : 'justify-start')}
                          >
                            <div className={'max-w-[80%] rounded-2xl px-3 py-2 text-sm ' +
                              (isVisitor
                                ? 'bg-primary text-white rounded-br-sm'
                                : 'bg-white text-dark border border-gray-100 rounded-bl-sm')}>
                              {!isVisitor && (
                                <p className="text-xs font-bold text-primary mb-0.5">
                                  {msg.sender_name}
                                </p>
                              )}
                              <p className="leading-relaxed whitespace-pre-wrap break-words">{msg.content}</p>
                              <p className={'text-[10px] mt-1 ' + (isVisitor ? 'text-white/70' : 'text-gray-400')}>
                                {formatTime(msg.createdAt)}
                              </p>
                            </div>
                          </div>
                        )
                      })
                  }
                  <div ref={messagesEndRef} />
                </div>

                {/* Reply input */}
                <div className="p-3 border-t border-gray-100 flex-shrink-0 bg-white">
                  <div className="flex gap-2">
                    <input
                      value={form.message}
                      onChange={function (e) { setForm(function (p) { return { ...p, message: e.target.value } }) }}
                      onKeyDown={function (e) {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault()
                          handleSend()
                        }
                      }}
                      placeholder="Type your message..."
                      className="input-field text-sm flex-1"
                      disabled={sending}
                    />
                    <button
                      onClick={handleSend}
                      disabled={sending || !form.message.trim()}
                      className="bg-primary text-white p-2.5 rounded-xl hover:bg-primary/90 disabled:opacity-50 transition-colors flex-shrink-0"
                    >
                      {sending
                        ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin block" />
                        : <MdSend size={18} />
                      }
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* FORM VIEW (initial / no conversation) */}
            {view === 'form' && (
              <div className="flex-1 overflow-y-auto p-4">
                <AnimatePresence mode="wait">
                  {tab === 'chat'
                    ? (
                      <motion.div
                        key="chat"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                      >
                        <div className="bg-gray-50 rounded-2xl p-3 mb-3 text-sm text-gray-600">
                          {savedUser
                            ? '👋 Welcome back, ' + savedUser.name.split(' ')[0] + '! Send a message to start chatting.'
                            : '👋 Hi there! Send us a message and our team will respond shortly.'
                          }
                        </div>

                        {savedUser && !editingProfile && (
                          <div className="flex items-center gap-2 bg-primary-50 rounded-xl px-3 py-2 mb-3 text-xs">
                            <div className="w-7 h-7 bg-primary rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                              {savedUser.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-dark truncate">{savedUser.name}</p>
                              <p className="text-gray-400 truncate">{savedUser.phone}</p>
                            </div>
                            <button
                              onClick={function () { setEditingProfile(true) }}
                              className="text-primary hover:bg-primary/10 p-1.5 rounded-lg flex-shrink-0"
                            >
                              <MdEdit size={14} />
                            </button>
                          </div>
                        )}

                        <AnimatePresence>
                          {(!savedUser || editingProfile) && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="space-y-2 mb-3 overflow-hidden"
                            >
                              <input
                                value={form.name}
                                onChange={function (e) { setForm(function (p) { return { ...p, name: e.target.value } }) }}
                                placeholder="Your name"
                                className="input-field text-sm"
                              />
                              <input
                                value={form.phone}
                                onChange={function (e) { setForm(function (p) { return { ...p, phone: e.target.value } }) }}
                                placeholder="Phone number"
                                className="input-field text-sm"
                              />
                              {editingProfile && (
                                <div className="flex gap-2">
                                  <button
                                    onClick={function () {
                                      if (form.name && form.phone) {
                                        const u = { name: form.name, phone: form.phone }
                                        localStorage.setItem('ek_chat_user', JSON.stringify(u))
                                        setSavedUser(u)
                                        setEditingProfile(false)
                                        toast.success('Updated')
                                      }
                                    }}
                                    className="flex-1 bg-primary text-white py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1"
                                  >
                                    <MdCheck size={14} />
                                    Save
                                  </button>
                                  <button onClick={clearProfile} className="px-3 bg-red-50 text-red-500 py-2 rounded-xl text-xs font-bold">
                                    Clear
                                  </button>
                                </div>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <textarea
                          value={form.message}
                          onChange={function (e) { setForm(function (p) { return { ...p, message: e.target.value } }) }}
                          placeholder="How can we help?"
                          rows={3}
                          className="input-field text-sm resize-none mb-3"
                        />

                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={handleSend}
                          disabled={sending}
                          className="btn-primary w-full py-3 flex items-center justify-center gap-2 text-sm"
                        >
                          {sending
                            ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Sending...</>
                            : <>Start Chat<MdSend size={16} /></>
                          }
                        </motion.button>

                        {/* <p className="text-xs text-gray-400 text-center mt-3">
                          Or message us instantly on{' '}
                          <button onClick={openWhatsapp} className="text-green-600 font-semibold hover:underline">
                            WhatsApp
                          </button>
                        </p> */}
                      </motion.div>
                    )
                    : (
                      <motion.div
                        key="contact"
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        className="space-y-2.5"
                      >
                        <button onClick={openWhatsapp} className="w-full flex items-center gap-3 p-3 bg-green-50 hover:bg-green-100 rounded-2xl transition-colors text-left">
                          <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white flex-shrink-0">
                            <FaWhatsapp size={18} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-dark text-sm">WhatsApp</p>
                            <p className="text-xs text-gray-500">Fastest response</p>
                          </div>
                        </button>

                        <button onClick={makeCall} className="w-full flex items-center gap-3 p-3 bg-blue-50 hover:bg-blue-100 rounded-2xl transition-colors text-left">
                          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white flex-shrink-0">
                            <MdPhone size={18} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-dark text-sm">Call us</p>
                            <p className="text-xs text-gray-500 truncate">+{phoneNumber}</p>
                          </div>
                        </button>

                        <button onClick={sendEmail} className="w-full flex items-center gap-3 p-3 bg-purple-50 hover:bg-purple-100 rounded-2xl transition-colors text-left">
                          <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center text-white flex-shrink-0">
                            <MdEmail size={18} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-dark text-sm">Email</p>
                            <p className="text-xs text-gray-500 truncate">{emailAddr}</p>
                          </div>
                        </button>

                        <p className="text-xs text-gray-400 text-center pt-1">
                          Mon–Fri: 8AM–5PM · Sat: 9AM–2PM
                        </p>
                      </motion.div>
                    )
                  }
                </AnimatePresence>
              </div>
            )}

            <div className="bg-gray-50 px-4 py-2 text-center flex-shrink-0">
              <p className="text-xs text-gray-400">
                Powered by <strong className="text-primary">Essence Kapital</strong>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}