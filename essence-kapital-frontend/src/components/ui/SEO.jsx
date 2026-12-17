import { Helmet } from 'react-helmet-async'
import { SITE_NAME, SITE_URL, DEFAULT_IMAGE, fullTitle as makeTitle, seoPages } from '../../seo/pages'

const DEFAULT_DESCRIPTION = seoPages.home.description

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
  const fullTitle = makeTitle(title)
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
      {image === DEFAULT_IMAGE && <meta property="og:image:width" content="1200" />}
      {image === DEFAULT_IMAGE && <meta property="og:image:height" content="630" />}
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