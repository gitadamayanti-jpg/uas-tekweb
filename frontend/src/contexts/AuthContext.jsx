import { createContext, useContext, useState, useEffect } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user')

    try {
      return savedUser ? JSON.parse(savedUser) : null
    } catch {
      localStorage.removeItem('user')
      return null
    }
  })

  const [loading, setLoading] = useState(false)

  // Mengambil data pengguna dari Laravel
    const getUser = async () => {
      try {
        const response = await api.get('/user')
        const userData = response.data

        localStorage.setItem('user', JSON.stringify(userData))
        setUser(userData)

        return userData
      } catch (error) {
        if (error.response?.status === 401) {
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          setUser(null)
        }

        throw error
      }
    }

    // Memeriksa sesi login saat aplikasi pertama kali dibuka
      useEffect(() => {
        const token = localStorage.getItem('token')

        if (token) {
          getUser().catch(() => {
            console.log('Sesi login tidak ditemukan atau sudah berakhir.')
          })
        }
      }, [])

  // LOGIN ADMIN DAN MAHASISWA
  const login = async (email, password) => {
    setLoading(true)

    try {
      const response = await api.post('/login', {
        email,
        password,
      })

      const { data, token } = response.data

      if (!token || !data) {
        throw new Error('Data login dari server tidak lengkap.')
      }

      if (!['admin', 'mahasiswa'].includes(data.role)) {
        throw new Error('Role pengguna tidak dikenali.')
      }

      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(data))

      setUser(data)

      return data
    } finally {
      setLoading(false)
    }
  }

  // REGISTER MAHASISWA
  const register = async (
    name,
    email,
    password,
    password_confirmation
  ) => {
    setLoading(true)

    try {
      const response = await api.post('/register', {
        name,
        email,
        password,
        password_confirmation,
      })

      return response.data
    } finally {
      setLoading(false)
    }
  }

  // LOGOUT
  const logout = async () => {
    try {
      if (localStorage.getItem('token')) {
        await api.post('/logout')
      }
    } finally {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        isMahasiswa: user?.role === 'mahasiswa',
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}