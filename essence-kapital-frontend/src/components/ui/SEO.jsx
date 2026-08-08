import { Helmet } from 'react-helmet-async'

const SITE_NAME = 'Essence Kapital'
const SITE_URL = 'https://essencekapital.com'
const DEFAULT_IMAGE = 'https://res.cloudinary.com/dgttawbta/image/upload/v1777311128/logo_t0wbno.jpg'
const DEFAULT_DESCRIPTION = 'Premium engineering and aluminum works across Ghana — structural works, aluminum systems, construction supervision, AC installation, pergolas and facades.'

/**
 * Reusable SEO component — drop into any page for consistent,
 * complete meta tags (search engines + social sharing previews)
 *
 * Usage:
 *   <SEO title="Shop" description="Browse our products..." />
 *   <SEO title={product.name} description={product.short_description} image={product.thumbnail} />
 */
export default function SEO({
  title,
  description = DEFAULT_DESCRIPTION,
  image = DEFAULT_IMAGE,
  path = '',
  type = 'website',
  noindex = false,
}) {
  const fullTitle = title ? title + ' — ' + SITE_NAME : SITE_NAME + ' — Engineering & Aluminum Works'
  const url = SITE_URL + path

  return (
    <Helmet>
      {/* Basic */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {noindex && <meta name="robots" content="noindex, nofollow" />}

      {/* Open Graph (Facebook, WhatsApp, LinkedIn previews) */}
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:url" content={url} />
      <meta property="og:locale" content="en_GH" />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      {/* Local Business structured data — helps Google Maps/local search */}
      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'GeneralContractor',
          name: SITE_NAME,
          image: DEFAULT_IMAGE,
          '@id': SITE_URL,
          url: SITE_URL,
          telephone: '+233243010495',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Accra',
            addressCountry: 'GH',
          },
          priceRange: 'GHS',
        })}
      </script>
    </Helmet>
  )
}