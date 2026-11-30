
import { useState } from 'react'

function ScholarshipList() {
  const [category, setCategory] = useState('Semua')
  const [keyword, setKeyword] = useState('')

  const scholarships = [
    {
      id: 1,
      name: 'Beasiswa Internal Undiksha',
      organizer: 'Universitas Pendidikan Ganesha',
      category: 'Internal',
      description: 'Informasi bantuan beasiswa yang diselenggarakan oleh pihak Undiksha.',
    },
    {
      id: 2,
      name: 'Beasiswa Eksternal Pemerintah',
      organizer: 'Lembaga Pemerintah',
      category: 'Eksternal',
      description: 'Informasi peluang beasiswa dari lembaga pemerintah untuk mahasiswa.',
    },
    {
      id: 3,
      name: 'Beasiswa Yayasan',
      organizer: 'Lembaga Yayasan',
      category: 'Eksternal',
      description: 'Informasi beasiswa dari yayasan yang dapat diikuti mahasiswa Undiksha.',
    },
  ]

  const filteredScholarships = scholarships.filter((item) => {
    const matchCategory =
      category === 'Semua' || item.category === category

    const matchKeyword =
      item.name.toLowerCase().includes(keyword.toLowerCase()) ||
      item.organizer.toLowerCase().includes(keyword.toLowerCase())

    return matchCategory && matchKeyword
  })

  return (
    <section className="bg-white px-8 py-20">
      <div className="mx-auto max-w-6xl">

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

        {/* Pencarian */}
        <div className="mx-auto mt-10 max-w-2xl">
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Cari nama beasiswa atau penyelenggara..."
            className="w-full rounded-xl border border-[#DCE5F1] px-5 py-4 outline-none transition focus:border-[#294F98] focus:ring-2 focus:ring-[#294F98]/20"
          />
        </div>

        {/* Filter Kategori */}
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

        {/* Kartu Beasiswa */}
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {filteredScholarships.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-[#E1E9F5] bg-white p-6 shadow-sm transition hover:shadow-lg"
            >
              <span className="rounded-full bg-[#EAF2FC] px-3 py-1 text-xs font-bold text-[#294F98]">
                {item.category}
              </span>

              <h3 className="mt-5 text-xl font-bold text-[#172B4D]">
                {item.name}
              </h3>

              <p className="mt-2 text-sm font-medium text-[#294F98]">
                {item.organizer}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-[#687B96]">
                {item.description}
              </p>

              <button className="mt-6 font-semibold text-[#294F98] hover:text-[#1F3F7D]">
                Lihat Detail →
              </button>
            </div>
          ))}
        </div>

        {filteredScholarships.length === 0 && (
          <p className="mt-10 text-center text-[#687B96]">
            Beasiswa yang kamu cari belum ditemukan.
          </p>
        )}

      </div>
    </section>
  )
}

export default ScholarshipList