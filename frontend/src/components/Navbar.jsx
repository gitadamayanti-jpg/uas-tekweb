
import { useNavigate } from 'react-router-dom'
import logoUndiksha from '../assets/logoundiksha.png'

function Navbar() {
  const navigate = useNavigate()

  return (
    <nav className="flex items-center justify-between border-b border-blue-100 bg-white px-8 py-4 shadow-sm">
      <div className="flex items-center gap-3">
        <img
          src={logoUndiksha}
          alt="Logo Universitas Pendidikan Ganesha"
          className="h-14 w-14 object-contain"
        />

        <div>
          <h1 className="text-2xl font-bold leading-tight text-[#294F98]">
            BeasiswaHub
          </h1>
          <p className="text-xs font-medium text-[#687B96]">
            Platform Informasi Beasiswa Undiksha
          </p>
        </div>
      </div>

      <div className="flex items-center gap-6 text-[#344563]">
        <a
          href="/"
          className="font-medium transition hover:text-[#294F98]"
        >
          Beranda
        </a>

        <a
          href="#beasiswa"
          className="font-medium transition hover:text-[#294F98]"
        >
          Cari Beasiswa
        </a>

        <a
          href="#tentang"
          className="font-medium transition hover:text-[#294F98]"
        >
          Tentang Kami
        </a>

        <button
          onClick={() => navigate('/login')}
          className="rounded-lg bg-[#294F98] px-6 py-2.5 font-semibold text-white transition hover:bg-[#1F3F7D]"
        >
          Masuk
        </button>
      </div>
    </nav>
  )
}

export default Navbar