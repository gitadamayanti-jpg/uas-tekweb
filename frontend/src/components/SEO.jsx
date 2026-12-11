import { Helmet } from 'react-helmet-async'

function SEO({
  title,
  description,
  canonicalUrl,
}) {
  const siteName = 'BeasiswaHub'

  const pageTitle = title
    ? `${title} | ${siteName}`
    : 'BeasiswaHub - Platform Informasi Beasiswa Undiksha'

  const pageDescription =
    description ||
    'Temukan informasi beasiswa internal dan eksternal Universitas Pendidikan Ganesha melalui BeasiswaHub.'

  const canonical =
    canonicalUrl ||
    (typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : '')

  return (
    <Helmet>
      <title>{pageTitle}</title>

      <meta
        name="description"
        content={pageDescription}
      />

      <link
        rel="canonical"
        href={canonical}
      />

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={pageDescription} />
      <meta property="og:url" content={canonical} />

      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={pageTitle} />
      <meta name="twitter:description" content={pageDescription} />
    </Helmet>
  )
}

export default SEO