import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import {
  MdShoppingCart, MdDelete, MdAdd, MdRemove,
  MdLocalOffer, MdArrowForward, MdArrowBack, MdClose,
} from 'react-icons/md'
import { useCart } from '../hooks/useCart'
import { useSettings } from '../hooks/useSettings'
import { promosAPI } from '../services/api'
import { formatCurrency } from '../utils/formatters'
import toast from 'react-hot-toast'

export default function Cart() {
  const navigate = useNavigate()
  const {
    items, itemCount, subtotal,
    promoCode, promoDiscount, total,
    removeItem, updateQty, clearCart,
    applyPromo, removePromo,
  } = useCart()
  const { settings, currency, deliveryFee, freeDeliveryThreshold } = useSettings()

  const [promoInput, setPromoInput] = useState('')
  const [validatingPromo, setValidatingPromo] = useState(false)

  const finalDelivery = subtotal >= (freeDeliveryThreshold || 0) ? 0 : (deliveryFee || 0)
  const grandTotal = (total || subtotal) + finalDelivery

  async function handleApplyPromo() {
    if (!promoInput.trim()) {
      toast.error('Enter a promo code')
      return
    }
    setValidatingPromo(true)
    try {
      const res = await promosAPI.validate(promoInput.trim().toUpperCase())
      const promo = res.data.data
      let discount = 0
      if (promo.discount_type === 'PERCENTAGE') {
        discount = (subtotal * promo.discount_value) / 100
      } else {
        discount = promo.discount_value
      }
      applyPromo(promo.code, discount)
      setPromoInput('')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid promo code')
    } finally {
      setValidatingPromo(false)
    }
  }

  function handleCheckout() {
    if (items.length === 0) {
      toast.error('Your cart is empty')
      return
    }
    navigate('/checkout')
  }

  return (
    <>
      <Helmet>
        <title>{'Shopping Cart — Essence Kapital'}</title>
        <meta name="description" content="Review your items and proceed to checkout" />
      </Helmet>

      <div className="min-h-screen pt-20 pb-16 bg-gray-50">
        <div className="container-main">

          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-gray-400 mb-6">
            <Link to="/" className="hover:text-primary">Home</Link>
            <span>/</span>
            <Link to="/shop" className="hover:text-primary">Shop</Link>
            <span>/</span>
            <span className="text-dark font-medium">Cart</span>
          </div>

          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-black text-dark flex items-center gap-3">
                <MdShoppingCart size={28} className="text-primary" />
                Your Cart
              </h1>
              <p className="text-gray-400 text-sm mt-1">
                {itemCount} {itemCount === 1 ? 'item' : 'items'}
              </p>
            </div>
            <Link to="/shop">
              <button className="btn-outline flex items-center gap-2 text-sm">
                <MdArrowBack size={16} />
                Continue Shopping
              </button>
            </Link>
          </div>

          {/* Empty state */}
          {items.length === 0
            ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl py-20 px-6 text-center border border-gray-100"
              >
                <div className="text-7xl mb-5">🛒</div>
                <h2 className="text-2xl font-black text-dark mb-3">Your cart is empty</h2>
                <p className="text-gray-400 mb-8 max-w-md mx-auto">
                  Browse our products and add items to your cart.
                </p>
                <Link to="/shop">
                  <button className="btn-primary flex items-center gap-2 mx-auto">
                    Start Shopping
                    <MdArrowForward size={18} />
                  </button>
                </Link>
              </motion.div>
            )
            : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Items list */}
                <div className="lg:col-span-2 space-y-3">
                  <AnimatePresence>
                    {items.map(function (item) {
                      return (
                        <motion.div
                          key={item._id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: -50 }}
                          className="bg-white rounded-2xl p-4 border border-gray-100 flex gap-4"
                        >
                          {/* Image */}
                          <div className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                            {item.thumbnail
                              ? <img src={item.thumbnail} alt={item.name} className="w-full h-full object-cover" />
                              : <div className="w-full h-full flex items-center justify-center text-2xl">📦</div>
                            }
                          </div>

                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <Link to={'/shop/' + (item.slug || item._id)}>
                                  <h3 className="font-bold text-dark text-sm truncate hover:text-primary transition-colors">
                                    {item.name}
                                  </h3>
                                </Link>
                                {item.measured_value && (
                                  <p className="text-xs text-gray-400 mt-0.5">
                                    Measurement: {item.measured_value}
                                  </p>
                                )}
                                <p className="text-primary font-black text-sm mt-1">
                                  {formatCurrency(item.unit_price, currency)}
                                  {item.pricing?.unit_label && (
                                    <span className="text-xs text-gray-400 font-normal ml-1">
                                      {item.pricing.unit_label}
                                    </span>
                                  )}
                                </p>
                              </div>

                              <button
                                onClick={function () { removeItem(item._id) }}
                                className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
                                title="Remove"
                              >
                                <MdDelete size={18} />
                              </button>
                            </div>

                            {/* Quantity controls */}
                            <div className="flex items-center justify-between mt-3">
                              <div className="flex items-center bg-gray-50 rounded-xl">
                                <button
                                  onClick={function () { updateQty(item._id, item.qty - 1) }}
                                  className="p-1.5 hover:bg-gray-200 rounded-lg transition-colors"
                                >
                                  <MdRemove size={14} />
                                </button>
                                <span className="px-3 text-sm font-bold text-dark min-w-[2rem] text-center">
                                  {item.qty}
                                </span>
                                <button
                                  onClick={function () { updateQty(item._id, item.qty + 1) }}
                                  className="p-1.5 hover:bg-gray-200 rounded-lg transition-colors"
                                >
                                  <MdAdd size={14} />
                                </button>
                              </div>

                              <p className="font-black text-dark text-sm">
                                {formatCurrency(item.unit_price * item.qty, currency)}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )
                    })}
                  </AnimatePresence>

                  {items.length > 0 && (
                    <div className="text-right pt-2">
                      <button
                        onClick={function () {
                          if (window.confirm('Clear all items from cart?')) clearCart()
                        }}
                        className="text-xs text-gray-400 hover:text-red-500 transition-colors"
                      >
                        Clear Cart
                      </button>
                    </div>
                  )}
                </div>

                {/* Summary */}
                <div className="lg:col-span-1">
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-white rounded-2xl p-6 border border-gray-100 sticky top-24"
                  >
                    <h3 className="font-black text-dark mb-4">Order Summary</h3>

                    {/* Promo */}
                    <div className="mb-4">
                      <p className="text-xs font-semibold text-gray-700 mb-1.5">Promo Code</p>
                      {promoCode
                        ? (
                          <div className="bg-green-50 border border-green-200 rounded-xl p-3 flex items-center justify-between">
                            <div>
                              <p className="text-xs text-green-700 font-bold flex items-center gap-1">
                                <MdLocalOffer size={12} />
                                {promoCode}
                              </p>
                              <p className="text-xs text-green-600 mt-0.5">
                                -{formatCurrency(promoDiscount, currency)} applied
                              </p>
                            </div>
                            <button
                              onClick={removePromo}
                              className="p-1 text-green-700 hover:bg-green-100 rounded-lg"
                            >
                              <MdClose size={16} />
                            </button>
                          </div>
                        )
                        : (
                          <div className="flex gap-2">
                            <input
                              value={promoInput}
                              onChange={function (e) { setPromoInput(e.target.value) }}
                              placeholder="Enter code"
                              className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                            />
                            <button
                              onClick={handleApplyPromo}
                              disabled={validatingPromo}
                              className="px-4 bg-dark text-white rounded-xl text-xs font-bold hover:bg-dark/90 transition-colors disabled:opacity-50"
                            >
                              {validatingPromo ? '...' : 'Apply'}
                            </button>
                          </div>
                        )
                      }
                    </div>

                    {/* Totals */}
                    <div className="space-y-2 py-4 border-y border-gray-100">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Subtotal</span>
                        <span className="font-semibold text-dark">{formatCurrency(subtotal, currency)}</span>
                      </div>

                      {promoDiscount > 0 && (
                        <div className="flex justify-between text-sm">
                          <span className="text-green-600">Promo discount</span>
                          <span className="font-semibold text-green-600">
                            -{formatCurrency(promoDiscount, currency)}
                          </span>
                        </div>
                      )}

                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Delivery</span>
                        <span className={'font-semibold ' + (finalDelivery === 0 ? 'text-green-600' : 'text-dark')}>
                          {finalDelivery === 0 ? 'FREE' : formatCurrency(finalDelivery, currency)}
                        </span>
                      </div>

                      {freeDeliveryThreshold > 0 && subtotal < freeDeliveryThreshold && (
                        <p className="text-xs text-primary leading-relaxed pt-1">
                          🚚 Add {formatCurrency(freeDeliveryThreshold - subtotal, currency)} more for FREE delivery!
                        </p>
                      )}
                    </div>

                    {/* Grand total */}
                    <div className="flex justify-between items-center py-4">
                      <span className="font-bold text-dark">Total</span>
                      <div className="text-right">
                        <p className="text-2xl font-black text-primary">
                          {formatCurrency(grandTotal, currency)}
                        </p>
                        <p className="text-xs text-gray-400">incl. {currency}</p>
                      </div>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleCheckout}
                      className="btn-primary w-full py-3.5 flex items-center justify-center gap-2 text-base"
                    >
                      Proceed to Checkout
                      <MdArrowForward size={18} />
                    </motion.button>

                    <p className="text-xs text-gray-400 text-center mt-3 leading-relaxed">
                      🔒 Secure checkout · Pay on delivery available
                    </p>
                  </motion.div>
                </div>
              </div>
            )
          }
        </div>
      </div>
    </>
  )
}