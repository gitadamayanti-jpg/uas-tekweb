
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import App from '../App'
import DetailBeasiswa from '../pages/user/DetailBeasiswa'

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
  <Route path="/beasiswa/:id" element={<DetailBeasiswa />} />

  {/* LAYOUT ADMIN */}
  <Route path="/admin" element={<AdminLayout />}>

    {/* DASHBOARD */}
    <Route index element={<AdminDashboard />} />

    {/* DATA BEASISWA */}
    <Route path="beasiswa" element={<DataBeasiswa />} />

    {/* TAMBAH BEASISWA */}
    <Route path="beasiswa/tambah" element={<TambahBeasiswa />} />

    {/* EDIT BEASISWA */}
    <Route path="beasiswa/edit/:id" element={<EditBeasiswa />} />

    {/* PENGATURAN */}
    <Route path="pengaturan" element={<AdminPengaturan />} />

  </Route>
</Routes>
</BrowserRouter>

  )
}

export default AppRoutes