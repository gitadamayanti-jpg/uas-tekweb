
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import {
  getProfile,
  createProfile,
  updateProfile,
} from '../../services/profileService'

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

const formAwal = {
  nim: '',
  fakultas: '',
  program_studi: '',
  semester: '',
  ipk: '',
  nominal_ukt: '',
  prestasi: '',
  pengalaman_organisasi: '',
  minat: [],
}

function ProfilMahasiswa() {
  const { user } = useAuth()

  const [profil, setProfil] = useState(null)
  const [form, setForm] = useState(formAwal)
  const [loading, setLoading] = useState(true)
  const [menyimpan, setMenyimpan] = useState(false)
  const [error, setError] = useState('')
  const [pesan, setPesan] = useState('')

  useEffect(() => {
    const ambilProfil = async () => {
      try {
        const data = await getProfile()

        if (data) {
          setProfil(data)

          setForm({
            nim: data.nim || '',
            fakultas: data.fakultas || '',
            program_studi: data.program_studi || '',
            semester: data.semester || '',
            ipk: data.ipk ?? '',
            nominal_ukt: data.nominal_ukt ?? '',
            prestasi: Array.isArray(data.prestasi)
              ? data.prestasi.join(', ')
              : '',
            pengalaman_organisasi: Array.isArray(data.pengalaman_organisasi)
              ? data.pengalaman_organisasi.join(', ')
              : '',
            minat: Array.isArray(data.minat) ? data.minat : [],
          })
        }
      } catch (err) {
        console.error('Gagal mengambil profil:', err)
        setError('Gagal mengambil data profil mahasiswa.')
      } finally {
        setLoading(false)
      }
    }

    ambilProfil()
  }, [])

  const ubahForm = (e) => {
    const { name, value } = e.target

    setForm((sebelumnya) => ({
      ...sebelumnya,
      [name]: value,
    }))
  }

  const ubahMinat = (minat) => {
    setForm((sebelumnya) => ({
      ...sebelumnya,
      minat: sebelumnya.minat.includes(minat)
        ? sebelumnya.minat.filter((item) => item !== minat)
        : [...sebelumnya.minat, minat],
    }))
  }

  const ubahMenjadiArray = (teks) => {
    return teks
      .split(',')
      .map((item) => item.trim())
      .filter((item) => item !== '')
  }

  const simpanProfil = async (e) => {
    e.preventDefault()

    setError('')
    setPesan('')
    setMenyimpan(true)

    const payload = {
      nim: form.nim.trim(),
      fakultas: form.fakultas.trim(),
      program_studi: form.program_studi.trim(),
      semester: Number(form.semester),
      ipk: form.ipk === '' ? null : Number(form.ipk),
      nominal_ukt:
        form.nominal_ukt === '' ? null : Number(form.nominal_ukt),
      prestasi: ubahMenjadiArray(form.prestasi),
      pengalaman_organisasi: ubahMenjadiArray(
        form.pengalaman_organisasi
      ),
      minat: form.minat,
    }

    try {
      let data

      if (profil) {
        data = await updateProfile(profil.id, payload)
        setPesan('Profil mahasiswa berhasil diperbarui.')
      } else {
        data = await createProfile(payload)
        setPesan('Profil mahasiswa berhasil disimpan.')
      }

      setProfil(data)
    } catch (err) {
      console.error('Gagal menyimpan profil:', err)

      const pesanValidasi = err.response?.data?.errors

      if (pesanValidasi) {
        setError(
          Object.values(pesanValidasi).flat().join(' ')
        )
      } else {
        setError(
          err.response?.data?.message ||
          'Profil gagal disimpan. Silakan coba kembali.'
        )
      }
    } finally {
      setMenyimpan(false)
    }
  }

  const inputClass =
    'w-full mt-2 px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-[#294F98] focus:ring-2 focus:ring-blue-100'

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
            Lengkapi data diri dan akademik agar BeasiswaHub
            dapat membantu proses pencocokan beasiswa.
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
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#172B4D]">
                Data Akademik dan Mahasiswa
              </h2>
              <p className="text-sm text-[#687B96] mt-2">
                {profil
                  ? 'Kamu dapat mengubah data profil kapan saja.'
                  : 'Silakan lengkapi data profil berikut.'}
              </p>
            </div>

            {profil && (
              <span className="px-3 py-2 rounded-full bg-green-50 text-green-700 text-sm font-medium">
                Profil Tersimpan
              </span>
            )}
          </div>

          {loading ? (
            <p className="text-[#687B96] mt-6">
              Memuat informasi profil...
            </p>
          ) : (
            <form onSubmit={simpanProfil} className="mt-7 space-y-6">

              {error && (
                <div className="bg-red-50 text-red-700 p-4 rounded-xl text-sm">
                  {error}
                </div>
              )}

              {pesan && (
                <div className="bg-green-50 text-green-700 p-4 rounded-xl text-sm">
                  {pesan}
                </div>
              )}

              <div>
                <h3 className="font-semibold text-[#294F98] mb-4">
                  Data Akademik
                </h3>

                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    <label className="font-medium text-sm text-[#172B4D]">
                      NIM
                    </label>
                    <input
                      type="text"
                      name="nim"
                      value={form.nim}
                      onChange={ubahForm}
                      className={inputClass}
                      placeholder="Masukkan NIM"
                      required
                    />
                  </div>

                  <div>
                    <label className="font-medium text-sm text-[#172B4D]">
                      Fakultas
                    </label>
                    <input
                      type="text"
                      name="fakultas"
                      value={form.fakultas}
                      onChange={ubahForm}
                      className={inputClass}
                      placeholder="Masukkan fakultas"
                      required
                    />
                  </div>

                  <div>
                    <label className="font-medium text-sm text-[#172B4D]">
                      Program Studi
                    </label>
                    <input
                      type="text"
                      name="program_studi"
                      value={form.program_studi}
                      onChange={ubahForm}
                      className={inputClass}
                      placeholder="Masukkan program studi"
                      required
                    />
                  </div>

                  <div>
                    <label className="font-medium text-sm text-[#172B4D]">
                      Semester
                    </label>
                    <select
                      name="semester"
                      value={form.semester}
                      onChange={ubahForm}
                      className={inputClass}
                      required
                    >
                      <option value="">Pilih semester</option>
                      {Array.from({ length: 14 }, (_, i) => i + 1).map(
                        (semester) => (
                          <option key={semester} value={semester}>
                            Semester {semester}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="font-medium text-sm text-[#172B4D]">
                      IPK Terakhir
                    </label>
                    <input
                      type="number"
                      name="ipk"
                      value={form.ipk}
                      onChange={ubahForm}
                      className={inputClass}
                      placeholder="Contoh: 3.75"
                      min="0"
                      max="4"
                      step="0.01"
                    />
                  </div>

                  <div>
                    <label className="font-medium text-sm text-[#172B4D]">
                      Nominal UKT
                    </label>
                    <input
                      type="number"
                      name="nominal_ukt"
                      value={form.nominal_ukt}
                      onChange={ubahForm}
                      className={inputClass}
                      placeholder="Masukkan nominal UKT"
                      min="0"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-6">
                <h3 className="font-semibold text-[#294F98] mb-2">
                  Prestasi
                </h3>
                <p className="text-sm text-[#687B96] mb-3">
                  Pisahkan setiap prestasi dengan tanda koma.
                  Kosongkan jika belum memiliki prestasi.
                </p>

                <textarea
                  name="prestasi"
                  value={form.prestasi}
                  onChange={ubahForm}
                  rows="3"
                  className={inputClass}
                  placeholder="Contoh: Juara 1 lomba nasional, Finalis kompetisi teknologi"
                />
              </div>

              <div className="border-t border-gray-100 pt-6">
                <h3 className="font-semibold text-[#294F98] mb-2">
                  Pengalaman Organisasi
                </h3>
                <p className="text-sm text-[#687B96] mb-3">
                  Pisahkan setiap pengalaman dengan tanda koma.
                  Kosongkan jika belum memiliki pengalaman organisasi.
                </p>

                <textarea
                  name="pengalaman_organisasi"
                  value={form.pengalaman_organisasi}
                  onChange={ubahForm}
                  rows="3"
                  className={inputClass}
                  placeholder="Contoh: Anggota Himpunan Mahasiswa, Panitia kegiatan kampus"
                />
              </div>

              <div className="border-t border-gray-100 pt-6">
                <h3 className="font-semibold text-[#294F98] mb-2">
                  Minat Mahasiswa
                </h3>
                <p className="text-sm text-[#687B96] mb-4">
                  Pilih bidang yang sesuai dengan minat kamu.
                </p>

                <div className="grid sm:grid-cols-2 gap-3">
                  {pilihanMinat.map((minat) => (
                    <label
                      key={minat}
                      className="flex items-center gap-3 p-3 border border-gray-200 rounded-xl cursor-pointer hover:bg-blue-50"
                    >
                      <input
                        type="checkbox"
                        checked={form.minat.includes(minat)}
                        onChange={() => ubahMinat(minat)}
                        className="w-4 h-4 accent-[#294F98]"
                      />
                      <span className="text-sm text-[#526581]">
                        {minat}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="border-t border-gray-100 pt-6 flex justify-end">
                <button
                  type="submit"
                  disabled={menyimpan}
                  className="bg-[#294F98] text-white px-7 py-3 rounded-xl font-semibold hover:bg-[#1E3E7A] disabled:opacity-60"
                >
                  {menyimpan
                    ? 'Menyimpan...'
                    : profil
                      ? 'Perbarui Profil'
                      : 'Simpan Profil'}
                </button>
              </div>

            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProfilMahasiswa
