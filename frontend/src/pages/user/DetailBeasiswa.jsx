
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

function DetailBeasiswa() {
  const { id } = useParams()
  const [beasiswa, setBeasiswa] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const dataTersimpan = JSON.parse(
      localStorage.getItem('daftarBeasiswa') || '[]'
    )

    const dataDitemukan = dataTersimpan.find(
      (item) => String(item.id) === id
    )

    setBeasiswa(dataDitemukan || null)
    setLoading(false)
  }, [id])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F7FC]">
        <p className="text-[#526581]">Memuat informasi beasiswa...</p>
      </div>
    )
  }

  if (!beasiswa) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F7FC] px-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-[#172B4D]">
            Beasiswa Tidak Ditemukan
          </h1>
          <p className="mt-3 text-[#687B96]">
            Informasi beasiswa yang kamu cari belum tersedia.
          </p>
          <Link
            to="/"
            className="mt-6 inline-block rounded-lg bg-[#294F98] px-6 py-3 font-semibold text-white hover:bg-[#1F3F7D]"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    )
  }

  const daftarManfaat = Array.isArray(beasiswa.manfaat)
    ? beasiswa.manfaat
    : []

  const daftarPersyaratan = Array.isArray(beasiswa.persyaratan)
    ? beasiswa.persyaratan
    : typeof beasiswa.persyaratan === 'string'
      ? beasiswa.persyaratan.split('\n').filter((item) => item.trim())
      : []

  const daftarDokumen = Array.isArray(beasiswa.dokumen)
    ? beasiswa.dokumen
    : typeof beasiswa.dokumen === 'string'
      ? beasiswa.dokumen.split('\n').filter((item) => item.trim())
      : []

  return (
    <div className="min-h-screen bg-[#F4F7FC] px-6 py-12">
      <div className="mx-auto max-w-5xl">

        <Link
          to="/"
          className="mb-8 inline-flex font-semibold text-[#294F98] hover:underline"
        >
          ← Kembali ke Beranda
        </Link>

        <div className="rounded-2xl border border-[#E1E9F5] bg-white p-8 shadow-sm md:p-10">

          <span className="rounded-full bg-[#EAF2FC] px-4 py-2 text-xs font-bold tracking-wider text-[#294F98]">
            {beasiswa.kategori}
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
              <p className="mt-3 text-[#687B96]">Belum ada informasi manfaat.</p>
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
              <p className="mt-3 text-[#687B96]">Belum ada informasi persyaratan.</p>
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
              <p className="mt-3 text-[#687B96]">Belum ada informasi dokumen.</p>
            )}
          </section>

          <div className="mt-8 rounded-xl bg-[#EAF2FC] p-5">
            <h2 className="font-bold text-[#172B4D]">
              Batas Pendaftaran
            </h2>
            <p className="mt-2 text-[#526581]">
              {beasiswa.deadline || 'Belum ada informasi batas pendaftaran.'}
            </p>
          </div>

          {beasiswa.linkPendaftaran && (
            <a
              href={beasiswa.linkPendaftaran}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-block rounded-lg bg-[#294F98] px-6 py-3 font-semibold text-white transition hover:bg-[#1F3F7D]"
            >
              Daftar Beasiswa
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