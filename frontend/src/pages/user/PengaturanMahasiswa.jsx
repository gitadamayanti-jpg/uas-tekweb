import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import logoUndiksha from '../../assets/logoundiksha.png'

const defaultNotifikasi = {
  beasiswaBaru: true,
  deadline: true,
  rekomendasi: true,
  pembaruan: false,
}

const getSavedData = () => {
  try {
    const saved = localStorage.getItem('mahasiswaNotifikasi')
    return saved
      ? { ...defaultNotifikasi, ...JSON.parse(saved) }
      : defaultNotifikasi
  } catch {
    return defaultNotifikasi
  }
}

function PengaturanMahasiswa() {
  const navigate = useNavigate()
  const { logout } = useAuth()

  const [notifikasi, setNotifikasi] = useState(getSavedData)
  const [pesan, setPesan] = useState('')
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
   useEffect(() => {
    window.scrollTo({
        top: 0,
        left: 0,
        behavior: 'instant',
    })
    }, [])

  const ubahNotifikasi = (key) => {
    const perubahan = {
      ...notifikasi,
      [key]: !notifikasi[key],
    }

    setNotifikasi(perubahan)
    localStorage.setItem(
      'mahasiswaNotifikasi',
      JSON.stringify(perubahan)
    )

    setPesan('Pengaturan notifikasi berhasil diperbarui!')

    setTimeout(() => {
      setPesan('')
    }, 3000)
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

  const daftarNotifikasi = [
    {
      key: 'beasiswaBaru',
      title: 'Informasi Beasiswa Baru',
      desc: 'Pemberitahuan ketika terdapat beasiswa baru yang ditambahkan.',
    },
    {
      key: 'deadline',
      title: 'Deadline Beasiswa',
      desc: 'Pengingat ketika batas pendaftaran beasiswa sudah dekat.',
    },
    {
      key: 'rekomendasi',
      title: 'Rekomendasi Beasiswa',
      desc: 'Pemberitahuan mengenai beasiswa yang sesuai dengan profil dan kriteria kamu.',
    },
    {
      key: 'pembaruan',
      title: 'Pembaruan Informasi',
      desc: 'Pemberitahuan ketika terdapat perubahan informasi beasiswa.',
    },
  ]

  const sectionClass =
    'rounded-2xl border border-[#E1E9F5] bg-white p-6 shadow-sm md:p-8'

  return (
    <div className="min-h-screen bg-[#F4F7FC]">
      {/* NAVBAR - MENGIKUTI DASHBOARD MAHASISWA */}
      <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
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

          <button
            type="button"
            onClick={() => setShowLogoutConfirm(true)}
            disabled={isLoggingOut}
            className="rounded-lg bg-red-50 px-4 py-2 font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
          >
            {isLoggingOut ? 'Keluar...' : 'Keluar'}
          </button>
        </div>
      </nav>

      <main className="mx-auto min-h-[calc(100vh-180px)] max-w-7xl px-6 py-10">
        {/* BREADCRUMB */}
        <div className="mb-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex flex-wrap items-center gap-2 text-sm"
          >
            <Link
              to="/"
              className="font-medium text-[#294F98] hover:underline"
            >
              Dashboard Utama
            </Link>

            <span className="text-[#9AA8BA]">›</span>

            <Link
              to="/mahasiswa/dashboard"
              className="font-medium text-[#294F98] hover:underline"
            >
              Dashboard Mahasiswa
            </Link>

            <span className="text-[#9AA8BA]">›</span>

            <span className="font-semibold text-[#526581]">
              Pengaturan
            </span>
          </nav>

          <h1 className="text-2xl font-bold text-[#294F98]">
            Pengaturan
          </h1>

          <p className="mt-2 text-sm text-[#71829B]">
            Kelola preferensi notifikasi akun BeasiswaHub kamu.
          </p>
        </div>

        {/* NOTIFIKASI SUKSES */}
        {pesan && (
          <div
            role="status"
            className="mb-6 flex items-center gap-3 rounded-xl border border-[#BBDCC8] bg-[#F0FDF4] px-5 py-4 text-sm font-medium text-[#247A45]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#DCFCE7] font-bold">
              ✓
            </span>
            {pesan}
          </div>
        )}

        <div className="space-y-6">
          {/* PENGATURAN NOTIFIKASI */}
          <section className={sectionClass}>
            <div className="mb-6 border-b border-[#EAF0F7] pb-5">
              <h2 className="text-lg font-bold text-[#294F98]">
                Pengaturan Notifikasi
              </h2>

              <p className="mt-1 text-sm text-[#8795A8]">
                Pilih jenis pemberitahuan yang ingin kamu aktifkan.
              </p>
            </div>

            <div className="space-y-6">
              {daftarNotifikasi.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-5"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#294F98]">
                      {item.title}
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-[#8795A8]">
                      {item.desc}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-label={item.title}
                    aria-checked={notifikasi[item.key]}
                    onClick={() => ubahNotifikasi(item.key)}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 ${
                      notifikasi[item.key]
                        ? 'bg-[#294F98]'
                        : 'bg-[#CBD5E1]'
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all duration-200 ${
                        notifikasi[item.key] ? 'left-6' : 'left-1'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* INFORMASI */}
          <section className={sectionClass}>
            <h2 className="text-lg font-bold text-[#294F98]">
              Informasi Notifikasi
            </h2>

            <div className="mt-5 rounded-xl border border-[#DCE8F8] bg-[#EFF6FF] p-5">
              <p className="text-sm font-semibold text-[#294F98]">
                Preferensi Notifikasi
              </p>

              <p className="mt-2 text-sm leading-relaxed text-[#71829B]">
                Pengaturan ini menyimpan preferensi notifikasi akun kamu.
                Perubahan akan tersimpan secara otomatis. Pengiriman
                notifikasi aktual memerlukan integrasi sistem notifikasi.
              </p>
            </div>
          </section>
        </div>
      </main>

      {/* MODAL KONFIRMASI LOGOUT */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-xl">
            <h2 className="text-xl font-bold text-[#172B4D]">
              Konfirmasi Logout
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-[#687B96]">
              Apakah kamu yakin ingin keluar dari akun BeasiswaHub?
            </p>

            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="rounded-lg border border-[#DCE4EF] px-5 py-2.5 text-sm font-semibold text-[#526581] transition hover:bg-gray-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={konfirmasiLogout}
                className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                Ya, Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER - SAMA DENGAN DASHBOARD UTAMA */}
      <footer className="bg-[#294F98] px-8 py-8 text-center text-white">
        <h2 className="text-xl font-bold">BeasiswaHub</h2>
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

export default PengaturanMahasiswa