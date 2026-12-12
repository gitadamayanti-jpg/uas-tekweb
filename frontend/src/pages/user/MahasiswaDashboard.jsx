import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import logoUndiksha from '../../assets/logoundiksha.png'
import SEO from '../../components/SEO'

function MahasiswaDashboard() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const handleLogout = () => {
    setShowLogoutConfirm(true)
  }

  const konfirmasiLogout = async () => {
    setShowLogoutConfirm(false)
    setIsLoggingOut(true)

    try {
      await logout()
      navigate('/', { replace: true })
    } catch (error) {
      console.error('Gagal logout:', error)
      setIsLoggingOut(false)
    }
  }

  return (
  <div className="animate-[fadeIn_0.35s_ease-out] min-h-screen bg-[#F4F7FC]">
    <SEO
      title="Profile Mahasiswa"
      noindex
    />

      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

          {/* LOGO DAN NAMA WEBSITE */}
          <Link to="/" className="flex items-center gap-3">
            <img
              src={logoUndiksha}
              alt="Logo Undiksha"
              className="h-12 w-12 object-contain"
            />

            <span className="text-2xl font-bold text-[#294F98]">
              BeasiswaHub
            </span>
          </Link>

          {/* TOMBOL KELUAR */}
          <button
            onClick={handleLogout}
            className="rounded-lg bg-red-50 px-4 py-2 font-semibold text-red-600 transition hover:bg-red-100"
          >
            Keluar
          </button>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-6 py-10">

        {/* BREADCRUMB */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-sm"
        >
          <Link
            to="/"
            onClick={() => {
              sessionStorage.setItem('pageTransition', 'true')
            }}
            className="font-medium text-[#294F98] hover:underline"
          >
            Dashboard Utama
          </Link>

          <span className="text-[#9AA8BA]">›</span>

          <span className="font-semibold text-[#526581]">
            Dashboard Mahasiswa
          </span>
        </nav>

        {/* SAPAAN */}
        <section className="rounded-2xl bg-[#294F98] p-8 text-white md:p-10">
          <p className="text-sm text-blue-100">
            Dashboard Mahasiswa
          </p>

          <h1 className="mt-3 text-3xl font-bold">
            Halo, {user?.name || 'Mahasiswa'}!
          </h1>

          <p className="mt-3 max-w-2xl leading-relaxed text-blue-100">
            Selamat datang di BeasiswaHub. Temukan informasi beasiswa
            dan peluang pendidikan yang sesuai dengan kebutuhanmu.
          </p>
        </section>

        {/* PROFIL MAHASISWA */}
        <section className="mt-8 rounded-2xl bg-white p-8 shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-[#172B4D]">
                Profil Mahasiswa
              </h2>

              <p className="mt-2 text-sm text-[#687B96]">
                Informasi akun mahasiswa yang terdaftar di BeasiswaHub.
              </p>
            </div>
          </div>

          <div className="mt-6 border-t border-[#E1E9F5] pt-6">
            <h3 className="mb-5 font-semibold text-[#172B4D]">
              Informasi Akun
            </h3>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <p className="text-sm text-[#687B96]">Nama Lengkap</p>
                <p className="mt-1 font-medium text-[#172B4D]">
                  {user?.name || '-'}
                </p>
              </div>

              <div>
                <p className="text-sm text-[#687B96]">Email</p>
                <p className="mt-1 font-medium text-[#172B4D]">
                  {user?.email || '-'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* PENGATURAN MAHASISWA */}
        <section className="mt-6 rounded-2xl border border-[#E1E9F5] bg-white p-8 shadow-sm">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EAF2FC] text-[#294F98]">
                <svg
                  viewBox="0 0 24 24"
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.7 1.7-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5v.2h-2.4v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1L8 17l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H6.7v-2.4h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9L8 8.6l1.7-1.7.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5v-.2h2.4v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.7 1.7-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.2V14h-.2a1.7 1.7 0 0 0-1.5 1Z" />
                </svg>
              </div>

              <div>
                <h2 className="text-xl font-bold text-[#172B4D]">
                  Pengaturan
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-[#687B96]">
                  Atur preferensi notifikasi untuk mendapatkan informasi
                  beasiswa, pengingat deadline, dan rekomendasi yang sesuai
                  dengan kebutuhanmu.
                </p>
              </div>
            </div>

            <Link
              to="/mahasiswa/pengaturan"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#294F98] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1F3F7C]"
            >
              Buka Pengaturan
              <span>→</span>
            </Link>
          </div>
        </section>
      </main>

      {/* POPUP KONFIRMASI LOGOUT */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl text-red-600">
              !
            </div>

            <h2 className="mt-5 text-center text-xl font-bold text-[#172B4D]">
              Konfirmasi Logout
            </h2>

            <p className="mt-3 text-center text-sm leading-relaxed text-[#687B96]">
              Apakah Anda yakin ingin keluar dari akun mahasiswa?
            </p>

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 rounded-lg border border-[#DCE5F1] px-4 py-3 font-semibold text-[#526581] transition hover:bg-[#F4F7FC]"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={konfirmasiLogout}
                className="flex-1 rounded-lg bg-red-600 px-4 py-3 font-semibold text-white transition hover:bg-red-700"
              >
                Ya, Logout
              </button>
            </div>
          </div>
        </div>
      )}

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

      {/* ANIMASI FADE LOGOUT */}
      <div
        className={`pointer-events-none fixed inset-0 z-[100] bg-black transition-opacity duration-300 ease-in-out ${
          isLoggingOut ? 'opacity-70' : 'opacity-0'
        }`}
      ></div>
    </div>
  )
}

export default MahasiswaDashboard