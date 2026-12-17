// Titles and descriptions for every public page, in one place.
// Used by the pages themselves (through <SEO />) and by
// scripts/prerender-meta.mjs, which writes them into each page's HTML file
// so WhatsApp, Facebook, LinkedIn and search engines see the right preview
// without running JavaScript.

export const SITE_URL = 'https://essencekapital.com'
export const SITE_NAME = 'Essence Kapital'
export const DEFAULT_TITLE = 'Essence Kapital — Engineering & Aluminum Works Ghana'
export const DEFAULT_IMAGE = SITE_URL + '/og-image.jpg'

export const seoPages = {
  home: {
    path: '/',
    description: 'Premium engineering and aluminum solutions across Ghana — structural works, aluminum systems, pergolas, AC installation and more.',
  },
  about: {
    path: '/about',
    title: 'About Us',
    description: "Learn about Essence Kapital — our story, mission, values and the team behind Ghana's premium engineering and aluminum works company.",
  },
  services: {
    path: '/services',
    title: 'Services',
    description: 'Engineering, aluminum fabrication, pergolas, AC installation and more — Essence Kapital, Accra Ghana.',
  },
  director: {
    path: '/director',
    title: 'Our Director',
    description: 'Meet the director of Essence Kapital — an experienced engineering professional leading premium construction and aluminum works across Ghana.',
  },
  contact: {
    path: '/contact',
    title: 'Contact Us',
    description: 'Get in touch with Essence Kapital. Request a free quote, send us a message or chat on WhatsApp.',
  },
  portfolio: {
    path: '/portfolio',
    title: 'Portfolio',
    description: 'Browse our completed engineering and aluminum projects across Ghana.',
  },
  shop: {
    path: '/shop',
    title: 'Shop',
    description: 'Browse aluminum products, building materials, AC units and more from Essence Kapital.',
  },
  estimator: {
    path: '/estimator',
    title: 'Cost Estimator',
    description: 'Get an instant cost estimate for aluminum windows, doors, pergolas and more from Essence Kapital.',
  },
  trackProject: {
    path: '/track-project',
    title: 'Track Your Project',
    description: 'Enter your project tracking code to check real-time progress updates from Essence Kapital.',
  },
  privacy: {
    path: '/privacy-policy',
    title: 'Privacy Policy',
    description: 'How Essence Kapital collects, uses and protects your personal information.',
  },
  terms: {
    path: '/terms-conditions',
    title: 'Terms & Conditions',
    description: 'The terms that apply to orders, projects and use of the Essence Kapital website.',
  },
  refund: {
    path: '/refund-policy',
    title: 'Refund Policy',
    description: 'When and how Essence Kapital refunds orders and payments.',
  },
  cookie: {
    path: '/cookie-policy',
    title: 'Cookie Policy',
    description: 'The cookies Essence Kapital uses, why, and how to control them.',
  },
}

export function fullTitle(title) {
  return title ? title + ' — ' + SITE_NAME : DEFAULT_TITLE
}

// Plain text of at most `max` characters, cut at a word.
export function summary(text, max = 160) {
  const clean = String(text || '').replace(/[#*_`>[\]]/g, '').replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  return clean.slice(0, clean.lastIndexOf(' ', max - 1)).replace(/[,.;:—-]+$/, '') + '…'
}

// A 1200×630 JPEG of a Cloudinary image, the size link previews expect.
export function shareImage(url) {
  if (!url) return DEFAULT_IMAGE
  if (url.includes('res.cloudinary.com') && url.includes('/upload/')) {
    return url.replace('/upload/', '/upload/c_fill,g_auto,w_1200,h_630,q_auto,f_jpg/')
  }
  return url
}
