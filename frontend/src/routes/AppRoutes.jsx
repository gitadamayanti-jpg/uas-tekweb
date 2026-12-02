import { BrowserRouter, Routes, Route } from 'react-router-dom'

import App from '../App'
import DetailBeasiswa from '../pages/user/DetailBeasiswa'
import Login from '../pages/user/Login'

import AdminDashboard from '../pages/admin/AdminDashboard'
import TambahBeasiswa from '../pages/admin/TambahBeasiswa'
import DataBeasiswa from '../pages/admin/DataBeasiswa'
import EditBeasiswa from '../pages/admin/EditBeasiswa'
import AdminLayout from '../pages/admin/AdminLayout'
import AdminPengaturan from '../pages/admin/AdminPengaturan'

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* HALAMAN MAHASISWA */}
        <Route path="/" element={<App />} />
        <Route path="/login" element={<Login />} />
        <Route path="/beasiswa/:id" element={<DetailBeasiswa />} />

        {/* LAYOUT ADMIN */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="beasiswa" element={<DataBeasiswa />} />
          <Route path="beasiswa/tambah" element={<TambahBeasiswa />} />
          <Route path="beasiswa/edit/:id" element={<EditBeasiswa />} />
          <Route path="pengaturan" element={<AdminPengaturan />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default AppRoutes