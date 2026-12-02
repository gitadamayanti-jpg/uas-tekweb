import Navbar from './components/Navbar'
import ScholarshipSection from './components/ScholarshipSection'
import ScholarshipList from './components/ScholarshipList'
import campusImage from './assets/tampilan-kampus2.png'

function App() {
  return (
    <div className="min-h-screen bg-[#F4F7FC]">
      <Navbar />

      <main>
        {/* HERO SECTION DENGAN FOTO SEBAGAI BACKGROUND */}
        <section
          className="relative overflow-hidden bg-cover bg-center px-8 py-24 md:py-32"
          style={{ backgroundImage: `url(${campusImage})` }}
        >
          {/* LAPISAN GRADASI */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#EAF2FC] via-[#EAF2FC]/85 to-[#EAF2FC]/35" />

          {/* KONTEN HERO */}
          <div className="relative z-10 mx-auto max-w-6xl">
            <div className="max-w-2xl">
              <h1 className="text-4xl font-bold leading-tight text-[#172B4D] md:text-5xl">
                Wujudkan Impian Pendidikanmu Bersama
                <span className="text-[#294F98]"> BeasiswaHub</span>
              </h1>

              <p className="mt-6 text-lg leading-relaxed text-[#526581]">
                Temukan berbagai informasi beasiswa internal dan eksternal
                yang dapat diikuti oleh mahasiswa Universitas Pendidikan
                Ganesha. Temukan peluang dan raih masa depanmu bersama kami.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  href="#beasiswa"
                  className="rounded-lg bg-[#294F98] px-6 py-3 font-semibold text-white shadow-md transition hover:bg-[#1F3F7D]"
                >
                  Cari Beasiswa
                </a>

                <a
                  href="#tentang"
                  className="rounded-lg border border-[#294F98] bg-white/60 px-6 py-3 font-semibold text-[#294F98] transition hover:bg-[#EAF2FC]"
                >
                  Pelajari Lebih Lanjut
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* KATEGORI BEASISWA */}
        <ScholarshipSection />

        {/* DAFTAR BEASISWA */}
        <ScholarshipList />

        {/* TENTANG BEASISWA HUB */}
        <section id="tentang" className="bg-white px-8 py-16">
          <div className="mx-auto max-w-4xl text-center">
            <p className="font-semibold tracking-wider text-[#294F98]">
              TENTANG KAMI
            </p>

            <h2 className="mt-3 text-3xl font-bold text-[#172B4D]">
              Tentang BeasiswaHub
            </h2>

            <p className="mt-5 leading-relaxed text-[#687B96]">
              BeasiswaHub merupakan platform informasi beasiswa yang
              ditujukan untuk mahasiswa Universitas Pendidikan Ganesha.
              Platform ini membantu mahasiswa menemukan informasi
              beasiswa internal maupun eksternal dalam satu tempat.
            </p>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-[#294F98] px-8 py-8 text-center text-white">
        <h2 className="text-xl font-bold">
          BeasiswaHub
        </h2>

        <p className="mt-2 text-sm text-blue-100">
          Platform Informasi Beasiswa Universitas Pendidikan Ganesha
        </p>

        <p className="mt-5 text-xs text-blue-200">
          © 2026 BeasiswaHub. Universitas Pendidikan Ganesha.
        </p>
      </footer>
    </div>
  )
}

export default App