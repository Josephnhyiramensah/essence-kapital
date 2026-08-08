import AutoCarousel from '../components/ui/AutoCarousel'
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import SEO from '../components/ui/SEO'
import {
  MdSearch, MdShoppingCart, MdArrowForward, MdStar,
  MdInventory, MdLocalShipping, MdSell, MdPlayCircle,
} from 'react-icons/md'
import { shopAPI } from '../services/api'
import { useCart } from '../hooks/useCart'
import { formatCurrency } from '../utils/formatters'

// Pre-computed hero background images (from your Cloudinary)
const HERO_IMAGES = [
  'https://res.cloudinary.com/dgttawbta/image/upload/v1777040521/complete_prj_2_wssnju.jpg',
  'https://res.cloudinary.com/dgttawbta/image/upload/v1777311128/logo_t0wbno.jpg',
]

// Pre-compute particles once
const STAR_PARTICLES = Array.from({ length: 30 }, function (_, i) {
  return {
    id: i,
    left: Math.random() * 100 + '%',
    top: Math.random() * 100 + '%',
    duration: 2 + Math.random() * 3,
    delay: Math.random() * 5,
    size: Math.random() > 0.5 ? 1 : 2,
  }
})

const SPOTLIGHTS = Array.from({ length: 3 }, function (_, i) {
  return {
    id: i,
    left: 20 + i * 30 + '%',
    delay: i * 0.4,
  }
})

