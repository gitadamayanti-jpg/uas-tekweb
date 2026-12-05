
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useBeasiswa } from '../hooks/useBeasiswa'

function ScholarshipList() {
  const [category, setCategory] = useState('Semua')
  const [keyword, setKeyword] = useState('')

  // Mengambil data beasiswa dari API Laravel
  const {
    data: scholarships = [],
    isLoading,
    isError,
    error,
  } = useBeasiswa()

  // Filter kategori dan pencarian
  const filteredScholarships = scholarships.filter((item) => {
    const matchCategory =
      category === 'Semua' || item.kategori === category

    const matchKeyword =
      (item.nama || '').toLowerCase().includes(keyword.toLowerCase()) ||
      (item.penyelenggara || '').toLowerCase().includes(keyword.toLowerCase())

    return matchCategory && matchKeyword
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
              {filteredScholarships.map((item) => (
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

            {/* JIKA DATA KOSONG */}
            {filteredScholarships.length === 0 && (
              <div className="mt-10 rounded-xl bg-[#F4F7FC] p-8 text-center">
                <p className="font-semibold text-[#172B4D]">
                  Beasiswa tidak ditemukan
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