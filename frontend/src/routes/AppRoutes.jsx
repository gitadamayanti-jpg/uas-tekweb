
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import App from '../App'
import DetailBeasiswa from '../pages/user/DetailBeasiswa'

import AdminDashboard from '../pages/admin/AdminDashboard'
import TambahBeasiswa from '../pages/admin/TambahBeasiswa'
import DataBeasiswa from '../pages/admin/DataBeasiswa'
import EditBeasiswa from '../pages/admin/EditBeasiswa'

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* HALAMAN MAHASISWA */}
        <Route path="/" element={<App />} />
        <Route path="/beasiswa/:id" element={<DetailBeasiswa />} />

        {/* HALAMAN ADMIN */}
        <Route path="/admin" element={<AdminDashboard />} />

        {/* TAMBAH BEASISWA */}
        <Route
          path="/admin/beasiswa/tambah"
          element={<TambahBeasiswa />}
        />

        {/* DATA BEASISWA */}
        <Route
          path="/admin/beasiswa"
          element={<DataBeasiswa />}
        />

        {/* EDIT BEASISWA */}
        <Route
          path="/admin/beasiswa/edit/:id"
          element={<EditBeasiswa />}
        />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRoutes