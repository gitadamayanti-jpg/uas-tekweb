
const BASE_URL = 'https://www.emsifa.com/api-wilayah-indonesia/v2'

const ambilArray = (result) => {
  if (Array.isArray(result)) return result
  if (Array.isArray(result.data)) return result.data

  throw new Error('Format data wilayah tidak sesuai')
}

export const getProvinsi = async () => {
  const response = await fetch(`${BASE_URL}/provinces.json`)

  if (!response.ok) {
    throw new Error('Gagal mengambil data provinsi')
  }

  const result = await response.json()
  return ambilArray(result)
}

export const getKabupatenKota = async (provinsiId) => {
  if (!provinsiId) return []

  const response = await fetch(
    `${BASE_URL}/regencies/${provinsiId}.json`
  )

  if (!response.ok) {
    throw new Error('Gagal mengambil data kabupaten/kota')
  }

  const result = await response.json()
  return ambilArray(result)
}