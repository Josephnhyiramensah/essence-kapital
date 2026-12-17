// Loads the analytics and advertising tags whose IDs are set in
// Admin → Settings → Analytics, and only after the visitor has accepted
// cookies in the cookie banner. Each tag loads once per visit.

const CONSENT_KEY = 'ek_cookie_consent'
export const CONSENT_EVENT = 'ek:consent'

// IDs come from the database; only well-formed ones are used.
const valid = {
  ga4: (v) => /^G-[A-Z0-9]{4,20}$/.test(v),
  gtm: (v) => /^GTM-[A-Z0-9]{4,12}$/.test(v),
  meta: (v) => /^\d{6,20}$/.test(v),
  tiktok: (v) => /^[A-Z0-9]{10,30}$/.test(v),
  hotjar: (v) => /^\d{4,12}$/.test(v),
}

export function hasConsent() {
  try { return localStorage.getItem(CONSENT_KEY) === 'accepted' } catch (e) { return false }
}

export function setConsent(value) {
  try { localStorage.setItem(CONSENT_KEY, value) } catch (e) { /* storage unavailable */ }
  window.dispatchEvent(new Event(CONSENT_EVENT))
}

function addScript(src) {
  const s = document.createElement('script')
  s.async = true
  s.src = src
  document.head.appendChild(s)
}

function loadGA4(id) {
  if (window._ekGa4) return
  window._ekGa4 = true
  addScript('https://www.googletagmanager.com/gtag/js?id=' + id)
  window.dataLayer = window.dataLayer || []
  window.gtag = function () { window.dataLayer.push(arguments) }
  window.gtag('js', new Date())
  window.gtag('config', id)
}

function loadGTM(id) {
  if (window._ekGtm) return
  window._ekGtm = true
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' })
  addScript('https://www.googletagmanager.com/gtm.js?id=' + id)
}

function loadMetaPixel(id) {
  if (window.fbq) return
  const fbq = function () {
    fbq.callMethod ? fbq.callMethod.apply(fbq, arguments) : fbq.queue.push(arguments)
  }
  fbq.push = fbq
  fbq.loaded = true
  fbq.version = '2.0'
  fbq.queue = []
  window.fbq = fbq
  window._fbq = fbq
  addScript('https://connect.facebook.net/en_US/fbevents.js')
  window.fbq('init', id)
  window.fbq('track', 'PageView')
}

function loadTikTokPixel(id) {
  if (window.ttq) return
  window.TiktokAnalyticsObject = 'ttq'
  const ttq = (window.ttq = [])
  ttq.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie', 'holdConsent', 'revokeConsent', 'grantConsent']
  ttq.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))) } }
  for (let i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i])
  ttq.instance = function (t) {
    const e = ttq._i[t] || []
    for (let n = 0; n < ttq.methods.length; n++) ttq.setAndDefer(e, ttq.methods[n])
    return e
  }
  ttq.load = function (e, n) {
    const r = 'https://analytics.tiktok.com/i18n/pixel/events.js'
    ttq._i = ttq._i || {}; ttq._i[e] = []; ttq._i[e]._u = r
    ttq._t = ttq._t || {}; ttq._t[e] = +new Date()
    ttq._o = ttq._o || {}; ttq._o[e] = n || {}
    addScript(r + '?sdkid=' + e + '&lib=ttq')
  }
  ttq.load(id)
  ttq.page()
}

function loadHotjar(id) {
  if (window.hj) return
  window.hj = function () { (window.hj.q = window.hj.q || []).push(arguments) }
  window._hjSettings = { hjid: Number(id), hjsv: 6 }
  addScript('https://static.hotjar.com/c/hotjar-' + id + '.js?sv=6')
}

export function loadTracking(settings) {
  if (!settings || !hasConsent()) return
  const id = (k) => String(settings[k] || '').trim()
  if (valid.ga4(id('ga4_measurement_id'))) loadGA4(id('ga4_measurement_id'))
  if (valid.gtm(id('gtm_id'))) loadGTM(id('gtm_id'))
  if (valid.meta(id('meta_pixel_id'))) loadMetaPixel(id('meta_pixel_id'))
  if (valid.tiktok(id('tiktok_pixel_id').toUpperCase())) loadTikTokPixel(id('tiktok_pixel_id').toUpperCase())
  if (valid.hotjar(id('hotjar_id'))) loadHotjar(id('hotjar_id'))
}

// Page views after the first one, as the visitor moves around the site.
// (Google Analytics counts these itself through its enhanced measurement.)
export function trackPageView() {
  try {
    if (typeof window.fbq === 'function') window.fbq('track', 'PageView')
    if (window.ttq && typeof window.ttq.page === 'function') window.ttq.page()
  } catch (e) { /* tracking must never break the site */ }
}
