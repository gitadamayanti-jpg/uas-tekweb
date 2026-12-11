import { Link, useNavigate } from 'react-router-dom'
import SEO from './components/SEO'
import Navbar from './components/Navbar'
import ScholarshipSection from './components/ScholarshipSection'
import ScholarshipList from './components/ScholarshipList'
import campusImage from './assets/tampilan-kampus2.png'
import maskotAI from './assets/maskot ai.png'
import { useEffect, useState } from 'react'
import { useAuth } from './hooks/useAuth'
import PengaturanMahasiswa from './pages/user/PengaturanMahasiswa'

function App() {
  const navigate = useNavigate()
  const { isAuthenticated, isMahasiswa, isAdmin, loading } = useAuth()

  const [activeFaq, setActiveFaq] = useState(null)

  const [animatePage] = useState(() => {
    const shouldAnimate = sessionStorage.getItem('pageTransition')
    sessionStorage.removeItem('pageTransition')
    return shouldAnimate === 'true'
  })

  // Mengatur tujuan tombol AI Recommendation berdasarkan status login
  const handleAIRecommendation = () => {
    // Tunggu sampai validasi sesi selesai
    if (loading) return

    // Mahasiswa yang sudah login dapat membuka rekomendasi AI
    if (isAuthenticated && isMahasiswa) {
      navigate('/mahasiswa/rekomendasi')
      return
    }

    // Admin diarahkan ke dashboard admin
    if (isAuthenticated && isAdmin) {
      navigate('/admin')
      return
    }

    // Pengunjung yang belum login diarahkan ke halaman login
    navigate('/login')
  }

  useEffect(() => {
    const savedPosition = sessionStorage.getItem('beasiswaScrollPosition')

    if (savedPosition !== null) {
      const position = Number(savedPosition)

      window.history.scrollRestoration = 'manual'

      requestAnimationFrame(() => {
        window.scrollTo({
          top: position,
          behavior: 'instant',
        })

        sessionStorage.removeItem('beasiswaScrollPosition')
      })
    }
  }, [])

  
  return (
    <div
      className={`min-h-screen bg-[#F4F7FC] ${
        animatePage ? 'animate-[fadeIn_0.35s_ease-out]' : ''
      }`}
    >
      {/* SEO BERANDA */}
      <SEO
        title="Platform Informasi Beasiswa Undiksha"
        description="Temukan informasi beasiswa internal dan eksternal Universitas Pendidikan Ganesha. Cari beasiswa dan dapatkan rekomendasi sesuai profil akademikmu."
      />

      <Navbar />


      <main>
        {/* HERO SECTION */}
        <section
          className="relative overflow-hidden bg-cover bg-center px-8 py-24 md:py-32"
          style={{ backgroundImage: `url(${campusImage})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-[#EAF2FC] via-[#EAF2FC]/85 to-[#EAF2FC]/35" />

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
                  onClick={(e) => {
                    e.preventDefault()
                    document.getElementById('beasiswa')?.scrollIntoView({
                      behavior: 'smooth',
                    })
                  }}
                  className="rounded-lg bg-[#294F98] px-6 py-3 font-semibold text-white shadow-md transition hover:bg-[#1F3F7D]"
                >
                  Cari Beasiswa
                </a>

                <a
                  href="#faq"
                  onClick={(e) => {
                    e.preventDefault()
                    document.getElementById('faq')?.scrollIntoView({
                      behavior: 'smooth',
                    })
                  }}
                  className="rounded-lg bg-white px-6 py-3 font-semibold text-[#294F98] shadow-md transition hover:bg-[#EAF2FC]"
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

        {/* AI RECOMMENDATION SECTION */}
        <section className="bg-[#EAF2FC] px-5 py-10 md:px-8 md:py-12">
          <div className="mx-auto max-w-6xl">
            <div className="relative overflow-hidden rounded-[28px] border border-white bg-gradient-to-br from-white via-[#F5F8FF] to-[#DCE8FC] px-6 py-8 shadow-sm md:px-9 md:py-9">
              {/* DEKORASI BACKGROUND */}
              <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-[#C9DCFF]/60" />
              <div className="absolute -bottom-44 right-1/4 h-72 w-[520px] rounded-full bg-[#D4E3FF]/70" />

              <div className="relative z-10 grid items-center gap-7 lg:grid-cols-[1.05fr_0.95fr]">
                {/* KONTEN KIRI */}
                <div className="max-w-xl">
                  <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#DCE8FC] px-4 py-2">
                    <span className="text-xl text-[#294F98]">✧</span>
                    <span className="text-xs font-bold tracking-wide text-[#294F98] md:text-sm">
                      AI RECOMMENDATION
                    </span>
                  </div>

                  <h2 className="text-3xl font-bold leading-tight tracking-tight text-[#172B4D] md:text-4xl lg:text-[42px]">
                    Find Scholarships
                    <br className="hidden sm:block" />
                    That Match You.
                  </h2>

                  <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#526581] md:text-base">
                    Dapatkan rekomendasi beasiswa berdasarkan profil akademik,
                    prestasi, dan minatmu.
                  </p>

                  <button
                    type="button"
                    onClick={handleAIRecommendation}
                    disabled={loading}
                    className="mt-6 inline-flex items-center gap-3 rounded-full bg-[#3C5FA5] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-[#294F98] hover:shadow-md disabled:cursor-wait"
                  >
                    Coba AI Recommendation
                    <span className="text-lg">→</span>
                  </button>
                </div>

                {/* ILUSTRASI KANAN */}
                <div className="relative mx-auto flex min-h-[300px] w-full max-w-[470px] items-center justify-center">
                  <div className="absolute right-2 top-2 h-52 w-52 rounded-full bg-[#C9DCFF]/70 md:h-60 md:w-60" />

                  {/* TITIK DEKORASI */}
                  <div className="absolute right-3 top-4 grid grid-cols-5 gap-3 opacity-60">
                    {Array.from({ length: 15 }).map((_, index) => (
                      <span
                        key={index}
                        className="h-2 w-2 rounded-full bg-[#85ADEF]"
                      />
                    ))}
                  </div>

                  {/* TOPI WISUDA */}
                  <div className="absolute right-3 top-0 z-10 hidden sm:block">
                    <svg viewBox="0 0 220 150" className="w-36 md:w-44" fill="none">
                      <path d="M110 25 L210 65 L110 105 L10 65 Z" fill="#294F98" />
                      <path d="M45 78 V108 C80 137 140 137 175 108 V78 L110 115 Z" fill="#172B4D" />
                      <path d="M210 65 V112" stroke="#E9B85B" strokeWidth="4" />
                      <path d="M210 112 C195 125 220 130 210 140" stroke="#E9B85B" strokeWidth="4" />
                      <circle cx="210" cy="112" r="5" fill="#E9B85B" />
                    </svg>
                  </div>

                  {/* BUKU */}
                  <div className="absolute bottom-7 right-0 z-0 hidden sm:block">
                    <div className="h-7 w-36 rounded-md border-b-4 border-[#294F98] bg-[#8BAFE9] shadow-sm" />
                    <div className="mt-1 h-6 w-40 rounded-md border-b-4 border-[#294F98] bg-white shadow-sm" />
                  </div>

                  {/* KARTU PROFIL */}
                  <div className="relative z-20 w-[82%] max-w-[330px] -translate-x-3 -translate-y-4 rotate-[-3deg] rounded-[20px] bg-white p-5 shadow-lg md:-translate-x-6 md:-translate-y-5">
                    <div className="mb-5 flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#315DAA] text-white">
                        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor">
                          <circle cx="12" cy="8" r="4" />
                          <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
                        </svg>
                      </div>
                      <h3 className="text-xl font-bold text-[#172B4D]">
                        Your Profile
                      </h3>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center gap-3 border-b border-[#E5EAF1] pb-3">
                        <svg viewBox="0 0 24 24" className="h-6 w-6 text-[#294F98]" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <path d="M2 9l10-6 10 6-10 6L2 9Z" />
                          <path d="M6 12v5c4 3 8 3 12 0v-5" />
                        </svg>
                        <span className="text-sm font-medium text-[#172B4D]">
                          Data akademik
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <svg viewBox="0 0 24 24" className="h-6 w-6 text-[#294F98]" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <path d="M8 21h8M12 17v4M5 4h14l-1 10H6L5 4Z" />
                          <path d="M5 7H2v3c0 2 2 3 4 3M19 7h3v3c0 2-2 3-4 3" />
                        </svg>
                        <span className="text-sm font-medium text-[#172B4D]">
                          Prestasi & minat
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* PANAH PENGHUBUNG */}
                  <div className="absolute left-1/2 top-[54%] z-20 hidden -translate-x-1/2 sm:block">
                    <svg viewBox="0 0 70 100" className="h-16 w-12" fill="none">
                      <path d="M10 5 C10 45 55 40 55 75" stroke="#3475D0" strokeWidth="5" strokeLinecap="round" />
                      <path d="M35 60 L55 80 L70 60" stroke="#3475D0" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>

                  {/* SCHOLARSHIP MATCH */}
                  <div className="absolute bottom-0 left-1/2 z-30 flex w-[88%] max-w-[365px] -translate-x-1/2 items-center gap-3 rounded-[20px] border-[3px] border-[#8DB5FF] bg-white px-4 py-4 shadow-md">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#3475D0] text-2xl font-bold text-white">
                      ✓
                    </div>
                    <span className="text-lg font-bold text-[#172B4D]">
                      Scholarship Match
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="bg-[#F4F7FC] px-8 py-20 scroll-mt-24">
          <div className="mx-auto max-w-4xl">
            {/* JUDUL */}
            <div className="text-center">
              <p className="font-semibold tracking-wider text-[#294F98]">
                FAQ
              </p>

              <h2 className="mt-3 text-3xl font-bold text-[#172B4D]">
                Pertanyaan yang Sering Diajukan
              </h2>

              <p className="mt-3 text-[#687B96]">
                Temukan jawaban dari beberapa pertanyaan seputar BeasiswaHub.
              </p>
            </div>

            {/* DAFTAR PERTANYAAN */}
            <div className="mt-10 space-y-4">
              {[
                {
                  question: 'Apa itu BeasiswaHub?',
                  answer: 'BeasiswaHub merupakan platform informasi beasiswa yang membantu mahasiswa Undiksha menemukan berbagai peluang beasiswa dengan lebih mudah.',
                },
                {
                  question: 'Bagaimana cara mencari beasiswa?',
                  answer: 'Buka menu Daftar Beasiswa. Kamu dapat mencari beasiswa berdasarkan nama atau penyelenggara menggunakan kolom pencarian yang tersedia.',
                },
                {
                  question: 'Apa perbedaan beasiswa internal dan eksternal?',
                  answer: 'Beasiswa internal berasal dari pihak dalam lingkungan Undiksha, sedangkan beasiswa eksternal diselenggarakan oleh lembaga atau pihak di luar Undiksha.',
                },
                {
                  question: 'Bagaimana cara melihat persyaratan beasiswa?',
                  answer: 'Klik tombol Lihat Detail pada beasiswa yang dipilih untuk melihat informasi, persyaratan, dan batas pendaftaran yang tersedia.',
                },
                {
                  question: 'Apakah BeasiswaHub menyediakan rekomendasi beasiswa?',
                  answer: 'Ya, BeasiswaHub menyediakan fitur Rekomendasi AI untuk membantu mahasiswa menemukan pilihan beasiswa berdasarkan informasi yang diberikan.',
                },
              ].map((faq, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-xl border border-[#E1E9F5] bg-white p-5 shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setActiveFaq(activeFaq === index ? null : index)
                    }
                    className="flex w-full items-center justify-between gap-4 text-left font-semibold text-[#172B4D]"
                  >
                    {faq.question}

                    <span
                      className={`h-2.5 w-2.5 shrink-0 border-b-2 border-r-2 border-[#294F98] transition-transform duration-500 ease-in-out ${
                        activeFaq === index
                          ? 'rotate-[225deg]'
                          : 'rotate-45'
                      }`}
                    />
                  </button>

                  <div
                    className="grid transition-[grid-template-rows,opacity] duration-500 ease-in-out"
                    style={{
                      gridTemplateRows: activeFaq === index ? '1fr' : '0fr',
                      opacity: activeFaq === index ? 1 : 0,
                    }}
                  >
                    <div className="overflow-hidden">
                      <p className="pt-4 leading-relaxed text-[#687B96]">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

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

      {/* AI RECOMMENDATION MELAYANG */}
      <div className="group fixed bottom-6 right-6 z-50">
        {/* KARTU AI */}
        <button
          type="button"
          onClick={handleAIRecommendation}
          disabled={loading}
          className="absolute right-[72px] bottom-[-2px] z-0 flex h-36 w-[300px] max-w-[calc(100vw-32px)] origin-right scale-75 translate-x-5 items-center overflow-hidden rounded-[30px] border-2 border-[#DCE7FF] bg-gradient-to-r from-white to-[#F4F7FF] shadow-[0_8px_25px_rgba(41,79,152,0.18)] opacity-0 invisible transition-all duration-400 ease-out group-hover:visible group-hover:scale-100 group-hover:translate-x-0 group-hover:opacity-100 disabled:cursor-wait"
        >
          <div className="flex w-[280px] shrink-0 flex-col justify-center px-5 py-4">
            <h3 className="mb-2 flex items-center gap-2 text-base font-bold text-[#294F98]">
              <span className="text-yellow-400">✦</span>
              AI Recommendation
            </h3>

            <p className="mb-3 text-sm font-medium leading-relaxed text-[#34466C]">
              Anda bingung mencari beasiswa yang cocok?
            </p>

            <span className="self-center inline-flex items-center gap-2 rounded-full bg-[#294F98] px-5 py-2.5 text-xs font-bold text-white shadow-md transition-all duration-200 ease-out hover:scale-110 hover:bg-[#365FB0] hover:shadow-xl active:scale-95">
              Klik di sini untuk mencoba →
            </span>
          </div>
        </button>

        {/* MASKOT */}
        <button
          type="button"
          onClick={handleAIRecommendation}
          disabled={loading}
          title="AI Recommendation"
          aria-label="Buka AI Recommendation"
          className="relative z-10 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-[#DCE8FA] bg-white shadow-[0_5px_20px_rgba(41,79,152,0.20)] transition-transform duration-300 hover:scale-105 disabled:cursor-wait"
        >
          <img
            src={maskotAI}
            alt="Maskot AI BeasiswaHub"
            className="h-full w-full scale-110 object-contain"
          />
        </button>
      </div>
    </div>
  )
}

export default App