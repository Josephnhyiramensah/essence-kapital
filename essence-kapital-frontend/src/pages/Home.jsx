import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence, useInView } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { MdArrowForward, MdWhatsapp, MdPhone, MdCheckCircle } from 'react-icons/md'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, EffectFade, Pagination } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/effect-fade'
import 'swiper/css/pagination'
import { portfolioAPI, testimonialsAPI, shopAPI, contentAPI } from '../services/api'
import { useSettings } from '../hooks/useSettings'
import { formatCurrency } from '../utils/formatters'
import SEO from '../components/ui/SEO'
import TrustSection from '../components/ui/TrustSection'
// ── Hero slides ───────────────────────────────────────────────────────────────
const heroSlides = [
  {
    id: 1,
    headline: 'Engineering Precision.',
    subheadline: 'Aluminum Excellence.',
    description: 'Premium engineering and aluminum works across Ghana. Quality structure, elegant finishes.',
    bg: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1600&q=80',
  },
  {
    id: 2,
    headline: 'Built to Last.',
    subheadline: 'Designed to Impress.',
    description: 'From civil works to premium aluminum installations — we deliver projects that stand the test of time.',
    bg: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1600&q=80',
  },
  {
    id: 3,
    headline: 'Where Durability',
    subheadline: 'Meets Design.',
    description: 'Pergolas, facades, windows, doors, AC installation — every project executed with precision.',
    bg: 'https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=1600&q=80',
  },
]

// ── Services list ─────────────────────────────────────────────────────────────
const services = [
  { label: 'Civil & Structural Engineering', icon: '🏗️' },
  { label: 'Building Construction', icon: '🏢' },
  { label: 'Aluminum Fabrication', icon: '🔩' },
  { label: 'Pergolas & Louvers', icon: '☀️' },
  { label: 'Air Conditioning', icon: '❄️' },
  { label: 'Project Management', icon: '📋' },
  { label: 'Custom Aluminum Works', icon: '⚙️' },
  { label: 'Facades & Curtain Walls', icon: '🏬' },
  { label: 'Glass Works', icon: '🪟' },
  { label: 'Railings & Balustrades', icon: '🛡️' },
]

// ── Why Choose us ─────────────────────────────────────────────────────────────
const whyUs = [
  'Professional engineering standards',
  'High-quality aluminum systems',
  'Skilled technicians & project supervision',
  'On-time delivery & cost control',
  'Clean finishes and durable results',
  'Ghana-focused, globally inspired',
]

// ── Stats ─────────────────────────────────────────────────────────────────────
const stats = [
  { value: '95+', label: 'Projects Completed' },
  { value: '100+', label: 'Notable Clients' },
  { value: '5+', label: 'Years Experience' },
  { value: '100%', label: 'Quality Assured' },
]

// ── Animation variants ────────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
}

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
}

