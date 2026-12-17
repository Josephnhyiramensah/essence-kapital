// Runs after `vite build`. Writes an HTML file for every public page and every
// shop product with that page's own title, description, address and preview
// image, plus sitemap.xml. WhatsApp, Facebook, LinkedIn and X read only this
// HTML (they do not run JavaScript), and search engines read it first.
//
// Vercel serves dist/about.html at /about ("cleanUrls" in vercel.json).
// Products are read from the live API at build time: after adding or renaming
// products, redeploy so their previews and sitemap entries are updated.
// If the API cannot be reached, the build still succeeds without them.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { seoPages, fullTitle, summary, shareImage, SITE_URL, DEFAULT_IMAGE } from '../src/seo/pages.js'

const DIST = 'dist'
const API = (process.env.VITE_API_URL || 'https://jellyfish-app-z67q7.ondigitalocean.app/api/v1').replace(/\/$/, '')
const template = readFileSync(join(DIST, 'index.html'), 'utf8')

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function page({ path, title, description, image = DEFAULT_IMAGE, type = 'website' }) {
  const t = esc(fullTitle(title))
  const d = esc(description)
  const url = esc(SITE_URL + path)
  const img = esc(image)
  const tag = (attr, key, value) => [new RegExp(`<meta ${attr}="${key}" content="[^"]*"`), `<meta ${attr}="${key}" content="${value}"`]
  const swaps = [
    [/<title>[\s\S]*?<\/title>/, `<title>${t}</title>`],
    tag('name', 'description', d),
    [/<link rel="canonical" href="[^"]*"/, `<link rel="canonical" href="${url}"`],
    tag('property', 'og:type', type),
    tag('property', 'og:title', t),
    tag('property', 'og:description', d),
    tag('property', 'og:image', img),
    tag('property', 'og:url', url),
    tag('name', 'twitter:title', t),
    tag('name', 'twitter:description', d),
    tag('name', 'twitter:image', img),
  ]
  let html = template
  for (const [re, value] of swaps) {
    if (!re.test(html)) throw new Error(`prerender-meta: tag not found in index.html: ${re}`)
    html = html.replace(re, () => value)
  }
  // The share image's size is only known for the default image.
  if (image !== DEFAULT_IMAGE) html = html.replace(/\s*<meta property="og:image:(width|height)" content="\d+" data-static-seo \/>/g, '')
  return html
}

function write(path, html) {
  const file = path === '/' ? join(DIST, 'index.html') : join(DIST, path.slice(1) + '.html')
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, html)
}

async function getProducts() {
  try {
    const res = await fetch(`${API}/shop/products?limit=1000`, { signal: AbortSignal.timeout(20000) })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const body = await res.json()
    return (body.data || []).filter((p) => p.slug && p.name)
  } catch (err) {
    console.warn(`prerender-meta: products not added (${err.message}); pages and sitemap written without them`)
    return []
  }
}

const statics = Object.values(seoPages)
for (const p of statics) write(p.path, page(p))

const products = await getProducts()
for (const p of products) {
  write(`/shop/${p.slug}`, page({
    path: `/shop/${p.slug}`,
    title: p.name,
    description: summary(p.short_description || p.description) || seoPages.shop.description,
    image: shareImage(p.thumbnail || (p.images || [])[0]),
  }))
}

const today = new Date().toISOString().slice(0, 10)
const day = (d) => (d ? new Date(d).toISOString().slice(0, 10) : today)
const entries = [
  ...statics.map((p) => ({ loc: SITE_URL + p.path, lastmod: today, priority: p.path === '/' ? '1.0' : ['/services', '/shop', '/portfolio', '/contact'].includes(p.path) ? '0.9' : p.path.includes('policy') || p.path.includes('conditions') ? '0.3' : '0.7' })),
  ...products.map((p) => ({ loc: `${SITE_URL}/shop/${p.slug}`, lastmod: day(p.updatedAt), priority: '0.8' })),
]
writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((e) => `  <url>\n    <loc>${esc(e.loc)}</loc>\n    <lastmod>${e.lastmod}</lastmod>\n    <priority>${e.priority}</priority>\n  </url>`).join('\n')}
</urlset>
`)

console.log(`prerender-meta: ${statics.length} pages and ${products.length} products written; sitemap.xml has ${entries.length} addresses`)
