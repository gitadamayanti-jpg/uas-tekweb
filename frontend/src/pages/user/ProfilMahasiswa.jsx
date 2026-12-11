import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import SEO from '../../components/SEO'
import { getProfile, createProfile, updateProfile} from '../../services/profileService'
import { getProvinsi,getKabupatenKota} from '../../services/wilayahService'
import { daftarFakultas, fakultasDanProdi } from '../../data/undikshaData'

const normalisasiDaftar = (data) => {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.data)) return data.data
  return []
}

const pilihanMinat = [
  'Teknologi',
  'Artificial Intelligence',
  'Pengembangan Aplikasi',
  'Web Development',
  'Data Science',
  'Penelitian',
  'Keamanan Siber',
  'Jaringan Komputer',
  'Desain UI/UX',
  'Organisasi',
  'Kewirausahaan',
  'Pendidikan',
  'Sosial',
]

const dataAwal = {
  nim: '',
  fakultas: '',
  program_studi: '',
  semester: '',
  ipk: '',
  provinsi: '',
  kabupaten_kota: '',
  nominal_ukt: '',
  prestasi: [],
  pengalaman_organisasi: [],
  minat: [],
}

function ProfilMahasiswa() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const dariRekomendasiAI = location.state?.fromAIRecommendation || true

  const [profilId, setProfilId] = useState(null)
  const [provinsiList, setProvinsiList] = useState([])
  const [kabupatenList, setKabupatenList] = useState([])
  const [form, setForm] = useState(dataAwal)

  const [inputPrestasi, setInputPrestasi] = useState('')
  const [inputOrganisasi, setInputOrganisasi] = useState('')

  const [loading, setLoading] = useState(true)
  const [menyimpan, setMenyimpan] = useState(false)
  const [notifikasi, setNotifikasi] = useState(null)
  const [errors, setErrors] = useState({})

  const tampilkanNotifikasi = (tipe, pesan) => {
    setNotifikasi({ tipe, pesan, waktu: Date.now() })
  }

  useEffect(() => {
    if (!notifikasi || loading) return

    const timer = setTimeout(() => setNotifikasi(null), 4000)
    return () => clearTimeout(timer)
  }, [notifikasi, loading])

  const isiForm = (data) => {
    if (!data) return

     console.log('ID PROFIL YANG DITERIMA:', data.id)

    setProfilId(data.id)
    setForm({
      nim: data.nim || '',
      fakultas: data.fakultas || '',
      program_studi: data.program_studi || '',
      semester: data.semester ?? '',
      ipk: data.ipk ?? '',
      provinsi: data.provinsi || '',
      kabupaten_kota: data.kabupaten_kota || '',
      nominal_ukt: data.nominal_ukt ?? '',
      prestasi: Array.isArray(data.prestasi) ? data.prestasi : [],
      pengalaman_organisasi: Array.isArray(data.pengalaman_organisasi)
        ? data.pengalaman_organisasi
        : [],
      minat: Array.isArray(data.minat) ? data.minat : [],
    })
  }

  useEffect(() => {
    const ambilData = async () => {
      let dataProfil = null

      try {
        dataProfil = await getProfile()

console.log('DATA PROFIL DARI API:', dataProfil)

if (dataProfil) {
  isiForm(dataProfil)
}
      } catch (err) {
        console.error('Gagal mengambil profil:', err)
        tampilkanNotifikasi(
          'error',
          err.response?.data?.message ||
            'Gagal mengambil data profil mahasiswa.'
        )
      }

      try {
        const daftarProvinsi = normalisasiDaftar(await getProvinsi())
        setProvinsiList(daftarProvinsi)

        if (dataProfil?.provinsi) {
          const provinsiTerpilih = daftarProvinsi.find(
            (item) => item.name === dataProfil.provinsi
          )

          if (provinsiTerpilih) {
            const dataKabupaten = await getKabupatenKota(provinsiTerpilih.id)
            setKabupatenList(normalisasiDaftar(dataKabupaten))
          }
        }
      } catch (err) {
        console.error('Gagal mengambil data wilayah:', err)
        tampilkanNotifikasi(
          'error',
          'Gagal memuat data wilayah. Periksa koneksi internet.'
        )
      } finally {
        setLoading(false)
      }
    }

    ambilData()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: '' }))
    setNotifikasi(null)
  }

  const handleFakultasChange = (e) => {
    setForm((prev) => ({
      ...prev,
      fakultas: e.target.value,
      program_studi: '',
    }))

    setErrors((prev) => ({
      ...prev,
      fakultas: '',
      program_studi: '',
    }))

    setNotifikasi(null)
  }

  const handleProvinsiChange = async (e) => {
    const provinsiId = e.target.value
    const provinsiTerpilih = provinsiList.find(
      (item) => String(item.id) === String(provinsiId)
    )

    setForm((prev) => ({
      ...prev,
      provinsi: provinsiTerpilih?.name || '',
      kabupaten_kota: '',
    }))

    setErrors((prev) => ({
      ...prev,
      provinsi: '',
      kabupaten_kota: '',
    }))

    setNotifikasi(null)
    setKabupatenList([])

    if (!provinsiId) return

    try {
      const data = await getKabupatenKota(provinsiId)
      setKabupatenList(normalisasiDaftar(data))
    } catch (err) {
      console.error('Gagal mengambil kabupaten/kota:', err)
      tampilkanNotifikasi('error', 'Gagal mengambil data kabupaten/kota.')
    }
  }

  const tambahItem = (field, value, resetInput) => {
    const item = value.trim()
    if (!item) return

    if (form[field].includes(item)) {
      tampilkanNotifikasi('error', 'Data tersebut sudah ditambahkan.')
      return
    }

    setForm((prev) => ({
      ...prev,
      [field]: [...prev[field], item],
    }))

    resetInput('')
  }

  const hapusItem = (field, index) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }))
  }

  const handleMinatChange = (minat) => {
    setForm((prev) => ({
      ...prev,
      minat: prev.minat.includes(minat)
        ? prev.minat.filter((item) => item !== minat)
        : [...prev.minat, minat],
    }))
  }

  const validasiForm = () => {
    const wajib = {
      nim: 'NIM',
      fakultas: 'Fakultas',
      program_studi: 'Program Studi',
      semester: 'Semester',
      ipk: 'IPK Terakhir',
      nominal_ukt: 'Nominal UKT',
      provinsi: 'Provinsi',
      kabupaten_kota: 'Kabupaten/Kota',
    }

    const errorBaru = {}

    Object.entries(wajib).forEach(([field, label]) => {
      if (!String(form[field] ?? '').trim()) {
        errorBaru[field] = `${label} wajib diisi.`
      }
    })

    if (
      form.ipk !== '' &&
      (!Number.isFinite(Number(form.ipk)) ||
        Number(form.ipk) < 0 ||
        Number(form.ipk) > 4)
    ) {
      errorBaru.ipk = 'IPK harus berada di antara 0 sampai 4.'
    }

    if (
      form.nominal_ukt !== '' &&
      (!Number.isFinite(Number(form.nominal_ukt)) ||
        Number(form.nominal_ukt) < 0)
    ) {
      errorBaru.nominal_ukt = 'Nominal UKT tidak boleh negatif.'
    }

    setErrors(errorBaru)
    return Object.keys(errorBaru).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (menyimpan) return

    setNotifikasi(null)

    if (!validasiForm()) {
      tampilkanNotifikasi(
        'error',
        'Data tidak berhasil disimpan. Mohon periksa kembali isian formulir.'
      )

      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      })

      return
    }

    setMenyimpan(true)

    try {
      const payload = {
        ...form,
        semester: Number(form.semester),
        ipk: Number(form.ipk),
        nominal_ukt: Number(form.nominal_ukt),
      }

console.log('PROFIL ID SAAT SIMPAN:', profilId)      
      if (profilId) {
        await updateProfile(profilId, payload)
      } else {
        await createProfile(payload)
      }

      // Langsung menuju hasil rekomendasi setelah profil berhasil disimpan.
      // Tanpa replace agar tombol Back kembali ke halaman profil.
      navigate('/mahasiswa/rekomendasi', {
        state: {
          dariProfil: true,
          profilBaruDisimpan: true,
        },
      })
    } catch (err) {
      console.error('Gagal menyimpan profil:', err)

      tampilkanNotifikasi(
        'error',
        err.response?.data?.message ||
          'Profil gagal disimpan. Periksa kembali data yang dimasukkan.'
      )
    } finally {
      setMenyimpan(false)
    }
  }

  const inputClass = (field = '') =>
    `w-full rounded-lg border ${
      errors[field] ? 'border-red-500' : 'border-gray-300'
    } px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100`

  const pesanError = (field) =>
    errors[field] && (
      <p className="mt-1 text-sm text-red-500">{errors[field]}</p>
    )

  const renderDaftar = (judul, field, nilai, setNilai, placeholder) => (
    <div>
      <label className="mb-2 block text-sm font-medium text-[#172B4D]">
        {judul}
      </label>

      <div className="flex gap-2">
        <input
          value={nilai}
          onChange={(e) => setNilai(e.target.value)}
          className={inputClass()}
          placeholder={placeholder}
        />

        <button
          type="button"
          onClick={() => tambahItem(field, nilai, setNilai)}
          className="shrink-0 rounded-lg bg-[#294F98] px-4 text-white hover:bg-blue-800"
        >
          Tambah
        </button>
      </div>

      <ul className="mt-3 space-y-2">
        {form[field].map((item, index) => (
          <li
            key={`${field}-${index}`}
            className="flex items-center justify-between rounded-lg bg-[#F4F7FC] px-3 py-2 text-sm"
          >
            <span className="text-[#172B4D]">{item}</span>
            <button
              type="button"
              onClick={() => hapusItem(field, index)}
              className="ml-3 text-red-600 hover:text-red-800"
            >
              Hapus
            </button>
          </li>
        ))}
      </ul>
    </div>
  )

  const semuaPilihanMinat = [
    ...new Set([...pilihanMinat, ...form.minat]),
  ]

  return (
    <div className="min-h-screen bg-[#F4F7FC] px-4 py-10 md:px-10">
      <SEO
        title="Profil Mahasiswa"
        description="Lengkapi data akademik, prestasi, pengalaman organisasi, dan minat mahasiswa sebagai dasar pencocokan beasiswa di BeasiswaHub."
      />

      {loading ? (
        <div className="flex min-h-screen items-center justify-center">
          Memuat profil mahasiswa...
        </div>
      ) : (
        <div className="mx-auto max-w-4xl">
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

            {dariRekomendasiAI && (
              <>
                <Link
                  to="/mahasiswa/rekomendasi"
                  className="font-medium text-[#294F98] hover:underline"
                >
                  Rekomendasi AI
                </Link>

                <span className="text-[#9AA8BA]">›</span>
              </>
            )}

            <span className="font-semibold text-[#526581]">
              Profil Mahasiswa
            </span>
          </nav>

          <div className="mb-6 rounded-xl bg-white p-6 shadow-sm">
            <h1 className="text-2xl font-bold text-[#172B4D]">
              Profil Mahasiswa
            </h1>

            <p className="mt-2 text-gray-600">
              Lengkapi data diri dan akademik sebagai dasar pencocokan beasiswa.
            </p>

            <div className="mt-4 text-sm text-gray-600">
              <p>Nama: {user?.name || '-'}</p>
              <p>Email: {user?.email || '-'}</p>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-6 rounded-xl bg-white p-6 shadow-sm"
          >
            {notifikasi && (
              <div
                key={notifikasi.waktu}
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-4"
              >
                <div className="flex items-start gap-3">
                  <span className="font-bold text-red-600">❌</span>

                  <div className="flex-1">
                    <p className="font-semibold text-red-700">
                      Data tidak berhasil disimpan
                    </p>

                    <p className="mt-1 text-sm text-red-600">
                      {notifikasi.pesan ||
                        'Mohon periksa kembali isian formulir dan lengkapi bagian yang masih salah.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setNotifikasi(null)}
                    className="text-red-400 hover:text-red-700"
                    aria-label="Tutup notifikasi"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}

            <section>
              <h2 className="mb-4 text-lg font-bold text-[#172B4D]">
                Data Akademik
              </h2>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">NIM</label>
                  <input
                    name="nim"
                    value={form.nim}
                    onChange={handleChange}
                    className={inputClass('nim')}
                  />
                  {pesanError('nim')}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Fakultas
                  </label>
                  <select
                    value={form.fakultas}
                    onChange={handleFakultasChange}
                    className={inputClass('fakultas')}
                  >
                    <option value="">Pilih Fakultas</option>
                    {daftarFakultas.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                  {pesanError('fakultas')}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Program Studi
                  </label>
                  <select
                    name="program_studi"
                    value={form.program_studi}
                    onChange={handleChange}
                    className={inputClass('program_studi')}
                    disabled={!form.fakultas}
                  >
                    <option value="">Pilih Program Studi</option>
                    {(fakultasDanProdi[form.fakultas] || []).map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                  {pesanError('program_studi')}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Semester
                  </label>
                  <select
                    name="semester"
                    value={form.semester}
                    onChange={handleChange}
                    className={inputClass('semester')}
                  >
                    <option value="">Pilih Semester</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((s) => (
                      <option key={s} value={s}>
                        Semester {s}
                      </option>
                    ))}
                  </select>
                  {pesanError('semester')}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    IPK Terakhir
                  </label>
                  <input
                    type="number"
                    name="ipk"
                    value={form.ipk}
                    onChange={handleChange}
                    min="0"
                    max="4"
                    step="0.01"
                    className={inputClass('ipk')}
                    placeholder="Contoh: 3.75"
                  />
                  {pesanError('ipk')}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Nominal UKT
                  </label>
                  <input
                    type="number"
                    name="nominal_ukt"
                    value={form.nominal_ukt}
                    onChange={handleChange}
                    min="0"
                    className={inputClass('nominal_ukt')}
                    placeholder="Contoh: 2500000"
                  />
                  {pesanError('nominal_ukt')}
                </div>
              </div>
            </section>

            <hr />

            <section>
              <h2 className="mb-4 text-lg font-bold text-[#172B4D]">
                Domisili
              </h2>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Provinsi
                  </label>
                  <select
                    value={
                      provinsiList.find((p) => p.name === form.provinsi)?.id || ''
                    }
                    onChange={handleProvinsiChange}
                    className={inputClass('provinsi')}
                  >
                    <option value="">Pilih Provinsi</option>
                    {provinsiList.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  {pesanError('provinsi')}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Kabupaten/Kota
                  </label>
                  <select
                    value={form.kabupaten_kota}
                    onChange={(e) => {
                      setForm((prev) => ({
                        ...prev,
                        kabupaten_kota: e.target.value,
                      }))
                      setErrors((prev) => ({
                        ...prev,
                        kabupaten_kota: '',
                      }))
                      setNotifikasi(null)
                    }}
                    className={inputClass('kabupaten_kota')}
                    disabled={!form.provinsi || kabupatenList.length === 0}
                  >
                    <option value="">Pilih Kabupaten/Kota</option>
                    {kabupatenList.map((k) => (
                      <option key={k.id} value={k.name}>
                        {k.name}
                      </option>
                    ))}
                  </select>
                  {pesanError('kabupaten_kota')}
                </div>
              </div>
            </section>

            <hr />

            <section className="space-y-5">
              <h2 className="text-lg font-bold text-[#172B4D]">
                Data Pendukung
              </h2>

              {renderDaftar(
                'Prestasi',
                'prestasi',
                inputPrestasi,
                setInputPrestasi,
                'Contoh: Juara 1 lomba pemrograman'
              )}

              {renderDaftar(
                'Pengalaman Organisasi',
                'pengalaman_organisasi',
                inputOrganisasi,
                setInputOrganisasi,
                'Contoh: Anggota HMJ'
              )}

              <div>
                <label className="mb-3 block text-sm font-medium text-[#172B4D]">
                  Minat
                </label>

                <p className="mb-3 text-sm text-gray-500">
                  Pilih minat yang sesuai dengan ketertarikan kamu. Kamu dapat
                  memilih lebih dari satu.
                </p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {semuaPilihanMinat.map((minat) => (
                    <label
                      key={minat}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition ${
                        form.minat.includes(minat)
                          ? 'border-[#294F98] bg-blue-50'
                          : 'border-gray-200 bg-white hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={form.minat.includes(minat)}
                        onChange={() => handleMinatChange(minat)}
                        className="h-4 w-4 accent-[#294F98]"
                      />
                      <span className="text-sm text-[#172B4D]">{minat}</span>
                    </label>
                  ))}
                </div>

                {form.minat.length > 0 && (
                  <div className="mt-4 rounded-lg bg-[#F4F7FC] p-4">
                    <p className="mb-2 text-sm font-semibold text-[#172B4D]">
                      Minat yang dipilih ({form.minat.length})
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {form.minat.map((minat) => (
                        <span
                          key={minat}
                          className="rounded-full bg-blue-100 px-3 py-1.5 text-sm text-[#294F98]"
                        >
                          {minat}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={menyimpan}
                className="rounded-lg bg-[#294F98] px-6 py-3 font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {menyimpan
                  ? 'Menyimpan Profil...'
                  : 'Simpan Profil dan Lihat Hasil'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default ProfilMahasiswa