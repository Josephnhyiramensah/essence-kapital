import { createContext, useContext, useState, useEffect } from 'react'
import toast from 'react-hot-toast'

export const CartContext = createContext(null)

 export function useCart() {
   return useContext(CartContext)
  }

export function CartProvider({ children }) {
  const [items, setItems] = useState(function () {
    try {
      const saved = localStorage.getItem('ek_cart')
      return saved ? JSON.parse(saved) : []
    } catch { return [] }
  })
  const [promoCode, setPromoCode] = useState(null)
  const [promoDiscount, setPromoDiscount] = useState(0)

  useEffect(function () {
    localStorage.setItem('ek_cart', JSON.stringify(items))
  }, [items])

  function addItem(product, qty, measuredValue) {
    const quantity = qty || 1
    setItems(function (prev) {
      const existing = prev.find(function (i) { return i._id === product._id })
      if (existing) {
        toast.success('Cart updated')
        return prev.map(function (i) {
          return i._id === product._id ? { ...i, qty: i.qty + quantity } : i
        })
      }
      toast.success(product.name + ' added to cart')
      return [...prev, {
        _id: product._id,
        name: product.name,
        thumbnail: product.thumbnail,
        pricing: product.pricing,
        qty: quantity,
        measured_value: measuredValue || null,
        unit_price: product.pricing?.base_price || 0,
      }]
    })
  }

  function removeItem(productId) {
    setItems(function (prev) { return prev.filter(function (i) { return i._id !== productId }) })
    toast.success('Item removed')
  }

  function updateQty(productId, qty) {
    if (qty < 1) { removeItem(productId); return }
    setItems(function (prev) {
      return prev.map(function (i) { return i._id === productId ? { ...i, qty } : i })
    })
  }

  function clearCart() {
    setItems([])
    setPromoCode(null)
    setPromoDiscount(0)
    localStorage.removeItem('ek_cart')
  }

  function applyPromo(code, discount) {
    setPromoCode(code)
    setPromoDiscount(discount)
    toast.success('Promo applied! Saved GHS ' + discount)
  }

  function removePromo() { setPromoCode(null); setPromoDiscount(0) }

  const subtotal = items.reduce(function (sum, item) { return sum + (item.unit_price * item.qty) }, 0)
  const itemCount = items.reduce(function (sum, item) { return sum + item.qty }, 0)

  return (
    <CartContext.Provider value={{
      items, itemCount, subtotal, promoCode, promoDiscount,
      total: subtotal - promoDiscount,
      addItem, removeItem, updateQty, clearCart, applyPromo, removePromo,
    }}>
      {children}
    </CartContext.Provider>
  )
}