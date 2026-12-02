import { createContext, useContext, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user')
    return savedUser ? JSON.parse(savedUser) : null
  })

  const [loading, setLoading] = useState(false)

  // LOGIN ADMIN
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

      // Memeriksa role pengguna
      if (data.role !== 'admin') {
        throw new Error('Akun ini tidak memiliki akses sebagai Admin.')
      }

      // Menyimpan token dan data pengguna
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(data))

      setUser(data)

      return data
    } finally {
      setLoading(false)
    }
  }

  // LOGOUT
  const logout = async () => {
    try {
      await api.post('/logout')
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
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}