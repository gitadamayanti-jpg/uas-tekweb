import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getProfile } from '../../services/profileService'
import { getEligibility } from '../../services/eligibilityService'
import { getRecommendation } from '../../services/recommendationService'
import RecommendationResults from '../../components/user/RecommendationResults'
import SEO from '../../components/SEO'

function RekomendasiAI() {
  const navigate = useNavigate()
  const requestStarted = useRef(false)

  const [loading, setLoading] = useState(true)
  const [dataBelumLengkap, setDataBelumLengkap] = useState([])
  const [hasilEligibility, setHasilEligibility] = useState(null)
  const [hasilAI, setHasilAI] = useState(null)
  const [errorEligibility, setErrorEligibility] = useState('')
  const [errorRecommendation, setErrorRecommendation] = useState('')

  useEffect(() => {
    // Mencegah request ganda saat React StrictMode berjalan di development.
    if (requestStarted.current) return
    requestStarted.current = true

    const muatRekomendasi = async () => {
      try {
        const profil = await getProfile()

        // Mahasiswa yang belum memiliki profil langsung diarahkan ke form profil.
        if (!profil) {
          navigate('/mahasiswa/profil', {
            replace: true,
            state: { fromAIRecommendation: true },
          })
          return
        }

        // Eligibility Matching dijalankan secara terpisah.
        try {
          const eligibility = await getEligibility()

          setDataBelumLengkap(
            Array.isArray(eligibility?.data_belum_lengkap)
              ? eligibility.data_belum_lengkap
              : []
          )

          if (eligibility?.success && eligibility?.data) {
            setHasilEligibility(eligibility.data)
          } else {
            setErrorEligibility(
              eligibility?.message ||
              'Data profil belum lengkap untuk melakukan pencocokan.'
            )
          }
        } catch (err) {
          console.error('Gagal memuat Eligibility:', err)

          setErrorEligibility(
            err.response?.data?.message ||
            'Terjadi kendala saat menganalisis kelayakan beasiswa.'
          )
        }

        // AI Recommendation tetap dijalankan meskipun Eligibility gagal.
        try {
          const recommendation = await getRecommendation()

          if (recommendation?.success && recommendation?.data) {
            setHasilAI(recommendation.data)
          } else {
            setErrorRecommendation(
              recommendation?.message ||
              'Rekomendasi AI belum dapat ditampilkan.'
            )
          }
        } catch (err) {
          console.error('Gagal memuat AI Recommendation:', err)

          setErrorRecommendation(
            err.response?.data?.message ||
            'Terjadi kendala saat mengambil rekomendasi AI.'
          )
        }
      } catch (err) {
        console.error('Gagal memeriksa profil mahasiswa:', err)

        setErrorEligibility(
          err.response?.data?.message ||
          'Data profil gagal dimuat. Periksa koneksi dan sesi login.'
        )
      } finally {
        setLoading(false)
      }
    }

    muatRekomendasi()
  }, [navigate])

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

        {!hasilEligibility && (
          <div className="rounded-xl border border-blue-100 bg-white p-8 shadow-sm">
            <h2 className="mb-3 text-xl font-bold text-[#172B4D]">
              Hasil Pencocokan Belum Tersedia
            </h2>

            <p className="mb-4 text-sm text-[#526581]">
              {errorEligibility ||
                'Hasil pencocokan kelayakan beasiswa belum dapat ditampilkan.'}
            </p>

            {dataBelumLengkap.length > 0 && (
              <div className="mb-5">
                <p className="mb-2 text-sm font-semibold text-[#526581]">
                  Data yang perlu diperiksa:
                </p>

                <ul className="list-inside list-disc text-sm text-[#526581]">
                  {dataBelumLengkap.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            <Link
              to="/mahasiswa/profil"
              className="inline-block rounded-lg bg-[#294F98] px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Periksa Profil Mahasiswa
            </Link>
          </div>
        )}

        {hasilEligibility && (
          <RecommendationResults
            eligibility={hasilEligibility}
            recommendation={hasilAI}
            recommendationError={errorRecommendation}
            onEdit={() => navigate('/mahasiswa/profil')}
          />
        )}
      </div>
    </div>
  )
}

export default RekomendasiAI