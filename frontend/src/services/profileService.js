import api from './api'

// Profil mahasiswa yang sedang login.
export const getProfile = async () => {
  const response = await api.get('/profiles')
  return response.data.data?.[0] ?? null
}

export const createProfile = async (payload) => {
  const response = await api.post('/profiles', payload)
  return response.data.data
}

export const updateProfile = async (id, payload) => {
  const response = await api.put(`/profiles/${id}`, payload)
  return response.data.data
}
