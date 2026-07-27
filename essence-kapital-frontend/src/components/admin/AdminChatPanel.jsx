import { useState, useEffect, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  MdSend, MdDelete, MdCheck, MdPhone, MdEmail, MdMoreVert,
} from 'react-icons/md'
import { chatAPI } from '../../services/api'
import { timeAgo } from '../../utils/formatters'
import toast from 'react-hot-toast'

export default function AdminChatPanel() {
  const qc = useQueryClient()
  const [selectedId, setSelectedId] = useState(null)
  const [reply, setReply] = useState('')
  const [sending, setSending] = useState(false)
  const [menuOpenId, setMenuOpenId] = useState(null)
  const messagesEndRef = useRef(null)
  const menuRef = useRef(null)

  const { data: convsData } = useQuery({
    queryKey: ['chat-conversations'],
    queryFn: async function () {
      const res = await chatAPI.getConversations()
      return res.data.data
    },
    refetchInterval: 10000,
  })

  const { data: messagesData } = useQuery({
    queryKey: ['chat-messages', selectedId],
    queryFn: async function () {
      const res = await chatAPI.getMessages(selectedId)
      return res.data.data
    },
    enabled: !!selectedId,
    refetchInterval: selectedId ? 5000 : false,
  })

  const conversations = convsData || []
  const messages = messagesData?.messages || []
  const conversation = messagesData?.conversation

  const replyMutation = useMutation({
    mutationFn: function (data) { return chatAPI.reply(selectedId, data) },
    onSuccess: function () {
      setReply('')
      qc.invalidateQueries({ queryKey: ['chat-messages', selectedId] })
      qc.invalidateQueries({ queryKey: ['chat-conversations'] })
    },
    onError: function () { toast.error('Failed to send reply') },
  })

  const deleteMutation = useMutation({
    mutationFn: chatAPI.delete,
    onSuccess: function (_, deletedId) {
      // If we deleted the currently open conversation, close it
      if (deletedId === selectedId) {
        setSelectedId(null)
      }
      setMenuOpenId(null)
      qc.invalidateQueries({ queryKey: ['chat-conversations'] })
      toast.success('Conversation deleted')
    },
    onError: function () { toast.error('Failed to delete conversation') },
  })

  const resolveMutation = useMutation({
    mutationFn: chatAPI.resolve,
    onSuccess: function () {
      qc.invalidateQueries({ queryKey: ['chat-conversations'] })
      qc.invalidateQueries({ queryKey: ['chat-messages', selectedId] })
      toast.success('Marked as resolved')
    },
  })

  // Auto-scroll messages to bottom
  useEffect(function () {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  // Close the 3-dot menu when clicking outside
  useEffect(function () {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpenId(null)
      }
    }
    if (menuOpenId) {
      document.addEventListener('mousedown', handleClickOutside)
      return function () { document.removeEventListener('mousedown', handleClickOutside) }
    }
  }, [menuOpenId])

  function handleSend() {
    if (!reply.trim()) return
    setSending(true)
    replyMutation.mutate({ content: reply.trim() })
    setTimeout(function () { setSending(false) }, 500)
  }

  function handleDeleteConversation(convId, convName, e) {
    if (e) {
      e.stopPropagation()
      e.preventDefault()
    }
    setMenuOpenId(null)
    if (window.confirm('Delete conversation with "' + convName + '"?\n\nThis cannot be undone.')) {
      deleteMutation.mutate(convId)
    }
  }

  function handleRightClick(e, conv) {
    e.preventDefault()
    setMenuOpenId(conv._id)
  }

  function formatTime(date) {
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-0 bg-white rounded-2xl border border-gray-100 overflow-hidden h-[600px]">

      {/* ═══ CONVERSATION LIST ═══ */}
      <div className="md:col-span-1 border-r border-gray-100 overflow-y-auto relative">
        {/* Sticky header */}
        <div className="p-4 border-b border-gray-100 sticky top-0 bg-white z-20">
          <h3 className="font-black text-dark">Conversations</h3>
          <p className="text-xs text-gray-400">{conversations.length} total</p>
        </div>

        {/* 🔥 FIX: small spacer so first item doesn't hide under header */}
        <div className="h-1" />

        {conversations.length === 0
          ? (
            <div className="p-8 text-center text-gray-400">
              <div className="text-4xl mb-2">💬</div>
              <p className="text-sm">No conversations yet</p>
            </div>
          )
          : conversations.map(function (conv) {
              const isSelected = selectedId === conv._id
              const isMenuOpen = menuOpenId === conv._id

              return (
                <div
                  key={conv._id}
                  className="relative group"
                  onContextMenu={function (e) { handleRightClick(e, conv) }}
                >
                  <button
                    onClick={function () { setSelectedId(conv._id) }}
                    className={'w-full text-left p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors ' +
                      (isSelected ? 'bg-primary-50' : '')}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-black text-sm flex-shrink-0">
                        {conv.visitor_name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0 pr-8">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-bold text-dark text-sm truncate">{conv.visitor_name}</p>
                          {conv.unread_by_admin > 0 && (
                            <span className="bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0">
                              {conv.unread_by_admin}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-400 truncate font-mono">{conv.visitor_phone}</p>
                        {conv.last_message_preview && (
                          <p className="text-xs text-gray-500 truncate mt-1">{conv.last_message_preview}</p>
                        )}
                        <p className="text-xs text-gray-400 mt-1">{timeAgo(conv.last_message_at)}</p>
                      </div>
                    </div>
                  </button>

                  {/* 3-dot menu button — appears on hover OR always visible on mobile */}
                  <button
                    onClick={function (e) {
                      e.stopPropagation()
                      setMenuOpenId(isMenuOpen ? null : conv._id)
                    }}
                    className="absolute top-3 right-2 p-1.5 rounded-lg hover:bg-gray-200 opacity-0 group-hover:opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity z-10"
                    style={{ opacity: isMenuOpen ? 1 : undefined }}
                    title="More options"
                  >
                    <MdMoreVert size={18} className="text-gray-500" />
                  </button>

                  {/* DROPDOWN MENU */}
                  {isMenuOpen && (
                    <div
                      ref={menuRef}
                      className="absolute top-10 right-2 bg-white border border-gray-200 rounded-xl shadow-xl py-1 z-30 min-w-[160px]"
                    >
                      <button
                        onClick={function (e) { handleDeleteConversation(conv._id, conv.visitor_name, e) }}
                        className="w-full text-left px-3 py-2 text-sm text-red-500 hover:bg-red-50 flex items-center gap-2 font-semibold transition-colors"
                      >
                        <MdDelete size={16} />
                        Delete chat
                      </button>
                    </div>
                  )}
                </div>
              )
            })
        }
      </div>

      {/* ═══ MESSAGE THREAD ═══ */}
      <div className="md:col-span-2 flex flex-col min-w-0">
        {!selectedId
          ? (
            <div className="flex-1 flex items-center justify-center text-center p-8">
              <div>
                <div className="text-5xl mb-3">💬</div>
                <p className="text-gray-400">Select a conversation to start replying</p>
                <p className="text-xs text-gray-300 mt-2">Tip: Right-click a conversation for quick actions</p>
              </div>
            </div>
          )
          : (
            <>
              {/* Header */}
              {conversation && (
                <div className="p-4 border-b border-gray-100 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-black text-sm flex-shrink-0">
                      {conversation.visitor_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-dark text-sm truncate mb-0.5">
                        {conversation.visitor_name}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-gray-500">
                        <span className="flex items-center gap-1 flex-shrink-0">
                          <MdPhone size={11} className="flex-shrink-0" />
                          <span className="font-mono">{conversation.visitor_phone}</span>
                        </span>
                        {conversation.visitor_email && (
                          <span className="flex items-center gap-1 min-w-0 max-w-full">
                            <MdEmail size={11} className="flex-shrink-0" />
                            <span className="truncate">{conversation.visitor_email}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-1.5 flex-shrink-0">
                    {conversation.status === 'active' && (
                      <button
                        onClick={function () { resolveMutation.mutate(selectedId) }}
                        className="text-xs bg-green-50 text-green-600 px-2.5 py-1.5 rounded-lg font-bold hover:bg-green-100 flex items-center gap-1"
                        title="Mark as resolved"
                      >
                        <MdCheck size={14} />
                        <span className="hidden lg:inline">Resolve</span>
                      </button>
                    )}
                    <button
                      onClick={function () {
                        handleDeleteConversation(selectedId, conversation.visitor_name)
                      }}
                      className="text-xs bg-red-50 text-red-500 p-1.5 rounded-lg hover:bg-red-100"
                      title="Delete conversation"
                    >
                      <MdDelete size={16} />
                    </button>
                  </div>
                </div>
              )}

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
                {messages.map(function (msg) {
                  const isAdmin = msg.sender_type === 'admin'
                  return (
                    <div key={msg._id} className={'flex ' + (isAdmin ? 'justify-end' : 'justify-start')}>
                      <div className={'max-w-[80%] rounded-2xl px-3 py-2 text-sm ' +
                        (isAdmin
                          ? 'bg-primary text-white rounded-br-sm'
                          : 'bg-white text-dark border border-gray-100 rounded-bl-sm')}>
                        {!isAdmin && (
                          <p className="text-xs font-bold text-primary mb-0.5">{msg.sender_name}</p>
                        )}
                        <p className="leading-relaxed whitespace-pre-wrap break-words">{msg.content}</p>
                        <p className={'text-[10px] mt-1 ' + (isAdmin ? 'text-white/70' : 'text-gray-400')}>
                          {formatTime(msg.createdAt)}
                        </p>
                      </div>
                    </div>
                  )
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Reply input */}
              <div className="p-3 border-t border-gray-100 flex gap-2">
                <input
                  value={reply}
                  onChange={function (e) { setReply(e.target.value) }}
                  onKeyDown={function (e) {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      handleSend()
                    }
                  }}
                  placeholder="Type your reply..."
                  className="input-field text-sm flex-1"
                />
                <button
                  onClick={handleSend}
                  disabled={sending || !reply.trim()}
                  className="bg-primary text-white p-2.5 rounded-xl hover:bg-primary/90 disabled:opacity-50 flex-shrink-0"
                >
                  <MdSend size={18} />
                </button>
              </div>
            </>
          )
        }
      </div>
    </div>
  )
}