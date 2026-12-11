import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getProfile } from '../../services/profileService'
import { getEligibility } from '../../services/eligibilityService'
import { getRecommendation } from '../../services/recommendationService'
import RecommendationResults from '../../components/user/RecommendationResults'
import SEO from '../../components/SEO'

function RekomendasiAI() {
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [profilAda, setProfilAda] = useState(false)
  const [dataBelumLengkap, setDataBelumLengkap] = useState([])
  const [error, setError] = useState('')
  const [hasilEligibility, setHasilEligibility] = useState(null)
  const [hasilAI, setHasilAI] = useState(null)

  useEffect(() => {
    const muatRekomendasi = async () => {
      try {
        const profil = await getProfile()

        if (!profil) {
          setProfilAda(false)
          return
        }

        setProfilAda(true)

        const eligibility = await getEligibility()

        setDataBelumLengkap(
          eligibility.data_belum_lengkap || []
        )

        if (!eligibility.success || !eligibility.data) {
          setError(
            eligibility.message ||
            'Data profil belum lengkap untuk melakukan pencocokan.'
          )
          return
        }

        setHasilEligibility(eligibility.data)

        const recommendation = await getRecommendation()

        if (recommendation.success && recommendation.data) {
          setHasilAI(recommendation.data)
        } else {
          setError(
            recommendation.message ||
            'Rekomendasi AI belum dapat ditampilkan.'
          )
        }
      } catch (err) {
        console.error('Gagal memuat rekomendasi:', err)

        setError(
          err.response?.data?.message ||
          'Terjadi kesalahan saat mengambil data rekomendasi.'
        )
      } finally {
        setLoading(false)
      }
    }

    muatRekomendasi()
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F7FC] text-[#526581]">
        Memuat rekomendasi beasiswa...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F4F7FC] px-4 py-8">
      <SEO
        title="Rekomendasi AI Beasiswa"
        description="Temukan rekomendasi beasiswa yang sesuai dengan profil akademik, prestasi, dan minat mahasiswa Universitas Pendidikan Ganesha melalui BeasiswaHub."
      />

      <div className="mx-auto max-w-5xl">
        <Link
          to="/mahasiswa/dashboard"
          onClick={() => {
            sessionStorage.setItem('pageTransition', 'true')
          }}
          className="mb-6 inline-flex items-center text-sm font-medium text-[#294F98] hover:underline"
        >
          ← Kembali ke Dashboard
        </Link>

        <div className="mb-8 rounded-2xl bg-[#294F98] p-8 text-white">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-200">
            AI Recommendation
          </p>

          <h1 className="mb-3 text-3xl font-bold">
            Temukan Beasiswa yang Sesuai
          </h1>

          <p className="max-w-2xl text-sm leading-relaxed text-blue-100">
            Dapatkan rekomendasi beasiswa berdasarkan data profil
            akademik, prestasi, dan minat yang telah kamu lengkapi.
          </p>

          <Link
            to="/mahasiswa/profil"
            className="mt-5 inline-block rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-[#294F98] hover:bg-blue-50"
          >
            Lihat Profil Mahasiswa
          </Link>
        </div>

        {!profilAda && (
          <div className="rounded-xl border border-blue-100 bg-white p-8 text-center shadow-sm">
            <h2 className="mb-3 text-xl font-bold text-[#172B4D]">
              Profil Belum Tersedia
            </h2>

            <p className="mb-5 text-sm text-[#526581]">
              Lengkapi profil mahasiswa terlebih dahulu agar sistem
              dapat melakukan pencocokan dan memberikan rekomendasi beasiswa.
            </p>

            <Link
              to="/mahasiswa/profil"
              className="inline-block rounded-lg bg-[#294F98] px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Lengkapi Profil
            </Link>
          </div>
        )}

        {profilAda && !hasilEligibility && (
          <div className="rounded-xl border border-blue-100 bg-white p-8 shadow-sm">
            <h2 className="mb-3 text-xl font-bold text-[#172B4D]">
              Data Profil Perlu Dilengkapi
            </h2>

            <p className="mb-4 text-sm text-[#526581]">
              {error || 'Periksa kembali data profil mahasiswa.'}
            </p>

            {dataBelumLengkap.length > 0 && (
              <ul className="mb-5 list-inside list-disc text-sm text-[#526581]">
                {dataBelumLengkap.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            )}

            <Link
              to="/mahasiswa/profil"
              className="inline-block rounded-lg bg-[#294F98] px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Perbaiki Profil
            </Link>
          </div>
        )}

        {hasilEligibility && (
          <RecommendationResults
            eligibility={hasilEligibility}
            recommendation={hasilAI}
            recommendationError={error}
            onEdit={() => navigate('/mahasiswa/profil')}
          />
        )}
      </div>
    </div>
  )
}

export default RekomendasiAI