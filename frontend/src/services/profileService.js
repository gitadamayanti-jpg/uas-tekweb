import api from './api'

// Profil mahasiswa yang sedang login.
export const getProfile = async () => {
  const response = await api.get('/profiles')

  const data = response.data.data

  if (Array.isArray(data)) {
    return data[0] ?? null
  }

  return data ?? null
}

export const createProfile = async (payload) => {
  const response = await api.post('/profiles', payload)
  return response.data.data
}

export const updateProfile = async (id, payload) => {
  const response = await api.put(`/profiles/${id}`, payload)
  return response.data.data
}
