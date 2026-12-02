import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import { useAuth } from '../contexts/AuthContext'

import App from '../App'
import DetailBeasiswa from '../pages/user/DetailBeasiswa'
import Login from '../pages/user/Login'
import Register from '../pages/user/Register'
import MahasiswaDashboard from '../pages/user/MahasiswaDashboard'

import AdminDashboard from '../pages/admin/AdminDashboard'
import TambahBeasiswa from '../pages/admin/TambahBeasiswa'
import DataBeasiswa from '../pages/admin/DataBeasiswa'
import EditBeasiswa from '../pages/admin/EditBeasiswa'
import AdminLayout from '../pages/admin/AdminLayout'
import AdminPengaturan from '../pages/admin/AdminPengaturan'

function ProtectedRoute({ allowedRole, children }) {
  const { user, isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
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
        <Route path="/beasiswa/:id" element={<DetailBeasiswa />} />

        {/* DASHBOARD MAHASISWA */}
        <Route
          path="/mahasiswa/dashboard"
          element={
            <ProtectedRoute allowedRole="mahasiswa">
              <MahasiswaDashboard />
            </ProtectedRoute>
          }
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
          <Route index element={<AdminDashboard />} />
          <Route path="beasiswa" element={<DataBeasiswa />} />
          <Route path="beasiswa/tambah" element={<TambahBeasiswa />} />
          <Route path="beasiswa/edit/:id" element={<EditBeasiswa />} />
          <Route path="pengaturan" element={<AdminPengaturan />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRoutes