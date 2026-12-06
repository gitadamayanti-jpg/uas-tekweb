
import { useEffect, useState } from 'react'
import api from '../services/api'
import { AuthContext } from './AuthContextValue'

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

  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem('token'))
  )

  // Validasi sesi tersimpan saat aplikasi dibuka kembali.
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) return undefined

    let active = true

    api.get('/user')
      .then((response) => {
        if (!active) return
        localStorage.setItem('user', JSON.stringify(response.data))
        setUser(response.data)
      })
      .catch((error) => {
        if (!active) return
        if (error.response?.status === 401) {
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          setUser(null)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const login = async (email, password) => {
    setLoading(true)

    try {
      const response = await api.post('/login', { email, password })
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

  const register = async (name, email, password, password_confirmation) => {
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
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        isMahasiswa: user?.role === 'mahasiswa',
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}