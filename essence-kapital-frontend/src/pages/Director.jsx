import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { MdArrowForward, MdWhatsapp, MdEmail } from 'react-icons/md'
import { useSettings } from '../hooks/useSettings'

const expertise = [
  { icon: '🏗️', area: 'Structural Works', desc: 'Deep expertise in structural engineering, load-bearing systems and foundation works.' },
  { icon: '🪟', area: 'Aluminum Systems', desc: 'Specialist in aluminum fabrication, profiling and modern building envelope systems.' },
  { icon: '🏢', area: 'Construction Supervision', desc: 'Hands-on supervision of construction projects from groundbreaking to completion.' },
  { icon: '📋', area: 'Project Coordination', desc: 'Strategic planning, team coordination and delivery of complex multi-discipline projects.' },
  { icon: '❄️', area: 'AC Installation', desc: 'Professional installation and maintenance of air conditioning systems.' },
  { icon: '☀️', area: 'Pergolas & Facades', desc: 'Design and installation of modern outdoor structures and architectural facades.' },
]

export default function Director() {
  const { settings } = useSettings()

  const waLink = settings.whatsapp
    ? 'https://wa.me/' + settings.whatsapp + '?text=Hello%2C%20I%20would%20like%20to%20speak%20with%20the%20Director%20of%20Essence%20Kapital.'
    : '#'

  return (
    <>
      <Helmet>
        <title>Our Director — Essence Kapital Engineering & Aluminum Works</title>
        <meta name="description" content="Meet the director of Essence Kapital — an experienced engineering professional leading premium construction and aluminum works across Ghana." />
      </Helmet>

      {/* ── PAGE HERO ──────────────────────────────────────────────────── */}
      <section className="relative py-32 bg-dark overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1400&q=80)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-dark to-dark/80" />
        <div className="relative container-main">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="w-16 h-1 bg-primary rounded-full mb-6" />
            <p className="text-primary font-semibold text-sm uppercase tracking-widest mb-3">
              Leadership
            </p>
            <h1 className="text-4xl md:text-6xl font-black text-white leading-tight mb-6">
              Meet Our <span className="text-primary">Director</span>
            </h1>
            <div className="flex gap-2 mt-6 text-sm text-gray-400">
              <Link to="/" className="hover:text-primary transition-colors">Home</Link>
              <span>/</span>
              <span className="text-white">Director</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── DIRECTOR PROFILE ───────────────────────────────────────────── */}
      <section className="section-padding bg-white">
        <div className="container-main">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">

            {/* Image side */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >
              <div className="relative">
                <div className="rounded-3xl overflow-hidden h-[500px] bg-gradient-to-br from-gray-200 to-gray-300">
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="w-32 h-32 bg-primary rounded-full flex items-center justify-center text-white text-5xl font-black">
                      EK
                    </div>
                  </div>
                </div>
                {/* Orange accent card */}
                <div className="absolute -bottom-6 -right-6 bg-primary text-white p-6 rounded-2xl shadow-xl">
                  <p className="text-3xl font-black">8+</p>
                  <p className="text-sm text-white/80">Years Experience</p>
                </div>
              </div>
            </motion.div>

            {/* Content side */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="space-y-6 pt-8"
            >
              <div>
                <p className="text-primary font-semibold text-sm uppercase tracking-widest mb-2">
                  Founder & Lead Engineer
                </p>
                <h2 className="text-3xl md:text-4xl font-black text-dark mb-1">
                  The Director
                </h2>
                <p className="text-gray-400 text-sm">Essence Kapital Engineering & Aluminum Works</p>
              </div>

              <p className="text-gray-500 leading-relaxed">
                The Director of Essence Kapital is a skilled engineering professional with
                extensive hands-on experience in civil works, aluminum fabrication, and
                project supervision across residential and commercial developments in Ghana.
              </p>

              <p className="text-gray-500 leading-relaxed">
                With a strong foundation in structural engineering and a deep passion for
                precision craftsmanship, the Director founded Essence Kapital with a clear
                mission — to bring world-class engineering and aluminum solutions to Ghana's
                growing construction market.
              </p>

              {/* Quote */}
              <div className="bg-primary-50 border-l-4 border-primary rounded-r-2xl p-6">
                <p className="text-dark font-semibold text-lg leading-relaxed italic">
                  "At Essence Kapital, we don't just build structures — we build trust,
                  durability, and lasting value."
                </p>
                <p className="text-primary text-sm font-semibold mt-3">— The Director, Essence Kapital</p>
              </div>

              {/* CTA buttons */}
              <div className="flex gap-4 flex-wrap pt-2">
                <Link to="/contact">
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    className="btn-primary flex items-center gap-2"
                  >
                    Request a Consultation
                    <MdArrowForward size={18} />
                  </motion.button>
                </Link>
                <a href={waLink} target="_blank" rel="noreferrer">
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    className="btn-outline flex items-center gap-2"
                  >
                    <MdWhatsapp size={18} className="text-green-500" />
                    WhatsApp
                  </motion.button>
                </a>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* ── EXPERTISE ──────────────────────────────────────────────────── */}
      <section className="section-padding bg-gray-50">
        <div className="container-main">
          <div className="text-center mb-12">
            <p className="text-primary font-semibold text-sm uppercase tracking-widest mb-2">
              Skills & Expertise
            </p>
            <h2 className="text-3xl md:text-4xl font-black text-dark">
              Areas of Expertise
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {expertise.map(function (item, i) {
              return (
                <motion.div
                  key={item.area}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white p-6 rounded-2xl border border-gray-100 hover:border-primary hover:shadow-lg transition-all group"
                >
                  <div className="text-4xl mb-4">{item.icon}</div>
                  <h3 className="font-bold text-dark mb-2 group-hover:text-primary transition-colors">
                    {item.area}
                  </h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{item.desc}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────────────────── */}
      <section className="py-20 bg-dark text-white">
        <div className="container-main text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl font-black mb-4"
          >
            Ready to work with us?
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-gray-300 mb-8 max-w-md mx-auto"
          >
            Book a consultation with our team today. Site visits available across Ghana.
          </motion.p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/contact">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                className="bg-primary text-white px-10 py-4 rounded-xl font-bold flex items-center gap-2"
              >
                Book a Consultation
                <MdArrowForward size={18} />
              </motion.button>
            </Link>
            <a href={waLink} target="_blank" rel="noreferrer">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                className="border-2 border-white/20 text-white px-10 py-4 rounded-xl font-bold flex items-center gap-2 hover:border-primary hover:text-primary transition-all"
              >
                <MdWhatsapp size={20} className="text-green-400" />
                Chat on WhatsApp
              </motion.button>
            </a>
          </div>
        </div>
      </section>

    </>
  )
}