import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import App from '../App'
import DetailBeasiswa from '../pages/user/DetailBeasiswa'
import Login from '../pages/user/Login'
import Register from '../pages/user/Register'
import MahasiswaDashboard from '../pages/user/MahasiswaDashboard'
import ProfilMahasiswa from '../pages/user/ProfilMahasiswa'
import RekomendasiAI from '../pages/user/RekomendasiAI'
import AdminDashboard from '../pages/admin/AdminDashboard'
import TambahBeasiswa from '../pages/admin/TambahBeasiswa'
import DataBeasiswa from '../pages/admin/DataBeasiswa'
import EditBeasiswa from '../pages/admin/EditBeasiswa'
import AdminLayout from '../pages/admin/AdminLayout'
import AdminPengaturan from '../pages/admin/AdminPengaturan'
import PengaturanMahasiswa from '../pages/user/PengaturanMahasiswa'

function ProtectedRoute({ allowedRole, children }) {
  const { user, isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F7FC] text-[#526581]">
        Memeriksa sesi login...
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />
  }

  if (user?.role !== allowedRole) {
    if (user?.role === 'admin') {
      return <Navigate to="/admin" replace />
    }

    if (user?.role === 'mahasiswa') {
      return <Navigate to="/mahasiswa/dashboard" replace />
    }

    return <Navigate to="/login" replace />
  }

  return children
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* HALAMAN UMUM */}
        <Route path="/" element={<App />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* DETAIL BEASISWA DENGAN URL SEO-FRIENDLY */}
        <Route
          path="/beasiswa/:id/:slug"
          element={<DetailBeasiswa />}
        />

        {/* URL DETAIL LAMA TETAP DIDUKUNG */}
        <Route
          path="/beasiswa/:id"
          element={<DetailBeasiswa />}
        />

        {/* HALAMAN MAHASISWA */}
        <Route
          path="/mahasiswa/dashboard"
          element={
            <ProtectedRoute allowedRole="mahasiswa">
              <MahasiswaDashboard />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/mahasiswa/pengaturan"
          element={
            <ProtectedRoute allowedRole="mahasiswa">
              <PengaturanMahasiswa />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profil-mahasiswa"
          element={
            <ProtectedRoute allowedRole="mahasiswa">
              <ProfilMahasiswa />
            </ProtectedRoute>
          }
        />

        <Route
          path="/rekomendasi-beasiswa"
          element={
            <ProtectedRoute allowedRole="mahasiswa">
              <RekomendasiAI />
            </ProtectedRoute>
          }
        />

        {/* ALIAS URL LAMA */}
        <Route
          path="/mahasiswa/profil"
          element={<Navigate to="/profil-mahasiswa" replace />}
        />

        <Route
          path="/mahasiswa/rekomendasi"
          element={<Navigate to="/rekomendasi-beasiswa" replace />}
        />

        {/* HALAMAN ADMIN */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route
            index
            element={<Navigate to="/admin/dashboard" replace />}
          />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="beasiswa" element={<DataBeasiswa />} />
          <Route path="beasiswa/tambah" element={<TambahBeasiswa />} />
          <Route path="beasiswa/edit/:id" element={<EditBeasiswa />} />
          <Route path="pengaturan" element={<AdminPengaturan />} />
        </Route>

        {/* HALAMAN TIDAK DITEMUKAN */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRoutes