
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useBeasiswa } from '../hooks/useBeasiswa'

function ScholarshipList() {
  const [category, setCategory] = useState('Semua')
  const [keyword, setKeyword] = useState('')
  const [showInactive, setShowInactive] = useState(false)

  // Mengambil data beasiswa dari API Laravel
  const {
    data: scholarships = [],
    isLoading,
    isError,
    error,
  } = useBeasiswa()

  // Tanggal hari ini
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Filter kategori dan pencarian
  const filteredScholarships = scholarships.filter((item) => {
    const matchCategory =
      category === 'Semua' || item.kategori === category

    const matchKeyword =
      (item.nama || '').toLowerCase().includes(keyword.toLowerCase()) ||
      (item.penyelenggara || '').toLowerCase().includes(keyword.toLowerCase())

    return matchCategory && matchKeyword
  })

  // Memisahkan beasiswa aktif dan tidak aktif
  const activeScholarships = filteredScholarships.filter((item) => {
    if (!item.deadline) return true

    const deadline = new Date(item.deadline + 'T00:00:00')
    return deadline >= today
  })

  const inactiveScholarships = filteredScholarships.filter((item) => {
    if (!item.deadline) return false

    const deadline = new Date(item.deadline + 'T00:00:00')
    return deadline < today
  })

  return (
    <section id="beasiswa" className="bg-white px-8 py-20 scroll-mt-24">
      <div className="mx-auto max-w-6xl">

        {/* JUDUL */}
        <div className="text-center">
          <p className="font-semibold tracking-wider text-[#294F98]">
            DAFTAR BEASISWA
          </p>

          <h2 className="mt-3 text-3xl font-bold text-[#172B4D]">
            Informasi Beasiswa Terbaru
          </h2>

          <p className="mt-3 text-[#687B96]">
            Cari dan temukan informasi beasiswa untuk mahasiswa Undiksha.
          </p>
        </div>

        {/* PENCARIAN */}
        <div className="mx-auto mt-10 max-w-2xl">
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Cari nama beasiswa atau penyelenggara..."
            className="w-full rounded-xl border border-[#DCE5F1] px-5 py-4 outline-none transition focus:border-[#294F98] focus:ring-2 focus:ring-[#294F98]/20"
          />
        </div>

        {/* FILTER KATEGORI */}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {['Semua', 'Internal', 'Eksternal'].map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={`rounded-lg px-6 py-2.5 font-semibold transition ${
                category === item
                  ? 'bg-[#294F98] text-white'
                  : 'border border-[#294F98] text-[#294F98] hover:bg-[#EAF2FC]'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* STATUS LOADING */}
        {isLoading && (
          <div className="mt-10 rounded-xl bg-[#F4F7FC] p-8 text-center">
            <p className="font-semibold text-[#294F98]">
              Memuat informasi beasiswa...
            </p>
          </div>
        )}

        {/* STATUS ERROR */}
        {isError && (
          <div className="mt-10 rounded-xl bg-red-50 p-8 text-center">
            <p className="font-semibold text-red-700">
              Gagal mengambil data beasiswa.
            </p>
            <p className="mt-2 text-sm text-red-600">
              {error?.message || 'Periksa koneksi ke server Laravel.'}
            </p>
          </div>
        )}

        {/* KARTU BEASISWA */}
        {!isLoading && !isError && (
          <>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {activeScholarships.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col rounded-2xl border border-[#E1E9F5] bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
              <span
                className={`w-fit rounded-full px-3 py-1 text-xs font-bold ${
                  item.kategori?.toLowerCase() === 'internal'
                    ? 'bg-[#244783] text-white'
                    : 'bg-[#EAF2FC] text-[#3975C6]'
                }`}
              >
                {item.kategori}
              </span>

                  <h3 className="mt-5 text-xl font-bold text-[#172B4D]">
                    {item.nama}
                  </h3>

                  <p className="mt-2 text-sm font-medium text-[#294F98]">
                    {item.penyelenggara}
                  </p>

                  <p className="mt-4 flex-grow text-sm leading-relaxed text-[#687B96]">
                    {item.deskripsi}
                  </p>

                  {/* TOMBOL DETAIL */}
                  <Link
                    to={`/beasiswa/${item.id}`}
                    onClick={() => {
                      sessionStorage.setItem(
                        'beasiswaScrollPosition',
                        window.scrollY.toString()
                      )
                    }}
                    className="mt-6 inline-flex items-center justify-center rounded-lg bg-[#294F98] px-5 py-3 font-semibold text-white transition hover:bg-[#1F3F7D]"
                  >
                    Lihat Detail →
                  </Link>
                </div>
              ))}
            </div>
          
        {/* BEASISWA TIDAK AKTIF */}
        {inactiveScholarships.length > 0 && (
          <div
              id="daftar-beasiswa-tidak-aktif"
              className="mt-16 scroll-mt-6"
            >
              <h2 className="mb-5 text-center text-xl font-bold text-[#172B4D]">
                Daftar Beasiswa yang Sudah Tidak Aktif
              </h2>

              <div className="overflow-hidden border border-[#D5DCE5]">

            {/* DAFTAR BEASISWA  */}
            <div
              className={`relative overflow-hidden transition-all duration-500 ${
            showInactive ? 'max-h-[5000px]' : 'max-h-[250px]'              }`}
            >
              <div className="grid gap-6 bg-[#EEF1F5] p-6 md:grid-cols-3">
                {inactiveScholarships.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col border border-[#D5DCE5] bg-[#E5E9EF] p-6"
                  >
                    <span
                      className={`w-fit px-3 py-1 text-xs font-bold ${
                        item.kategori?.toLowerCase() === 'internal'
                          ? 'bg-[#244783] text-white'
                          : 'bg-[#D5E2F2] text-[#3975C6]'
                      }`}
                    >
                      {item.kategori}
                    </span>

                    <h3 className="mt-5 text-xl font-bold text-[#172B4D]">
                      {item.nama}
                    </h3>

                    <p className="mt-2 text-sm font-medium text-[#294F98]">
                      {item.penyelenggara}
                    </p>

                    <p className="mt-4 flex-grow text-sm leading-relaxed text-[#687B96]">
                      {item.deskripsi}
                    </p>

                    <Link
                      to={`/beasiswa/${item.id}`}
                      onClick={() => {
                        sessionStorage.setItem(
                          'beasiswaScrollPosition',
                          window.scrollY.toString()
                        )
                      }}
                      className="mt-6 inline-flex items-center justify-center border border-[#294F98] px-5 py-3 font-semibold text-[#294F98] transition hover:bg-[#D5E2F2]"
                    >
                      Lihat Detail →
                    </Link>
                  </div>
                ))}
              </div>

              {!showInactive && (
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#F1F3F6]/30 to-[#F1F3F6]/90" />
              )}
            </div>

            {/* TOMBOL */}
            <button
              onClick={() => {
                setShowInactive(!showInactive)

                if (showInactive) {
                  document.getElementById('daftar-beasiswa-tidak-aktif')?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                  })
                }
              }}
              className="w-full bg-[#F1F3F6] py-4 text-sm font-bold text-[#294F98] transition hover:bg-[#EAEDF2]"
            >
              {showInactive ? 'Tutup daftar ↑' : 'Lihat selengkapnya ↓'}
            </button>
            </div>
          </div>
        )}
                  
            {/* JIKA DATA KOSONG */}
            {activeScholarships.length === 0 && (
              <div className="mt-10 rounded-xl bg-[#F4F7FC] p-8 text-center">
                <p className="font-semibold text-[#172B4D]">
                  Beasiswa aktif tidak ditemukan
                </p>

                <p className="mt-2 text-sm text-[#687B96]">
                  {scholarships.length === 0
                    ? 'Belum ada informasi beasiswa yang ditambahkan oleh admin.'
                    : 'Coba gunakan kata kunci atau kategori lainnya.'}
                </p>
              </div>
            )}
          </>
        )}

      </div>
    </section>
  )
}

export default ScholarshipList