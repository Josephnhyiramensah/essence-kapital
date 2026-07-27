import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { MdArrowForward, MdCheckCircle, MdStar } from 'react-icons/md'
import { useSettings } from '../hooks/useSettings'

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
}

const stagger = {
  visible: { transition: { staggerChildren: 0.12 } },
}

function Section({ children, className }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-80px' })
  return (
    <motion.div
      ref={ref}
      variants={stagger}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      className={className}
    >
      {children}
    </motion.div>
  )
}

const values = [
  { icon: '🎯', title: 'Integrity', desc: 'We are honest, transparent and accountable in everything we do.' },
  { icon: '⚙️', title: 'Precision', desc: 'Every measurement, cut and installation is executed with care and accuracy.' },
  { icon: '🛡️', title: 'Safety', desc: 'Safety of our team, clients and structures is never compromised.' },
  { icon: '💡', title: 'Innovation', desc: 'We adopt modern techniques and materials to deliver superior results.' },
  { icon: '🤝', title: 'Client Satisfaction', desc: 'We do not close a project until our client is fully satisfied.' },
  { icon: '🏆', title: 'Excellence', desc: 'We hold ourselves to the highest standards in every project we take on.' },
]

const team = [
  {
    name: 'The Director',
    role: 'Founder & Lead Engineer',
    bio: 'Skilled engineering professional with hands-on experience in civil works, aluminum fabrication, and project supervision.',
    initial: 'D',
  },
]

const milestones = [
  { year: '2015', event: 'Essence Kapital founded in Accra, Ghana' },
  { year: '2017', event: 'Expanded into full aluminum fabrication services' },
  { year: '2019', event: 'Launched pergola and facade installation division' },
  { year: '2021', event: 'Added AC installation and maintenance services' },
  { year: '2023', event: 'Completed 150+ projects across major Ghana cities' },
  { year: '2025', event: 'Launched digital platform and online shop' },
]