function ProductCard({ product, onAddToCart }) {
  const isQuoteOnly = product.pricing?.pricing_type === 'QUOTE_ONLY'
  const isRange = product.pricing?.pricing_type === 'RANGE'
  const hasVideo = product.videos && product.videos.length > 0
  const [imageLoaded, setImageLoaded] = useState(false)

  function priceLabel() {
    if (isQuoteOnly) return 'Request Quote'
    if (isRange) {
      return formatCurrency(product.pricing.min_price) + ' – ' + formatCurrency(product.pricing.max_price)
    }
    return formatCurrency(product.pricing?.base_price || 0)
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 40, scale: 0.9, rotateX: -10 },
        visible: {
          opacity: 1, y: 0, scale: 1, rotateX: 0,
          transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] },
        },
      }}
      whileHover={{ y: -8, transition: { duration: 0.3 } }}
      style={{ perspective: 1000 }}
      className="bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-2xl hover:shadow-primary/15 transition-all group relative"
    >
      {/* Shimmer border on hover */}
      <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-10">
        <div className="absolute inset-0 rounded-2xl" style={{
          background: 'linear-gradient(135deg, transparent 30%, rgba(255,85,0,0.3) 50%, transparent 70%)',
          backgroundSize: '200% 200%',
          animation: 'shimmer 2s ease-in-out infinite',
        }} />
      </div>

      <Link to={'/shop/' + (product.slug || product._id)}>
        <div className="relative h-52 overflow-hidden">
          <AutoCarousel
            images={product.images || (product.thumbnail ? [product.thumbnail] : [])}
            videos={product.videos || []}
            interval={3500}
            className="w-full h-full"
            fallbackIcon="📦"
          />

          {/* Top badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-30 pointer-events-none">
            {product.is_featured && (
              <motion.span
                initial={{ x: -100, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 1, type: 'spring' }}
                className="bg-yellow-400 text-white text-xs font-black px-2.5 py-1 rounded-full flex items-center gap-1 shadow-lg"
              >
                <MdStar size={12} />
                Featured
              </motion.span>
            )}
            {product.is_new && (
              <motion.span
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 1.1, type: 'spring', stiffness: 300 }}
                className="bg-green-500 text-white text-xs font-black px-2.5 py-1 rounded-full shadow-lg"
              >
                NEW
              </motion.span>
            )}
          </div>

          {product.stock !== undefined && product.stock <= 5 && product.stock > 0 && (
            <div className="absolute bottom-12 left-3 z-30 bg-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded-full animate-pulse pointer-events-none">
              Only {product.stock} left!
            </div>
          )}

          {product.stock === 0 && (
            <div className="absolute inset-0 z-30 bg-black/60 flex items-center justify-center">
              <span className="bg-red-500 text-white px-4 py-2 rounded-full font-black text-sm">
                Out of Stock
              </span>
            </div>
          )}

          {/* Hover overlay */}
          <div className="absolute inset-0 z-20 bg-gradient-to-t from-dark/85 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end justify-center pb-12 pointer-events-none">
            <motion.span
              initial={{ y: 20, opacity: 0 }}
              whileHover={{ y: 0, opacity: 1 }}
              className="bg-white text-dark px-3 py-1.5 rounded-full font-bold text-xs flex items-center gap-1.5 shadow-xl"
            >
              View Details
              <motion.div animate={{ x: [0, 4, 0] }} transition={{ duration: 1, repeat: Infinity }}>
                <MdArrowForward size={14} />
              </motion.div>
            </motion.span>
          </div>
        </div>
      </Link>

      <div className="p-4 relative">
        {product.category?.name && (
          <p className="text-xs text-primary font-bold uppercase tracking-wide mb-1">
            {product.category.name}
          </p>
        )}
        <Link to={'/shop/' + (product.slug || product._id)}>
          <h3 className="font-black text-dark text-base mb-1 line-clamp-1 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>
        {product.short_description && (
          <p className="text-xs text-gray-400 line-clamp-2 mb-3 leading-relaxed">
            {product.short_description}
          </p>
        )}

        <div className="flex items-center justify-between gap-2 mt-3">
          <div className="flex-1 min-w-0">
            <p className="text-primary font-black text-lg leading-none truncate">{priceLabel()}</p>
            {product.pricing?.unit_label && !isQuoteOnly && (
              <p className="text-xs text-gray-400 mt-0.5 truncate">{product.pricing.unit_label}</p>
            )}
          </div>

          {isQuoteOnly
            ? (
              <Link to="/contact" className="flex-shrink-0">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="text-xs font-bold text-primary border-2 border-primary px-3 py-2 rounded-lg hover:bg-primary hover:text-white transition-colors"
                >
                  Quote
                </motion.button>
              </Link>
            )
            : (
              <motion.button
                whileHover={{ scale: 1.1, rotate: -8 }}
                whileTap={{ scale: 0.9 }}
                onClick={function () { onAddToCart(product) }}
                disabled={product.stock === 0}
                className="bg-primary text-white p-2.5 rounded-xl hover:bg-primary/90 transition-colors flex-shrink-0 disabled:opacity-50 shadow-lg shadow-primary/20"
                title="Add to cart"
              >
                <MdShoppingCart size={18} />
              </motion.button>
            )
          }
        </div>
      </div>
    </motion.div>
  )
}

