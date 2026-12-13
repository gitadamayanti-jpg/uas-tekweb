
import api from './api'

// Mengambil daftar kategori beasiswa
export const getKategori = async () => {
  const response = await api.get('/kategori')
  return response.data.data
}

// Mengambil data beasiswa dengan pagination dan filter
export const getBeasiswa = async ({
  page = 1,
  limit = 6,
  kategori = '',
  keyword = '',
} = {}) => {
  const response = await api.get('/beasiswa', {
    params: {
      page,
      limit,
      kategori,
      keyword,
    },
  })

  return response.data
}

// Mengambil detail beasiswa
export const getDetailBeasiswa = async (id) => {
  const response = await api.get(`/beasiswa/${id}`)
  return response.data.data
}

// Menambahkan beasiswa
export const tambahBeasiswa = async (data) => {
  const response = await api.post('/beasiswa', data)
  return response.data.data
}

// Mengubah beasiswa
export const editBeasiswa = async (id, data) => {
  const response = await api.put(`/beasiswa/${id}`, data)
  return response.data.data
}

// Menghapus beasiswa
export const hapusBeasiswa = async (id) => {
  const response = await api.delete(`/beasiswa/${id}`)
  return response.data
}