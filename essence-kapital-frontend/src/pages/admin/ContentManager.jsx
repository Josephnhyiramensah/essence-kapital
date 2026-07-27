import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { MdAdd, MdClose, MdEdit, MdDelete, MdCampaign } from 'react-icons/md'
import { contentAPI } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { formatDate } from '../../utils/formatters'
import toast from 'react-hot-toast'

const positions = ['hero', 'banner', 'sidebar', 'popup']

export default function ContentManager() {
  const { can } = useAuth()
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({
    title: '', subtitle: '', cta_text: '', cta_link: '',
    position: 'banner', is_active: true, start_date: '', end_date: '', media_type: 'IMAGE',
  })
  const [mediaFile, setMediaFile] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['ads-all'],
    queryFn: async function () { const res = await contentAPI.getAllAds(); return res.data.data },
  })

  const saveMutation = useMutation({
    mutationFn: async function (data) {
      const formData = new FormData()
      Object.keys(data).forEach(function (k) { formData.append(k, data[k]) })
      if (mediaFile) formData.append('media', mediaFile)
      if (editing) return contentAPI.updateAd(editing._id, formData)
      return contentAPI.createAd(formData)
    },
    onSuccess: function () {
      qc.invalidateQueries({ queryKey: ['ads-all'] })
      toast.success(editing ? 'Banner updated' : 'Banner created')
      setShowForm(false); setEditing(null); setMediaFile(null)
      setForm({ title: '', subtitle: '', cta_text: '', cta_link: '', position: 'banner', is_active: true, start_date: '', end_date: '', media_type: 'IMAGE' })
    },
    onError: function () { toast.error('Failed to save') },
  })

  const deleteMutation = useMutation({
    mutationFn: contentAPI.deleteAd,
    onSuccess: function () { qc.invalidateQueries({ queryKey: ['ads-all'] }); toast.success('Deleted') },
  })

  const ads = data || []

  function openEdit(ad) {
    setEditing(ad)
    setForm({
      title: ad.title || '',
      subtitle: ad.subtitle || '',
      cta_text: ad.cta_text || '',
      cta_link: ad.cta_link || '',
      position: ad.position || 'banner',
      is_active: ad.is_active !== false,
      start_date: ad.start_date ? ad.start_date.split('T')[0] : '',
      end_date: ad.end_date ? ad.end_date.split('T')[0] : '',
      media_type: ad.media_type || 'IMAGE',
    })
    setShowForm(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-dark">Ads & Banners</h2>
          <p className="text-gray-400 text-sm">{ads.length} banners</p>
        </div>
        {can('content', 'create') && (
          <button onClick={function () { setShowForm(true); setEditing(null) }} className="btn-primary flex items-center gap-2">
            <MdAdd size={20} />
            Add Banner
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {isLoading
          ? [1,2,3].map(function(i){return <div key={i} className="bg-white rounded-xl h-48 animate-pulse border border-gray-100"/>})
          : ads.map(function (ad) {
              return (
                <div key={ad._id} className={'bg-white rounded-xl border-2 overflow-hidden ' + (ad.is_active ? 'border-gray-100' : 'border-gray-200 opacity-60')}>
                  {ad.media_url && (
                    <div className="h-36 bg-gray-100 overflow-hidden">
                      {ad.media_type === 'VIDEO'
                        ? <video src={ad.media_url} className="w-full h-full object-cover" muted />
                        : <img src={ad.media_url} alt={ad.title} className="w-full h-full object-cover" />
                      }
                    </div>
                  )}
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-bold text-dark text-sm">{ad.title}</p>
                        <span className={'text-xs px-2 py-0.5 rounded-full font-semibold ' +
                          (ad.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500')}>
                          {ad.is_active ? 'Active' : 'Inactive'} • {ad.position}
                        </span>
                      </div>
                    </div>
                    {ad.start_date && <p className="text-xs text-gray-400 mb-3">{formatDate(ad.start_date)} – {formatDate(ad.end_date)}</p>}
                    <div className="flex gap-2">
                      {can('content', 'update') && (
                        <button onClick={function () { openEdit(ad) }} className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-gray-100 hover:bg-primary-50 hover:text-primary rounded-lg">
                          <MdEdit size={14} />
                          Edit
                        </button>
                      )}
                      {can('content', 'delete') && (
                        <button onClick={function () { if (window.confirm('Delete?')) deleteMutation.mutate(ad._id) }} className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg">
                          <MdDelete size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })
        }
      </div>

      {ads.length === 0 && !isLoading && (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
          <MdCampaign size={48} className="mx-auto mb-4 text-gray-200" />
          <h3 className="font-black text-dark mb-2">No Banners Yet</h3>
          <p className="text-gray-400 text-sm">Create ads and banners to display on the website</p>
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
                <h3 className="font-black text-dark text-lg">{editing ? 'Edit Banner' : 'Create Banner'}</h3>
                <button onClick={function () { setShowForm(false) }} className="p-2 hover:bg-gray-100 rounded-xl"><MdClose size={20} /></button>
              </div>
              <form onSubmit={function (e) { e.preventDefault(); saveMutation.mutate(form) }} className="space-y-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1.5">Title *</label>
                  <input value={form.title} onChange={function(e){setForm(function(p){return{...p,title:e.target.value}})}} className="input-field" required />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1.5">Subtitle</label>
                  <input value={form.subtitle} onChange={function(e){setForm(function(p){return{...p,subtitle:e.target.value}})}} className="input-field" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">CTA Button Text</label>
                    <input value={form.cta_text} onChange={function(e){setForm(function(p){return{...p,cta_text:e.target.value}})}} placeholder="e.g. Get Quote" className="input-field" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">CTA Link</label>
                    <input value={form.cta_link} onChange={function(e){setForm(function(p){return{...p,cta_link:e.target.value}})}} placeholder="/contact" className="input-field" />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1.5">Position</label>
                  <div className="flex gap-2">
                    {positions.map(function (pos) {
                      return (
                        <button key={pos} type="button" onClick={function(){setForm(function(p){return{...p,position:pos}})}}
                          className={'flex-1 py-2 rounded-xl text-xs font-semibold border-2 capitalize transition-all ' +
                            (form.position === pos ? 'bg-primary text-white border-primary' : 'border-gray-200 text-gray-500')}>
                          {pos}
                        </button>
                      )
                    })}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">Start Date</label>
                    <input type="date" value={form.start_date} onChange={function(e){setForm(function(p){return{...p,start_date:e.target.value}})}} className="input-field" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">End Date</label>
                    <input type="date" value={form.end_date} onChange={function(e){setForm(function(p){return{...p,end_date:e.target.value}})}} className="input-field" />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1.5">Media (Image or Video)</label>
                  <input type="file" accept="image/*,video/*" onChange={function(e){setMediaFile(e.target.files[0])}}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary-50 file:text-primary file:font-semibold" />
                  {editing?.media_url && <p className="text-xs text-gray-400 mt-1">Current media will be kept if no new file is selected</p>}
                </div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={form.is_active} onChange={function(e){setForm(function(p){return{...p,is_active:e.target.checked}})}} className="w-4 h-4 accent-primary" />
                  <span className="text-sm text-dark">Active (show on website)</span>
                </label>
                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={saveMutation.isPending} className="btn-primary flex-1 py-3">
                    {saveMutation.isPending ? 'Saving...' : (editing ? 'Update' : 'Create Banner')}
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