
import Navbar from './components/Navbar'
import ScholarshipSection from './components/ScholarshipSection'
import ScholarshipList from './components/ScholarshipList'
import campusImage from './assets/kampus-Undiksha.jpg'

function App() {
  return (
    <div className="min-h-screen bg-[#F4F7FC]">
      <Navbar />

      <main>
        {/* HERO SECTION */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#EAF2FC] via-white to-[#DCE8F8] px-8 py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">

            {/* BAGIAN KIRI */}
            <div className="relative z-10">
              <span className="inline-block rounded-full bg-[#DCE8F8] px-4 py-2 text-sm font-semibold text-[#294F98]">
                Platform Informasi Beasiswa Undiksha
              </span>

              <h1 className="mt-6 text-4xl font-bold leading-tight text-[#172B4D] md:text-5xl">
                Wujudkan Impian Pendidikanmu Bersama
                <span className="text-[#294F98]"> BeasiswaHub</span>
              </h1>

              <p className="mt-6 text-lg leading-relaxed text-[#526581]">
                Temukan berbagai informasi beasiswa internal dan eksternal
                yang dapat diikuti oleh mahasiswa Universitas Pendidikan
                Ganesha. Temukan peluang dan raih masa depanmu bersama kami.
              </p>

              {/* TOMBOL */}
              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  href="#beasiswa"
                  className="rounded-lg bg-[#294F98] px-6 py-3 font-semibold text-white shadow-md transition hover:bg-[#1F3F7D]"
                >
                  Cari Beasiswa
                </a>

                <a
                  href="#tentang"
                  className="rounded-lg border border-[#294F98] px-6 py-3 font-semibold text-[#294F98] transition hover:bg-[#EAF2FC]"
                >
                  Pelajari Lebih Lanjut
                </a>
              </div>
            </div>

            {/* BAGIAN KANAN - ILUSTRASI KAMPUS */}
            
{/* BAGIAN KANAN - FOTO KAMPUS DENGAN EFEK GRADASI */}

{/* BAGIAN KANAN - ILUSTRASI KAMPUS BLENDING */}
<div className="relative flex items-center justify-center">
  <div className="relative w-full max-w-xl">
    <img
      src={campusImage}
      alt="Gedung Universitas Pendidikan Ganesha"
      className="h-auto w-full object-contain"
    />

    {/* Lapisan gradasi agar gambar menyatu */}
    <div
      className="pointer-events-none absolute inset-0"
      style={{
        background: `
          linear-gradient(
            to right,
            #EAF2FC 0%,
            rgba(234,242,252,0.8) 10%,
            rgba(234,242,252,0.3) 27%,
            transparent 45%
          ),
          linear-gradient(
            to bottom,
            transparent 72%,
            rgba(220,232,248,0.5) 88%,
            #DCE8F8 100%
          )
        `,
      }}
    />
  </div>
</div>
          </div>
        </section>

        {/* KATEGORI BEASISWA */}
        <ScholarshipSection />

        {/* DAFTAR BEASISWA */}
        <ScholarshipList />

        {/* TENTANG BEASISWA HUB */}
        <section
          id="tentang"
          className="bg-white px-8 py-16"
        >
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
          © 2026 BeasiswaHub. All Rights Reserved.
        </p>
      </footer>

    </div>
  )
}

export default App
