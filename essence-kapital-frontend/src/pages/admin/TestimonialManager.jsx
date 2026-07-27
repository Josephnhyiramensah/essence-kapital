import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { MdCheck, MdDelete, MdStar, MdAdd, MdClose } from 'react-icons/md'
import { testimonialsAPI } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { timeAgo } from '../../utils/formatters'
import toast from 'react-hot-toast'

export default function TestimonialManager() {
  const { can } = useAuth()
  const qc = useQueryClient()
  const [showAddForm, setShowAddForm] = useState(false)
  const [addForm, setAddForm] = useState({
    client_name: '',
    client_title: '',
    message: '',
    rating: 5,
  })

  const { data, isLoading } = useQuery({
    queryKey: ['testimonials-admin'],
    queryFn: async function () {
      const res = await testimonialsAPI.getAll()
      return res.data.data
    },
  })

  const approveMutation = useMutation({
    mutationFn: testimonialsAPI.approve,
    onSuccess: function () {
      qc.invalidateQueries({ queryKey: ['testimonials-admin'] })
      toast.success('Testimonial approved — now visible on homepage')
    },
  })

  const featureMutation = useMutation({
    mutationFn: function (vars) {
      return testimonialsAPI.update(vars.id, { is_featured: vars.is_featured })
    },
    onSuccess: function () {
      qc.invalidateQueries({ queryKey: ['testimonials-admin'] })
      toast.success('Updated')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: testimonialsAPI.delete,
    onSuccess: function () {
      qc.invalidateQueries({ queryKey: ['testimonials-admin'] })
      toast.success('Deleted')
    },
  })

  const createMutation = useMutation({
    mutationFn: function (data) {
      return testimonialsAPI.submit({ ...data, is_approved: true })
    },
    onSuccess: function () {
      qc.invalidateQueries({ queryKey: ['testimonials-admin'] })
      toast.success('Testimonial added and approved')
      setShowAddForm(false)
      setAddForm({ client_name: '', client_title: '', message: '', rating: 5 })
    },
    onError: function () { toast.error('Failed to add testimonial') },
  })

  const testimonials = data || []
  const pending = testimonials.filter(function (t) { return !t.is_approved })
  const approved = testimonials.filter(function (t) { return t.is_approved })

  function StarRating({ rating }) {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map(function (s) {
          return (
            <MdStar
              key={s}
              size={14}
              className={s <= rating ? 'text-yellow-400' : 'text-gray-200'}
            />
          )
        })}
      </div>
    )
  }

  function TestimonialCard({ t }) {
    return (
      <div className={'bg-white rounded-xl border-2 p-5 ' +
        (t.is_approved ? 'border-gray-100' : 'border-yellow-200 bg-yellow-50/30')}>

        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
              <span className="text-primary font-bold text-sm">
                {t.client_name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="font-bold text-dark text-sm">{t.client_name}</p>
              {t.client_title && (
                <p className="text-xs text-gray-400">{t.client_title}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            {!t.is_approved && (
              <button
                onClick={function () { approveMutation.mutate(t._id) }}
                disabled={approveMutation.isPending}
                className="flex items-center gap-1 px-3 py-1.5 bg-green-500 text-white text-xs font-bold rounded-lg hover:bg-green-600 transition-colors"
              >
                <MdCheck size={14} />
                Approve
              </button>
            )}

            {t.is_approved && (
              <button
                onClick={function () {
                  featureMutation.mutate({ id: t._id, is_featured: !t.is_featured })
                }}
                className={'flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ' +
                  (t.is_featured
                    ? 'bg-yellow-400 text-white hover:bg-yellow-500'
                    : 'bg-gray-100 text-gray-500 hover:bg-yellow-50 hover:text-yellow-600')}
              >
                <MdStar size={14} />
                {t.is_featured ? 'Featured' : 'Feature'}
              </button>
            )}

            {can('testimonials', 'delete') && (
              <button
                onClick={function () {
                  if (window.confirm('Delete this testimonial?')) {
                    deleteMutation.mutate(t._id)
                  }
                }}
                className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              >
                <MdDelete size={16} />
              </button>
            )}
          </div>
        </div>

        <StarRating rating={t.rating} />

        <p className="text-sm text-gray-500 leading-relaxed mt-2 mb-3 line-clamp-4">
          "{t.message}"
        </p>

        <div className="flex items-center gap-2">
          <span className={'text-xs font-semibold px-2 py-0.5 rounded-full ' +
            (t.is_approved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700')}>
            {t.is_approved ? 'Approved' : 'Pending'}
          </span>
          {t.is_featured && (
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700">
              Featured
            </span>
          )}
          <span className="text-xs text-gray-400 ml-auto">{timeAgo(t.createdAt)}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-dark">Testimonials</h2>
          <p className="text-gray-400 text-sm">
            {pending.length} pending approval • {approved.length} approved •{' '}
            {approved.filter(function (t) { return t.is_featured }).length} featured
          </p>
        </div>
        <button
          onClick={function () { setShowAddForm(true) }}
          className="btn-primary flex items-center gap-2"
        >
          <MdAdd size={20} />
          Add Testimonial
        </button>
      </div>

      {/* How it works note */}
      <div className="bg-primary-50 border border-primary/20 rounded-2xl p-4 text-sm text-gray-600 leading-relaxed">
        <strong className="text-dark">How testimonials work:</strong> Customers submit reviews 
        on product pages → they appear here as Pending → you click Approve → 
        they show on the homepage. You can also add them manually using the button above.
        Click <strong>Feature</strong> to highlight the best ones at the top of the homepage.
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map(function (i) {
            return <div key={i} className="bg-white rounded-xl h-36 animate-pulse border border-gray-100" />
          })}
        </div>
      )}

      {/* Pending */}
      {!isLoading && pending.length > 0 && (
        <div>
          <h3 className="font-bold text-dark mb-3 flex items-center gap-2 text-sm uppercase tracking-wide text-gray-500">
            <span className="w-2 h-2 bg-yellow-400 rounded-full" />
            Pending Approval ({pending.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pending.map(function (t) { return <TestimonialCard key={t._id} t={t} /> })}
          </div>
        </div>
      )}

      {/* Approved */}
      {!isLoading && (
        <div>
          <h3 className="font-bold text-dark mb-3 flex items-center gap-2 text-sm uppercase tracking-wide text-gray-500">
            <span className="w-2 h-2 bg-green-400 rounded-full" />
            Approved & Live ({approved.length})
          </h3>
          {approved.length === 0
            ? (
              <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
                <MdStar size={40} className="mx-auto mb-3 text-gray-200" />
                <p className="text-gray-400 text-sm">No approved testimonials yet</p>
                <p className="text-gray-400 text-xs mt-1">
                  Add some manually or approve pending ones above
                </p>
              </div>
            )
            : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {approved.map(function (t) { return <TestimonialCard key={t._id} t={t} /> })}
              </div>
            )
          }
        </div>
      )}

      {/* Add Testimonial Modal */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={function () { setShowAddForm(false) }}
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
                <div>
                  <h3 className="font-black text-dark text-lg">Add Testimonial</h3>
                  <p className="text-gray-400 text-xs mt-0.5">
                    For clients who praised you verbally or via WhatsApp
                  </p>
                </div>
                <button
                  onClick={function () { setShowAddForm(false) }}
                  className="p-2 hover:bg-gray-100 rounded-xl"
                >
                  <MdClose size={20} />
                </button>
              </div>

              <form
                onSubmit={function (e) {
                  e.preventDefault()
                  if (!addForm.client_name || !addForm.message) {
                    toast.error('Name and message are required')
                    return
                  }
                  createMutation.mutate(addForm)
                }}
                className="space-y-4"
              >
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                    Client Name <span className="text-primary">*</span>
                  </label>
                  <input
                    value={addForm.client_name}
                    onChange={function (e) {
                      setAddForm(function (p) { return { ...p, client_name: e.target.value } })
                    }}
                    placeholder="e.g. Kwame Asante"
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                    Title or Company
                  </label>
                  <input
                    value={addForm.client_title}
                    onChange={function (e) {
                      setAddForm(function (p) { return { ...p, client_title: e.target.value } })
                    }}
                    placeholder="e.g. CEO, Asante Properties / Homeowner"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-2">
                    Star Rating
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map(function (s) {
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={function () {
                            setAddForm(function (p) { return { ...p, rating: s } })
                          }}
                          className={'text-3xl transition-all hover:scale-110 ' +
                            (s <= addForm.rating ? 'text-yellow-400' : 'text-gray-200')}
                        >
                          ★
                        </button>
                      )
                    })}
                    <span className="text-sm text-gray-400 self-center ml-2">
                      {addForm.rating}/5
                    </span>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                    Their Feedback <span className="text-primary">*</span>
                  </label>
                  <textarea
                    value={addForm.message}
                    onChange={function (e) {
                      setAddForm(function (p) { return { ...p, message: e.target.value } })
                    }}
                    placeholder="Type exactly what the client said about your service..."
                    rows={4}
                    className="input-field resize-none"
                    required
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={createMutation.isPending}
                    className="btn-primary flex-1 py-3"
                  >
                    {createMutation.isPending ? 'Adding...' : 'Add & Approve'}
                  </button>
                  <button
                    type="button"
                    onClick={function () { setShowAddForm(false) }}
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