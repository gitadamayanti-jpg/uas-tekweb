
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProfile, createProfile, updateProfile } from '../../services/profileService'
import { getEligibility } from '../../services/eligibilityService'
import { getRecommendation } from '../../services/recommendationService'
import RecommendationResults from '../../components/user/RecommendationResults'

function RekomendasiAI() {
  const [loading, setLoading] = useState(true)
  const [profilAda, setProfilAda] = useState(false)
  const [dataBelumLengkap, setDataBelumLengkap] = useState([])
  const [error, setError] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)
  const [hasilEligibility, setHasilEligibility] = useState(null)
  const [hasilAI, setHasilAI] = useState(null)

  const [form, setForm] = useState({
    nim: '',
    fakultas: '',
    program_studi: '',
    semester: '',
    ipk: '',
    nominal_ukt: '',
    prestasi: [],
    pengalaman_organisasi: [],
    minat: [],
  })

  const [prestasiInput, setPrestasiInput] = useState('')
  const [organisasiInput, setOrganisasiInput] = useState('')

  const pilihanMinat = [
    'Teknologi',
    'Pendidikan',
    'Penelitian',
    'Kewirausahaan',
    'Sosial dan Kemanusiaan',
    'Seni dan Budaya',
    'Olahraga',
    'Lainnya',
  ]

  useEffect(() => {
    const periksaProfil = async () => {
      try {
        const profil = await getProfile()
        setProfilAda(Boolean(profil))

        if (!profil) return

        setForm({
          nim: profil.nim || '',
          fakultas: profil.fakultas || '',
          program_studi: profil.program_studi || '',
          semester: profil.semester ?? '',
          ipk: profil.ipk ?? '',
          nominal_ukt: profil.nominal_ukt ?? '',
          prestasi: profil.prestasi || [],
          pengalaman_organisasi: profil.pengalaman_organisasi || [],
          minat: profil.minat || [],
        })

        const eligibility = await getEligibility()
        setDataBelumLengkap(eligibility.data_belum_lengkap || [])

        if (eligibility.success && eligibility.data) {
          setHasilEligibility(eligibility.data)
          const recommendation = await getRecommendation()
          if (recommendation.success && recommendation.data) {
            setHasilAI(recommendation.data)
          } else {
            setError(recommendation.message || 'Rekomendasi AI belum dapat dibuat.')
          }
        } else {
          setError(eligibility.message || 'Lengkapi data profil untuk menjalankan pencocokan beasiswa.')
        }
      } catch (err) {
        const message = err.response?.data?.message
        if (err.response?.status === 404 && message?.includes('Profil')) {
          setProfilAda(false)
        } else {
          setError(message || 'Gagal memeriksa data mahasiswa. Pastikan server backend aktif.')
        }
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    periksaProfil()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const tambahItem = (field, value, reset) => {
    if (!value.trim()) return

    setForm((prev) => ({
      ...prev,
      [field]: [...prev[field], value.trim()],
    }))

    reset('')
  }

  const hapusItem = (field, index) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }))
  }

  const pilihMinat = (minat) => {
    setForm((prev) => ({
      ...prev,
      minat: prev.minat.includes(minat)
        ? prev.minat.filter((item) => item !== minat)
        : [...prev.minat, minat],
    }))
  }

  const simpanProfil = async (e) => {
    e.preventDefault()
    if (menyimpan) return

    setError('')
    setMenyimpan(true)

    try {
      const payload = {
        ...form,
        semester: Number(form.semester),
        ipk: Number(form.ipk),
        nominal_ukt: form.nominal_ukt === '' ? null : Number(form.nominal_ukt),
      }

      if (profilAda) {
        const profil = await getProfile()
        if (!profil?.id) throw new Error('Data profil tidak ditemukan. Muat ulang halaman lalu coba lagi.')
        await updateProfile(profil.id, payload)
      } else {
        await createProfile(payload)
        setProfilAda(true)
      }

      const eligibility = await getEligibility()
      setDataBelumLengkap(eligibility.data_belum_lengkap || [])

      if (!eligibility.success || !eligibility.data) {
        setHasilEligibility(null)
        setHasilAI(null)
        setError(
          eligibility.message ||
          `Profil tersimpan, tetapi data berikut perlu dilengkapi: ${(eligibility.data_belum_lengkap || []).join(', ')}.`
        )
        return
      }

      setHasilEligibility(eligibility.data)

      // AI hanya menganalisis relevansi; status kelayakan tetap berasal dari Laravel.
      const recommendation = await getRecommendation()
      if (!recommendation.success || !recommendation.data) {
        setHasilAI(null)
        setError(recommendation.message || 'Eligibility berhasil dihitung, tetapi rekomendasi AI belum dapat dibuat.')
        return
      }

      setHasilAI(recommendation.data)
    } catch (err) {
      console.error(err)
      setError(
        err.response?.data?.message ||
        err.message ||
        'Gagal menyimpan data. Periksa kembali isian formulir.'
      )
    } finally {
      setMenyimpan(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F7FC]">
        <p className="text-[#526581]">Memeriksa data mahasiswa...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F4F7FC] px-4 py-10 md:px-10">
      <div className="max-w-4xl mx-auto">
        <Link
          to="/"
          onClick={() => {
            sessionStorage.setItem('pageTransition', 'true')
          }}
          className="text-[#294F98] font-medium hover:underline"
        >
          ← Kembali ke Dashboard
        </Link>

        <div className="mt-6 bg-gradient-to-r from-[#294F98] to-[#4774C5] rounded-2xl p-7 md:p-9 text-white">
          <p className="text-blue-100 text-sm font-medium">
            BEASISWAHUB AI RECOMMENDATION
          </p>
          <h1 className="text-2xl md:text-3xl font-bold mt-3">
            Temukan Beasiswa yang Cocok Untukmu!
          </h1>
          <p className="text-blue-100 mt-3 max-w-2xl">
            Lengkapi informasi akademik, ekonomi, prestasi, organisasi,
            dan minat agar sistem dapat mencocokkan beasiswa yang sesuai.
          </p>
        </div>

        {hasilEligibility !== null ? (
          <RecommendationResults
            eligibility={hasilEligibility}
            recommendation={hasilAI}
            recommendationError={error}
            onEdit={() => { setHasilEligibility(null); setHasilAI(null); setError('') }}
          />
        ) : (
          <>
            {error && (
              <div className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">
                <p>{error}</p>
                {dataBelumLengkap.length > 0 && (
                  <p className="mt-2 text-sm">Data yang perlu dilengkapi: {dataBelumLengkap.join(', ')}.</p>
                )}
              </div>
            )}

            <form
          onSubmit={simpanProfil}
          className="mt-6 bg-white rounded-2xl shadow-sm p-6 md:p-8 space-y-8"
        >
          <div>
            <h2 className="text-xl font-bold text-[#172B4D]">
              1. Data Akademik
            </h2>
            <p className="text-sm text-[#687B96] mt-1">
              Isi informasi akademik kamu saat ini.
            </p>

            <div className="grid md:grid-cols-2 gap-5 mt-5">
              <InputField label="NIM" name="nim" value={form.nim} onChange={handleChange} />
              <InputField label="Fakultas" name="fakultas" value={form.fakultas} onChange={handleChange} />
              <InputField label="Program Studi" name="program_studi" value={form.program_studi} onChange={handleChange} />

              <div>
                <label className="block text-sm font-medium text-[#526581] mb-2">
                  Semester
                </label>
                <select
                  name="semester"
                  value={form.semester}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-200"
                >
                  <option value="">Pilih semester</option>
                  {Array.from({ length: 14 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      Semester {i + 1}
                    </option>
                  ))}
                </select>
              </div>

              <InputField label="IPK" name="ipk" type="number" value={form.ipk} onChange={handleChange} placeholder="Contoh: 3.75" />
            </div>
          </div>

          <div className="border-t pt-7">
            <h2 className="text-xl font-bold text-[#172B4D]">
              2. Data Ekonomi
            </h2>
            <p className="text-sm text-[#687B96] mt-1">
              Masukkan nominal UKT yang kamu bayarkan.
            </p>

            <div className="mt-5 max-w-md">
              <InputField
                label="Nominal UKT (Rp)"
                name="nominal_ukt"
                type="number"
                value={form.nominal_ukt}
                onChange={handleChange}
                placeholder="Contoh: 2500000"
                required={false}
              />
            </div>
          </div>

          <div className="border-t pt-7">
            <h2 className="text-xl font-bold text-[#172B4D]">
              3. Prestasi
            </h2>
            <p className="text-sm text-[#687B96] mt-1">
              Tambahkan prestasi akademik atau nonakademik jika ada.
            </p>

            <div className="flex gap-2 mt-4">
              <input
                value={prestasiInput}
                onChange={(e) => setPrestasiInput(e.target.value)}
                placeholder="Contoh: Juara 2 lomba desain"
                className="flex-1 min-w-0 border border-gray-200 rounded-xl p-3"
              />
              <button
                type="button"
                onClick={() => tambahItem('prestasi', prestasiInput, setPrestasiInput)}
                className="bg-[#294F98] text-white px-5 rounded-xl"
              >
                Tambah
              </button>
            </div>

            <ItemList items={form.prestasi} onDelete={(i) => hapusItem('prestasi', i)} />

            <label className="flex items-center gap-2 mt-4 text-sm text-[#526581]">
              <input
                type="checkbox"
                checked={form.prestasi.includes('Belum memiliki prestasi')}
                onChange={(e) => {
                  setForm((prev) => ({
                    ...prev,
                    prestasi: e.target.checked
                      ? ['Belum memiliki prestasi']
                      : [],
                  }))
                  setPrestasiInput('')
                }}
              />
              Saya belum memiliki prestasi
            </label>
          </div>

          <div className="border-t pt-7">
            <h2 className="text-xl font-bold text-[#172B4D]">
              4. Pengalaman Organisasi
            </h2>
            <p className="text-sm text-[#687B96] mt-1">
              Tambahkan pengalaman organisasi yang pernah diikuti.
            </p>

            <div className="flex gap-2 mt-4">
              <input
                value={organisasiInput}
                onChange={(e) => setOrganisasiInput(e.target.value)}
                placeholder="Contoh: Anggota Himpunan Mahasiswa"
                className="flex-1 min-w-0 border border-gray-200 rounded-xl p-3"
              />
              <button
                type="button"
                onClick={() => tambahItem('pengalaman_organisasi', organisasiInput, setOrganisasiInput)}
                className="bg-[#294F98] text-white px-5 rounded-xl"
              >
                Tambah
              </button>
            </div>

            <ItemList items={form.pengalaman_organisasi} onDelete={(i) => hapusItem('pengalaman_organisasi', i)} />

            <label className="flex items-center gap-2 mt-4 text-sm text-[#526581]">
              <input
                type="checkbox"
                checked={form.pengalaman_organisasi.includes('Belum memiliki pengalaman organisasi')}
                onChange={(e) => {
                  setForm((prev) => ({
                    ...prev,
                    pengalaman_organisasi: e.target.checked
                      ? ['Belum memiliki pengalaman organisasi']
                      : [],
                  }))
                  setOrganisasiInput('')
                }}
              />
              Saya belum memiliki pengalaman organisasi
            </label>
          </div>

          <div className="border-t pt-7">
            <h2 className="text-xl font-bold text-[#172B4D]">
              5. Minat
            </h2>
            <p className="text-sm text-[#687B96] mt-1">
              Pilih bidang yang kamu minati. Kamu boleh memilih lebih dari satu.
            </p>

            <div className="grid sm:grid-cols-2 gap-3 mt-5">
              {pilihanMinat.map((minat) => (
                <label
                  key={minat}
                  className={`border rounded-xl p-3 flex items-center gap-3 cursor-pointer ${
                    form.minat.includes(minat)
                      ? 'border-[#294F98] bg-blue-50'
                      : 'border-gray-200'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={form.minat.includes(minat)}
                    onChange={() => pilihMinat(minat)}
                  />
                  <span className="text-sm text-[#526581]">{minat}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="border-t pt-7">
            <button
              type="submit"
              disabled={menyimpan}
              className="w-full rounded-xl bg-[#294F98] py-3.5 font-semibold text-white transition hover:bg-[#203F7C] disabled:cursor-not-allowed disabled:bg-[#8A9BBE]"
            >
              {menyimpan ? 'Menyimpan dan mencari beasiswa...' : 'Simpan Data & Lihat Rekomendasi'}
            </button>
            <p className="text-xs text-center text-[#687B96] mt-3">
              Data ini digunakan untuk membantu proses pencocokan beasiswa.
            </p>
          </div>
            </form>
          </>
        )}
      </div>
    </div>
  )
}

function InputField({
  label,
  name,
  value,
  onChange,
  type = 'text',
  placeholder = '',
  required = true,
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-[#526581] mb-2">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        min={type === 'number' ? 0 : undefined}
        max={name === 'ipk' ? 4 : undefined}
        step={name === 'ipk' ? '0.01' : undefined}
        className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-200"
      />
    </div>
  )
}

function ItemList({ items, onDelete }) {
  return (
    <div className="space-y-2 mt-4">
      {items
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => !item.startsWith('Belum memiliki'))
        .map(({ item, index }) => (
          <div
            key={`${item}-${index}`}
            className="flex justify-between items-center bg-blue-50 rounded-lg p-3"
          >
            <span className="text-sm text-[#526581]">{item}</span>
            <button
              type="button"
              onClick={() => onDelete(index)}
              className="text-red-500 text-sm"
            >
              Hapus
            </button>
          </div>
        ))}
    </div>
  )
}

export default RekomendasiAI