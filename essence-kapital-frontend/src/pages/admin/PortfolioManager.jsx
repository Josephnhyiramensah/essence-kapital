import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import {
  MdAdd, MdClose, MdEdit, MdDelete, MdPublic, MdPublicOff,
  MdStar, MdCategory, MdImage, MdVideoLibrary, MdCloudUpload, MdPlayCircle,
  MdFolderOpen,
} from 'react-icons/md'
import { portfolioAPI } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import toast from 'react-hot-toast'

const emptyForm = {
  title: '', description: '', scope: '', client: '',
  location: '', duration: '', category: '',
  is_published: false, is_featured: false,
  completion_date: '',
}

function isVideoUrl(url) {
  if (!url) return false
  return /\.(mp4|webm|mov|avi|mkv)$/i.test(url) || url.includes('/video/upload/')
}

export default function PortfolioManager() {
  const { can } = useAuth()
  const qc = useQueryClient()

  const [showForm, setShowForm] = useState(false)
  const [showCategoriesModal, setShowCategoriesModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [newFiles, setNewFiles] = useState([])
  const [existingImages, setExistingImages] = useState([])
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadStage, setUploadStage] = useState('')

  const [editingCategory, setEditingCategory] = useState(null)
  const [categoryForm, setCategoryForm] = useState({ name: '', description: '' })

  const { data: catsData } = useQuery({
    queryKey: ['portfolio-categories'],
    queryFn: async function () { const res = await portfolioAPI.getCategories(); return res.data.data },
  })

  const { data: projectsData, isLoading } = useQuery({
    queryKey: ['portfolio-admin'],
    queryFn: async function () { const res = await portfolioAPI.getAdminAll(); return res.data.data },
  })

  const saveMutation = useMutation({
    mutationFn: async function (data) {
      const formData = new FormData()
      Object.keys(data).forEach(function (k) {
        if (data[k] !== null && data[k] !== undefined) {
          formData.append(k, data[k])
        }
      })
      newFiles.forEach(function (file) {
        formData.append('images', file)
      })
      if (editing) {
        formData.append('existing_images', JSON.stringify(existingImages))
      }

      const config = {
        onUploadProgress: function (e) {
          if (e.total) {
            const percent = Math.round((e.loaded / e.total) * 100)
            setUploadProgress(percent)
            if (percent < 100) setUploadStage('uploading')
            else setUploadStage('processing')
          }
        },
      }

      if (editing) return portfolioAPI.update(editing._id, formData, config)
      return portfolioAPI.create(formData, config)
    },
    onSuccess: function () {
      setUploadProgress(0)
      setUploadStage('')
      qc.invalidateQueries({ queryKey: ['portfolio-admin'] })
      qc.invalidateQueries({ queryKey: ['portfolio-public'] })
      toast.success(editing ? 'Project updated' : 'Project created')
      closeForm()
    },
    onError: function (err) {
      setUploadProgress(0)
      setUploadStage('')
      const msg = err.response?.data?.message || err.message || 'Failed to save project'
      toast.error(msg)
    },
  })

  const togglePublish = useMutation({
    mutationFn: function (project) {
      return portfolioAPI.update(project._id, { is_published: !project.is_published })
    },
    onSuccess: function () {
      qc.invalidateQueries({ queryKey: ['portfolio-admin'] })
      toast.success('Project updated')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: portfolioAPI.delete,
    onSuccess: function () {
      qc.invalidateQueries({ queryKey: ['portfolio-admin'] })
      toast.success('Project deleted')
    },
  })

  const saveCategoryMutation = useMutation({
    mutationFn: function (data) {
      if (editingCategory) return portfolioAPI.updateCategory(editingCategory._id, data)
      return portfolioAPI.createCategory(data)
    },
    onSuccess: function () {
      qc.invalidateQueries({ queryKey: ['portfolio-categories'] })
      toast.success(editingCategory ? 'Category updated' : 'Category created')
      setCategoryForm({ name: '', description: '' })
      setEditingCategory(null)
    },
    onError: function (err) {
      toast.error(err.response?.data?.message || 'Failed to save category')
    },
  })

  const deleteCategoryMutation = useMutation({
    mutationFn: portfolioAPI.deleteCategory,
    onSuccess: function () {
      qc.invalidateQueries({ queryKey: ['portfolio-categories'] })
      toast.success('Category deleted')
    },
    onError: function (err) {
      toast.error(err.response?.data?.message || 'Failed to delete (may be in use)')
    },
  })

  const categories = catsData || []
  const projects = projectsData || []

  function openEdit(project) {
    setEditing(project)
    setForm({
      title: project.title || '',
      description: project.description || '',
      scope: project.scope || '',
      client: project.client || '',
      location: project.location || '',
      duration: project.duration || '',
      category: project.category?._id || project.category || '',
      is_published: project.is_published || false,
      is_featured: project.is_featured || false,
      completion_date: project.completion_date ? project.completion_date.split('T')[0] : '',
    })
    const existing = [...(project.images || []), ...(project.videos || [])]
    setExistingImages(existing)
    setNewFiles([])
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditing(null)
    setForm(emptyForm)
    setNewFiles([])
    setExistingImages([])
    setUploadProgress(0)
    setUploadStage('')
  }

  function openCreate() {
    setEditing(null)
    setForm(emptyForm)
    setNewFiles([])
    setExistingImages([])
    setShowForm(true)
  }

  function handleFileChange(e) {
    const files = Array.from(e.target.files || [])
    const tooBig = files.find(function (f) { return f.size > 200 * 1024 * 1024 })
    if (tooBig) {
      toast.error('"' + tooBig.name + '" is over 200MB. Try compressing it.')
      return
    }
    const largeVideo = files.find(function (f) {
      return f.type.startsWith('video/') && f.size > 50 * 1024 * 1024
    })
    if (largeVideo) {
      toast('Large video detected — upload may take 1-3 minutes', { duration: 5000 })
    }
    setNewFiles(function (prev) { return [...prev, ...files] })
  }

  function removeNewFile(index) {
    setNewFiles(function (prev) { return prev.filter(function (_, i) { return i !== index }) })
  }

  function removeExistingImage(url) {
    setExistingImages(function (prev) { return prev.filter(function (img) { return img !== url }) })
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.title) { toast.error('Project title is required'); return }
    if (!form.category) { toast.error('Please select a category'); return }
    if (!editing && newFiles.length === 0) {
      toast.error('Please upload at least one image or video')
      return
    }
    saveMutation.mutate(form)
  }

  function handleSaveCategory(e) {
    e.preventDefault()
    if (!categoryForm.name.trim()) { toast.error('Category name required'); return }
    saveCategoryMutation.mutate(categoryForm)
  }

  function startEditCategory(cat) {
    setEditingCategory(cat)
    setCategoryForm({ name: cat.name, description: cat.description || '' })
  }

  function cancelEditCategory() {
    setEditingCategory(null)
    setCategoryForm({ name: '', description: '' })
  }

  function getSubmitText() {
    if (!saveMutation.isPending) {
      return editing ? 'Update Project' : 'Create Project'
    }
    if (uploadStage === 'uploading') {
      return 'Uploading ' + uploadProgress + '%'
    }
    if (uploadStage === 'processing') {
      return 'Processing media...'
    }
    return 'Saving...'
  }

  return (
    <div className="space-y-6">
      {/* ─── Header ─── */}
      <div className="flex items-center justify-between flex-wrap gap-3 pb-4 border-b border-gray-100">
        <div>
          <h2 className="text-2xl font-bold text-dark">Portfolio</h2>
          <p className="text-gray-500 text-sm mt-1">
            {projects.length} {projects.length === 1 ? 'project' : 'projects'} ·{' '}
            {categories.length} {categories.length === 1 ? 'category' : 'categories'}
          </p>
        </div>
        {can('portfolio', 'create') && (
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={function () { setShowCategoriesModal(true) }}
              className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2 text-sm font-medium"
            >
              <MdCategory size={18} />
              Categories
            </button>
            <button
              onClick={openCreate}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2 text-sm font-medium"
            >
              <MdAdd size={20} />
              Add Project
            </button>
          </div>
        )}
      </div>

      {/* ─── Empty state — no categories yet ─── */}
      {categories.length === 0 && projects.length === 0 && (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
          <MdFolderOpen size={48} className="text-gray-300 mx-auto mb-4" />
          <h3 className="font-semibold text-dark mb-2">No Categories Yet</h3>
          <p className="text-gray-500 text-sm mb-5 max-w-md mx-auto">
            Create at least one category before adding projects.
          </p>
          <button
            onClick={function () { setShowCategoriesModal(true) }}
            className="px-5 py-2.5 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors inline-flex items-center gap-2 text-sm font-medium"
          >
            <MdCategory size={18} />
            Create Category
          </button>
        </div>
      )}

      {/* ─── Projects Grid ─── */}
      {isLoading
        ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map(function (i) {
              return <div key={i} className="bg-gray-100 rounded-xl h-64 animate-pulse" />
            })}
          </div>
        )
        : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {projects.map(function (project) {
              const totalMedia = (project.images?.length || 0) + (project.videos?.length || 0)
              const hasImage = project.thumbnail || (project.images && project.images.length > 0)
              const hasVideo = project.videos && project.videos.length > 0
              const firstImage = project.thumbnail || (project.images && project.images[0])
              const firstVideo = hasVideo ? project.videos[0] : null

              return (
                <motion.div
                  key={project._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:border-gray-300 hover:shadow-sm transition-all"
                >
                  <div className="relative h-44 bg-gray-100 overflow-hidden">
                    {hasImage && (
                      <img
                        src={firstImage}
                        alt={project.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                    {!hasImage && hasVideo && (
                      <video
                        src={firstVideo}
                        muted
                        loop
                        playsInline
                        autoPlay
                        className="w-full h-full object-cover"
                      />
                    )}
                    {!hasImage && !hasVideo && (
                      <div className="w-full h-full flex items-center justify-center text-gray-300">
                        <MdImage size={48} />
                      </div>
                    )}

                    {/* Top badges */}
                    <div className="absolute top-2 left-2 flex gap-1.5 flex-wrap z-10">
                      {project.is_featured && (
                        <span className="bg-white/95 backdrop-blur-sm text-yellow-600 text-xs px-2 py-0.5 rounded-md font-semibold flex items-center gap-1 shadow-sm">
                          <MdStar size={11} />
                          Featured
                        </span>
                      )}
                      {totalMedia > 0 && (
                        <span className="bg-black/60 backdrop-blur-sm text-white text-xs px-2 py-0.5 rounded-md font-medium flex items-center gap-1.5">
                          {project.images?.length > 0 && (
                            <span className="flex items-center gap-0.5">
                              <MdImage size={11} />{project.images.length}
                            </span>
                          )}
                          {project.videos?.length > 0 && (
                            <span className="flex items-center gap-0.5">
                              <MdPlayCircle size={11} />{project.videos.length}
                            </span>
                          )}
                        </span>
                      )}
                    </div>

                    <div className="absolute top-2 right-2 z-10">
                      <span className={'text-xs px-2 py-0.5 rounded-md font-semibold ' +
                        (project.is_published
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-600')}>
                        {project.is_published ? 'Published' : 'Draft'}
                      </span>
                    </div>
                  </div>

                  <div className="p-4">
                    {project.category && (
                      <p className="text-xs text-primary font-semibold uppercase tracking-wide mb-1">
                        {project.category.name || project.category}
                      </p>
                    )}
                    <h3 className="font-semibold text-dark mb-1 truncate">{project.title}</h3>
                    {project.location && (
                      <p className="text-xs text-gray-500 mb-3">{project.location}</p>
                    )}
                    <div className="flex gap-2 pt-2 border-t border-gray-50">
                      {can('portfolio', 'update') && (
                        <>
                          <button
                            onClick={function () { openEdit(project) }}
                            className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-600 hover:text-primary hover:bg-primary/5 rounded-md transition-colors"
                          >
                            <MdEdit size={14} />
                            Edit
                          </button>
                          <button
                            onClick={function () { togglePublish.mutate(project) }}
                            className={'flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ' +
                              (project.is_published
                                ? 'text-orange-600 hover:bg-orange-50'
                                : 'text-green-600 hover:bg-green-50')}
                          >
                            {project.is_published ? <MdPublicOff size={14} /> : <MdPublic size={14} />}
                            {project.is_published ? 'Unpublish' : 'Publish'}
                          </button>
                        </>
                      )}
                      {can('portfolio', 'delete') && (
                        <button
                          onClick={function () { if (window.confirm('Delete this project?')) deleteMutation.mutate(project._id) }}
                          className="ml-auto p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                        >
                          <MdDelete size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )
      }

      {/* ─── Empty state — has categories but no projects ─── */}
      {projects.length === 0 && categories.length > 0 && !isLoading && (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
          <MdFolderOpen size={48} className="text-gray-300 mx-auto mb-4" />
          <h3 className="font-semibold text-dark mb-2">No Projects Yet</h3>
          <p className="text-gray-500 text-sm mb-5">Add your first project to build your portfolio</p>
          <button
            onClick={openCreate}
            className="px-5 py-2.5 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors inline-flex items-center gap-2 text-sm font-medium"
          >
            <MdAdd size={18} />
            Add Project
          </button>
        </div>
      )}

      {/* ═══════════ PROJECT FORM MODAL ═══════════ */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={function () { if (!saveMutation.isPending) closeForm() }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.2 }}
              onClick={function (e) { e.stopPropagation() }}
              className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-xl"
            >
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
                <h3 className="font-semibold text-dark text-lg">{editing ? 'Edit Project' : 'New Project'}</h3>
                <button
                  onClick={closeForm}
                  disabled={saveMutation.isPending}
                  className="p-1.5 hover:bg-gray-100 rounded-md disabled:opacity-50 transition-colors"
                >
                  <MdClose size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="text-sm font-medium text-gray-700 block mb-1.5">
                      Project Title <span className="text-primary">*</span>
                    </label>
                    <input
                      value={form.title}
                      onChange={function (e) { setForm(function (p) { return { ...p, title: e.target.value } }) }}
                      placeholder="e.g. Modern Office Facade, Accra"
                      className="input-field"
                      required
                      disabled={saveMutation.isPending}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1.5">
                      Category <span className="text-primary">*</span>
                    </label>
                    <select
                      value={form.category}
                      onChange={function (e) { setForm(function (p) { return { ...p, category: e.target.value } }) }}
                      className="input-field"
                      required
                      disabled={saveMutation.isPending}
                    >
                      <option value="">Select category...</option>
                      {categories.map(function (cat) {
                        return <option key={cat._id} value={cat._id}>{cat.name}</option>
                      })}
                    </select>
                    {categories.length === 0 && (
                      <p className="text-xs text-red-500 mt-1">
                        No categories yet —{' '}
                        <button
                          type="button"
                          onClick={function () { closeForm(); setShowCategoriesModal(true) }}
                          className="font-medium underline"
                        >
                          create one first
                        </button>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1.5">Location</label>
                    <input
                      value={form.location}
                      onChange={function (e) { setForm(function (p) { return { ...p, location: e.target.value } }) }}
                      placeholder="e.g. East Legon, Accra"
                      className="input-field"
                      disabled={saveMutation.isPending}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1.5">Client</label>
                    <input
                      value={form.client}
                      onChange={function (e) { setForm(function (p) { return { ...p, client: e.target.value } }) }}
                      placeholder="Client name (optional)"
                      className="input-field"
                      disabled={saveMutation.isPending}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1.5">Duration</label>
                    <input
                      value={form.duration}
                      onChange={function (e) { setForm(function (p) { return { ...p, duration: e.target.value } }) }}
                      placeholder="e.g. 3 weeks"
                      className="input-field"
                      disabled={saveMutation.isPending}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1.5">Completion Date</label>
                    <input
                      type="date"
                      value={form.completion_date}
                      onChange={function (e) { setForm(function (p) { return { ...p, completion_date: e.target.value } }) }}
                      className="input-field"
                      disabled={saveMutation.isPending}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="text-sm font-medium text-gray-700 block mb-1.5">Description</label>
                    <textarea
                      value={form.description}
                      onChange={function (e) { setForm(function (p) { return { ...p, description: e.target.value } }) }}
                      placeholder="Describe the project..."
                      rows={3}
                      className="input-field resize-none"
                      disabled={saveMutation.isPending}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="text-sm font-medium text-gray-700 block mb-1.5">Scope of Work</label>
                    <textarea
                      value={form.scope}
                      onChange={function (e) { setForm(function (p) { return { ...p, scope: e.target.value } }) }}
                      placeholder="What work was done..."
                      rows={2}
                      className="input-field resize-none"
                      disabled={saveMutation.isPending}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="text-sm font-medium text-gray-700 block mb-2">
                      Images & Videos {!editing && <span className="text-primary">*</span>}
                    </label>

                    {editing && existingImages.length > 0 && (
                      <div className="mb-3">
                        <p className="text-xs text-gray-500 mb-2">Current media:</p>
                        <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
                          {existingImages.map(function (url, i) {
                            const isVideo = isVideoUrl(url)
                            return (
                              <div key={i} className="relative group aspect-square rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                                {isVideo
                                  ? (
                                    <video src={url} muted playsInline className="w-full h-full object-cover" />
                                  )
                                  : <img src={url} alt="" className="w-full h-full object-cover" />
                                }
                                {isVideo && (
                                  <div className="absolute bottom-1 left-1 bg-black/70 text-white px-1.5 py-0.5 rounded text-[10px] flex items-center gap-0.5">
                                    <MdPlayCircle size={10} />
                                    Video
                                  </div>
                                )}
                                <button
                                  type="button"
                                  onClick={function () { removeExistingImage(url) }}
                                  disabled={saveMutation.isPending}
                                  className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                                >
                                  <MdClose size={14} />
                                </button>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    {newFiles.length > 0 && (
                      <div className="mb-3">
                        <p className="text-xs text-gray-600 mb-2">
                          {newFiles.length} new file{newFiles.length > 1 ? 's' : ''} ready:
                        </p>
                        <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
                          {newFiles.map(function (file, i) {
                            const isVideo = file.type.startsWith('video/')
                            const sizeMB = (file.size / 1024 / 1024).toFixed(1)
                            return (
                              <div key={i} className="relative group aspect-square rounded-lg overflow-hidden bg-gray-100 border border-primary/30">
                                {isVideo
                                  ? (
                                    <div className="w-full h-full flex flex-col items-center justify-center bg-gray-800 text-white p-2">
                                      <MdVideoLibrary size={20} />
                                      <p className="text-[10px] truncate w-full text-center mt-1">{file.name}</p>
                                    </div>
                                  )
                                  : (
                                    <img src={URL.createObjectURL(file)} alt="" className="w-full h-full object-cover" />
                                  )
                                }
                                <span className="absolute bottom-1 left-1 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded">
                                  {sizeMB}MB
                                </span>
                                <button
                                  type="button"
                                  onClick={function () { removeNewFile(i) }}
                                  disabled={saveMutation.isPending}
                                  className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center disabled:opacity-50"
                                >
                                  <MdClose size={14} />
                                </button>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    <input
                      type="file"
                      accept="image/*,video/*"
                      multiple
                      onChange={handleFileChange}
                      disabled={saveMutation.isPending}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200 file:font-medium cursor-pointer disabled:opacity-50"
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      Images: JPG, PNG, WebP · Videos: MP4, WebM, MOV · Max 200MB each
                    </p>
                  </div>

                  <div className="md:col-span-2 flex gap-6 flex-wrap pt-2 border-t border-gray-100">
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.is_published}
                        onChange={function (e) { setForm(function (p) { return { ...p, is_published: e.target.checked } }) }}
                        disabled={saveMutation.isPending}
                        className="w-4 h-4 accent-primary"
                      />
                      <span className="text-sm text-gray-700">
                        Published <span className="text-gray-400">(visible on public site)</span>
                      </span>
                    </label>
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.is_featured}
                        onChange={function (e) { setForm(function (p) { return { ...p, is_featured: e.target.checked } }) }}
                        disabled={saveMutation.isPending}
                        className="w-4 h-4 accent-primary"
                      />
                      <span className="text-sm text-gray-700">Featured on homepage</span>
                    </label>
                  </div>
                </div>

                {!form.is_published && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800">
                    This project is in <strong>Draft</strong>. Tick "Published" to make it visible.
                  </div>
                )}

                {saveMutation.isPending && (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <MdCloudUpload size={18} className="text-primary" />
                        <span className="text-sm font-medium text-gray-700">
                          {uploadStage === 'uploading' && 'Uploading...'}
                          {uploadStage === 'processing' && 'Processing media...'}
                          {!uploadStage && 'Preparing...'}
                        </span>
                      </div>
                      <span className="text-sm font-semibold text-gray-700">{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all duration-300"
                        style={{ width: uploadProgress + '%' }}
                      />
                    </div>
                  </div>
                )}

                <div className="flex gap-3 pt-3 sticky bottom-0 bg-white border-t border-gray-100 -mx-6 px-6 pb-1">
                  <button
                    type="submit"
                    disabled={saveMutation.isPending}
                    className="flex-1 py-2.5 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-60 transition-colors font-medium text-sm"
                  >
                    {getSubmitText()}
                  </button>
                  <button
                    type="button"
                    onClick={closeForm}
                    disabled={saveMutation.isPending}
                    className="px-5 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors font-medium text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══════════ CATEGORIES MODAL ═══════════ */}
      <AnimatePresence>
        {showCategoriesModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={function () { setShowCategoriesModal(false); cancelEditCategory() }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.2 }}
              onClick={function (e) { e.stopPropagation() }}
              className="bg-white rounded-xl w-full max-w-md max-h-[85vh] flex flex-col shadow-xl"
            >
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
                <h3 className="font-semibold text-dark text-lg">Categories</h3>
                <button
                  onClick={function () { setShowCategoriesModal(false); cancelEditCategory() }}
                  className="p-1.5 hover:bg-gray-100 rounded-md transition-colors"
                >
                  <MdClose size={20} />
                </button>
              </div>

              <div className="p-6 overflow-y-auto flex-1">
                <form onSubmit={handleSaveCategory} className="bg-gray-50 rounded-lg p-4 mb-5 space-y-3">
                  <h4 className="font-medium text-sm text-gray-700">
                    {editingCategory ? 'Edit Category' : 'Add Category'}
                  </h4>
                  <input
                    value={categoryForm.name}
                    onChange={function (e) { setCategoryForm(function (p) { return { ...p, name: e.target.value } }) }}
                    placeholder="Category name"
                    className="input-field text-sm"
                    required
                  />
                  <textarea
                    value={categoryForm.description}
                    onChange={function (e) { setCategoryForm(function (p) { return { ...p, description: e.target.value } }) }}
                    placeholder="Description (optional)"
                    rows={2}
                    className="input-field text-sm resize-none"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={saveCategoryMutation.isPending}
                      className="flex-1 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-60 transition-colors text-sm font-medium"
                    >
                      {saveCategoryMutation.isPending ? 'Saving...' : (editingCategory ? 'Update' : 'Add')}
                    </button>
                    {editingCategory && (
                      <button
                        type="button"
                        onClick={cancelEditCategory}
                        className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                {categories.length === 0
                  ? (
                    <div className="text-center py-8 text-gray-400">
                      <MdFolderOpen size={32} className="mx-auto mb-2 text-gray-300" />
                      <p className="text-sm">No categories yet</p>
                    </div>
                  )
                  : (
                    <div className="space-y-2">
                      {categories.map(function (cat) {
                        return (
                          <div key={cat._id} className="flex items-center gap-3 p-3 bg-white border border-gray-100 rounded-lg hover:border-gray-300 transition-colors">
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-dark text-sm truncate">{cat.name}</p>
                              {cat.description && (
                                <p className="text-xs text-gray-500 truncate mt-0.5">{cat.description}</p>
                              )}
                            </div>
                            <button
                              onClick={function () { startEditCategory(cat) }}
                              className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-md transition-colors"
                            >
                              <MdEdit size={16} />
                            </button>
                            <button
                              onClick={function () {
                                if (window.confirm('Delete category "' + cat.name + '"?')) {
                                  deleteCategoryMutation.mutate(cat._id)
                                }
                              }}
                              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                            >
                              <MdDelete size={16} />
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  )
                }
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}