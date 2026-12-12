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
  const [dataBelumLengkap, setDataBelumLengkap] = useState([])
  const [hasilEligibility, setHasilEligibility] = useState(null)
  const [hasilAI, setHasilAI] = useState(null)
  const [errorEligibility, setErrorEligibility] = useState('')
  const [errorRecommendation, setErrorRecommendation] = useState('')

  useEffect(() => {

    let masihAktif = true

    const muatRekomendasi = async () => {
      try {
        const profil = await getProfile()

        if (!masihAktif) return

        if (!profil) {
          navigate('/mahasiswa/profil', {
            replace: true,
            state: { fromAIRecommendation: true },
          })
          return
        }

        // Eligibility dan AI Recommendation diproses secara independen.
        const prosesEligibility = getEligibility()
          .then((eligibility) => {
            if (!masihAktif) return

            setDataBelumLengkap(
              Array.isArray(eligibility?.data_belum_lengkap)
                ? eligibility.data_belum_lengkap
                : []
            )

            if (eligibility?.success && eligibility?.data) {
              setHasilEligibility(eligibility.data)
              setErrorEligibility('')
            } else {
              setErrorEligibility(
                eligibility?.message ||
                  'Data profil belum lengkap untuk melakukan pencocokan.'
              )
            }
          })
          .catch((err) => {
            console.error('Gagal memuat Eligibility:', err)

            if (!masihAktif) return

            setErrorEligibility(
              err.response?.data?.message ||
                'Terjadi kendala saat menganalisis kelayakan beasiswa.'
            )
          })

        const prosesRecommendation = getRecommendation()
          .then((recommendation) => {
            if (!masihAktif) return

            if (recommendation?.success && recommendation?.data) {
              setHasilAI(recommendation.data)
              setErrorRecommendation('')
            } else {
              setErrorRecommendation(
                recommendation?.message ||
                  'Rekomendasi AI belum dapat ditampilkan.'
              )
            }
          })
          .catch((err) => {
            console.error('Gagal memuat AI Recommendation:', err)

            if (!masihAktif) return

            setErrorRecommendation(
              err.response?.data?.message ||
                'Terjadi kendala saat mengambil rekomendasi AI.'
            )
          })

        // Tunggu kedua proses selesai agar status loading akurat.
        await Promise.allSettled([
          prosesEligibility,
          prosesRecommendation,
        ])
      } catch (err) {
        console.error('Gagal memeriksa profil mahasiswa:', err)

        if (masihAktif) {
          setErrorEligibility(
            err.response?.data?.message ||
              'Data profil gagal dimuat. Periksa koneksi dan sesi login.'
          )
          setErrorRecommendation(
            'Rekomendasi belum dapat dimuat karena profil mahasiswa gagal diperiksa.'
          )
        }
      } finally {
        if (masihAktif) {
          setLoading(false)
        }
      }
    }

    muatRekomendasi()

    return () => {
      masihAktif = false
    }
  }, [navigate])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F7FC] text-[#526581]">
        Memuat rekomendasi beasiswa...
      </div>
    )
  }

  const adaHasilAtauError =
    hasilEligibility ||
    hasilAI ||
    errorEligibility ||
    errorRecommendation

  return (
    <div className="min-h-screen bg-[#F4F7FC] px-4 py-8">
      <SEO
        title="Rekomendasi AI Beasiswa"
        description="Temukan rekomendasi beasiswa yang sesuai dengan profil akademik, prestasi, dan minat mahasiswa Universitas Pendidikan Ganesha melalui BeasiswaHub."
        noindex
      />

      <div className="mx-auto max-w-5xl">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-sm"
        >
          <Link
            to="/"
            className="font-medium text-[#294F98] hover:underline"
          >
            Dashboard
          </Link>

          <span className="text-[#9AA8BA]">›</span>

          <span className="font-semibold text-[#526581]">
            Rekomendasi AI
          </span>
        </nav>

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
        </div>

        {!adaHasilAtauError && (
          <div className="rounded-xl border border-blue-100 bg-white p-8 shadow-sm">
            <h2 className="mb-3 text-xl font-bold text-[#172B4D]">
              Hasil Belum Tersedia
            </h2>

            <p className="mb-4 text-sm text-[#526581]">
              Belum ada hasil analisis yang dapat ditampilkan.
            </p>

            <Link
              to="/mahasiswa/profil"
              state={{ fromAIRecommendation: true }}
              className="inline-block rounded-lg bg-[#294F98] px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Periksa Profil Mahasiswa
            </Link>
          </div>
        )}

        {adaHasilAtauError && (
          <RecommendationResults
            eligibility={hasilEligibility}
            eligibilityError={errorEligibility}
            recommendation={hasilAI}
            recommendationError={errorRecommendation}
            onEdit={() =>
              navigate('/mahasiswa/profil', {
                state: { fromAIRecommendation: true },
              })
            }
          />
        )}

        {dataBelumLengkap.length > 0 && hasilEligibility && (
          <div className="mt-4 rounded-xl border border-amber-100 bg-white p-5">
            <p className="mb-2 text-sm font-semibold text-[#526581]">
              Data profil yang perlu diperiksa:
            </p>

            <ul className="list-inside list-disc text-sm text-[#687B96]">
              {dataBelumLengkap.map((item, index) => (
                <li key={`${index}-${item}`}>{item}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

export default RekomendasiAI
