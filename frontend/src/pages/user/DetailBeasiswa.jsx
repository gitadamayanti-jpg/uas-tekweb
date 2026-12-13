import { Link, useLocation, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getDetailBeasiswa } from '../../services/beasiswaService'
import SEO from '../../components/SEO'

function DetailBeasiswa() {
  const { id } = useParams()
  const location = useLocation()

  const halamanAsal = location.state?.from || '/'
  const namaHalamanAsal = location.state?.fromLabel || 'Beranda'

  const {
    data: beasiswa,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['beasiswa', id],
    queryFn: () => getDetailBeasiswa(id),
    enabled: Boolean(id),
    retry: false,
  })

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F7FC]">
        <p className="text-[#526581]">Memuat informasi beasiswa...</p>
      </div>
    )
  }

  if (isError || !beasiswa) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F7FC] px-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-[#172B4D]">
            Beasiswa Tidak Ditemukan
          </h1>
          <p className="mt-3 text-[#687B96]">
            Informasi beasiswa yang kamu cari belum tersedia.
          </p>
          <nav
            aria-label="Breadcrumb"
            className="mb-8 flex flex-wrap items-center justify-center gap-2 text-sm"
          >
            <Link
              to={halamanAsal}
              className="font-medium text-[#294F98] hover:underline"
            >
              {namaHalamanAsal}
            </Link>

            <span className="text-[#9AA8BA]">›</span>

            <span className="font-semibold text-[#526581]">
              Detail Beasiswa
            </span>
          </nav>
        </div>
      </div>
    )
  }

  const namaKategori =
    typeof beasiswa.kategori === 'string'
      ? beasiswa.kategori
      : beasiswa.kategori?.nama || ''

  const ambilDeskripsi = (item) => {
    if (typeof item === 'string') return item

    return item?.deskripsi || item?.nama || item?.judul || ''
  }

  const daftarManfaat = Array.isArray(beasiswa.manfaat)
    ? beasiswa.manfaat.map(ambilDeskripsi).filter(Boolean)
    : []

  const daftarPersyaratan = Array.isArray(beasiswa.persyaratan)
    ? beasiswa.persyaratan.map(ambilDeskripsi).filter(Boolean)
    : []

  const daftarDokumen = Array.isArray(beasiswa.dokumen)
    ? beasiswa.dokumen.map(ambilDeskripsi).filter(Boolean)
    : typeof beasiswa.dokumen === 'string'
      ? beasiswa.dokumen.trim()
        ? [beasiswa.dokumen]
        : []
      : []

  const seoDescription = (
    beasiswa.deskripsi ||
    `Informasi ${beasiswa.nama}, persyaratan, manfaat, dan pendaftaran resmi beasiswa di Universitas Pendidikan Ganesha.`
  )
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 160)

  const formatTanggal = (tanggal) => {
    if (!tanggal) return 'Belum ada informasi tanggal.'

    const tanggalObj = new Date(`${tanggal}T00:00:00`)

    if (Number.isNaN(tanggalObj.getTime())) {
      return 'Belum ada informasi tanggal.'
    }

    return tanggalObj.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  return (
    <div className="min-h-screen bg-[#F4F7FC] px-6 py-12">
      <SEO
        title={beasiswa.nama}
        description={seoDescription}
      />

      <div className="mx-auto max-w-5xl">
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-2 text-sm"
        >
          <Link
            to={halamanAsal}
            className="font-medium text-[#294F98] hover:underline"
          >
            {namaHalamanAsal}
          </Link>

          <span className="text-[#9AA8BA]">›</span>

          <span className="font-semibold text-[#526581]">
            Detail Beasiswa
          </span>
        </nav>

        <div className="rounded-2xl border border-[#E1E9F5] bg-white p-8 shadow-sm md:p-10">
          <span className="rounded-full bg-[#EAF2FC] px-4 py-2 text-xs font-bold tracking-wider text-[#294F98]">
            {namaKategori || 'Beasiswa'}
          </span>

          <h1 className="mt-6 text-3xl font-bold text-[#172B4D] md:text-4xl">
            {beasiswa.nama}
          </h1>

          <p className="mt-3 text-[#294F98]">
            Penyelenggara: {beasiswa.penyelenggara}
          </p>

          <div className="my-8 border-t border-[#E1E9F5]" />

          <section>
            <h2 className="text-xl font-bold text-[#172B4D]">
              Deskripsi Beasiswa
            </h2>
            <p className="mt-3 leading-relaxed text-[#687B96]">
              {beasiswa.deskripsi || 'Belum ada deskripsi beasiswa.'}
            </p>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-bold text-[#172B4D]">
              Manfaat Beasiswa
            </h2>
            {daftarManfaat.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {daftarManfaat.map((item, index) => (
                  <li key={index} className="flex gap-3 text-[#526581]">
                    <span className="font-bold text-[#294F98]">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[#687B96]">
                Belum ada informasi manfaat.
              </p>
            )}
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-bold text-[#172B4D]">
              Persyaratan
            </h2>
            {daftarPersyaratan.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {daftarPersyaratan.map((item, index) => (
                  <li key={index} className="flex gap-3 text-[#526581]">
                    <span className="font-bold text-[#294F98]">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[#687B96]">
                Belum ada informasi persyaratan.
              </p>
            )}
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-bold text-[#172B4D]">
              Dokumen yang Dibutuhkan
            </h2>
            {daftarDokumen.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {daftarDokumen.map((item, index) => (
                  <li key={index} className="flex gap-3 text-[#526581]">
                    <span className="font-bold text-[#294F98]">•</span>
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[#687B96]">
                Belum ada informasi dokumen.
              </p>
            )}
          </section>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl bg-[#EAF2FC] p-5">
              <h2 className="font-bold text-[#172B4D]">
                Tanggal Mulai
              </h2>
              <p className="mt-2 text-[#526581]">
                {formatTanggal(beasiswa.tanggal_mulai)}
              </p>
            </div>

            <div className="rounded-xl bg-[#EAF2FC] p-5">
              <h2 className="font-bold text-[#172B4D]">
                Batas Pendaftaran
              </h2>
              <p className="mt-2 text-[#526581]">
                {formatTanggal(beasiswa.deadline)}
              </p>
            </div>
          </div>

          {beasiswa.link_pendaftaran && (
            <a
              href={beasiswa.link_pendaftaran}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-block rounded-lg bg-[#294F98] px-6 py-3 font-semibold text-white transition hover:bg-[#1F3F7D]"
            >
              Link Pendaftaran Resmi
            </a>
          )}

          <p className="mt-6 text-sm italic text-[#8795A8]">
            Catatan: Pastikan informasi beasiswa dan ketentuan pendaftaran
            diperiksa kembali melalui penyelenggara resmi.
          </p>
        </div>
      </div>
    </div>
  )
}

export default DetailBeasiswa