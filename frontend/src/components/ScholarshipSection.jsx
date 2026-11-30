
import logoUndiksha from '../assets/logoundiksha.png'

function ScholarshipSection() {
  const categories = [
    {
      title: 'Beasiswa Internal Undiksha',
      label: 'INTERNAL',
      description:
        'Temukan informasi beasiswa yang diselenggarakan oleh Universitas Pendidikan Ganesha untuk mendukung pendidikan mahasiswa.',
    },
    {
      title: 'Beasiswa Eksternal',
      label: 'EKSTERNAL',
      description:
        'Temukan peluang beasiswa dari pemerintah, perusahaan, yayasan, dan lembaga di luar Undiksha yang dapat diikuti mahasiswa.',
    },
  ]

  return (
    <section id="beasiswa" className="bg-[#F4F7FC] px-8 py-20">
      <div className="mx-auto max-w-6xl">

        {/* JUDUL SECTION */}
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

        {/* KATEGORI BEASISWA */}
        <div className="grid gap-8 md:grid-cols-2">
          {categories.map((category) => (
            <div
              key={category.label}
              className="rounded-2xl border border-[#294F98] bg-[#294F98] p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
            >
              {/* LOGO KATEGORI */}
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white p-3 shadow-sm">

                {category.label === 'INTERNAL' ? (
                  <img
                    src={logoUndiksha}
                    alt="Logo Undiksha"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 64 64"
                    className="h-full w-full"
                    fill="none"
                    stroke="#294F98"
                    strokeWidth="2.5"
                  >
                    <circle cx="32" cy="32" r="25" />
                    <ellipse cx="32" cy="32" rx="11" ry="25" />
                    <path d="M8 32h48M13 20h38M13 44h38" />
                  </svg>
                )}

              </div>

              <span className="mt-6 inline-block rounded-full bg-white px-4 py-1.5 text-xs font-bold tracking-wider text-[#294F98]">
                {category.label}
              </span>

              <h3 className="mt-4 text-2xl font-bold text-white">
                {category.title}
              </h3>

              <p className="mt-4 leading-relaxed text-[#EAF2FC]">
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