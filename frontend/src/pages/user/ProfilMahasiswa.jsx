
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import {
  getProfile,
  createProfile,
  updateProfile,
} from '../../services/profileService'
import {
  getProvinsi,
  getKabupatenKota,
} from '../../services/wilayahService'
import {
  daftarFakultas,
  fakultasDanProdi,
} from '../../data/undikshaData'

const normalisasiDaftar = (data) => {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.data)) return data.data
  return []
}

// Pilihan minat mahasiswa.
const pilihanMinat = [
  'Teknologi',
  'Artificial Intelligence',
  'Pengembangan Aplikasi',
  'Web Development',
  'Data Science',
  'Penelitian',
  'Jaringan Komputer',
  'Keamanan Siber',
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

  const [profilId, setProfilId] = useState(null)
  const [provinsiList, setProvinsiList] = useState([])
  const [kabupatenList, setKabupatenList] = useState([])

  const [form, setForm] = useState(dataAwal)

  const [inputPrestasi, setInputPrestasi] = useState('')
  const [inputOrganisasi, setInputOrganisasi] = useState('')

  const [loading, setLoading] = useState(true)
  const [menyimpan, setMenyimpan] = useState(false)
  const [notifikasi, setNotifikasi] = useState(null)

  // Menampilkan pop-up notifikasi.
  const tampilkanNotifikasi = (tipe, pesan) => {
    setNotifikasi({
      tipe,
      pesan,
      waktu: Date.now(),
    })
  }

  // Menghilangkan notifikasi setelah halaman selesai dimuat.
  useEffect(() => {
    if (!notifikasi || loading) return

    const timer = setTimeout(() => {
      setNotifikasi(null)
    }, 4000)

    return () => clearTimeout(timer)
  }, [notifikasi, loading])

  // Mengisi form berdasarkan data dari database.
  const isiForm = (data) => {
    if (!data) return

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
      prestasi: Array.isArray(data.prestasi)
        ? data.prestasi
        : [],
      pengalaman_organisasi: Array.isArray(data.pengalaman_organisasi)
        ? data.pengalaman_organisasi
        : [],
      minat: Array.isArray(data.minat)
        ? data.minat
        : [],
    })
  }

  // Memuat profil mahasiswa dan data wilayah.
  useEffect(() => {
    const ambilData = async () => {
      let dataProfil = null

      try {
        dataProfil = await getProfile()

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
        const dataProvinsi = await getProvinsi()
        const daftarProvinsi = normalisasiDaftar(dataProvinsi)

        setProvinsiList(daftarProvinsi)

        if (dataProfil?.provinsi) {
          const provinsiTerpilih = daftarProvinsi.find(
            (item) => item.name === dataProfil.provinsi
          )

          if (provinsiTerpilih) {
            const dataKabupaten = await getKabupatenKota(
              provinsiTerpilih.id
            )

            setKabupatenList(
              normalisasiDaftar(dataKabupaten)
            )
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

  // Mengubah nilai input.
  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // Mengubah fakultas dan mengosongkan program studi.
  const handleFakultasChange = (e) => {
    setForm((prev) => ({
      ...prev,
      fakultas: e.target.value,
      program_studi: '',
    }))
  }

  // Mengambil kabupaten/kota sesuai provinsi.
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

    setKabupatenList([])

    if (!provinsiId) return

    try {
      const data = await getKabupatenKota(provinsiId)
      setKabupatenList(normalisasiDaftar(data))
    } catch (err) {
      console.error('Gagal mengambil kabupaten/kota:', err)

      tampilkanNotifikasi(
        'error',
        'Gagal mengambil data kabupaten/kota.'
      )
    }
  }

  // Menambahkan prestasi atau pengalaman organisasi.
  const tambahItem = (field, value, resetInput) => {
    const item = value.trim()

    if (!item) return

    if (form[field].includes(item)) {
      tampilkanNotifikasi(
        'error',
        'Data tersebut sudah ditambahkan.'
      )
      return
    }

    setForm((prev) => ({
      ...prev,
      [field]: [...prev[field], item],
    }))

    resetInput('')
  }

  // Menghapus prestasi atau pengalaman organisasi.
  const hapusItem = (field, index) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }))
  }

  // Memilih atau membatalkan pilihan minat.
  const handleMinatChange = (minat) => {
    setForm((prev) => ({
      ...prev,
      minat: prev.minat.includes(minat)
        ? prev.minat.filter((item) => item !== minat)
        : [...prev.minat, minat],
    }))
  }

  // Menyimpan profil dan mengarahkan mahasiswa ke hasil eligibility.
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (menyimpan) return

    setNotifikasi(null)
    setMenyimpan(true)

    try {
      const payload = {
        ...form,
        semester: Number(form.semester),
        ipk: form.ipk === '' ? null : Number(form.ipk),
        nominal_ukt:
          form.nominal_ukt === ''
            ? null
            : Number(form.nominal_ukt),
        minat: form.minat,
      }

      // Simpan profil baru atau perbarui profil yang sudah ada.
      if (profilId) {
        await updateProfile(profilId, payload)
      } else {
        await createProfile(payload)
      }

      // Setelah penyimpanan berhasil, langsung menuju hasil matching.
      navigate('/mahasiswa/rekomendasi', {
        replace: true,
        state: {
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

  const inputClass =
    'w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

  // Komponen daftar prestasi dan organisasi.
  const renderDaftar = (judul, field, nilai, setNilai, placeholder) => (
    <div>
      <label className="mb-2 block text-sm font-medium text-[#172B4D]">
        {judul}
      </label>

      <div className="flex gap-2">
        <input
          value={nilai}
          onChange={(e) => setNilai(e.target.value)}
          className={inputClass}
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

  // Mempertahankan minat lama yang sudah tersimpan.
  const semuaPilihanMinat = [
    ...new Set([...pilihanMinat, ...form.minat]),
  ]

  return (
    <div className="min-h-screen bg-[#F4F7FC] px-4 py-10 md:px-10">

      {/* POP-UP NOTIFIKASI DI TENGAH ATAS */}
      {notifikasi && (
        <div
          key={notifikasi.waktu}
          role="alert"
          className={`fixed left-1/2 top-6 z-[9999] flex w-[calc(100%-32px)] max-w-md -translate-x-1/2 items-center gap-3 rounded-xl border bg-white px-5 py-4 shadow-2xl ${
            notifikasi.tipe === 'success'
              ? 'border-green-200'
              : 'border-red-200'
          }`}
        >
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg font-bold ${
              notifikasi.tipe === 'success'
                ? 'bg-green-100 text-green-600'
                : 'bg-red-100 text-red-600'
            }`}
          >
            {notifikasi.tipe === 'success' ? '✓' : '✕'}
          </div>

          <div className="flex-1">
            <p className="font-semibold text-gray-800">
              {notifikasi.tipe === 'success'
                ? 'Berhasil!'
                : 'Terjadi Kesalahan'}
            </p>

            <p className="text-sm text-gray-600">
              {notifikasi.pesan}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setNotifikasi(null)}
            className="text-gray-400 hover:text-gray-700"
            aria-label="Tutup notifikasi"
          >
            ✕
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex min-h-screen items-center justify-center">
          Memuat profil mahasiswa...
        </div>
      ) : (
        <div className="mx-auto max-w-4xl">
          <Link
            to="/mahasiswa/dashboard"
            className="mb-6 inline-block text-blue-700 hover:underline"
          >
            ← Kembali ke Dashboard
          </Link>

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
            className="space-y-6 rounded-xl bg-white p-6 shadow-sm"
          >
            <section>
              <h2 className="mb-4 text-lg font-semibold text-[#172B4D]">
                Data Akademik
              </h2>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    NIM
                  </label>
                  <input
                    name="nim"
                    value={form.nim}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Fakultas
                  </label>
                  <select
                    value={form.fakultas}
                    onChange={handleFakultasChange}
                    className={inputClass}
                    required
                  >
                    <option value="">Pilih Fakultas</option>
                    {daftarFakultas.map((fakultas) => (
                      <option key={fakultas} value={fakultas}>
                        {fakultas}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Program Studi
                  </label>
                  <select
                    name="program_studi"
                    value={form.program_studi}
                    onChange={handleChange}
                    className={inputClass}
                    disabled={!form.fakultas}
                    required
                  >
                    <option value="">Pilih Program Studi</option>
                    {(fakultasDanProdi[form.fakultas] || []).map((prodi) => (
                      <option key={prodi} value={prodi}>
                        {prodi}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Semester
                  </label>
                  <select
                    name="semester"
                    value={form.semester}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  >
                    <option value="">Pilih Semester</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(
                      (semester) => (
                        <option key={semester} value={semester}>
                          Semester {semester}
                        </option>
                      )
                    )}
                  </select>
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
                    className={inputClass}
                    placeholder="Contoh: 3.75"
                  />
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
                    className={inputClass}
                    placeholder="Contoh: 2500000"
                  />
                </div>
              </div>
            </section>

            <hr />

            <section>
              <h2 className="mb-4 text-lg font-semibold text-[#172B4D]">
                Domisili
              </h2>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Provinsi
                  </label>
                  <select
                    value={
                      provinsiList.find(
                        (item) => item.name === form.provinsi
                      )?.id || ''
                    }
                    onChange={handleProvinsiChange}
                    className={inputClass}
                    required
                  >
                    <option value="">Pilih Provinsi</option>
                    {provinsiList.map((provinsi) => (
                      <option key={provinsi.id} value={provinsi.id}>
                        {provinsi.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Kabupaten/Kota
                  </label>
                  <select
                    value={form.kabupaten_kota}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        kabupaten_kota: e.target.value,
                      }))
                    }
                    className={inputClass}
                    disabled={!form.provinsi || kabupatenList.length === 0}
                    required
                  >
                    <option value="">Pilih Kabupaten/Kota</option>
                    {kabupatenList.map((kabupaten) => (
                      <option key={kabupaten.id} value={kabupaten.name}>
                        {kabupaten.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            <hr />

            <section className="space-y-5">
              <h2 className="text-lg font-semibold text-[#172B4D]">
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

              {/* PILIHAN MINAT */}
              <div>
                <label className="mb-3 block text-sm font-medium text-[#172B4D]">
                  Minat
                </label>

                <p className="mb-3 text-sm text-gray-500">
                  Pilih minat yang sesuai dengan ketertarikan kamu.
                  Kamu dapat memilih lebih dari satu.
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

                      <span className="text-sm text-[#172B4D]">
                        {minat}
                      </span>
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