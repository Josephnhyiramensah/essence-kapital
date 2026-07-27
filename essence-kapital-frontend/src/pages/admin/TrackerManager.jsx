import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { MdAdd, MdClose, MdVisibility, MdCheckCircle, MdRadioButtonUnchecked } from 'react-icons/md'
import { trackerAPI } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { formatDate, getStatusColor } from '../../utils/formatters'
import toast from 'react-hot-toast'

const statusColors = {
  Pending: 'bg-yellow-100 text-yellow-700',
  'In Progress': 'bg-blue-100 text-blue-700',
  'On Hold': 'bg-gray-100 text-gray-600',
  Completed: 'bg-green-100 text-green-700',
  Cancelled: 'bg-red-100 text-red-700',
}

const formFields = [
  { key: 'project_title', label: 'Project Title', placeholder: 'e.g. Window Installation — Accra', required: true },
  { key: 'client_name', label: 'Client Name', placeholder: 'Full name', required: true },
  { key: 'client_phone', label: 'Client Phone', placeholder: '0XX XXX XXXX', required: true },
  { key: 'client_email', label: 'Client Email', placeholder: 'client@email.com (for tracking code delivery)' },
  { key: 'location', label: 'Project Location', placeholder: 'e.g. East Legon, Accra' },
  { key: 'project_type', label: 'Project Type', placeholder: 'e.g. Aluminum Windows, Pergola' },
]

const emptyForm = {
  project_title: '',
  client_name: '',
  client_phone: '',
  client_email: '',
  location: '',
  project_type: '',
  notify_client: true,
}

