import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { MdArrowForward, MdPlayArrow, MdClose, MdVolumeOff, MdVolumeUp } from 'react-icons/md'

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
}
const stagger = { visible: { transition: { staggerChildren: 0.1 } } }

function Section({ children, className }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  return (
    <motion.div ref={ref} variants={stagger} initial="hidden" animate={inView ? 'visible' : 'hidden'} className={className}>
      {children}
    </motion.div>
  )
}

const companyImages = [
  'https://res.cloudinary.com/dgttawbta/image/upload/v1777040520/at_work_rkxtw9.jpg',
  'https://res.cloudinary.com/dgttawbta/image/upload/v1777040521/engineers_e1bc6g.jpg',
  'https://res.cloudinary.com/dgttawbta/image/upload/v1777040521/complete_prj_2_wssnju.jpg',
  'https://res.cloudinary.com/dgttawbta/image/upload/v1777040522/floor_stone_jf4grz.jpg',
  'https://res.cloudinary.com/dgttawbta/image/upload/v1777040523/POP2_eodno7.jpg',
  'https://res.cloudinary.com/dgttawbta/image/upload/v1777040524/POP3_miczgp.jpg',
]

const videoShowcase = [
  {
    id: 1,
    title: 'Work in Progress',
    src: 'https://res.cloudinary.com/dgttawbta/video/upload/v1777040558/work_flow_yzzhcr.mp4',
    thumb: 'https://res.cloudinary.com/dgttawbta/image/upload/v1777040520/at_work_rkxtw9.jpg',
  },
  {
    id: 2,
    title: 'Glass Installation',
    src: 'https://res.cloudinary.com/dgttawbta/video/upload/v1777040535/glass_installation_imppw7.mp4',
    thumb: 'https://res.cloudinary.com/dgttawbta/image/upload/v1777040521/complete_prj_2_wssnju.jpg',
  },
  {
    id: 3,
    title: 'Leakage Sealing',
    src: 'https://res.cloudinary.com/dgttawbta/video/upload/v1777040545/leakages_sealicon_bzptv7.mp4',
    thumb: 'https://res.cloudinary.com/dgttawbta/image/upload/v1777040523/POP2_eodno7.jpg',
  },
  {
    id: 4,
    title: 'Glass Sealant Work',
    src: 'https://res.cloudinary.com/dgttawbta/video/upload/v1777040528/glass_sealiant_vebbne.mp4',
    thumb: 'https://res.cloudinary.com/dgttawbta/image/upload/v1777040522/floor_stone_jf4grz.jpg',
  },
  {
    id: 5,
    title: 'Remote Gate',
    src: 'https://res.cloudinary.com/dgttawbta/video/upload/v1777040527/remote_gate_pwnvdr.mp4',
    thumb: 'https://res.cloudinary.com/dgttawbta/image/upload/v1777040524/POP3_miczgp.jpg',
  },
]

const services = [
  {
    id: 1,
    icon: '🏗️',
    title: 'Civil & Structural Engineering',
    description: 'Structural design, reinforcement works, foundations, slabs, beams, columns, and structural supervision ensuring safety and compliance.',
    features: ['Structural design & calculations', 'Foundation & slab works', 'Beam & column construction', 'Structural supervision', 'Load-bearing assessments'],
    image: companyImages[1],
  },
  {
    id: 2,
    icon: '🏢',
    title: 'Building Construction & Renovation',
    description: 'New buildings to renovations — we manage construction projects with attention to durability, finishing quality and budget efficiency.',
    features: ['New building construction', 'Renovation & upgrade works', 'Interior & exterior finishing', 'Tiling & plastering', 'Budget-controlled execution'],
    image: companyImages[2],
  },
  {
    id: 3,
    icon: '🪟',
    title: 'Aluminum Fabrication & Installation',
    description: 'Aluminum doors, windows, curtain walls, partitions, railings and customized solutions using quality profiles and accessories.',
    features: ['Aluminum doors & windows', 'Curtain walls & facades', 'Partitions & railings', 'Custom aluminum profiles', 'Sliding & casement systems'],
    image: companyImages[0],
  },
  {
    id: 4,
    icon: '☀️',
    title: 'Pergolas, Louvers & Facades',
    description: 'Modern pergolas, sun-shading systems, louvers and aluminum facades that enhance architectural beauty and comfort.',
    features: ['Fixed & motorized pergolas', 'Sun-shading louver systems', 'Aluminum facade cladding', 'Canopies & awnings', 'Outdoor structure design'],
    image: companyImages[4],
  },
  {
    id: 5,
    icon: '❄️',
    title: 'Air Conditioning Services',
    description: 'Professional AC installation, maintenance and servicing for residential and commercial spaces — all major brands supported.',
    features: ['Split AC installation', 'Cassette & ducted AC systems', 'Routine servicing & cleaning', 'Gas top-up & repairs', 'Maintenance subscription plans'],
    image: companyImages[3],
  },
  {
    id: 6,
    icon: '📋',
    title: 'Project Management',
    description: 'End-to-end project coordination — planning, procurement, supervision and delivery on time and within budget.',
    features: ['Project planning & scheduling', 'Contractor coordination', 'Budget management', 'Quality control & supervision', 'Progress reporting'],
    image: companyImages[5],
  },
]

