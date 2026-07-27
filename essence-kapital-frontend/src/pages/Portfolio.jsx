import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import {
  MdSearch, MdClose, MdLocationOn, MdCalendarToday, MdBusinessCenter,
  MdArrowForward, MdEngineering, MdConstruction, MdHandyman,
  MdArchitecture, MdHomeRepairService, MdPlayCircle,
} from 'react-icons/md'
import { portfolioAPI } from '../services/api'

const HERO_IMAGES = [
  'https://res.cloudinary.com/dgttawbta/image/upload/v1777040521/complete_prj_2_wssnju.jpg',
  'https://res.cloudinary.com/dgttawbta/image/upload/v1777311128/logo_t0wbno.jpg',
]

const STAR_PARTICLES = Array.from({ length: 30 }, function (_, i) {
  return {
    id: i,
    left: Math.random() * 100 + '%',
    top: Math.random() * 100 + '%',
    duration: 2 + Math.random() * 3,
    delay: Math.random() * 5,
  }
})

const floatingIcons = [
  { Icon: MdEngineering, x: '10%', y: '20%', delay: 0 },
  { Icon: MdConstruction, x: '85%', y: '25%', delay: 0.5 },
  { Icon: MdHandyman, x: '15%', y: '75%', delay: 1 },
  { Icon: MdArchitecture, x: '88%', y: '70%', delay: 1.5 },
  { Icon: MdHomeRepairService, x: '50%', y: '85%', delay: 2 },
]

// ─────────────────────────────────────────────
// Helper: check if a URL is a video
// ─────────────────────────────────────────────
function isVideoUrl(url) {
  if (!url) return false
  return /\.(mp4|webm|mov|avi|mkv)$/i.test(url) || url.includes('/video/upload/')
}

