
function ScholarshipSection() {
  const categories = [
    {
      title: 'Beasiswa Internal Undiksha',
      label: 'INTERNAL',
      description:
        'Temukan informasi beasiswa yang diselenggarakan oleh Universitas Pendidikan Ganesha untuk mendukung pendidikan mahasiswa.',
      icon: '🏛️',
    },
    {
      title: 'Beasiswa Eksternal Undiksha',
      label: 'EKSTERNAL',
      description:
        'Temukan peluang beasiswa dari pemerintah, perusahaan, yayasan, dan lembaga di luar Undiksha yang dapat diikuti mahasiswa.',
      icon: '🎓',
    },
  ]

  return (
    <section id="beasiswa" className="bg-[#F4F7FC] px-8 py-20">
      <div className="mx-auto max-w-6xl">

        {/* Judul Section */}
        <div className="mb-12 text-center">
          <p className="font-semibold tracking-wider text-[#294F98]">
            INFORMASI BEASISWA
          </p>

          <h2 className="mt-3 text-3xl font-bold text-[#172B4D] md:text-4xl">
            Temukan Peluang Beasiswa
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-[#687B96]">
            BeasiswaHub menyediakan informasi beasiswa internal dan
            eksternal yang dapat diikuti oleh mahasiswa Undiksha.
          </p>
        </div>

        {/* Kategori Beasiswa */}
        <div className="grid gap-8 md:grid-cols-2">
          {categories.map((category) => (
            <div
              key={category.label}
              className="rounded-2xl border border-[#E1E9F5] bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF2FC] text-3xl">
                {category.icon}
              </div>

              <span className="mt-6 inline-block rounded-full bg-[#EAF2FC] px-4 py-1.5 text-xs font-bold tracking-wider text-[#294F98]">
                {category.label}
              </span>

              <h3 className="mt-4 text-2xl font-bold text-[#172B4D]">
                {category.title}
              </h3>

              <p className="mt-4 leading-relaxed text-[#687B96]">
                {category.description}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}

export default ScholarshipSection