export default function About() {
  const { settings } = useSettings()

  return (
    <>
      <Helmet>
        <title>About Us — Essence Kapital Engineering & Aluminum Works</title>
        <meta name="description" content="Learn about Essence Kapital — our story, mission, values and the team behind Ghana's premium engineering and aluminum works company." />
      </Helmet>

      {/* ── PAGE HERO ──────────────────────────────────────────────────── */}
      <section className="relative py-32 bg-dark overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1400&q=80)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-dark via-dark/90 to-transparent" />
        <div className="relative container-main">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="w-16 h-1 bg-primary rounded-full mb-6" />
            <p className="text-primary font-semibold text-sm uppercase tracking-widest mb-3">
              Our Story
            </p>
            <h1 className="text-4xl md:text-6xl font-black text-white leading-tight mb-6">
              About <span className="text-primary">Essence Kapital</span>
            </h1>
            <p className="text-gray-300 text-lg max-w-2xl leading-relaxed">
              A multidisciplinary engineering and aluminum works company dedicated to
              delivering structurally sound, visually refined, and cost-effective solutions
              across Ghana.
            </p>
            <div className="flex gap-2 mt-6 text-sm text-gray-400">
              <Link to="/" className="hover:text-primary transition-colors">Home</Link>
              <span>/</span>
              <span className="text-white">About</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── WHO WE ARE ─────────────────────────────────────────────────── */}
      <section className="section-padding bg-white">
        <div className="container-main">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

            <Section>
              <motion.div variants={fadeUp} className="w-16 h-1 bg-primary rounded-full mb-6" />
              <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-black text-dark mb-6">
                Who We Are
              </motion.h2>
              <motion.p variants={fadeUp} className="text-gray-500 leading-relaxed mb-5">
                Essence Kapital Engineering & Aluminum Works is a professional construction
                and fabrication company dedicated to delivering structurally sound, visually
                refined, and cost-effective solutions. We serve private clients, developers,
                and corporate organizations across Ghana.
              </motion.p>
              <motion.p variants={fadeUp} className="text-gray-500 leading-relaxed mb-8">
                From civil and structural engineering to premium aluminum fabrication,
                pergola installation, air conditioning services and more — we are a
                one-stop solution for all your construction and finishing needs.
              </motion.p>
              <motion.div variants={fadeUp} className="flex gap-4 flex-wrap">
                <Link to="/contact">
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    className="btn-primary flex items-center gap-2"
                  >
                    Work With Us
                    <MdArrowForward size={18} />
                  </motion.button>
                </Link>
                <Link to="/portfolio">
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    className="btn-outline flex items-center gap-2"
                  >
                    View Projects
                    <MdArrowForward size={18} />
                  </motion.button>
                </Link>
              </motion.div>
            </Section>

            {/* Image grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="rounded-2xl overflow-hidden h-48">
                  <img
                    src="https://images.unsplash.com/photo-1486325212027-8081e485255e?w=600&q=80"
                    alt="Engineering work"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="rounded-2xl overflow-hidden h-32">
                  <img
                    src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&q=80"
                    alt="Construction"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
              <div className="space-y-4 mt-8">
                <div className="rounded-2xl overflow-hidden h-32">
                  <img
                    src="https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=600&q=80"
                    alt="Aluminum works"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="rounded-2xl overflow-hidden h-48">
                  <img
                    src="https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=600&q=80"
                    alt="Project"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── VISION & MISSION ───────────────────────────────────────────── */}
      <section className="section-padding bg-gray-50">
        <div className="container-main">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-dark text-white rounded-3xl p-8"
            >
              <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center mb-5 text-2xl">
                👁️
              </div>
              <h3 className="text-2xl font-black mb-4">Our Vision</h3>
              <p className="text-gray-300 leading-relaxed">
                To be a trusted name in engineering and aluminum works, known for quality
                execution, innovation, and excellence in finish across Ghana and beyond.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-primary text-white rounded-3xl p-8"
            >
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mb-5 text-2xl">
                🚀
              </div>
              <h3 className="text-2xl font-black mb-4">Our Mission</h3>
              <p className="text-white/85 leading-relaxed">
                To deliver reliable engineering and aluminum solutions through professional
                planning, skilled workmanship, and uncompromising quality standards that
                exceed client expectations.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── VALUES ─────────────────────────────────────────────────────── */}
      <section className="section-padding bg-white">
        <div className="container-main">
          <Section className="text-center mb-12">
            <motion.p variants={fadeUp} className="text-primary font-semibold text-sm uppercase tracking-widest mb-2">
              What Drives Us
            </motion.p>
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-black text-dark">
              Our Core Values
            </motion.h2>
          </Section>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {values.map(function (value, i) {
              return (
                <motion.div
                  key={value.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="p-6 rounded-2xl border border-gray-100 hover:border-primary hover:shadow-lg transition-all duration-300 group"
                >
                  <div className="text-4xl mb-4">{value.icon}</div>
                  <h3 className="text-lg font-bold text-dark mb-2 group-hover:text-primary transition-colors">
                    {value.title}
                  </h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{value.desc}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── MILESTONE TIMELINE ─────────────────────────────────────────── */}
      <section className="section-padding bg-dark text-white">
        <div className="container-main">
          <Section className="text-center mb-14">
            <motion.p variants={fadeUp} className="text-primary font-semibold text-sm uppercase tracking-widest mb-2">
              Our Journey
            </motion.p>
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-black">
              Company Milestones
            </motion.h2>
          </Section>

          <div className="relative">
            {/* Center line */}
            <div className="hidden md:block absolute left-1/2 -translate-x-px top-0 bottom-0 w-0.5 bg-white/10" />

            <div className="space-y-8">
              {milestones.map(function (m, i) {
                const isLeft = i % 2 === 0
                return (
                  <motion.div
                    key={m.year}
                    initial={{ opacity: 0, x: isLeft ? -30 : 30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className={'flex items-center gap-8 ' + (isLeft ? 'md:flex-row' : 'md:flex-row-reverse')}
                  >
                    <div className={'flex-1 ' + (isLeft ? 'md:text-right' : 'md:text-left')}>
                      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:border-primary/50 transition-colors">
                        <span className="text-primary font-black text-xl">{m.year}</span>
                        <p className="text-gray-300 text-sm mt-1 leading-relaxed">{m.event}</p>
                      </div>
                    </div>
                    <div className="hidden md:flex w-4 h-4 bg-primary rounded-full flex-shrink-0 z-10 ring-4 ring-dark" />
                    <div className="flex-1 hidden md:block" />
                  </motion.div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────────────────── */}
      <section className="py-20 bg-primary">
        <div className="container-main text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-black text-white mb-4"
          >
            Ready to Start Your Project?
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-white/80 mb-8 max-w-md mx-auto"
          >
            Contact us today for a free consultation and custom quotation.
          </motion.p>
          <Link to="/contact">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              className="bg-white text-primary px-10 py-4 rounded-xl font-bold flex items-center gap-2 mx-auto"
            >
              Contact Us Today
              <MdArrowForward size={18} />
            </motion.button>
          </Link>
        </div>
      </section>

    </>
  )
}