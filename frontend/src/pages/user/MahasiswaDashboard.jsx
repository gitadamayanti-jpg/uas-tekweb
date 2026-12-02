
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useBeasiswa } from '../../hooks/useBeasiswa'

function MahasiswaDashboard() {
  const { user, logout } = useAuth()

  const {
    data: scholarships = [],
    isLoading,
    isError,
  } = useBeasiswa()

  const handleLogout = async () => {
    await logout()
    window.location.href = '/login'
  }

  const latestScholarships = [...scholarships].slice(0, 3)

  return (
    <div className="min-h-screen bg-[#F4F7FC]">

      {/* NAVBAR */}
      <nav className="bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link to="/" className="text-2xl font-bold text-[#294F98]">
            BeasiswaHub
          </Link>

          <div className="flex items-center gap-5">
            <Link
              to="/mahasiswa/profil"
              className="font-medium text-[#526581] hover:text-[#294F98]"
            >
              Profil Saya
            </Link>

            <button
              onClick={handleLogout}
              className="rounded-lg bg-red-50 px-4 py-2 font-semibold text-red-600 hover:bg-red-100"
            >
              Keluar
            </button>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-6 py-10">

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

        {/* RINGKASAN */}
        <section className="mt-8 grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-[#687B96]">
              Total Beasiswa Tersedia
            </p>

            <h2 className="mt-3 text-3xl font-bold text-[#294F98]">
              {isLoading ? '...' : scholarships.length}
            </h2>

            <p className="mt-2 text-sm text-[#687B96]">
              Informasi beasiswa di BeasiswaHub
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-[#687B96]">
              Akun Saya
            </p>

            <h2 className="mt-3 text-xl font-bold text-[#172B4D]">
              Mahasiswa
            </h2>

            <Link
              to="/mahasiswa/profil"
              className="mt-3 inline-block text-sm font-semibold text-[#294F98] hover:underline"
            >
              Lengkapi profil →
            </Link>
          </div>
        </section>

        {/* AI RECOMMENDATION */}
        <section className="mt-8 rounded-2xl border border-[#DCE5F1] bg-white p-8">
          <div className="max-w-2xl">
            <span className="rounded-full bg-[#EAF2FC] px-3 py-1 text-xs font-bold text-[#294F98]">
              AI RECOMMENDATION
            </span>

            <h2 className="mt-5 text-2xl font-bold text-[#172B4D]">
              Temukan Beasiswa yang Cocok Untukmu
            </h2>

            <p className="mt-3 leading-relaxed text-[#687B96]">
              Tidak perlu mencari satu per satu. Lengkapi profil
              akademikmu dan temukan rekomendasi beasiswa berdasarkan
              kriteria yang sesuai dengan dirimu.
            </p>

            <Link
              to="/mahasiswa/rekomendasi"
              className="mt-6 inline-flex rounded-lg bg-[#294F98] px-6 py-3 font-semibold text-white transition hover:bg-[#1F3F7D]"
            >
              Coba Rekomendasi Beasiswa →
            </Link>
          </div>
        </section>

        {/* BEASISWA TERBARU */}
        <section className="mt-10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[#172B4D]">
                Beasiswa Terbaru
              </h2>

              <p className="mt-2 text-sm text-[#687B96]">
                Informasi beasiswa yang tersedia untuk mahasiswa Undiksha.
              </p>
            </div>

            <Link
              to="/"
              className="text-sm font-semibold text-[#294F98] hover:underline"
            >
              Lihat Semua
            </Link>
          </div>

          {isLoading && (
            <p className="mt-6 text-[#687B96]">
              Memuat informasi beasiswa...
            </p>
          )}

          {isError && (
            <p className="mt-6 text-red-600">
              Gagal mengambil data beasiswa.
            </p>
          )}

          {!isLoading && !isError && (
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {latestScholarships.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#E1E9F5] bg-white p-6 shadow-sm"
                >
                  <span className="rounded-full bg-[#EAF2FC] px-3 py-1 text-xs font-bold text-[#294F98]">
                    {item.kategori}
                  </span>

                  <h3 className="mt-4 text-lg font-bold text-[#172B4D]">
                    {item.nama}
                  </h3>

                  <p className="mt-2 text-sm text-[#294F98]">
                    {item.penyelenggara}
                  </p>

                  <Link
                    to={`/beasiswa/${item.id}`}
                    className="mt-5 inline-block text-sm font-semibold text-[#294F98] hover:underline"
                  >
                    Lihat Detail →
                  </Link>
                </div>
              ))}

              {scholarships.length === 0 && (
                <p className="text-sm text-[#687B96]">
                  Belum ada beasiswa yang tersedia.
                </p>
              )}
            </div>
          )}
        </section>

      </main>
    </div>
  )
}

export default MahasiswaDashboard