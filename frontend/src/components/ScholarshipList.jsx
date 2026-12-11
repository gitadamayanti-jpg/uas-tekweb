
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useBeasiswa } from '../hooks/useBeasiswa'

// Mengubah nama beasiswa menjadi slug URL
function createSlug(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

function ScholarshipList() {
  const [category, setCategory] = useState('Semua')
  const [keyword, setKeyword] = useState('')
  const [showInactive, setShowInactive] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)

  const itemsPerPage = 6

  // Mengambil data dari API Laravel
  const {
    data: response,
    isLoading,
    isError,
    error,
    isPlaceholderData,
  } = useBeasiswa({
    page: currentPage,
    limit: itemsPerPage,
    kategori: category,
    keyword: keyword,
  })

  const scholarships = response?.data || []
  const inactiveScholarships = response?.inactive || []

  const totalPages = response?.last_page || 1
  const total = response?.total || 0

  // Mengatur halaman kembali ke awal saat filter berubah
  useEffect(() => {
    setCurrentPage(1)
  }, [category, keyword])

  // Membuat nomor halaman bergeser
  const getPageNumbers = () => {
    const pages = []

    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else if (currentPage <= 3) {
      pages.push(1, 2, 3, 4, '...', totalPages)
    } else if (currentPage >= totalPages - 2) {
      pages.push(
        1,
        '...',
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages
      )
    } else {
      pages.push(
        1,
        '...',
        currentPage - 1,
        currentPage,
        currentPage + 1,
        '...',
        totalPages
      )
    }

    return pages
  }

  // Menyimpan posisi scroll saat membuka detail
  const saveScrollPosition = () => {
    sessionStorage.setItem(
      'beasiswaScrollPosition',
      window.scrollY.toString()
    )
  }

  // Menentukan jumlah data yang ditampilkan
  const startIndex = total === 0
    ? 0
    : (currentPage - 1) * itemsPerPage + 1

  const endIndex = Math.min(
    currentPage * itemsPerPage,
    total
  )

  return (
    <section
      id="beasiswa"
      className="bg-white px-8 py-20 scroll-mt-24"
    >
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

        {/* LOADING */}
        {isLoading && (
          <div className="mt-10 rounded-xl bg-[#F4F7FC] p-8 text-center">
            <p className="font-semibold text-[#294F98]">
              Memuat informasi beasiswa...
            </p>
          </div>
        )}

        {/* ERROR */}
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

        {/* DATA BEASISWA */}
        {!isLoading && !isError && (
          <>
            {/* KARTU BEASISWA AKTIF */}
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {scholarships.map((item) => (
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

                  <Link
                    to={`/beasiswa/${item.id}/${createSlug(item.nama)}`}
                    onClick={saveScrollPosition}
                    className="mt-6 inline-flex items-center justify-center rounded-lg bg-[#294F98] px-5 py-3 font-semibold text-white transition hover:bg-[#1F3F7D]"
                  >
                    Lihat Detail →
                  </Link>
                </div>
              ))}
            </div>

            {/* JIKA DATA AKTIF KOSONG */}
            {scholarships.length === 0 && (
              <div className="mt-10 rounded-xl bg-[#F4F7FC] p-8 text-center">
                <p className="font-semibold text-[#172B4D]">
                  Beasiswa aktif tidak ditemukan
                </p>

                <p className="mt-2 text-sm text-[#687B96]">
                  Coba gunakan kata kunci atau kategori lainnya.
                </p>
              </div>
            )}

            {/* PAGINATION */}
            {totalPages >= 1 && (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                <button
                  onClick={() => setCurrentPage((prev) => prev - 1)}
                  disabled={currentPage === 1 || isPlaceholderData}
                  className="rounded-lg border border-[#DCE5F1] px-4 py-2 text-sm font-semibold text-[#294F98] transition hover:bg-[#EAF2FC] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ‹
                </button>

                {getPageNumbers().map((page, index) => (
                  page === '...' ? (
                    <span
                      key={`dots-${index}`}
                      className="px-2 text-[#687B96]"
                    >
                      ...
                    </span>
                  ) : (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      disabled={isPlaceholderData}
                      className={`h-10 w-10 rounded-lg text-sm font-semibold transition ${
                        currentPage === page
                          ? 'bg-[#294F98] text-white'
                          : 'border border-[#DCE5F1] text-[#294F98] hover:bg-[#EAF2FC]'
                      }`}
                    >
                      {page}
                    </button>
                  )
                ))}

                <button
                  onClick={() => setCurrentPage((prev) => prev + 1)}
                  disabled={
                    currentPage === totalPages || isPlaceholderData
                  }
                  className="rounded-lg border border-[#DCE5F1] px-4 py-2 text-sm font-semibold text-[#294F98] transition hover:bg-[#EAF2FC] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ›
                </button>
              </div>
            )}

            {/* INFORMASI JUMLAH DATA */}
            {total > 0 && (
              <p className="mt-4 text-center text-sm text-[#687B96]">
                Menampilkan {startIndex}–{endIndex} dari {total} beasiswa aktif
              </p>
            )}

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
                  <div
                    className={`relative overflow-hidden transition-all duration-500 ${
                      showInactive ? 'max-h-[5000px]' : 'max-h-[250px]'
                    }`}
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
                            to={`/beasiswa/${item.id}/${createSlug(item.nama)}`}
                            onClick={saveScrollPosition}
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

                  <button
                    onClick={() => {
                      setShowInactive(!showInactive)

                      if (showInactive) {
                        document
                          .getElementById('daftar-beasiswa-tidak-aktif')
                          ?.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start',
                          })
                      }
                    }}
                    className="w-full bg-[#F1F3F6] py-4 text-sm font-bold text-[#294F98] transition hover:bg-[#EAEDF2]"
                  >
                    {showInactive
                      ? 'Tutup daftar ↑'
                      : 'Lihat selengkapnya ↓'}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}

export default ScholarshipList