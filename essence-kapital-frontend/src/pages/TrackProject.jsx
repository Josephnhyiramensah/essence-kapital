import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { MdSearch, MdCheckCircle, MdRadioButtonUnchecked, MdLocationOn, MdArrowForward } from 'react-icons/md'
import { trackerAPI } from '../services/api'
import { formatDate } from '../utils/formatters'
import toast from 'react-hot-toast'

export default function TrackProject() {
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [project, setProject] = useState(null)
  const [searched, setSearched] = useState(false)

  async function handleTrack(e) {
    e.preventDefault()
    if (!code.trim()) {
      toast.error('Please enter your tracking code')
      return
    }
    setLoading(true)
    try {
      const res = await trackerAPI.trackPublic(code.trim().toUpperCase())
      setProject(res.data.data)
      setSearched(true)
    } catch (err) {
      setProject(null)
      setSearched(true)
      toast.error('No project found with that tracking code')
    } finally {
      setLoading(false)
    }
  }

  const completedCount = project?.stages?.filter(function (s) { return s.is_completed }).length || 0
  const totalCount = project?.stages?.length || 0
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  return (
    <>
      <Helmet>
        <title>Track Your Project — Essence Kapital</title>
        <meta name="description" content="Enter your project tracking code to check real-time progress updates from Essence Kapital." />
      </Helmet>

      {/* ── HERO ───────────────────────────────────────────────────────── */}
      <section className="relative py-32 bg-dark overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{ backgroundImage: 'url(https://res.cloudinary.com/dgttawbta/image/upload/v1777040521/engineers_e1bc6g.jpg)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-dark/95 to-dark/65" />
        <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary" />

        <div className="relative container-main">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-2xl"
          >
            <div className="w-16 h-1 bg-primary rounded-full mb-6" />
            <p className="text-primary font-bold text-sm uppercase tracking-widest mb-3">
              Project Tracker
            </p>
            <h1 className="text-4xl md:text-5xl font-black text-white leading-tight mb-6">
              Track Your <span className="text-primary">Project</span>
            </h1>
            <p className="text-gray-300 text-lg leading-relaxed mb-10">
              Enter your unique tracking code to see real-time progress updates,
              completed stages and photos from your project.
            </p>

            {/* Search form */}
            <form onSubmit={handleTrack} className="flex gap-3">
              <div className="relative flex-1">
                <MdSearch size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={code}
                  onChange={function (e) { setCode(e.target.value.toUpperCase()) }}
                  placeholder="Enter tracking code e.g. EKT-A1B2C3D4"
                  className="w-full pl-12 pr-4 py-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
                />
              </div>
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                className="bg-primary text-white px-8 py-4 rounded-xl font-bold flex items-center gap-2 flex-shrink-0"
              >
                {loading
                  ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : <MdSearch size={20} />
                }
                Track
              </motion.button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* ── RESULTS ────────────────────────────────────────────────────── */}
      <section className="section-padding bg-gray-50 min-h-[50vh]">
        <div className="container-main max-w-3xl">
          <AnimatePresence mode="wait">

            {/* Not searched yet */}
            {!searched && !loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-16"
              >
                <div className="text-7xl mb-6">🔍</div>
                <h3 className="text-xl font-bold text-dark mb-3">Enter Your Tracking Code</h3>
                <p className="text-gray-400 text-sm max-w-md mx-auto">
                  Your tracking code was sent to your email when your project was registered.
                  It looks like <span className="font-mono bg-gray-200 px-2 py-0.5 rounded text-dark">EKT-XXXXXXXX</span>
                </p>
                <p className="text-gray-400 text-sm mt-4">
                  Don't have a code?{' '}
                  <Link to="/contact" className="text-primary hover:underline">Contact us</Link>
                </p>
              </motion.div>
            )}

            {/* Not found */}
            {searched && !project && !loading && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-16"
              >
                <div className="text-7xl mb-6">😕</div>
                <h3 className="text-xl font-bold text-dark mb-3">Project Not Found</h3>
                <p className="text-gray-400 text-sm mb-8">
                  We couldn't find a project with that tracking code. Please check the code and try again.
                </p>
                <Link to="/contact">
                  <button className="btn-primary inline-flex items-center gap-2">
                    Contact Us For Help
                    <MdArrowForward size={18} />
                  </button>
                </Link>
              </motion.div>
            )}

            {/* Found */}
            {searched && project && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Project header card */}
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="bg-primary-50 text-primary text-xs font-bold px-3 py-1 rounded-full">
                          {project.tracking_code}
                        </span>
                        <span className={'text-xs font-bold px-3 py-1 rounded-full ' +
                          (project.overall_status === 'Completed'
                            ? 'bg-green-100 text-green-700'
                            : project.overall_status === 'In Progress'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-yellow-100 text-yellow-700')
                        }>
                          {project.overall_status}
                        </span>
                      </div>
                      <h2 className="text-xl font-black text-dark">{project.project_title}</h2>
                      {project.project_type && (
                        <p className="text-gray-400 text-sm">{project.project_type}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-4xl font-black text-primary">{progressPercent}%</p>
                      <p className="text-xs text-gray-400">Complete</p>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden mb-2">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: progressPercent + '%' }}
                      transition={{ duration: 1, ease: 'easeOut' }}
                      className="h-full bg-primary rounded-full"
                    />
                  </div>
                  <p className="text-xs text-gray-400">{completedCount} of {totalCount} stages completed</p>

                  {/* Details row */}
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-5">
                    {project.location && (
                      <div className="bg-gray-50 rounded-xl p-3">
                        <p className="text-xs text-gray-400 mb-1">Location</p>
                        <p className="text-sm font-semibold text-dark flex items-center gap-1">
                          <MdLocationOn size={13} className="text-primary" />
                          {project.location}
                        </p>
                      </div>
                    )}
                    {project.estimated_completion && (
                      <div className="bg-gray-50 rounded-xl p-3">
                        <p className="text-xs text-gray-400 mb-1">Est. Completion</p>
                        <p className="text-sm font-semibold text-dark">{formatDate(project.estimated_completion)}</p>
                      </div>
                    )}
                    {project.client_name && (
                      <div className="bg-gray-50 rounded-xl p-3">
                        <p className="text-xs text-gray-400 mb-1">Client</p>
                        <p className="text-sm font-semibold text-dark">{project.client_name}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Stages timeline */}
                {project.stages && project.stages.length > 0 && (
                  <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                    <h3 className="font-black text-dark text-lg mb-6">Project Stages</h3>
                    <div className="relative">
                      {/* Vertical line */}
                      <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-100" />

                      <div className="space-y-6">
                        {project.stages.map(function (stage, i) {
                          return (
                            <motion.div
                              key={i}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.07 }}
                              className="flex gap-5 relative"
                            >
                              {/* Icon */}
                              <div className={'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center z-10 ' +
                                (stage.is_completed ? 'bg-primary' : 'bg-white border-2 border-gray-200')}>
                                {stage.is_completed
                                  ? <MdCheckCircle size={20} className="text-white" />
                                  : <MdRadioButtonUnchecked size={20} className="text-gray-300" />
                                }
                              </div>

                              {/* Content */}
                              <div className={'flex-1 pb-2 ' + (stage.is_completed ? '' : 'opacity-50')}>
                                <div className="flex items-center justify-between mb-1">
                                  <h4 className={'font-bold text-sm ' + (stage.is_completed ? 'text-dark' : 'text-gray-400')}>
                                    {stage.name}
                                  </h4>
                                  {stage.is_completed && stage.completed_at && (
                                    <span className="text-xs text-gray-400">
                                      {formatDate(stage.completed_at)}
                                    </span>
                                  )}
                                </div>
                                {stage.notes && stage.is_completed && (
                                  <p className="text-xs text-gray-400 leading-relaxed">{stage.notes}</p>
                                )}
                                {/* Stage photos */}
                                {stage.media && stage.media.length > 0 && (
                                  <div className="flex gap-2 mt-3 overflow-x-auto">
                                    {stage.media.map(function (img, mi) {
                                      return (
                                        <img
                                          key={mi}
                                          src={img}
                                          alt={'Stage ' + stage.name}
                                          className="w-24 h-16 object-cover rounded-lg flex-shrink-0"
                                        />
                                      )
                                    })}
                                  </div>
                                )}
                              </div>
                            </motion.div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </section>
    </>
  )
}