export default function Services() {
  const [activeVideo, setActiveVideo] = useState(null)
  const [muted, setMuted] = useState(true)

  return (
    <>
      <Helmet>
        <title>Our Services — Essence Kapital Engineering & Aluminum Works</title>
        <meta name="description" content="Engineering, aluminum fabrication, pergolas, AC installation and more — Essence Kapital, Accra Ghana." />
      </Helmet>

      {/* ── HERO ── */}
      <section className="relative h-screen min-h-[600px] flex items-center overflow-hidden">
        <video
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
          src="https://res.cloudinary.com/dgttawbta/video/upload/v1777040558/work_flow_yzzhcr.mp4"
        />
        <div className="absolute inset-0 bg-dark/55" />
        <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary" />

        <div className="relative container-main">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="max-w-3xl"
          >
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: 64 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="h-1 bg-primary rounded-full mb-8"
            />
            <p className="text-primary font-bold text-sm uppercase tracking-widest mb-4">
              What We Offer
            </p>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-white leading-tight mb-6">
              Engineering &<br />
              <span className="text-primary">Aluminum</span><br />
              Excellence.
            </h1>
            <p className="text-gray-200 text-lg leading-relaxed mb-10 max-w-xl">
              Complete solutions for residential, commercial and industrial projects.
              Quality craftsmanship delivered across Ghana.
            </p>
            <div className="flex gap-4 flex-wrap">
              <Link to="/contact">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.97 }}
                  className="bg-primary text-white px-8 py-4 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-primary/30"
                >
                  Request a Quote
                  <MdArrowForward size={18} />
                </motion.button>
              </Link>
              <Link to="/estimator">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.97 }}
                  className="bg-white/15 backdrop-blur-sm border border-white/30 text-white px-8 py-4 rounded-xl font-bold flex items-center gap-2 hover:bg-white/25 transition-colors"
                >
                  Cost Estimator
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </div>

        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 1.6 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
        >
          <div className="w-6 h-10 rounded-full border-2 border-white/30 flex items-start justify-center pt-2">
            <div className="w-1 h-3 bg-white/50 rounded-full" />
          </div>
        </motion.div>
      </section>

      {/* ── QUICK NAV TABS ── */}
      <div className="sticky top-16 z-30 bg-white border-b border-gray-100 shadow-sm">
        <div className="container-main overflow-x-auto">
          <div className="flex gap-0 min-w-max">
            {services.map(function (s) {
              return (
                <button
                  key={s.id}
                  onClick={function () {
                    const el = document.getElementById('service-' + s.id)
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }}
                  className="flex items-center gap-2 px-5 py-4 text-sm font-semibold text-gray-400 hover:text-primary border-b-2 border-transparent hover:border-primary transition-all whitespace-nowrap"
                >
                  <span>{s.icon}</span>
                  <span className="hidden md:inline">{s.title.split('&')[0].trim()}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* ── SERVICES LIST ── */}
      <section className="bg-white">
        {services.map(function (service, i) {
          const isEven = i % 2 === 0
          return (
            <div
              key={service.id}
              id={'service-' + service.id}
              className="grid grid-cols-1 lg:grid-cols-2"
            >
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.7 }}
                className={'relative overflow-hidden h-72 md:h-80 ' + (isEven ? 'lg:order-1' : 'lg:order-2')}
              >
                <img
                  src={service.image}
                  alt={service.title}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-black/30 to-transparent" />
                <div className="absolute top-4 left-4 w-12 h-12 bg-white rounded-xl flex items-center justify-center text-2xl shadow-md">
                  {service.icon}
                </div>
                <div className="absolute bottom-4 right-4">
                  <span className="text-5xl font-black text-white/20">0{service.id}</span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className={'flex flex-col justify-center p-8 lg:p-12 ' +
                  (isEven ? 'lg:order-2' : 'lg:order-1') +
                  (i % 2 !== 0 ? ' bg-gray-50' : ' bg-white')}
              >
                <p className="text-primary font-bold text-xs uppercase tracking-widest mb-3">
                  Service 0{service.id}
                </p>
                <h2 className="text-2xl md:text-3xl font-black text-dark mb-4 leading-tight">
                  {service.title}
                </h2>
                <p className="text-gray-500 text-sm leading-relaxed mb-6">
                  {service.description}
                </p>

                <ul className="space-y-3 mb-8">
                  {service.features.map(function (feature, fi) {
                    return (
                      <motion.li
                        key={feature}
                        initial={{ opacity: 0, x: 10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: fi * 0.06 }}
                        className="flex items-center gap-3 text-sm text-gray-600"
                      >
                        <div className="w-6 h-6 rounded-lg bg-primary-50 flex items-center justify-center flex-shrink-0">
                          <div className="w-2 h-2 rounded-full bg-primary" />
                        </div>
                        {feature}
                      </motion.li>
                    )
                  })}
                </ul>

                <div className="flex gap-3 flex-wrap">
                  <Link to="/contact">
                    <motion.button
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.97 }}
                      className="bg-primary text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2"
                    >
                      Request Quote
                      <MdArrowForward size={16} />
                    </motion.button>
                  </Link>
                  <Link to="/estimator">
                    <motion.button
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.97 }}
                      className="border border-gray-200 text-gray-500 px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:border-primary hover:text-primary transition-all"
                    >
                      Get Estimate
                    </motion.button>
                  </Link>
                </div>
              </motion.div>
            </div>
          )
        })}
      </section>

      {/* ── VIDEO GALLERY ── */}
      <section className="section-padding bg-dark">
        <div className="container-main">
          <Section className="text-center mb-12">
            <motion.div variants={fadeUp} className="w-16 h-1 bg-primary rounded-full mx-auto mb-6" />
            <motion.p variants={fadeUp} className="text-primary font-bold text-sm uppercase tracking-widest mb-3">
              Behind The Scenes
            </motion.p>
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-black text-white mb-4">
              Watch Our Work In Action
            </motion.h2>
            <motion.p variants={fadeUp} className="text-gray-400 max-w-lg mx-auto">
              Real footage from our projects — glass installation, sealing, remote gates and more.
            </motion.p>
          </Section>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {videoShowcase.map(function (video, i) {
              return (
                <motion.div
                  key={video.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="relative rounded-2xl overflow-hidden cursor-pointer group aspect-video bg-gray-900"
                  onClick={function () { setActiveVideo(video); setMuted(false) }}
                >
                  <img
                    src={video.thumb}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
                  />
                  <div className="absolute inset-0 bg-dark/40 group-hover:bg-dark/20 transition-colors" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <motion.div
                      whileHover={{ scale: 1.15 }}
                      className="w-14 h-14 bg-primary rounded-full flex items-center justify-center shadow-xl shadow-primary/40"
                    >
                      <MdPlayArrow size={28} className="text-white ml-0.5" />
                    </motion.div>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4">
                    <p className="text-white font-bold text-sm">{video.title}</p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 bg-white">
        <div className="container-main">
          <div className="bg-primary rounded-3xl p-10 md:p-14 relative overflow-hidden">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full border-[40px] border-white" />
              <div className="absolute -bottom-10 -left-10 w-60 h-60 rounded-full border-[30px] border-white" />
            </div>
            <div className="relative flex flex-col md:flex-row items-center justify-between gap-8">
              <div>
                <h3 className="text-3xl font-black text-white mb-3">
                  Ready to start your project?
                </h3>
                <p className="text-white/80 max-w-md">
                  Get a free quote today. Site visits available across Ghana.
                </p>
              </div>
              <div className="flex gap-4 flex-shrink-0 flex-wrap">
                <Link to="/contact">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.97 }}
                    className="bg-white text-primary px-8 py-4 rounded-xl font-bold flex items-center gap-2 shadow-lg"
                  >
                    Get a Free Quote
                    <MdArrowForward size={18} />
                  </motion.button>
                </Link>
                <Link to="/estimator">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.97 }}
                    className="bg-white/20 text-white border border-white/30 px-8 py-4 rounded-xl font-bold flex items-center gap-2 hover:bg-white/30 transition-colors"
                  >
                    Cost Estimator
                  </motion.button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── VIDEO MODAL ── */}
      <AnimatePresence>
        {activeVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={function () { setActiveVideo(null) }}
            className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ type: 'spring', damping: 25 }}
              onClick={function (e) { e.stopPropagation() }}
              className="relative w-full max-w-3xl"
            >
              <button
                onClick={function () { setActiveVideo(null) }}
                className="absolute -top-12 right-0 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors z-10"
              >
                <MdClose size={20} />
              </button>

              <button
                onClick={function () { setMuted(function (m) { return !m }) }}
                className="absolute -top-12 right-14 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors"
              >
                {muted ? <MdVolumeOff size={18} /> : <MdVolumeUp size={18} />}
              </button>

              <p className="text-white font-bold text-lg mb-3">{activeVideo.title}</p>

              <div className="rounded-2xl overflow-hidden bg-black aspect-video">
                <video
                  key={activeVideo.id}
                  autoPlay
                  muted={muted}
                  controls
                  playsInline
                  className="w-full h-full"
                  src={activeVideo.src}
                />
              </div>

              <div className="flex gap-3 mt-4 overflow-x-auto pb-1">
                {videoShowcase.map(function (v) {
                  return (
                    <button
                      key={v.id}
                      onClick={function () { setActiveVideo(v) }}
                      className={'relative rounded-xl overflow-hidden flex-shrink-0 w-24 h-16 ' +
                        (activeVideo.id === v.id ? 'ring-2 ring-primary' : 'opacity-60 hover:opacity-100')}
                    >
                      <img src={v.thumb} alt={v.title} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-6 h-6 bg-primary/80 rounded-full flex items-center justify-center">
                          <MdPlayArrow size={12} className="text-white ml-0.5" />
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </>
  )
}