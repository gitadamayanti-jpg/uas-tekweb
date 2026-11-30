
import { Link } from 'react-router-dom'

function AdminDashboard() {
  const statistics = [
    {
      title: 'Total Beasiswa',
      number: '3',
      description: 'Data contoh sementara',
      icon: '📚',
    },
    {
      title: 'Beasiswa Internal',
      number: '1',
      description: 'Data contoh sementara',
      icon: '🏛️',
    },
    {
      title: 'Beasiswa Eksternal',
      number: '2',
      description: 'Data contoh sementara',
      icon: '🎓',
    },
  ]

  return (
    <div className="min-h-screen bg-[#F4F7FC]">

      {/* SIDEBAR */}
      <aside className="fixed left-0 top-0 hidden h-screen w-64 bg-[#294F98] p-6 text-white md:flex md:flex-col">
        <div>
          <h1 className="text-2xl font-bold">
            BeasiswaHub
          </h1>

          <p className="mt-2 text-sm text-blue-200">
            Admin Dashboard
          </p>
        </div>

        <nav className="mt-12 flex-1 space-y-3">
          <a
            href="#dashboard"
            className="block rounded-lg bg-white/20 px-4 py-3 font-semibold"
          >
            Dashboard
          </a>

          <Link
  to="/admin/beasiswa"
  className="block rounded-lg px-4 py-3 transition hover:bg-white/10"
>
  Data Beasiswa
</Link>

<Link
  to="/admin/beasiswa"
  className="inline-flex items-center justify-center rounded-lg border border-[#DCE5F1] px-6 py-3 font-semibold text-[#294F98] transition hover:bg-[#EAF2FC]"
>
  Lihat Data Beasiswa
</Link>

          <a
            href="#pengaturan"
            className="block rounded-lg px-4 py-3 transition hover:bg-white/10"
          >
            Pengaturan
          </a>
        </nav>

        <Link
          to="/"
          className="block rounded-lg px-4 py-3 transition hover:bg-white/10"
        >
          ← Kembali ke Website
        </Link>
      </aside>

      {/* KONTEN UTAMA */}
      <main className="px-6 py-8 md:ml-64 md:px-10">

        {/* HEADER */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-[#687B96]">
              Halaman Administrator
            </p>

            <h1 className="mt-1 text-3xl font-bold text-[#172B4D]">
              Dashboard
            </h1>
          </div>

          <div className="rounded-xl border border-[#E1E9F5] bg-white px-5 py-3 shadow-sm">
            <p className="text-sm font-semibold text-[#294F98]">
              Administrator
            </p>
            <p className="mt-1 text-xs text-[#8795A8]">
              Pengelola BeasiswaHub
            </p>
          </div>
        </header>

        {/* SAMBUTAN */}
        <section className="mt-8 rounded-2xl bg-gradient-to-r from-[#294F98] to-[#3C65AD] p-8 text-white">
          <p className="text-sm font-semibold tracking-wider text-blue-200">
            ADMINISTRATOR BEASISWAHUB
          </p>

          <h2 className="mt-3 text-2xl font-bold md:text-3xl">
            Selamat Datang, Admin!
          </h2>

          <p className="mt-3 max-w-2xl leading-relaxed text-blue-100">
            Kelola informasi beasiswa internal dan eksternal
            Universitas Pendidikan Ganesha melalui dashboard
            BeasiswaHub.
          </p>

          <Link
            to="/admin/beasiswa/tambah"
            className="mt-6 inline-block rounded-lg bg-white px-6 py-3 font-semibold text-[#294F98] transition hover:bg-blue-50"
          >
            + Tambah Beasiswa
          </Link>
        </section>

        {/* STATISTIK */}
        <section id="dashboard" className="mt-8">
          <h2 className="mb-5 text-xl font-bold text-[#172B4D]">
            Ringkasan Data
          </h2>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {statistics.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[#E1E9F5] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-[#687B96]">
                    {item.title}
                  </p>

                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EAF2FC] text-2xl">
                    {item.icon}
                  </span>
                </div>

                <h3 className="mt-4 text-3xl font-bold text-[#294F98]">
                  {item.number}
                </h3>

                <p className="mt-2 text-sm text-[#8795A8]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* PENGELOLAAN BEASISWA */}
        <section
          id="data-beasiswa"
          className="mt-8 rounded-2xl border border-[#E1E9F5] bg-white p-8 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#172B4D]">
                Pengelolaan Beasiswa
              </h2>

              <p className="mt-3 max-w-2xl leading-relaxed text-[#687B96]">
                Kelola informasi beasiswa yang tersedia di BeasiswaHub.
                Admin dapat menambahkan informasi beasiswa dan nantinya
                dapat melihat, mengubah, serta menghapus data.
              </p>
            </div>

            <span className="rounded-full bg-[#EAF2FC] px-4 py-2 text-xs font-bold text-[#294F98]">
              ADMIN
            </span>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/admin/beasiswa/tambah"
              className="inline-flex items-center justify-center rounded-lg bg-[#294F98] px-6 py-3 font-semibold text-white transition hover:bg-[#1F3F7D]"
            >
              + Tambah Beasiswa
            </Link>

            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-lg border border-[#DCE5F1] px-6 py-3 font-semibold text-[#294F98] transition hover:bg-[#EAF2FC]"
            >
              Lihat Website
            </Link>
          </div>
        </section>

        {/* PENGATURAN */}
        <section
          id="pengaturan"
          className="mt-8 rounded-2xl border border-[#E1E9F5] bg-white p-8 shadow-sm"
        >
          <h2 className="text-xl font-bold text-[#172B4D]">
            Pengaturan
          </h2>

          <p className="mt-3 leading-relaxed text-[#687B96]">
            Halaman pengaturan administrator akan dikembangkan
            untuk mengelola informasi dan konfigurasi BeasiswaHub.
          </p>
        </section>

        {/* FOOTER */}
        <footer className="py-8 text-center text-sm text-[#8795A8]">
          © 2026 BeasiswaHub. Universitas Pendidikan Ganesha.
        </footer>

      </main>
    </div>
  )
}

export default AdminDashboard