function AnimatedSection({ children, className }) {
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

export default function Home() {
  const { settings } = useSettings()

  const { data: projectsData } = useQuery({
    queryKey: ['portfolio', 'featured'],
    queryFn: async function () {
      const res = await portfolioAPI.getAll({ featured: true, limit: 6 })
      return res.data.data
    },
  })

  const { data: testimonialsData } = useQuery({
    queryKey: ['testimonials', 'featured'],
    queryFn: async function () {
      const res = await testimonialsAPI.getPublic({ featured: true })
      return res.data.data
    },
  })

  const { data: productsData } = useQuery({
    queryKey: ['shop', 'featured'],
    queryFn: async function () {
      const res = await shopAPI.getProducts({ featured: true, limit: 4 })
      return res.data.data
    },
  })

  const { data: adsData } = useQuery({
    queryKey: ['content', 'ads'],
    queryFn: async function () {
      const res = await contentAPI.getAds()
      return res.data.data
    },
  })

  const projects = projectsData || []
  const testimonials = testimonialsData || []
  const products = productsData || []
  const ads = adsData || []

  const waLink = settings.whatsapp
    ? 'https://wa.me/' + settings.whatsapp + '?text=Hello%20Essence%20Kapital%2C%20I%20would%20like%20to%20enquire%20about%20your%20services.'
    : '#'

  return (
    <>
      <SEO
        title={settings.meta_title ? '' : undefined}
        description={settings.meta_description || 'Premium engineering and aluminum solutions across Ghana — structural works, aluminum systems, pergolas, AC installation and more.'}
        path="/"
      />

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative h-screen min-h-[600px] overflow-hidden">
        <Swiper
          modules={[Autoplay, EffectFade, Pagination]}
          effect="fade"
          autoplay={{ delay: 5000, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          loop
          className="h-full"
        >
          {heroSlides.map(function (slide) {
            return (
              <SwiperSlide key={slide.id}>
                <div className="relative h-full w-full overflow-hidden">
                  {/* Zooming image */}
                  <motion.div
                    className="absolute inset-0"
                    initial={{ scale: 1 }}
                    animate={{ scale: 1.08 }}
                    transition={{ duration: 8, ease: 'linear' }}
                  >
                    <img
                      src={slide.bg}
                      alt={slide.headline}
                      className="w-full h-full object-cover"
                    />
                  </motion.div>

                  {/* Dark overlay */}
                  <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/50 to-transparent" />

                  {/* Content */}
                  <div className="relative h-full container-main flex flex-col justify-center">
                    <motion.div
                      initial={{ opacity: 0, x: -50 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.8, delay: 0.3 }}
                      className="max-w-2xl"
                    >
                      {/* Orange accent line */}
                      <div className="w-16 h-1 bg-primary mb-6 rounded-full" />

                      <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-white leading-tight mb-2">
                        {slide.headline}
                      </h1>
                      <h1 className="text-4xl md:text-6xl lg:text-7xl font-black leading-tight mb-6"
                        style={{ color: '#FF5500' }}>
                        {slide.subheadline}
                      </h1>
                      <p className="text-gray-200 text-lg md:text-xl leading-relaxed mb-8 max-w-xl">
                        {slide.description}
                      </p>

                      <div className="flex flex-wrap gap-4">
                        <Link to="/contact">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.97 }}
                            className="bg-primary text-white px-8 py-4 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-primary-600 transition-colors shadow-lg shadow-primary/30"
                          >
                            Request a Quote
                            <MdArrowForward size={18} />
                          </motion.button>
                        </Link>

                        <a href={waLink} target="_blank" rel="noreferrer">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.97 }}
                            className="bg-white/10 backdrop-blur-sm border border-white/30 text-white px-8 py-4 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-white/20 transition-colors"
                          >
                            <MdWhatsapp size={20} className="text-green-400" />
                            WhatsApp Us
                          </motion.button>
                        </a>

                        <Link to="/portfolio">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.97 }}
                            className="border-2 border-primary text-primary px-8 py-4 rounded-xl font-bold text-sm hover:bg-primary hover:text-white transition-all"
                          >
                            View Projects
                          </motion.button>
                        </Link>
                      </div>
                    </motion.div>
                  </div>
                </div>
              </SwiperSlide>
            )
          })}
        </Swiper>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
        >
          <div className="w-6 h-10 rounded-full border-2 border-white/40 flex items-start justify-center pt-2">
            <div className="w-1 h-3 bg-white/60 rounded-full" />
          </div>
        </motion.div>
      </section>

      {/* ── STATS ────────────────────────────────────────────────────────── */}
      <section className="bg-primary py-12">
        <div className="container-main">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map(function (stat, i) {
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="text-center text-white"
                >
                  <p className="text-4xl md:text-5xl font-black mb-1">{stat.value}</p>
                  <p className="text-sm text-white/70">{stat.label}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>
     

      <TrustSection />

      {/* ── SERVICES MARQUEE ─────────────────────────────────────────────── */}
      <section className="py-16 bg-white overflow-hidden">
        <div className="container-main mb-10">
          <AnimatedSection>
            <motion.p variants={fadeUp} className="text-primary font-semibold text-sm uppercase tracking-widest mb-2">
              What We Do
            </motion.p>
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-black text-dark">
              Our Core Services
            </motion.h2>
          </AnimatedSection>
        </div>

        {/* Marquee strip */}
        <div className="relative">
          <div className="flex animate-marquee gap-0">
            {[...services, ...services].map(function (service, i) {
              return (
                <div
                  key={i}
                  className="flex-shrink-0 flex items-center gap-3 mx-4 px-6 py-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-primary hover:bg-primary-50 transition-all cursor-pointer group"
                >
                  <span className="text-2xl">{service.icon}</span>
                  <span className="text-sm font-semibold text-dark group-hover:text-primary whitespace-nowrap transition-colors">
                    {service.label}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Second row — reverse direction */}
        <div className="relative mt-4">
          <div className="flex gap-0" style={{ animation: 'marquee 35s linear infinite reverse' }}>
            {[...services.slice(5), ...services, ...services.slice(0, 5)].map(function (service, i) {
              return (
                <div
                  key={i}
                  className="flex-shrink-0 flex items-center gap-3 mx-4 px-6 py-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-primary hover:bg-primary-50 transition-all cursor-pointer group"
                >
                  <span className="text-2xl">{service.icon}</span>
                  <span className="text-sm font-semibold text-dark group-hover:text-primary whitespace-nowrap transition-colors">
                    {service.label}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="container-main mt-10 text-center">
          <Link to="/services">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="btn-outline inline-flex items-center gap-2"
            >
              Explore All Services
              <MdArrowForward size={18} />
            </motion.button>
          </Link>
        </div>
      </section>

      {/* ── ABOUT SNAPSHOT ────────────────────────────────────────────────── */}
      <section className="section-padding bg-dark text-white overflow-hidden">
        <div className="container-main">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

            {/* Left */}
            <AnimatedSection>
              <motion.div variants={fadeUp} className="w-16 h-1 bg-primary rounded-full mb-6" />
              <motion.p variants={fadeUp} className="text-primary font-semibold text-sm uppercase tracking-widest mb-3">
                About Essence Kapital
              </motion.p>
              <motion.h2 variants={fadeUp} className="text-3xl md:text-5xl font-black leading-tight mb-6">
                Engineering that<br />
                <span className="text-primary">Stands Strong.</span>
              </motion.h2>
              <motion.p variants={fadeUp} className="text-gray-300 leading-relaxed mb-6">
                Essence Kapital is a multidisciplinary engineering and aluminum works company
                delivering durable structures, refined finishes, and reliable project execution
                for residential, commercial, and industrial developments across Ghana.
              </motion.p>
              <motion.p variants={fadeUp} className="text-gray-300 leading-relaxed mb-8">
                We combine engineering expertise, quality materials, and modern fabrication
                techniques to deliver projects that stand the test of time. Precision, safety,
                and aesthetics in every detail.
              </motion.p>

              <motion.div variants={fadeUp} className="flex gap-4">
                <Link to="/about">
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    className="bg-primary text-white px-6 py-3 rounded-xl font-semibold text-sm flex items-center gap-2"
                  >
                    Learn More
                    <MdArrowForward size={16} />
                  </motion.button>
                </Link>
                <Link to="/portfolio">
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    className="border border-white/20 text-white px-6 py-3 rounded-xl font-semibold text-sm hover:border-primary hover:text-primary transition-all"
                  >
                    Our Projects
                  </motion.button>
                </Link>
              </motion.div>
            </AnimatedSection>

            {/* Right — Why choose us */}
            <AnimatedSection className="grid grid-cols-1 gap-4">
              {whyUs.map(function (item, i) {
                return (
                  <motion.div
                    key={item}
                    variants={fadeUp}
                    className="flex items-center gap-4 bg-white/5 rounded-xl px-5 py-4 border border-white/10 hover:border-primary/50 transition-colors"
                  >
                    <MdCheckCircle size={22} className="text-primary flex-shrink-0" />
                    <span className="text-gray-200 text-sm">{item}</span>
                  </motion.div>
                )
              })}
            </AnimatedSection>

          </div>
        </div>
      </section>

      {/* ── ADS BANNER (from backend) ─────────────────────────────────────── */}
      {ads.filter(function (a) { return a.position === 'banner' }).length > 0 && (
        <section className="py-8 bg-primary-50">
          <div className="container-main">
            {ads.filter(function (a) { return a.position === 'banner' }).map(function (ad) {
              return (
                <div key={ad._id} className="bg-primary rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
                  <div>
                    <h3 className="text-white text-2xl font-black mb-2">{ad.title}</h3>
                    {ad.subtitle && <p className="text-white/80 text-sm">{ad.subtitle}</p>}
                  </div>
                  {ad.cta_text && (
                    <a href={ad.cta_link || '/contact'}>
                      <button className="bg-white text-primary px-8 py-3 rounded-xl font-bold text-sm flex-shrink-0">
                        {ad.cta_text}
                      </button>
                    </a>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* ── FEATURED PROJECTS ─────────────────────────────────────────────── */}
      {projects.length > 0 && (
        <section className="section-padding bg-gray-50">
          <div className="container-main">
            <AnimatedSection className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div>
                <motion.p variants={fadeUp} className="text-primary font-semibold text-sm uppercase tracking-widest mb-2">
                  Our Work
                </motion.p>
                <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-black text-dark">
                  Featured Projects
                </motion.h2>
              </div>
              <motion.div variants={fadeUp}>
                <Link to="/portfolio" className="text-sm text-primary font-semibold flex items-center gap-1 hover:gap-2 transition-all">
                  View All Projects <MdArrowForward size={16} />
                </Link>
              </motion.div>
            </AnimatedSection>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map(function (project, i) {
                return (
                  <motion.div
                    key={project._id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <Link to={'/portfolio/' + project.slug}>
                      <div className="group overflow-hidden rounded-2xl bg-white shadow-sm hover:shadow-xl transition-shadow duration-300">
                        <div className="relative h-56 overflow-hidden">
                          {project.thumbnail
                            ? (
                              <img
                                src={project.thumbnail}
                                alt={project.title}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                              />
                            )
                            : (
                              <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                                <span className="text-gray-400 text-sm">No image</span>
                              </div>
                            )
                          }
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                          <div className="absolute bottom-4 left-4 right-4 translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
                            <span className="text-white text-xs font-semibold flex items-center gap-1">
                              View Project <MdArrowForward size={14} />
                            </span>
                          </div>
                        </div>
                        <div className="p-5">
                          {project.category && (
                            <span className="text-xs text-primary font-semibold uppercase tracking-wide">
                              {project.category.name}
                            </span>
                          )}
                          <h3 className="font-bold text-dark mt-1 mb-1 group-hover:text-primary transition-colors">
                            {project.title}
                          </h3>
                          {project.location && (
                            <p className="text-xs text-gray-400">{project.location}</p>
                          )}
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── FEATURED PRODUCTS ─────────────────────────────────────────────── */}
      {products.length > 0 && (
        <section className="section-padding bg-white">
          <div className="container-main">
            <AnimatedSection className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div>
                <motion.p variants={fadeUp} className="text-primary font-semibold text-sm uppercase tracking-widest mb-2">
                  Shop
                </motion.p>
                <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-black text-dark">
                  Featured Products
                </motion.h2>
              </div>
              <motion.div variants={fadeUp}>
                <Link to="/shop" className="text-sm text-primary font-semibold flex items-center gap-1 hover:gap-2 transition-all">
                  Browse All Products <MdArrowForward size={16} />
                </Link>
              </motion.div>
            </AnimatedSection>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map(function (product, i) {
                return (
                  <motion.div
                    key={product._id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <Link to={'/shop/' + product.slug}>
                      <div className="group rounded-2xl border border-gray-100 overflow-hidden hover:shadow-lg hover:border-primary/20 transition-all duration-300">
                        <div className="relative h-48 overflow-hidden bg-gray-100">
                          {product.thumbnail
                            ? (
                              <img
                                src={product.thumbnail}
                                alt={product.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                            )
                            : (
                              <div className="w-full h-full flex items-center justify-center text-gray-300 text-4xl">
                                📦
                              </div>
                            )
                          }
                        </div>
                        <div className="p-4">
                          <h3 className="font-semibold text-dark text-sm mb-1 group-hover:text-primary transition-colors line-clamp-2">
                            {product.name}
                          </h3>
                          <div className="flex items-center justify-between mt-2">
                            {product.pricing?.pricing_type === 'QUOTE_ONLY'
                              ? (
                                <span className="text-xs font-semibold text-primary">Request Quote</span>
                              )
                              : (
                                <span className="text-sm font-bold text-primary">
                                  {product.pricing?.pricing_type === 'RANGE'
                                    ? formatCurrency(product.pricing.min_price) + '+'
                                    : formatCurrency(product.pricing?.base_price)
                                  }
                                </span>
                              )
                            }
                            <span className="text-xs text-gray-400">
                              {product.pricing?.unit_label || ''}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── TESTIMONIALS ──────────────────────────────────────────────────── */}
      {testimonials.length > 0 && (
        <section className="section-padding bg-gray-50">
          <div className="container-main">
            <AnimatedSection className="text-center mb-12">
              <motion.p variants={fadeUp} className="text-primary font-semibold text-sm uppercase tracking-widest mb-2">
                Client Reviews
              </motion.p>
              <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-black text-dark">
                What Our Clients Say
              </motion.h2>
            </AnimatedSection>

            <Swiper
              modules={[Autoplay, Pagination]}
              autoplay={{ delay: 4000 }}
              pagination={{ clickable: true }}
              spaceBetween={24}
              slidesPerView={1}
              breakpoints={{
                640: { slidesPerView: 2 },
                1024: { slidesPerView: 3 },
              }}
              className="pb-10"
            >
              {testimonials.map(function (t) {
                return (
                  <SwiperSlide key={t._id}>
                    <div className="bg-white rounded-2xl p-6 border border-gray-100 h-full">
                      {/* Stars */}
                      <div className="flex gap-1 mb-4">
                        {[1, 2, 3, 4, 5].map(function (star) {
                          return (
                            <span key={star} className={star <= t.rating ? 'text-primary' : 'text-gray-200'}>
                              ★
                            </span>
                          )
                        })}
                      </div>
                      <p className="text-gray-600 text-sm leading-relaxed mb-5 line-clamp-4">
                        "{t.message}"
                      </p>
                      <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                        <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
                          {t.client_name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-dark">{t.client_name}</p>
                          {t.client_title && (
                            <p className="text-xs text-gray-400">{t.client_title}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </SwiperSlide>
                )
              })}
            </Swiper>
          </div>
        </section>
      )}

      {/* ── TRACK PROJECT CTA ─────────────────────────────────────────────── */}
      <section className="py-14 bg-white border-y border-gray-100">
        <div className="container-main">
          <div className="bg-gray-50 rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <h3 className="text-2xl md:text-3xl font-black text-dark mb-2">
                Track Your Project
              </h3>
              <p className="text-gray-400 text-sm max-w-md">
                Have a project with us? Use your tracking code to check real-time progress updates, completed stages, and photos.
              </p>
            </div>
            <Link to="/track-project" className="flex-shrink-0">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                className="bg-primary text-white px-8 py-4 rounded-xl font-bold flex items-center gap-2"
              >
                Track Now
                <MdArrowForward size={18} />
              </motion.button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── CTA SECTION ───────────────────────────────────────────────────── */}
      <section className="section-padding bg-dark text-white">
        <div className="container-main text-center">
          <AnimatedSection>
            <motion.div variants={fadeUp} className="w-16 h-1 bg-primary rounded-full mx-auto mb-6" />
            <motion.h2 variants={fadeUp} className="text-3xl md:text-5xl font-black mb-4 leading-tight">
              Let's Build Something<br />
              <span className="text-primary">Exceptional Together.</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-gray-300 max-w-xl mx-auto mb-10 leading-relaxed">
              Contact Essence Kapital today for consultations, site visits, and custom quotations.
              We are ready to bring your project to life.
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-wrap gap-4 justify-center">
              <Link to="/contact">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.97 }}
                  className="bg-primary text-white px-10 py-4 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-primary/30"
                >
                  Get a Free Quote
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
              {settings.phones && settings.phones[0] && (
                <a href={'tel:' + settings.phones[0]}>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.97 }}
                    className="border-2 border-white/20 text-white px-10 py-4 rounded-xl font-bold flex items-center gap-2 hover:border-primary hover:text-primary transition-all"
                  >
                    <MdPhone size={20} />
                    Call Us Now
                  </motion.button>
                </a>
              )}
            </motion.div>
          </AnimatedSection>
        </div>
      </section>

    </>
  )
}