// ─────────────────────────────────────────────
// PROJECT CARD with smart image/video fallback
// ─────────────────────────────────────────────
function ProjectCard({ project, onView }) {
  const hasImage = project.thumbnail || (project.images && project.images.length > 0)
  const hasVideo = project.videos && project.videos.length > 0
  const firstVideo = hasVideo ? project.videos[0] : null
  const firstImage = project.thumbnail || (project.images && project.images[0])

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 40, scale: 0.9 },
        visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6 } },
      }}
      whileHover={{ y: -8 }}
      onClick={function () { onView(project) }}
      className="bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-2xl hover:shadow-primary/15 transition-all group cursor-pointer relative"
    >
      <div className="relative h-56 bg-gray-100 overflow-hidden">

        {/* SHOW IMAGE if available */}
        {hasImage && (
          <motion.img
            src={firstImage}
            alt={project.title}
            className="w-full h-full object-cover"
            whileHover={{ scale: 1.12 }}
            transition={{ duration: 0.7 }}
          />
        )}

        {/* IF NO IMAGE BUT HAS VIDEO — show video */}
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

        {/* ONLY show emoji if BOTH images and videos are empty */}
        {!hasImage && !hasVideo && (
          <div className="w-full h-full flex items-center justify-center text-4xl bg-gradient-to-br from-gray-200 to-gray-300">
            🏗️
          </div>
        )}

        {/* Featured badge */}
        {project.is_featured && (
          <div className="absolute top-3 left-3 z-10 bg-yellow-400 text-white text-xs px-3 py-1 rounded-full font-black flex items-center gap-1 shadow-lg">
            ⭐ Featured
          </div>
        )}

        {/* Video count badge */}
        {hasVideo && (
          <div className="absolute top-3 right-3 z-10 bg-black/70 backdrop-blur-sm text-white px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1">
            <MdPlayCircle size={14} />
            {project.videos.length} {project.videos.length === 1 ? 'Video' : 'Videos'}
          </div>
        )}

        {/* Image count badge (if has multiple) */}
        {project.images && project.images.length > 1 && (
          <div className="absolute bottom-3 right-3 z-10 bg-black/70 backdrop-blur-sm text-white px-2 py-1 rounded-full text-xs font-bold">
            📷 {project.images.length}
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 z-20 bg-gradient-to-t from-dark/75 via-dark/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end justify-center pb-4 pointer-events-none">
          <motion.span
            initial={{ y: 20, opacity: 0 }}
            whileHover={{ y: 0, opacity: 1 }}
            className="bg-primary text-white px-5 py-2 rounded-full font-bold text-sm flex items-center gap-2 shadow-xl"
          >
            View Project
            <motion.div animate={{ x: [0, 5, 0] }} transition={{ duration: 1, repeat: Infinity }}>
              <MdArrowForward size={16} />
            </motion.div>
          </motion.span>
        </div>
      </div>

      <div className="p-5">
        {project.category?.name && (
          <p className="text-xs text-primary font-black uppercase tracking-wide mb-1.5">
            {project.category.name}
          </p>
        )}
        <h3 className="font-black text-dark text-lg mb-2 line-clamp-1 group-hover:text-primary transition-colors">
          {project.title}
        </h3>
        {project.description && (
          <p className="text-sm text-gray-500 line-clamp-2 mb-3 leading-relaxed">
            {project.description}
          </p>
        )}
        <div className="flex items-center gap-3 text-xs text-gray-400">
          {project.location && (
            <span className="flex items-center gap-1">
              <MdLocationOn size={14} />
              {project.location}
            </span>
          )}
          {project.duration && (
            <span className="flex items-center gap-1">
              <MdCalendarToday size={14} />
              {project.duration}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  )
}

// ─────────────────────────────────────────────
// MAIN PORTFOLIO PAGE
// ─────────────────────────────────────────────
export default function Portfolio() {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [selectedProject, setSelectedProject] = useState(null)
  const [curtainsOpen, setCurtainsOpen] = useState(false)
  const [heroImageIndex, setHeroImageIndex] = useState(0)
  const { scrollY } = useScroll()
  const heroY = useTransform(scrollY, [0, 500], [0, 150])
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0.3])

  useEffect(function () {
    const t = setTimeout(function () { setCurtainsOpen(true) }, 400)
    return function () { clearTimeout(t) }
  }, [])

  useEffect(function () {
    const interval = setInterval(function () {
      setHeroImageIndex(function (i) { return (i + 1) % HERO_IMAGES.length })
    }, 8000)
    return function () { clearInterval(interval) }
  }, [])

  const { data: catsData } = useQuery({
    queryKey: ['portfolio-categories-public'],
    queryFn: async function () {
      const res = await portfolioAPI.getCategories()
      return res.data.data
    },
  })

  const { data: projectsData, isLoading } = useQuery({
    queryKey: ['portfolio-public', activeCategory, search],
    queryFn: async function () {
      const params = { limit: 50 }
      if (activeCategory !== 'all') params.category = activeCategory
      if (search) params.search = search
      const res = await portfolioAPI.getAll(params)
      return res.data.data
    },
  })

  const categories = catsData || []
  const projects = projectsData || []

  return (
    <>
      <Helmet>
        <title>Portfolio — Essence Kapital Engineering & Aluminum Works</title>
        <meta name="description" content="Browse our completed engineering and aluminum projects across Ghana." />
      </Helmet>

      {/* ═══════════ HERO with OPENING CURTAINS ═══════════ */}
      <section className="relative h-[70vh] min-h-[500px] bg-dark overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={heroImageIndex}
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 2 }}
            className="absolute inset-0"
          >
            <motion.div style={{ y: heroY, opacity: heroOpacity }} className="absolute inset-0">
              <img src={HERO_IMAGES[heroImageIndex]} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-dark via-dark/70 to-dark/40" />
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {/* LEFT curtain */}
        <motion.div
          initial={{ x: 0 }}
          animate={{ x: curtainsOpen ? '-100%' : 0 }}
          transition={{ duration: 1.8, ease: [0.76, 0, 0.24, 1] }}
          className="absolute top-0 left-0 w-1/2 h-full z-40"
          style={{
            background: 'linear-gradient(90deg, #1a1a1a 0%, #2d1810 60%, #FF5500 100%)',
            boxShadow: 'inset -30px 0 60px rgba(0,0,0,0.7)',
          }}
        >
          <div className="absolute inset-0 opacity-30" style={{
            backgroundImage: 'repeating-linear-gradient(90deg, rgba(0,0,0,0.4) 0px, transparent 8px, rgba(0,0,0,0.2) 16px, transparent 24px)',
          }} />
          <div className="
          absolute top-0 right-0 w-1 h-full bg-gradient-to-b from-yellow-600 via-yellow-400 to-yellow-600" />
        </motion.div>

        {/* RIGHT curtain */}
        <motion.div
          initial={{ x: 0 }}
          animate={{ x: curtainsOpen ? '100%' : 0 }}
          transition={{ duration: 1.8, ease: [0.76, 0, 0.24, 1] }}
          className="absolute top-0 right-0 w-1/2 h-full z-40"
          style={{
            background: 'linear-gradient(270deg, #1a1a1a 0%, #2d1810 60%, #FF5500 100%)',
            boxShadow: 'inset 30px 0 60px rgba(0,0,0,0.7)',
          }}
        >
          <div className="absolute inset-0 opacity-30" style={{
            backgroundImage: 'repeating-linear-gradient(90deg, rgba(0,0,0,0.4) 0px, transparent 8px, rgba(0,0,0,0.2) 16px, transparent 24px)',
          }} />
          <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-yellow-600 via-yellow-400 to-yellow-600" />
        </motion.div>

        {/* Top valance */}
        <motion.div
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          transition={{ duration: 1 }}
          className="absolute top-0 left-0 right-0 h-12 z-50"
          style={{ background: 'linear-gradient(180deg, #1a1a1a 0%, #2d1810 80%, #FF5500 100%)' }}
        />

        {/* Floating icons */}
        {curtainsOpen && floatingIcons.map(function (item, i) {
          const Icon = item.Icon
          return (
            <motion.div
              key={i}
              className="absolute pointer-events-none text-primary/20"
              style={{ left: item.x, top: item.y }}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.5, 0.2], rotate: 360, y: [0, -20, 0] }}
              transition={{ duration: 4, delay: 2 + item.delay, repeat: Infinity, repeatType: 'reverse' }}
            >
              <Icon size={32} />
            </motion.div>
          )
        })}

        {/* Particles */}
        {curtainsOpen && STAR_PARTICLES.map(function (star) {
          return (
            <motion.div
              key={'star-' + star.id}
              className="absolute w-1 h-1 bg-primary rounded-full z-20"
              style={{ left: star.left, top: star.top }}
              animate={{ opacity: [0, 1, 0], scale: [0, 1.5, 0] }}
              transition={{ duration: star.duration, delay: 2 + star.delay, repeat: Infinity }}
            />
          )
        })}

        {/* Hero text */}
        <div className="absolute inset-0 z-30 flex items-center">
          <div className="container-main">
            <motion.div
              initial="hidden"
              animate={curtainsOpen ? 'visible' : 'hidden'}
              variants={{
                hidden: { opacity: 0 },
                visible: { opacity: 1, transition: { staggerChildren: 0.15, delayChildren: 1.4 } },
              }}
            >
              <motion.div
                variants={{ hidden: { width: 0 }, visible: { width: 80, transition: { duration: 0.8 } } }}
                className="h-1 bg-primary rounded-full mb-6"
              />
              <motion.p
                variants={{ hidden: { opacity: 0, x: -30 }, visible: { opacity: 1, x: 0 } }}
                className="text-primary font-bold text-sm uppercase tracking-widest mb-3"
              >
                Our Work
              </motion.p>
              <motion.h1
                variants={{ hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } }}
                className="text-5xl md:text-7xl font-black text-white leading-[0.95] mb-4"
              >
                Premium <span className="text-primary">Projects</span>
              </motion.h1>
              <motion.p
                variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                className="text-gray-200 text-lg max-w-2xl"
              >
                From aluminum facades to pergolas — see what we've built.
              </motion.p>
            </motion.div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-gray-50 to-transparent z-30 pointer-events-none" />
      </section>

      {/* FILTERS */}
      <section className="sticky top-16 z-30 bg-white border-b border-gray-100 shadow-sm">
        <div className="container-main py-4">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
            <div className="relative flex-1">
              <MdSearch size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={function (e) { setSearch(e.target.value) }}
                placeholder="Search projects..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pt-3 pb-1">
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={function () { setActiveCategory('all') }}
              className={'px-4 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ' +
                (activeCategory === 'all' ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-gray-100 text-gray-500 hover:bg-gray-200')}
            >
              All
            </motion.button>
            {categories.map(function (cat) {
              return (
                <motion.button
                  key={cat._id}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={function () { setActiveCategory(cat._id) }}
                  className={'px-4 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ' +
                    (activeCategory === cat._id ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-gray-100 text-gray-500 hover:bg-gray-200')}
                >
                  {cat.name}
                </motion.button>
              )
            })}
          </div>
        </div>
      </section>

      {/* PROJECTS GRID */}
      <section className="section-padding bg-gray-50">
        <div className="container-main">
          {isLoading
            ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map(function (i) {
                  return <div key={i} className="bg-white rounded-2xl h-80 animate-pulse" />
                })}
              </div>
            )
            : projects.length === 0
            ? (
              <div className="text-center py-24">
                <div className="text-6xl mb-4">🏗️</div>
                <h3 className="text-2xl font-black text-dark mb-2">No Projects Yet</h3>
                <p className="text-gray-400 max-w-md mx-auto">
                  {search || activeCategory !== 'all' ? 'Try adjusting your filters.' : 'Projects coming soon.'}
                </p>
              </div>
            )
            : (
              <motion.div
                initial="hidden"
                animate="visible"
                variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {projects.map(function (project) {
                  return (
                    <ProjectCard
                      key={project._id}
                      project={project}
                      onView={setSelectedProject}
                    />
                  )
                })}
              </motion.div>
            )
          }
        </div>
      </section>

      {/* ═══════════ PROJECT DETAIL MODAL ═══════════ */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={function () { setSelectedProject(null) }}
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={function (e) { e.stopPropagation() }}
              className="bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
            >
              {/* Modal header */}
              <div className="sticky top-0 bg-white border-b border-gray-100 p-5 flex items-center justify-between z-10">
                <div>
                  {selectedProject.category?.name && (
                    <p className="text-xs text-primary font-bold uppercase tracking-wide">
                      {selectedProject.category.name}
                    </p>
                  )}
                  <h2 className="text-2xl font-black text-dark">{selectedProject.title}</h2>
                </div>
                <button
                  onClick={function () { setSelectedProject(null) }}
                  className="p-2 hover:bg-gray-100 rounded-xl"
                >
                  <MdClose size={24} />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Project meta */}
                <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                  {selectedProject.location && (
                    <span className="flex items-center gap-1.5">
                      <MdLocationOn size={16} className="text-primary" />
                      {selectedProject.location}
                    </span>
                  )}
                  {selectedProject.duration && (
                    <span className="flex items-center gap-1.5">
                      <MdCalendarToday size={16} className="text-primary" />
                      {selectedProject.duration}
                    </span>
                  )}
                  {selectedProject.client && (
                    <span className="flex items-center gap-1.5">
                      <MdBusinessCenter size={16} className="text-primary" />
                      {selectedProject.client}
                    </span>
                  )}
                </div>

                {/* Description */}
                {selectedProject.description && (
                  <div>
                    <h3 className="font-black text-dark mb-2">About this project</h3>
                    <p className="text-gray-600 leading-relaxed">{selectedProject.description}</p>
                  </div>
                )}

                {/* Scope */}
                {selectedProject.scope && (
                  <div>
                    <h3 className="font-black text-dark mb-2">Scope of Work</h3>
                    <p className="text-gray-600 leading-relaxed">{selectedProject.scope}</p>
                  </div>
                )}

                {/* IMAGES GALLERY */}
                {selectedProject.images && selectedProject.images.length > 0 && (
                  <div>
                    <h3 className="font-black text-dark mb-3">📷 Project Images</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {selectedProject.images.map(function (url, i) {
                        return (
                          <motion.img
                            key={i}
                            src={url}
                            alt={selectedProject.title + ' image ' + (i + 1)}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.05 }}
                            className="w-full h-40 object-cover rounded-xl cursor-pointer hover:scale-105 transition-transform"
                            onClick={function () { window.open(url, '_blank') }}
                          />
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* VIDEOS GALLERY */}
                {selectedProject.videos && selectedProject.videos.length > 0 && (
                  <div>
                    <h3 className="font-black text-dark mb-3 flex items-center gap-2">
                      <MdPlayCircle size={24} className="text-primary" />
                      Project Videos
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {selectedProject.videos.map(function (url, i) {
                        return (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="rounded-xl overflow-hidden bg-black aspect-video"
                          >
                            <video
                              src={url}
                              controls
                              playsInline
                              className="w-full h-full object-contain"
                              preload="metadata"
                            >
                              Your browser does not support video.
                            </video>
                          </motion.div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}