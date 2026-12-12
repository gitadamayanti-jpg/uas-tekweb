import { Helmet } from 'react-helmet-async'

function SEO({ title, description, noindex = false }) {
  const siteName = 'BeasiswaHub'

  const pageTitle = title
    ? `${title} | ${siteName}`
    : 'BeasiswaHub - Portal Informasi Beasiswa Undiksha'

  const pageDescription =
    description ||
    'Portal informasi beasiswa bagi mahasiswa Universitas Pendidikan Ganesha.'

  return (
    <Helmet>
      <title>{pageTitle}</title>

      <meta name="description" content={pageDescription} />

      <meta
        name="robots"
        content={noindex ? 'noindex, nofollow' : 'index, follow'}
      />
    </Helmet>
  )
}

export default SEO