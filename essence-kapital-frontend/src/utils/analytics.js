export function trackGA4Event(eventName, params) {
  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params || {})
    }
  } catch (e) {}
}

export function trackMetaEvent(eventName, params) {
  try {
    if (typeof window.fbq === 'function') {
      window.fbq('track', eventName, params || {})
    }
  } catch (e) {}
}

export function trackTikTokEvent(eventName, params) {
  try {
    if (typeof window.ttq !== 'undefined') {
      window.ttq.track(eventName, params || {})
    }
  } catch (e) {}
}

export function trackViewProduct(product) {
  trackGA4Event('view_item', { currency: 'GHS', items: [{ item_id: product._id, item_name: product.name }] })
  trackMetaEvent('ViewContent', { content_name: product.name, content_ids: [product._id] })
  trackTikTokEvent('ViewContent', { content_name: product.name, content_id: product._id })
}

export function trackAddToCart(product, qty) {
  const quantity = qty || 1
  const value = (product.pricing?.base_price || 0) * quantity
  trackGA4Event('add_to_cart', { currency: 'GHS', value, items: [{ item_id: product._id, item_name: product.name, quantity }] })
  trackMetaEvent('AddToCart', { content_name: product.name, value, currency: 'GHS' })
  trackTikTokEvent('AddToCart', { content_name: product.name, value, currency: 'GHS' })
}

export function trackPurchase(order) {
  trackGA4Event('purchase', { transaction_id: order.order_number, value: order.total, currency: 'GHS' })
  trackMetaEvent('Purchase', { value: order.total, currency: 'GHS' })
  trackTikTokEvent('CompletePayment', { value: order.total, currency: 'GHS' })
}

export function trackQuoteSubmit() {
  trackGA4Event('generate_lead', { method: 'quote_form' })
  trackMetaEvent('Lead')
  trackTikTokEvent('SubmitForm')
}

export function trackContactSubmit() {
  trackGA4Event('generate_lead', { method: 'contact_form' })
  trackMetaEvent('Contact')
}