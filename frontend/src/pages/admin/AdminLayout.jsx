
import { useState } from 'react'
import { Link, Outlet } from 'react-router-dom'

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <div className="min-h-screen bg-[#F4F7FC]">

      {/* OVERLAY UNTUK MOBILE */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed left-0 top-0 z-40 flex h-screen w-64 flex-col bg-[#294F98] p-6 text-white transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <h1 className="text-2xl font-bold">BeasiswaHub</h1>
          <p className="mt-2 text-sm text-blue-200">
            Admin Dashboard
          </p>
        </div>

        <nav className="mt-12 flex-1 space-y-3">
          <Link
            to="/admin"
            className="block rounded-lg px-4 py-3 transition hover:bg-white/10"
          >
            Dashboard
          </Link>

          <Link
            to="/admin/beasiswa"
            className="block rounded-lg px-4 py-3 transition hover:bg-white/10"
          >
            Data Beasiswa
          </Link>

          <Link
            to="/admin/pengaturan"
            className="block rounded-lg px-4 py-3 transition hover:bg-white/10"
          >
            Pengaturan
          </Link>
        </nav>

        <Link
          to="/"
          className="block rounded-lg px-4 py-3 transition hover:bg-white/10"
        >
          ← Kembali ke Website
        </Link>
      </aside>

      {/* KONTEN UTAMA */}
      <main
        className={`min-h-screen transition-all duration-300 ${
          sidebarOpen ? 'md:ml-64' : 'md:ml-0'
        }`}
      >
        {/* HEADER DAN TOMBOL MENU */}
        <header className="sticky top-0 z-20 flex items-center gap-4 border-b border-[#E1E9F5] bg-white px-6 py-4">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="rounded-lg p-2 text-2xl text-[#294F98] transition hover:bg-[#F0F4FA]"
            aria-label="Buka atau tutup sidebar"
          >
            ☰
          </button>

          <span className="font-semibold text-[#172B4D]">
            BeasiswaHub Admin
          </span>
        </header>

        <Outlet />
      </main>
    </div>
  )
}

export default AdminLayout