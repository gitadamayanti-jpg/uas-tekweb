import logoUndiksha from '../assets/logoundiksha.png'

function Navbar() {
  return (
    <nav className="flex items-center justify-between border-b border-blue-100 bg-white px-8 py-4 shadow-sm">

      {/* Logo dan Nama Website */}
      <div className="flex items-center gap-3">
        <img
          src={logoUndiksha}
          alt="Logo Universitas Pendidikan Ganesha"
          className="h-14 w-14 object-contain"
        />

        <h1 className="text-2xl font-bold text-[#294F98]">
          BeasiswaHub
        </h1>
      </div>

      {/* Menu Navigasi */}
      <div className="flex items-center gap-8 text-[#344563]">
        <a href="#" className="hover:text-[#294F98]">
          Beranda
        </a>

        <a href="#beasiswa" className="hover:text-[#294F98]">
          Cari Beasiswa
        </a>

        <a href="#tentang" className="hover:text-[#294F98]">
          Tentang Kami
        </a>
      </div>

      {/* Tombol Masuk */}
      <button className="rounded-lg bg-[#294F98] px-6 py-2.5 font-semibold text-white transition hover:bg-[#1F3F7D]">
        Masuk
      </button>

    </nav>
  )
}

export default Navbar