import api from './api'

// Hasil pemeriksaan kelayakan resmi dari Laravel.
export const getEligibility = async () => {
  const response = await api.get('/eligibility')
  return response.data
}
