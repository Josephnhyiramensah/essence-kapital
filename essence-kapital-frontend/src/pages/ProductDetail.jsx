import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import SEO from '../components/ui/SEO'
import { summary, shareImage } from '../seo/pages'
import { useQuery } from '@tanstack/react-query'
import {
  MdArrowForward, MdShoppingCart, MdStar, MdWhatsapp,
  MdArrowBack, MdAdd, MdRemove,
} from 'react-icons/md'
import { shopAPI } from '../services/api'
import { useCart } from '../hooks/useCart'
import { useSettings } from '../hooks/useSettings'
import { formatCurrency } from '../utils/formatters'
import { trackViewProduct, trackAddToCart } from '../utils/analytics'
import toast from 'react-hot-toast'

export default function ProductDetail() {
  const { slug } = useParams()
  const { addItem } = useCart()
  const { settings, currency } = useSettings()
  const [qty, setQty] = useState(1)
  const [activeImage, setActiveImage] = useState(0)
  const [reviewName, setReviewName] = useState('')
  const [reviewComment, setReviewComment] = useState('')
  const [reviewRating, setReviewRating] = useState(5)
  const [submittingReview, setSubmittingReview] = useState(false)

  const { data: productData, isLoading, error } = useQuery({
    queryKey: ['product', slug],
    queryFn: async function () {
      const res = await shopAPI.getProduct(slug)
      trackViewProduct(res.data.data)
      return res.data
    },
  })

  const product = productData?.data
  const reviews = productData?.reviews || []

  const waLink = settings.whatsapp
    ? 'https://wa.me/' + settings.whatsapp +
      '?text=Hello%20Essence%20Kapital%2C%20I%20am%20interested%20in%20' +
      encodeURIComponent(product?.name || 'your product')
    : '#'

  function handleAddToCart() {
    if (!product) return
    if (product.pricing?.pricing_type === 'QUOTE_ONLY') {
      toast('Please request a quote for this product', { icon: '📋' })
      return
    }
    addItem(product, qty)
    trackAddToCart(product, qty)
  }

  async function submitReview(e) {
    e.preventDefault()
    if (!reviewName || !reviewComment) {
      toast.error('Please fill in all fields')
      return
    }
    setSubmittingReview(true)
    try {
      await shopAPI.createReview(product._id, {
        reviewer_name: reviewName,
        rating: reviewRating,
        comment: reviewComment,
      })
      toast.success('Review submitted! It will appear after approval.')
      setReviewName('')
      setReviewComment('')
      setReviewRating(5)
    } catch (err) {
      toast.error('Failed to submit review')
    } finally {
      setSubmittingReview(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 pb-16">
        <div className="container-main">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-pulse">
            <div className="h-96 bg-gray-200 rounded-3xl" />
            <div className="space-y-4">
              <div className="h-4 bg-gray-200 rounded w-1/3" />
              <div className="h-8 bg-gray-200 rounded w-3/4" />
              <div className="h-6 bg-gray-200 rounded w-1/4" />
              <div className="h-20 bg-gray-200 rounded" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="min-h-screen pt-24 pb-16 flex items-center justify-center">
        <div className="text-center">
          <div className="text-7xl mb-6">🔍</div>
          <h2 className="text-2xl font-black text-dark mb-3">Product Not Found</h2>
          <p className="text-gray-400 mb-6">This product may have been removed or is no longer available.</p>
          <Link to="/shop">
            <button className="btn-primary flex items-center gap-2 mx-auto">
              <MdArrowBack size={18} />
              Back to Shop
            </button>
          </Link>
        </div>
      </div>
    )
  }

  const images = product.images && product.images.length > 0
    ? product.images
    : product.thumbnail
    ? [product.thumbnail]
    : []

  return (
    <>
      <SEO
        title={product.name}
        description={summary(product.short_description || product.description)}
        image={shareImage(product.thumbnail || images[0])}
        path={'/shop/' + product.slug}
      />

      <div className="min-h-screen pt-24 pb-16 bg-gray-50">
        <div className="container-main">

          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-gray-400 mb-8">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <span>/</span>
            <Link to="/shop" className="hover:text-primary transition-colors">Shop</Link>
            <span>/</span>
            {product.category && (
              <>
                <span className="hover:text-primary cursor-pointer">{product.category.name}</span>
                <span>/</span>
              </>
            )}
            <span className="text-dark font-medium truncate max-w-xs">{product.name}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

            {/* ── Images ── */}
            <div>
              <div className="bg-white rounded-3xl overflow-hidden mb-4 border border-gray-100">
                {images.length > 0
                  ? (
                    <motion.img
                      key={activeImage}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      src={images[activeImage]}
                      alt={product.name}
                      className="w-full h-96 object-cover"
                    />
                  )
                  : (
                    <div className="w-full h-96 flex items-center justify-center bg-gray-100 text-7xl">
                      📦
                    </div>
                  )
                }
              </div>

              {/* Thumbnail strip */}
              {images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-1">
                  {images.map(function (img, i) {
                    return (
                      <button
                        key={i}
                        onClick={function () { setActiveImage(i) }}
                        className={'w-20 h-16 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 ' +
                          (activeImage === i ? 'border-primary' : 'border-gray-200 hover:border-gray-300')}
                      >
                        <img src={img} alt={product.name} className="w-full h-full object-cover" />
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            {/* ── Info ── */}
            <div>
              {product.category && (
                <span className="text-primary font-bold text-xs uppercase tracking-widest">
                  {product.category.name}
                </span>
              )}
              <h1 className="text-3xl font-black text-dark mt-2 mb-3 leading-tight">
                {product.name}
              </h1>

              {/* Rating */}
              {product.ratings_count > 0 && (
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map(function (s) {
                      return (
                        <MdStar
                          key={s}
                          size={18}
                          className={s <= Math.round(product.ratings_average) ? 'text-yellow-400' : 'text-gray-200'}
                        />
                      )
                    })}
                  </div>
                  <span className="text-sm text-gray-500">
                    {product.ratings_average} ({product.ratings_count} review{product.ratings_count !== 1 ? 's' : ''})
                  </span>
                </div>
              )}

              {/* Price */}
              <div className="bg-primary-50 rounded-2xl p-4 mb-6">
                {product.pricing?.pricing_type === 'QUOTE_ONLY' && (
                  <p className="text-primary font-black text-xl">Price on Request</p>
                )}
                {product.pricing?.pricing_type === 'FIXED' && (
                  <p className="text-primary font-black text-2xl">
                    {formatCurrency(product.pricing.base_price, currency)}
                    {product.pricing.unit_label && (
                      <span className="text-sm font-medium text-gray-400 ml-1">{product.pricing.unit_label}</span>
                    )}
                  </p>
                )}
                {product.pricing?.pricing_type === 'PER_SQM' && (
                  <div>
                    <p className="text-primary font-black text-2xl">
                      {formatCurrency(product.pricing.base_price, currency)}
                      <span className="text-sm font-medium text-gray-400 ml-1">per m²</span>
                    </p>
                    <p className="text-xs text-gray-400 mt-1">Final price calculated from measurements</p>
                  </div>
                )}
                {product.pricing?.pricing_type === 'PER_LENGTH' && (
                  <div>
                    <p className="text-primary font-black text-2xl">
                      {formatCurrency(product.pricing.base_price, currency)}
                      <span className="text-sm font-medium text-gray-400 ml-1">{product.pricing.unit_label || 'per length'}</span>
                    </p>
                  </div>
                )}
                {product.pricing?.pricing_type === 'RANGE' && (
                  <div>
                    <p className="text-primary font-black text-2xl">
                      {formatCurrency(product.pricing.min_price, currency)}
                      {' – '}
                      {formatCurrency(product.pricing.max_price, currency)}
                    </p>
                    {product.pricing.notes && (
                      <p className="text-xs text-gray-400 mt-1">{product.pricing.notes}</p>
                    )}
                  </div>
                )}
              </div>

              {/* Description */}
              {product.short_description && (
                <p className="text-gray-500 leading-relaxed mb-6">{product.short_description}</p>
              )}

              {/* Qty selector */}
              {product.pricing?.pricing_type !== 'QUOTE_ONLY' && (
                <div className="flex items-center gap-4 mb-6">
                  <span className="text-sm font-semibold text-dark">Quantity:</span>
                  <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                    <button
                      onClick={function () { setQty(function (q) { return Math.max(1, q - 1) }) }}
                      className="px-3 py-2.5 hover:bg-gray-100 transition-colors"
                    >
                      <MdRemove size={18} />
                    </button>
                    <span className="px-5 py-2.5 font-bold text-dark min-w-[50px] text-center border-x border-gray-200">
                      {qty}
                    </span>
                    <button
                      onClick={function () { setQty(function (q) { return q + 1 }) }}
                      className="px-3 py-2.5 hover:bg-gray-100 transition-colors"
                    >
                      <MdAdd size={18} />
                    </button>
                  </div>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex gap-3 flex-wrap mb-8">
                {product.pricing?.pricing_type === 'QUOTE_ONLY'
                  ? (
                    <Link to="/contact" className="flex-1">
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        className="btn-primary w-full flex items-center justify-center gap-2 py-4"
                      >
                        Request a Quote
                        <MdArrowForward size={18} />
                      </motion.button>
                    </Link>
                  )
                  : (
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={handleAddToCart}
                      className="flex-1 btn-primary flex items-center justify-center gap-2 py-4"
                    >
                      <MdShoppingCart size={20} />
                      Add to Cart
                    </motion.button>
                  )
                }
                <a href={waLink} target="_blank" rel="noreferrer">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="flex items-center gap-2 border-2 border-green-500 text-green-600 px-6 py-4 rounded-xl font-bold hover:bg-green-500 hover:text-white transition-all"
                  >
                    <MdWhatsapp size={22} />
                    WhatsApp
                  </motion.button>
                </a>
              </div>

              {/* Tags */}
              {product.tags && product.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {product.tags.map(function (tag) {
                    return (
                      <span key={tag} className="bg-gray-100 text-gray-500 text-xs px-3 py-1 rounded-full">
                        {tag}
                      </span>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* ── Full Description + Reviews ── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mt-16">

            {/* Description */}
            <div className="lg:col-span-2">
              {product.description && (
                <div className="bg-white rounded-3xl p-8 border border-gray-100 mb-8">
                  <h3 className="text-xl font-black text-dark mb-4">Product Description</h3>
                  <p className="text-gray-500 leading-relaxed whitespace-pre-wrap">{product.description}</p>
                </div>
              )}

              {/* Reviews */}
              <div className="bg-white rounded-3xl p-8 border border-gray-100">
                <h3 className="text-xl font-black text-dark mb-6">
                  Customer Reviews
                  {reviews.length > 0 && (
                    <span className="ml-2 text-sm font-normal text-gray-400">({reviews.length})</span>
                  )}
                </h3>

                {reviews.length === 0
                  ? (
                    <p className="text-gray-400 text-sm mb-8">No reviews yet. Be the first to review this product.</p>
                  )
                  : (
                    <div className="space-y-5 mb-8">
                      {reviews.map(function (review) {
                        return (
                          <div key={review._id} className="border-b border-gray-100 pb-5 last:border-0">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <p className="font-bold text-dark text-sm">{review.reviewer_name}</p>
                                <div className="flex mt-1">
                                  {[1, 2, 3, 4, 5].map(function (s) {
                                    return (
                                      <MdStar
                                        key={s}
                                        size={14}
                                        className={s <= review.rating ? 'text-yellow-400' : 'text-gray-200'}
                                      />
                                    )
                                  })}
                                </div>
                              </div>
                            </div>
                            {review.comment && (
                              <p className="text-gray-500 text-sm leading-relaxed">{review.comment}</p>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )
                }

                {/* Write a review */}
                <div className="border-t border-gray-100 pt-6">
                  <h4 className="font-bold text-dark mb-4">Write a Review</h4>
                  <form onSubmit={submitReview} className="space-y-4">
                    <input
                      value={reviewName}
                      onChange={function (e) { setReviewName(e.target.value) }}
                      placeholder="Your name"
                      className="input-field"
                    />
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map(function (s) {
                        return (
                          <button
                            key={s}
                            type="button"
                            onClick={function () { setReviewRating(s) }}
                          >
                            <MdStar
                              size={28}
                              className={s <= reviewRating ? 'text-yellow-400' : 'text-gray-200'}
                            />
                          </button>
                        )
                      })}
                    </div>
                    <textarea
                      value={reviewComment}
                      onChange={function (e) { setReviewComment(e.target.value) }}
                      placeholder="Share your experience with this product..."
                      rows={4}
                      className="input-field resize-none"
                    />
                    <motion.button
                      type="submit"
                      disabled={submittingReview}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="btn-primary flex items-center gap-2"
                    >
                      {submittingReview ? 'Submitting...' : 'Submit Review'}
                    </motion.button>
                  </form>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-5">
              <div className="bg-dark text-white rounded-3xl p-6">
                <h4 className="font-bold mb-4 flex items-center gap-2">
                  <MdWhatsapp size={20} className="text-green-400" />
                  Need Help?
                </h4>
                <p className="text-gray-300 text-sm leading-relaxed mb-5">
                  Not sure about dimensions or installation? Chat with our team on WhatsApp.
                </p>
                <a href={waLink} target="_blank" rel="noreferrer">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    className="w-full bg-green-500 text-white py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2"
                  >
                    <MdWhatsapp size={18} />
                    Chat Now
                  </motion.button>
                </a>
              </div>

              <div className="bg-primary-50 rounded-3xl p-6 border border-primary/10">
                <h4 className="font-bold text-dark mb-3">Need Custom Size?</h4>
                <p className="text-gray-500 text-sm mb-4 leading-relaxed">
                  We fabricate custom sizes for all our aluminum products.
                </p>
                <Link to="/contact">
                  <button className="w-full btn-primary text-sm py-2.5">
                    Request Custom Quote
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}