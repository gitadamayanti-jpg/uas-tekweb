
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../services/api'

function ProfilMahasiswa() {
  const { user } = useAuth()
  const [profil, setProfil] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const ambilProfil = async () => {
      try {
        const response = await api.get('/profiles')
        const data = response.data.data

        if (data && data.length > 0) {
          setProfil(data[0])
        }
      } catch (error) {
        console.error('Gagal mengambil profil:', error)
      } finally {
        setLoading(false)
      }
    }

    ambilProfil()
  }, [])

  return (
    <div className="min-h-screen bg-[#F4F7FC] px-4 py-10 md:px-10">
      <div className="max-w-5xl mx-auto">

        <Link
          to="/mahasiswa/dashboard"
          className="inline-block mb-6 text-[#294F98] font-medium hover:underline"
        >
          ← Kembali ke Dashboard
        </Link>

        <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8">
          <h1 className="text-2xl font-bold text-[#172B4D]">
            Profil Mahasiswa
          </h1>

          <p className="text-[#687B96] mt-2">
            Informasi akun mahasiswa yang terdaftar di BeasiswaHub.
          </p>

          <div className="border-t border-gray-100 mt-6 pt-6">
            <h2 className="font-semibold text-[#172B4D] mb-5">
              Informasi Akun
            </h2>

            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <p className="text-sm text-[#687B96]">Nama Lengkap</p>
                <p className="font-medium text-[#172B4D] mt-1">
                  {user?.name || '-'}
                </p>
              </div>

              <div>
                <p className="text-sm text-[#687B96]">Email</p>
                <p className="font-medium text-[#172B4D] mt-1">
                  {user?.email || '-'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8 mt-6">
          <h2 className="text-xl font-bold text-[#172B4D]">
            Data Profil Mahasiswa
          </h2>

          {loading ? (
            <p className="text-[#687B96] mt-5">
              Memuat informasi profil...
            </p>
          ) : (
            <div className="mt-5">
              {profil ? (
                <div className="bg-blue-50 rounded-xl p-5">
                  <p className="font-semibold text-[#294F98]">
                    Data dasar sudah tersimpan
                  </p>
                  <p className="text-sm text-[#526581] mt-2">
                    Data akademik yang sudah kamu simpan akan digunakan
                    untuk membantu proses rekomendasi beasiswa.
                  </p>
                </div>
              ) : (
                <div className="bg-blue-50 rounded-xl p-5">
                  <p className="font-semibold text-[#294F98]">
                    Data profil belum dilengkapi
                  </p>
                  <p className="text-sm text-[#526581] mt-2">
                    Kamu tidak perlu mengisi data sekarang.
                    Ketika menggunakan fitur AI Recommendation,
                    BeasiswaHub akan meminta informasi akademik,
                    prestasi, pengalaman organisasi, minat, dan data UKT.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}

export default ProfilMahasiswa