export default function Shop() {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [sortBy, setSortBy] = useState('newest')
  const [curtainsOpen, setCurtainsOpen] = useState(false)
  const [heroImageIndex, setHeroImageIndex] = useState(0)
  const { addItem } = useCart()
  const { scrollY } = useScroll()
  const heroY = useTransform(scrollY, [0, 500], [0, 150])
  const heroScale = useTransform(scrollY, [0, 500], [1, 1.15])
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0.3])

  // Open the curtains after a brief delay
  useEffect(function () {
    const t = setTimeout(function () { setCurtainsOpen(true) }, 400)
    return function () { clearTimeout(t) }
  }, [])

  // Rotate hero image every 8 seconds
  useEffect(function () {
    const interval = setInterval(function () {
      setHeroImageIndex(function (i) { return (i + 1) % HERO_IMAGES.length })
    }, 8000)
    return function () { clearInterval(interval) }
  }, [])

  const { data: catsData } = useQuery({
    queryKey: ['shop-categories-public'],
    queryFn: async function () {
      const res = await shopAPI.getCategories()
      return res.data.data
    },
  })

  const { data: productsData, isLoading } = useQuery({
    queryKey: ['shop-products-public', activeCategory, sortBy, search],
    queryFn: async function () {
      const params = { limit: 50, sort: sortBy, page: 1 }
      if (activeCategory !== 'all') params.category = activeCategory
      if (search) params.search = search
      const res = await shopAPI.getProducts(params)
      return res.data.data
    },
  })

  const categories = catsData || []
  const products = productsData || []

  function handleAddToCart(item) {
    addItem(item, 1)
  }

  return (
    <>
      <SEO
        title="Shop"
        description="Browse aluminum products, building materials, AC units and more from Essence Kapital."
        path="/shop"
      />

      {/* ═══════════ HERO with OPENING CURTAINS ═══════════ */}
      <section className="relative h-[70vh] min-h-[500px] bg-dark overflow-hidden">

        {/* Background Image Carousel — cross-fade between images */}
        <AnimatePresence mode="wait">
          <motion.div
            key={heroImageIndex}
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 2 }}
            className="absolute inset-0"
          >
            <motion.div
              style={{ y: heroY, scale: heroScale, opacity: heroOpacity }}
              className="absolute inset-0"
            >
              <img
                src={HERO_IMAGES[heroImageIndex]}
                alt=""
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-dark via-dark/65 to-dark/35" />
              <div className="absolute inset-0 bg-gradient-to-t from-dark via-transparent to-transparent" />
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {/* ═══ THE CURTAINS — opening from middle ═══ */}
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
          {/* Curtain fabric texture — vertical lines */}
          <div className="absolute inset-0 opacity-30" style={{
            backgroundImage: 'repeating-linear-gradient(90deg, rgba(0,0,0,0.4) 0px, transparent 8px, rgba(0,0,0,0.2) 16px, transparent 24px)',
          }} />

          {/* Golden rope edge on right side of left curtain */}
          <div className="absolute top-0 right-0 w-1 h-full bg-gradient-to-b from-yellow-600 via-yellow-400 to-yellow-600 shadow-lg" />

          {/* Tassels */}
          <div className="absolute top-1/2 right-2 -translate-y-1/2">
            <div className="w-2 h-12 bg-yellow-500 rounded-b-full shadow-md" />
            <div className="w-3 h-3 bg-yellow-400 rounded-full -mt-1 ml-[-2px]" />
          </div>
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
          {/* Vertical fabric texture */}
          <div className="absolute inset-0 opacity-30" style={{
            backgroundImage: 'repeating-linear-gradient(90deg, rgba(0,0,0,0.4) 0px, transparent 8px, rgba(0,0,0,0.2) 16px, transparent 24px)',
          }} />

          {/* Golden rope on left side */}
          <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-yellow-600 via-yellow-400 to-yellow-600 shadow-lg" />

          {/* Tassels */}
          <div className="absolute top-1/2 left-2 -translate-y-1/2">
            <div className="w-2 h-12 bg-yellow-500 rounded-b-full shadow-md" />
            <div className="w-3 h-3 bg-yellow-400 rounded-full -mt-1 ml-[-2px]" />
          </div>
        </motion.div>

        {/* Theatre top valance (decorative top piece) */}
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1, delay: 0.1 }}
          className="absolute top-0 left-0 right-0 h-12 z-50"
        >
          {/* Scalloped bottom edge */}
          <div className="absolute bottom-0 left-0 right-0 h-3" style={{
            backgroundImage: 'radial-gradient(circle at 20px 0, #FF5500 8px, transparent 8px)',
            backgroundSize: '40px 12px',
            backgroundRepeat: 'repeat-x',
            backgroundPosition: 'bottom',
          }} />
        </motion.div>

        {/* Stage spotlights coming down from valance */}
        {curtainsOpen && SPOTLIGHTS.map(function (light) {
          return (
            <motion.div
              key={'light-' + light.id}
              initial={{ opacity: 0, scaleY: 0 }}
              animate={{ opacity: 0.4, scaleY: 1 }}
              transition={{ delay: 2 + light.delay, duration: 0.8 }}
              className="absolute top-12 w-32 h-full z-20 pointer-events-none"
              style={{
                left: light.left,
                background: 'linear-gradient(180deg, rgba(255,255,255,0.15) 0%, transparent 100%)',
                filter: 'blur(8px)',
                transformOrigin: 'top',
              }}
            />
          )
        })}

        {/* Twinkling particles (after curtains open) */}
        {curtainsOpen && STAR_PARTICLES.map(function (star) {
          return (
            <motion.div
              key={'star-' + star.id}
              className="absolute rounded-full bg-primary z-20"
              style={{
                left: star.left,
                top: star.top,
                width: star.size === 2 ? '3px' : '2px',
                height: star.size === 2 ? '3px' : '2px',
              }}
              animate={{
                opacity: [0, 1, 0],
                scale: [0, 1.5, 0],
              }}
              transition={{
                duration: star.duration,
                delay: 2 + star.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          )
        })}

        {/* HERO TEXT — appears after curtains open */}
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
                variants={{
                  hidden: { width: 0 },
                  visible: { width: 80, transition: { duration: 0.8 } },
                }}
                className="h-1 bg-primary rounded-full mb-6"
              />

              <motion.div
                variants={{
                  hidden: { opacity: 0, x: -30 },
                  visible: { opacity: 1, x: 0, transition: { duration: 0.6 } },
                }}
                className="inline-flex items-center gap-2 bg-primary/20 backdrop-blur-sm border border-primary/40 rounded-full px-4 py-1.5 mb-4"
              >
                <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                <p className="text-primary font-bold text-xs uppercase tracking-widest">
                  Our Market Place
                </p>
              </motion.div>

              <motion.h1
                variants={{
                  hidden: { opacity: 0, y: 40 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] } },
                }}
                className="text-5xl md:text-7xl font-black text-white leading-[0.95] mb-4"
              >
                Welcome to EK{' '}
                <motion.span
                  className="text-primary inline-block"
                  animate={{
                    textShadow: [
                      '0 0 30px rgba(255, 85, 0, 0.3)',
                      '0 0 60px rgba(255, 85, 0, 0.8)',
                      '0 0 30px rgba(255, 85, 0, 0.3)',
                    ],
                  }}
                  transition={{ duration: 2.5, repeat: Infinity }}
                >
                  Mall
                </motion.span>
              </motion.h1>

              <motion.p
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
                }}
                className="text-gray-200 text-lg md:text-xl max-w-2xl leading-relaxed mb-6"
              >
                Aluminum products, AC units, and building materials —
                <br className="hidden md:block" />
                all engineered for excellence.
              </motion.p>

              <motion.div
                variants={{
                  hidden: { opacity: 0, scale: 0 },
                  visible: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 200 } },
                }}
                className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-md border border-white/30 rounded-full px-5 py-2.5"
              >
                <MdInventory size={18} className="text-primary" />
                <span className="text-white font-semibold">
                  {isLoading ? 'Loading...' : products.length + ' products available'}
                </span>
                <span className="text-white/40">|</span>
                <span className="text-white/70 text-sm">{categories.length} categories</span>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Bottom gradient fade */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-gray-50 to-transparent z-30 pointer-events-none" />
      </section>

      {/* ═══════════ FILTERS BAR ═══════════ */}
      <motion.section
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 2.5, duration: 0.5 }}
        className="sticky top-16 z-30 bg-white border-b border-gray-100 shadow-sm"
      >
        <div className="container-main py-4">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
            <div className="relative flex-1">
              <MdSearch size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={function (e) { setSearch(e.target.value) }}
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <select
              value={sortBy}
              onChange={function (e) { setSortBy(e.target.value) }}
              className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="newest">Newest</option>
              <option value="price_low">Price: Low to High</option>
              <option value="price_high">Price: High to Low</option>
              <option value="featured">Featured First</option>
            </select>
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
            {categories.map(function (cat, i) {
              return (
                <motion.button
                  key={cat._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 2.6 + i * 0.04 }}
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
      </motion.section>

      {/* ═══════════ PRODUCTS GRID ═══════════ */}
      <section className="section-padding bg-gradient-to-br from-gray-50 via-white to-gray-50 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle, #FF5500 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }} />
        </div>

        <div className="container-main relative">
          {isLoading
            ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {[1, 2, 3, 4, 5, 6, 7, 8].map(function (i) {
                  return (
                    <motion.div
                      key={i}
                      animate={{ opacity: [0.4, 0.7, 0.4] }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.1 }}
                      className="bg-white rounded-2xl h-72 border border-gray-100"
                    />
                  )
                })}
              </div>
            )
            : products.length === 0
            ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-24"
              >
                <motion.div
                  animate={{ rotate: [0, -10, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                  className="text-6xl mb-4 inline-block"
                >
                  📦
                </motion.div>
                <h3 className="text-2xl font-black text-dark mb-2">No Products Found</h3>
                <p className="text-gray-400 max-w-md mx-auto mb-6">
                  {search || activeCategory !== 'all'
                    ? 'Try adjusting your search or filters.'
                    : 'Products coming soon. Contact us for inquiries.'
                  }
                </p>
                <Link to="/contact">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="btn-primary inline-flex items-center gap-2"
                  >
                    Get a Quote
                    <MdArrowForward size={18} />
                  </motion.button>
                </Link>
              </motion.div>
            )
            : (
              <motion.div
                key={activeCategory + sortBy + search}
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: {},
                  visible: { transition: { staggerChildren: 0.07 } },
                }}
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"
              >
                {products.map(function (item) {
                  return (
                    <ProductCard
                      key={item._id}
                      product={item}
                      onAddToCart={handleAddToCart}
                    />
                  )
                })}
              </motion.div>
            )
          }
        </div>
      </section>

      {/* ═══════════ BOTTOM CTA ═══════════ */}
      <section className="py-16 bg-white">
        <div className="container-main">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-dark rounded-3xl p-10 text-center relative overflow-hidden"
          >
            <div className="absolute inset-0 opacity-10">
              <motion.div
                animate={{ backgroundPosition: ['0% 0%', '100% 100%'] }}
                transition={{ duration: 20, repeat: Infinity, repeatType: 'reverse' }}
                className="absolute inset-0"
                style={{
                  backgroundImage: 'radial-gradient(circle, #FF5500 2px, transparent 2px)',
                  backgroundSize: '30px 30px',
                }}
              />
            </div>
            <motion.div
              initial={{ height: 0 }}
              whileInView={{ height: '100%' }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="absolute left-0 top-0 w-1.5 bg-primary"
            />
            <div className="relative">
              <h3 className="text-2xl md:text-3xl font-black text-white mb-3">
                Need a <span className="text-primary">Custom Quote</span>?
              </h3>
              <p className="text-gray-400 mb-6 max-w-md mx-auto">
                For aluminum windows, pergolas and large projects, we provide personalized quotes after a site visit.
              </p>
              <Link to="/contact">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="btn-primary inline-flex items-center gap-2 shadow-xl shadow-primary/30"
                >
                  Request a Quote
                  <motion.div animate={{ x: [0, 5, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
                    <MdArrowForward size={18} />
                  </motion.div>
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <style>{`
        @keyframes shimmer {
          0% { background-position: 0% 0%; }
          50% { background-position: 100% 100%; }
          100% { background-position: 0% 0%; }
        }
      `}</style>
    </>
  )
}