export default function TrackerManager() {
  const { can } = useAuth()
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [selectedProject, setSelectedProject] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const { data, isLoading } = useQuery({
    queryKey: ['tracker-admin'],
    queryFn: async function () {
      const res = await trackerAPI.getAll()
      return res.data.data
    },
  })

  const createMutation = useMutation({
    mutationFn: trackerAPI.create,
    onSuccess: function () {
      qc.invalidateQueries({ queryKey: ['tracker-admin'] })
      toast.success('Project tracker created! Tracking code sent to client.')
      setShowForm(false)
      setForm(emptyForm)
    },
    onError: function () { toast.error('Failed to create tracker') },
  })

  const updateStageMutation = useMutation({
    mutationFn: function (vars) {
      return trackerAPI.updateStage(vars.projectId, vars.stageId, vars.data)
    },
    onSuccess: function () {
      qc.invalidateQueries({ queryKey: ['tracker-admin'] })
      toast.success('Stage updated')
    },
  })

  const projects = data || []

  function updateForm(key, value) {
    setForm(function (p) { return { ...p, [key]: value } })
  }

  return (
    <div className="space-y-6">

      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-dark">Project Tracker</h2>
          <p className="text-gray-400 text-sm">{projects.length} tracked projects</p>
        </div>
        {can('tracker', 'create') && (
          <button
            onClick={function () { setShowForm(true) }}
            className="btn-primary flex items-center gap-2"
          >
            <MdAdd size={20} />
            New Tracker
          </button>
        )}
      </div>

      {/* ── Projects list ── */}
      <div className="space-y-4">
        {isLoading
          ? [1, 2, 3].map(function (i) {
              return (
                <div key={i} className="bg-white rounded-xl h-24 animate-pulse border border-gray-100" />
              )
            })
          : projects.map(function (project) {
              const completedCount = project.stages?.filter(function (s) { return s.is_completed }).length || 0
              const totalCount = project.stages?.length || 0
              const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0
              return (
                <div
                  key={project._id}
                  className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-sm transition-shadow"
                >
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="text-primary font-black text-sm font-mono">
                          {project.tracking_code}
                        </span>
                        <span className={'text-xs px-2 py-0.5 rounded-full font-bold ' +
                          (statusColors[project.overall_status] || 'bg-gray-100 text-gray-600')}>
                          {project.overall_status}
                        </span>
                      </div>
                      <h3 className="font-bold text-dark">{project.project_title}</h3>
                      <p className="text-sm text-gray-400">
                        {project.client_name} • {project.client_phone}
                      </p>
                      {project.location && (
                        <p className="text-xs text-gray-400">{project.location}</p>
                      )}
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-2xl font-black text-primary">{pct}%</p>
                      <p className="text-xs text-gray-400">{completedCount}/{totalCount} stages</p>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mb-3">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-500"
                      style={{ width: pct + '%' }}
                    />
                  </div>

                  <button
                    onClick={function () { setSelectedProject(project) }}
                    className="text-sm text-primary font-semibold flex items-center gap-1 hover:underline"
                  >
                    <MdVisibility size={16} />
                    Manage Stages
                  </button>
                </div>
              )
            })
        }
      </div>

      {projects.length === 0 && !isLoading && (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
          <div className="text-6xl mb-4">📍</div>
          <h3 className="font-black text-dark mb-2">No Projects Tracked</h3>
          <p className="text-gray-400 text-sm">
            Create a tracker to keep clients updated on their project progress
          </p>
        </div>
      )}

      {/* ── CREATE FORM MODAL ── */}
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
              className="bg-white rounded-3xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden"
            >

              {/* Modal header — fixed, does not scroll */}
              <div className="flex items-center justify-between p-6 border-b border-gray-100 flex-shrink-0">
                <div>
                  <h3 className="font-black text-dark text-lg">Create Project Tracker</h3>
                  <p className="text-gray-400 text-xs mt-0.5">
                    A tracking code will be generated for the client
                  </p>
                </div>
                <button
                  onClick={function () { setShowForm(false) }}
                  className="p-2 hover:bg-gray-100 rounded-xl flex-shrink-0"
                >
                  <MdClose size={20} />
                </button>
              </div>

              {/* Modal body — scrollable */}
              <div className="flex-1 overflow-y-auto p-6">
                <form
                  id="tracker-form"
                  onSubmit={function (e) {
                    e.preventDefault()
                    createMutation.mutate(form)
                  }}
                  className="space-y-4"
                >
                  {formFields.map(function (field) {
                    return (
                      <div key={field.key}>
                        <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                          {field.label}{' '}
                          {field.required && <span className="text-primary">*</span>}
                        </label>
                        <input
                          value={form[field.key]}
                          onChange={function (e) { updateForm(field.key, e.target.value) }}
                          placeholder={field.placeholder}
                          className="input-field"
                          required={field.required}
                        />
                      </div>
                    )
                  })}

                  <label className="flex items-center gap-3 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={form.notify_client}
                      onChange={function (e) { updateForm('notify_client', e.target.checked) }}
                      className="w-4 h-4 accent-primary"
                    />
                    <span className="text-sm text-dark">
                      Email client when stages are updated
                    </span>
                  </label>

                  <div className="bg-primary-50 rounded-xl p-4 text-xs text-gray-500 leading-relaxed">
                    <strong className="text-dark">What happens next:</strong> A unique tracking
                    code (e.g. EKT-A1B2C3D4) will be generated. Share it with the client via
                    WhatsApp so they can track their project at any time on your website.
                  </div>
                </form>
              </div>

              {/* Modal footer — fixed, does not scroll */}
              <div className="flex gap-3 p-6 border-t border-gray-100 flex-shrink-0">
                <button
                  type="submit"
                  form="tracker-form"
                  disabled={createMutation.isPending}
                  className="btn-primary flex-1 py-3"
                >
                  {createMutation.isPending ? 'Creating...' : 'Create Tracker'}
                </button>
                <button
                  type="button"
                  onClick={function () { setShowForm(false) }}
                  className="btn-outline px-6"
                >
                  Cancel
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── STAGE MANAGEMENT MODAL ── */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={function () { setSelectedProject(null) }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={function (e) { e.stopPropagation() }}
              className="bg-white rounded-3xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden"
            >

              {/* Header */}
              <div className="p-6 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
                <div>
                  <p className="text-primary font-bold text-xs font-mono">
                    {selectedProject.tracking_code}
                  </p>
                  <h3 className="font-black text-dark text-lg">
                    {selectedProject.project_title}
                  </h3>
                  <p className="text-gray-400 text-sm">
                    {selectedProject.client_name} • {selectedProject.client_phone}
                  </p>
                </div>
                <button
                  onClick={function () { setSelectedProject(null) }}
                  className="p-2 hover:bg-gray-100 rounded-xl flex-shrink-0"
                >
                  <MdClose size={20} />
                </button>
              </div>

              {/* Stages — scrollable */}
              <div className="flex-1 overflow-y-auto p-6 space-y-3">
                {(selectedProject.stages || []).length === 0
                  ? (
                    <div className="text-center py-8 text-gray-400">
                      <p className="text-4xl mb-2">📋</p>
                      <p className="text-sm">No stages configured for this project</p>
                    </div>
                  )
                  : (selectedProject.stages || []).map(function (stage) {
                      return (
                        <div
                          key={stage._id}
                          className={'flex items-center justify-between p-4 rounded-xl border-2 transition-all ' +
                            (stage.is_completed
                              ? 'border-green-200 bg-green-50'
                              : 'border-gray-100 bg-white')}
                        >
                          <div className="flex items-center gap-3">
                            {stage.is_completed
                              ? <MdCheckCircle size={22} className="text-green-500 flex-shrink-0" />
                              : <MdRadioButtonUnchecked size={22} className="text-gray-300 flex-shrink-0" />
                            }
                            <div>
                              <p className={'font-semibold text-sm ' +
                                (stage.is_completed ? 'text-green-700' : 'text-dark')}>
                                {stage.name}
                              </p>
                              {stage.is_completed && stage.completed_at && (
                                <p className="text-xs text-gray-400">
                                  {formatDate(stage.completed_at)}
                                </p>
                              )}
                              {stage.notes && stage.is_completed && (
                                <p className="text-xs text-gray-500 mt-0.5">{stage.notes}</p>
                              )}
                            </div>
                          </div>

                          {!stage.is_completed && can('tracker', 'update') && (
                            <button
                              onClick={function () {
                                updateStageMutation.mutate({
                                  projectId: selectedProject._id,
                                  stageId: stage._id,
                                  data: { is_completed: true },
                                })
                                setSelectedProject(function (prev) {
                                  return {
                                    ...prev,
                                    stages: prev.stages.map(function (s) {
                                      return s._id === stage._id
                                        ? { ...s, is_completed: true, completed_at: new Date() }
                                        : s
                                    }),
                                  }
                                })
                              }}
                              className="bg-primary text-white text-xs px-4 py-2 rounded-lg font-semibold hover:bg-primary-600 transition-colors flex-shrink-0"
                            >
                              Mark Done
                            </button>
                          )}
                        </div>
                      )
                    })
                }
              </div>

              {/* Footer */}
              <div className="p-6 border-t border-gray-100 flex-shrink-0">
                <button
                  onClick={function () { setSelectedProject(null) }}
                  className="btn-outline w-full py-3"
                >
                  Close
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  )
}