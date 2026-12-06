
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

// Mengirim token autentikasi pada setiap request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => Promise.reject(error)
)

// Menangani response error dari Laravel
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status

    if (status === 401) {
      console.log('401: Sesi login tidak valid atau telah berakhir.')
    } else if (status === 403) {
      console.log('403: Kamu tidak memiliki akses.')
    } else if (status === 404) {
      console.log('404: Data atau endpoint tidak ditemukan.')
    } else if (status >= 500) {
      console.log('500: Terjadi kesalahan pada server.')
    }

    return Promise.reject(error)
  }
)

export default api