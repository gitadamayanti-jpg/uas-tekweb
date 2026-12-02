
import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [profileOpen, setProfileOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const profileRef = useRef(null)

  // Menutup dropdown jika area luar diklik
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const handleLogout = () => {
  const konfirmasi = window.confirm(
    'Apakah Anda yakin ingin keluar dari akun administrator?'
  )

  if (konfirmasi) {
    setProfileOpen(false)
    setIsLoggingOut(true)

    window.setTimeout(() => {
      window.location.href = '/'
    }, 1000)
  }
}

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

      
      <nav className="mt-10 flex-1 space-y-3">
        <NavLink
          to="/admin"
          end
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-4 py-3 font-semibold
            transition-all duration-300 ease-in-out
            hover:-translate-y-0.5 active:scale-[0.98]
            ${
              isActive
                ? 'bg-white text-[#294F98] shadow-md'
                : 'bg-[#365FA5] text-white hover:bg-[#426EB5] hover:shadow-md'
            }`
          }
        >
          <span className="text-lg"></span>
          Dashboard
        </NavLink>

        <NavLink
          to="/admin/beasiswa"
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-4 py-3 font-semibold
            transition-all duration-300 ease-in-out
            hover:-translate-y-0.5 active:scale-[0.98]
            ${
              isActive
                ? 'bg-white text-[#294F98] shadow-md'
                : 'bg-[#365FA5] text-white hover:bg-[#426EB5] hover:shadow-md'
            }`
          }
        >
          <span className="text-lg"></span>
          Data Beasiswa
        </NavLink>

        <NavLink
          to="/admin/pengaturan"
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-4 py-3 font-semibold
            transition-all duration-300 ease-in-out
            hover:-translate-y-0.5 active:scale-[0.98]
            ${
              isActive
                ? 'bg-white text-[#294F98] shadow-md'
                : 'bg-[#365FA5] text-white hover:bg-[#426EB5] hover:shadow-md'
            }`
          }
        >
          <span className="text-lg"></span>
          Pengaturan
        </NavLink>
      </nav>

      </aside>

      {/* KONTEN UTAMA */}
      <main
        className={`min-h-screen transition-all duration-300 ${
          sidebarOpen ? 'md:ml-64' : 'md:ml-0'
        }`}
      >
        {/* HEADER */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#E1E9F5] bg-white px-6 py-4">

          {/* KIRI: TOMBOL MENU DAN JUDUL */}
          <div className="flex items-center gap-4">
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
          </div>

          {/* KANAN: PROFIL ADMIN */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-3 rounded-xl px-3 py-2 transition hover:bg-[#F4F7FC]"
              aria-expanded={profileOpen}
              aria-label="Menu profil administrator"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EAF2FC] text-[#294F98]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 21a8 8 0 0 0-16 0" />
                  <circle cx="12" cy="8" r="4" />
                </svg>
              </div>

              <div className="hidden text-left sm:block">
                <p className="text-sm font-bold text-[#172B4D]">
                  Super Admin
                </p>
                <p className="text-xs text-[#687B96]">
                  Administrator
                </p>
              </div>

              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`text-[#687B96] transition-transform ${
                  profileOpen ? 'rotate-180' : ''
                }`}
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            
            {/* DROPDOWN PROFIL */}
            {profileOpen && (
              <div className="absolute right-0 top-full z-50 mt-3 w-72 overflow-hidden rounded-xl border border-[#E1E9F5] bg-white shadow-xl">

                {/* IDENTITAS ADMIN */}
                <div className="p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF2FC] text-[#294F98]">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="26"
                        height="26"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M20 21a8 8 0 0 0-16 0" />
                        <circle cx="12" cy="8" r="4" />
                      </svg>
                    </div>

                    <div>
                      <p className="font-bold text-[#172B4D]">
                        Administrator
                      </p>
                      <p className="text-xs text-[#687B96]">
                        BeasiswaHub
                      </p>
                    </div>
                  </div>

                  {/* USERNAME */}
                  <div className="rounded-lg bg-[#F4F7FC] p-3">
                    <p className="text-xs font-medium text-[#687B96]">
                      Username
                    </p>
                    <p className="mt-1 font-semibold text-[#172B4D]">
                      Super Admin
                    </p>
                  </div>

                  {/* EMAIL */}
                  <div className="mt-3 rounded-lg bg-[#F4F7FC] p-3">
                    <p className="text-xs font-medium text-[#687B96]">
                      Email
                    </p>
                    <p className="mt-1 break-all font-semibold text-[#172B4D]">
                      admin@gmail.com
                    </p>
                  </div>
                </div>

                {/* TOMBOL LOGOUT */}
                <div className="border-t border-[#E1E9F5] p-3">
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-lg bg-red-50 px-4 py-3 font-semibold text-red-600 transition hover:bg-red-100"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="19"
                      height="19"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" x2="9" y1="12" y2="12" />
                    </svg>
                    Logout
                  </button>
                </div>

              </div>
            )}

          </div>
        </header>

        <Outlet />
      </main>
      {/* ANIMASI FADE LOGOUT */}
      <div
        className={`pointer-events-none fixed inset-0 z-[100] bg-black transition-opacity duration-[1200ms] ease-in-out ${
          isLoggingOut
            ? 'opacity-70'
            : 'opacity-0'
        }`}
      ></div>
    </div>
  )
}

export default AdminLayout