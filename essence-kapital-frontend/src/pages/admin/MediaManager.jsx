import { useState, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { MdUpload, MdDelete, MdImage, MdVideoLibrary, MdContentCopy, MdClose } from 'react-icons/md'
import { mediaAPI } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { timeAgo } from '../../utils/formatters'
import toast from 'react-hot-toast'

export default function MediaManager() {
  const { can } = useAuth()
  const qc = useQueryClient()
  const fileInputRef = useRef(null)
  const [selectedFiles, setSelectedFiles] = useState([])
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [activeType, setActiveType] = useState('all')

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['media', activeType],
    queryFn: async function () {
      const params = {}
      if (activeType !== 'all') params.type = activeType
      const res = await mediaAPI.getAll(params)
      return res.data.data
    },
  })

  const deleteMutation = useMutation({
    mutationFn: mediaAPI.delete,
    onSuccess: function () { refetch(); toast.success('Media deleted') },
  })

  function handleFileSelect(e) {
    const files = Array.from(e.target.files || [])
    // Client-side guard: 50MB per file
    const tooBig = files.find(function (f) { return f.size > 50 * 1024 * 1024 })
    if (tooBig) {
      toast.error('"' + tooBig.name + '" is over 50MB. Please pick smaller files.')
      return
    }
    setSelectedFiles(files)
  }

  function clearSelection() {
    setSelectedFiles([])
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  async function handleUpload() {
    if (selectedFiles.length === 0) {
      toast.error('Select files first')
      return
    }
    setUploading(true)
    setUploadProgress(0)
    try {
      const formData = new FormData()
      selectedFiles.forEach(function (file) {
        formData.append('files', file)
      })
      // Folder is optional on the backend — sending a sensible default
      formData.append('folder', 'general')

      await mediaAPI.upload(formData, {
        onUploadProgress: function (e) {
          if (e.total) setUploadProgress(Math.round((e.loaded / e.total) * 100))
        },
      })

      toast.success(selectedFiles.length + ' file(s) uploaded')
      clearSelection()
      qc.invalidateQueries({ queryKey: ['media'] })
    } catch (err) {
      // Surface BOTH axios errors and plain JS errors
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        'Upload failed'
      toast.error(msg)
      console.error('[MediaManager] Upload error:', err)
    } finally {
      setUploading(false)
      setUploadProgress(0)
    }
  }

  const media = data || []
  const filtered = activeType === 'all'
    ? media
    : media.filter(function (m) { return m.type === activeType.toUpperCase() })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-dark">Media Library</h2>
          <p className="text-gray-400 text-sm">{filtered.length} files</p>
        </div>
        {can('media', 'upload') && (
          <div className="flex items-center gap-3 flex-wrap">
            <label className="cursor-pointer">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,video/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              <span className="btn-outline flex items-center gap-2 text-sm">
                <MdUpload size={18} />
                Select Files {selectedFiles.length > 0 && '(' + selectedFiles.length + ')'}
              </span>
            </label>
            {selectedFiles.length > 0 && (
              <>
                <button
                  onClick={handleUpload}
                  disabled={uploading}
                  className="btn-primary flex items-center gap-2 text-sm"
                >
                  {uploading ? 'Uploading ' + uploadProgress + '%' : 'Upload'}
                </button>
                <button
                  onClick={clearSelection}
                  disabled={uploading}
                  className="text-gray-400 hover:text-red-500 transition-colors"
                  title="Clear selection"
                >
                  <MdClose size={20} />
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Selected files preview strip */}
      {selectedFiles.length > 0 && (
        <div className="bg-primary-50 border border-primary/20 rounded-xl p-3 flex flex-wrap gap-2">
          {selectedFiles.map(function (f, i) {
            return (
              <span
                key={i}
                className="text-xs bg-white px-2 py-1 rounded-lg text-dark border border-gray-100 truncate max-w-[180px]"
                title={f.name}
              >
                {f.name} <span className="text-gray-400">({(f.size / 1024 / 1024).toFixed(1)}MB)</span>
              </span>
            )
          })}
        </div>
      )}

      {/* Type filter */}
      <div className="flex gap-2">
        {[
          { value: 'all', label: 'All', icon: null },
          { value: 'image', label: 'Images', icon: MdImage },
          { value: 'video', label: 'Videos', icon: MdVideoLibrary },
        ].map(function (tab) {
          const Icon = tab.icon
          return (
            <button
              key={tab.value}
              onClick={function () { setActiveType(tab.value) }}
              className={'flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all ' +
                (activeType === tab.value ? 'bg-primary text-white' : 'bg-gray-100 text-gray-500 hover:bg-primary-50')}
            >
              {Icon && <Icon size={16} />}
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Media grid */}
      {isLoading
        ? (
          <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {[1,2,3,4,5,6,7,8,9,10,11,12].map(function(i){return <div key={i} className="aspect-square bg-gray-200 rounded-xl animate-pulse"/>})}
          </div>
        )
        : filtered.length === 0
        ? (
          <div className="text-center py-20 bg-white rounded-xl border border-gray-100">
            <MdImage size={48} className="mx-auto mb-4 text-gray-200" />
            <h3 className="font-bold text-dark mb-2">No media yet</h3>
            <p className="text-gray-400 text-sm">Upload images and videos to use across the platform</p>
          </div>
        )
        : (
          <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {filtered.map(function (asset) {
              return (
                <motion.div
                  key={asset._id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative group aspect-square rounded-xl overflow-hidden bg-gray-100 border border-gray-200"
                >
                  {asset.type === 'VIDEO'
                    ? (
                      <div className="w-full h-full flex items-center justify-center bg-dark">
                        <MdVideoLibrary size={28} className="text-white/50" />
                      </div>
                    )
                    : (
                      <img src={asset.file_url} alt={asset.alt_text} className="w-full h-full object-cover" loading="lazy" />
                    )
                  }
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2">
                    <button
                      onClick={function () {
                        navigator.clipboard.writeText(asset.file_url)
                        toast.success('URL copied!')
                      }}
                      className="w-8 h-8 bg-white rounded-lg flex items-center justify-center hover:bg-primary hover:text-white transition-colors"
                      title="Copy URL"
                    >
                      <MdContentCopy size={14} />
                    </button>
                    {can('media', 'delete') && (
                      <button
                        onClick={function () {
                          if (window.confirm('Delete this file?')) deleteMutation.mutate(asset._id)
                        }}
                        className="w-8 h-8 bg-white rounded-lg flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors"
                      >
                        <MdDelete size={14} />
                      </button>
                    )}
                    <p className="text-white text-xs text-center truncate w-full px-1">
                      {timeAgo(asset.createdAt)}
                    </p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )
      }
    </div>
  )
}