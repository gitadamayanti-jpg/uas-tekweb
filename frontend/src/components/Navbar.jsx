import { Link, useNavigate } from 'react-router-dom'
import logoUndiksha from '../assets/logoundiksha.png'

function Navbar() {
  const navigate = useNavigate()

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-blue-100 bg-white shadow-sm">
      <div className="flex min-h-[94px] items-center justify-between px-6 md:px-10 lg:px-12">

        {/* LOGO DAN IDENTITAS */}
        <Link to="/" className="flex shrink-0 items-center gap-3">
          <img
            src={logoUndiksha}
            alt="Logo Universitas Pendidikan Ganesha"
            className="h-14 w-14 object-contain md:h-16 md:w-16"
          />

          <div>
            <h1 className="text-xl font-bold leading-tight text-[#294F98] md:text-[26px]">
              BeasiswaHub
            </h1>
            <p className="mt-1 text-[11px] font-medium text-[#687B96] md:text-xs">
              Platform Informasi Beasiswa Undiksha
            </p>
          </div>
        </Link>

        {/* MENU NAVIGASI */}
        <div className="flex items-center gap-4 text-sm text-[#344563] md:gap-7 md:text-base lg:gap-8">
          <Link
  to="/"
  onClick={() => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }}
  className="font-medium transition-colors hover:text-[#294F98]"
>
  Beranda
</Link>

          <a
            href="#beasiswa"
            onClick={(e) => {
              e.preventDefault()
              document.getElementById('beasiswa')?.scrollIntoView({
                behavior: 'smooth',
              })
            }}
            className="font-medium transition-colors hover:text-[#294F98]"
          >
            Daftar Beasiswa
          </a>

          <a
            href="#tentang"
            onClick={(e) => {
              e.preventDefault()
              document.getElementById('tentang')?.scrollIntoView({
                behavior: 'smooth',
              })
            }}
            className="font-medium transition-colors hover:text-[#294F98]"
          >
            Tentang Kami
          </a>

          <button
            onClick={() => navigate('/login')}
            className="rounded-lg bg-[#294F98] px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-[#1F3F7D] md:px-7"
          >
            Masuk
          </button>
        </div>

      </div>
    </nav>
  )
}

export default Navbar