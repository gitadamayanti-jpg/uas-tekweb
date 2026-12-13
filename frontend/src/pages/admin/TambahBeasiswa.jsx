
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import {
  tambahBeasiswa,
  getKategori,
} from '../../services/beasiswaService'
import KriteriaBeasiswaFields from '../../components/KriteriaBeasiswaFields'
import { kriteriaToPayload } from '../../utils/kriteriaBeasiswa'

function TambahBeasiswa() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  // Mengambil daftar kategori dari backend
  const {
    data: daftarKategori = [],
    isLoading: kategoriLoading,
    isError: kategoriError,
  } = useQuery({
    queryKey: ['kategori'],
    queryFn: getKategori,
  })

  const [formData, setFormData] = useState({
    nama: '',
    penyelenggara: '',
    kategori_id: '',
    deskripsi: '',
    kriteria: {},
    persyaratan: '',
    manfaat: '',
    dokumen: '',
    deadline: '',
    linkPendaftaran: '',
    tanggal_mulai: '',
  })

  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')

  // Style input menyesuaikan kondisi validasi
  const inputClass = (field) =>
    `w-full rounded-lg border px-4 py-3 outline-none focus:border-[#294F98] ${
      errors[field] ? 'border-red-500' : 'border-[#DCE5F1]'
    }`

  const mutation = useMutation({
    mutationFn: tambahBeasiswa,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['beasiswa'],
      })

      navigate('/admin/beasiswa', {
        state: {
          pesan: 'Data beasiswa berhasil ditambahkan!',
        },
      })
    },

    onError: (error) => {
      const serverErrors = error?.response?.data?.errors || {}
      const mappedErrors = {}

      Object.keys(serverErrors).forEach((key) => {
        const field = key.split('.')[0]
        const camelField = field.replace(/_([a-z])/g, (_, letter) =>
          letter.toUpperCase()
        )

        mappedErrors[camelField] = serverErrors[key][0]
      })

      setErrors(mappedErrors)
      setSubmitError(
        'Data tidak berhasil disimpan. Mohon periksa kembali isian formulir.'
      )

      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
  })

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))

    setErrors((prev) => ({
      ...prev,
      [name]: '',
    }))

    setSubmitError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    const newErrors = {}

    if (!formData.nama.trim()) {
      newErrors.nama = 'Nama beasiswa wajib diisi.'
    }

    if (!formData.penyelenggara.trim()) {
      newErrors.penyelenggara = 'Nama penyelenggara wajib diisi.'
    }

    if (!formData.kategori_id) {
      newErrors.kategori_id = 'Kategori beasiswa wajib dipilih.'
    }

    if (!formData.deskripsi.trim()) {
      newErrors.deskripsi = 'Deskripsi beasiswa wajib diisi.'
    }

    if (!formData.persyaratan.trim()) {
      newErrors.persyaratan = 'Persyaratan beasiswa wajib diisi.'
    }

    if (!formData.manfaat.trim()) {
      newErrors.manfaat = 'Manfaat beasiswa wajib diisi.'
    }

    if (!formData.dokumen.trim()) {
      newErrors.dokumen = 'Dokumen yang dibutuhkan wajib diisi.'
    }

    if (
      formData.tanggal_mulai &&
      formData.deadline &&
      formData.deadline < formData.tanggal_mulai
    ) {
      newErrors.deadline =
        'Batas pendaftaran tidak boleh lebih awal dari tanggal mulai beasiswa.'
    }

    if (kategoriError) {
      setSubmitError(
        'Daftar kategori gagal dimuat. Silakan muat ulang halaman.'
      )
      return
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      setSubmitError(
        'Data tidak berhasil disimpan. Mohon periksa kembali isian formulir.'
      )

      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    setErrors({})
    setSubmitError('')

    // Mengubah input teks menjadi format yang diterima backend
    const dataBeasiswa = {
      nama: formData.nama,
      penyelenggara: formData.penyelenggara,
      kategori_id: Number(formData.kategori_id),
      deskripsi: formData.deskripsi,
      kriteria: kriteriaToPayload(formData.kriteria),

      persyaratan: formData.persyaratan
        .split('\n')
        .map((item) => item.trim())
        .filter((item) => item !== '')
        .map((item) => ({ deskripsi: item })),

      manfaat: formData.manfaat
        .split('\n')
        .map((item) => item.trim())
        .filter((item) => item !== '')
        .map((item) => ({ deskripsi: item })),

      dokumen: formData.dokumen
        .split('\n')
        .map((item) => item.trim())
        .filter((item) => item !== ''),

      tanggal_mulai: formData.tanggal_mulai || null,
      deadline: formData.deadline || null,
      link_pendaftaran: formData.linkPendaftaran || null,
    }

    mutation.mutate(dataBeasiswa)
  }

  return (
    <div className="min-h-screen bg-[#F4F7FC] px-6 py-10">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/admin"
          className="font-semibold text-[#294F98] hover:underline"
        >
          ← Kembali ke Dashboard
        </Link>

        <div className="mt-6 rounded-2xl bg-white p-8 shadow-sm">
          {submitError && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
              <div className="flex items-start gap-3">
                <span className="font-bold text-red-600">❌</span>
                <div>
                  <p className="font-semibold text-red-700">
                    Data tidak berhasil disimpan
                  </p>
                  <p className="mt-1 text-sm text-red-600">
                    {submitError}
                  </p>
                </div>
              </div>
            </div>
          )}

          <h1 className="text-3xl font-bold text-[#172B4D]">
            Tambah Beasiswa
          </h1>

          <p className="mt-2 text-[#687B96]">
            Masukkan informasi beasiswa yang akan ditampilkan
            pada platform BeasiswaHub.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
            <div>
              <label className="mb-2 block font-semibold text-[#172B4D]">
                Nama Beasiswa
              </label>
              <input
                type="text"
                name="nama"
                value={formData.nama}
                onChange={handleChange}
                required
                placeholder="Masukkan nama beasiswa"
                className={inputClass('nama')}
              />
              {errors.nama && (
                <p className="mt-2 text-sm text-red-500">{errors.nama}</p>
              )}
            </div>

            <div>
              <label className="mb-2 block font-semibold text-[#172B4D]">
                Nama Penyelenggara
              </label>
              <input
                type="text"
                name="penyelenggara"
                value={formData.penyelenggara}
                onChange={handleChange}
                required
                placeholder="Masukkan nama penyelenggara"
                className={inputClass('penyelenggara')}
              />
              {errors.penyelenggara && (
                <p className="mt-2 text-sm text-red-500">
                  {errors.penyelenggara}
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 block font-semibold text-[#172B4D]">
                Kategori Beasiswa
              </label>

              <select
                name="kategori_id"
                value={formData.kategori_id}
                onChange={handleChange}
                className={inputClass('kategori_id')}
                required
                disabled={kategoriLoading || kategoriError}
              >
                <option value="">
                  {kategoriLoading
                    ? 'Memuat kategori...'
                    : kategoriError
                      ? 'Kategori gagal dimuat'
                      : 'Pilih Kategori'}
                </option>

                {daftarKategori.map((kategori) => (
                  <option key={kategori.id} value={kategori.id}>
                    {kategori.nama === 'Internal'
                      ? 'Internal Undiksha'
                      : kategori.nama === 'Eksternal'
                        ? 'Eksternal Undiksha'
                        : kategori.nama}
                  </option>
                ))}
              </select>

              {errors.kategori_id && (
                <p className="mt-2 text-sm text-red-500">
                  {errors.kategori_id}
                </p>
              )}

              {kategoriError && (
                <p className="mt-2 text-sm text-red-500">
                  Gagal mengambil daftar kategori. Silakan muat ulang halaman.
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 block font-semibold text-[#172B4D]">
                Deskripsi Beasiswa
              </label>
              <textarea
                name="deskripsi"
                value={formData.deskripsi}
                onChange={handleChange}
                required
                rows="4"
                placeholder="Jelaskan informasi beasiswa..."
                className={inputClass('deskripsi')}
              />
              {errors.deskripsi && (
                <p className="mt-2 text-sm text-red-500">
                  {errors.deskripsi}
                </p>
              )}
            </div>

            <KriteriaBeasiswaFields
              value={formData.kriteria}
              onChange={(kriteria) =>
                setFormData((prev) => ({ ...prev, kriteria }))
              }
            />

            <div>
              <label className="mb-2 block font-semibold text-[#172B4D]">
                Persyaratan
              </label>
              <textarea
                name="persyaratan"
                value={formData.persyaratan}
                onChange={handleChange}
                required
                rows="4"
                placeholder={'Tuliskan satu persyaratan per baris.\nContoh:\nMahasiswa aktif Undiksha\nMemiliki IPK sesuai ketentuan'}
                className={inputClass('persyaratan')}
              />
              {errors.persyaratan && (
                <p className="mt-2 text-sm text-red-500">
                  {errors.persyaratan}
                </p>
              )}
              <p className="mt-2 text-sm text-[#8795A8]">
                Pisahkan setiap persyaratan dengan menekan Enter.
              </p>
            </div>

            <div>
              <label className="mb-2 block font-semibold text-[#172B4D]">
                Manfaat Beasiswa
              </label>
              <textarea
                name="manfaat"
                value={formData.manfaat}
                onChange={handleChange}
                required
                rows="3"
                placeholder={'Tuliskan satu manfaat per baris.\nContoh:\nBantuan biaya pendidikan\nTunjangan bulanan'}
                className={inputClass('manfaat')}
              />
              {errors.manfaat && (
                <p className="mt-2 text-sm text-red-500">{errors.manfaat}</p>
              )}
              <p className="mt-2 text-sm text-[#8795A8]">
                Pisahkan setiap manfaat dengan menekan Enter.
              </p>
            </div>

            <div>
              <label className="mb-2 block font-semibold text-[#172B4D]">
                Dokumen yang Dibutuhkan
              </label>
              <textarea
                name="dokumen"
                value={formData.dokumen}
                onChange={handleChange}
                required
                rows="4"
                placeholder={'Tuliskan satu dokumen per baris.\nContoh:\nKartu Tanda Mahasiswa\nKartu Tanda Penduduk\nTranskrip nilai'}
                className={inputClass('dokumen')}
              />
              {errors.dokumen && (
                <p className="mt-2 text-sm text-red-500">{errors.dokumen}</p>
              )}
              <p className="mt-2 text-sm text-[#8795A8]">
                Pisahkan setiap dokumen dengan menekan Enter.
              </p>
            </div>

            <div>
              <label className="mb-2 block font-semibold text-[#172B4D]">
                Tanggal Mulai Beasiswa
              </label>
              <input
                type="date"
                name="tanggal_mulai"
                value={formData.tanggal_mulai}
                onChange={handleChange}
                className={inputClass('tanggal_mulai')}
              />
              {errors.tanggal_mulai && (
                <p className="mt-2 text-sm text-red-500">
                  {errors.tanggal_mulai}
                </p>
              )}
              <p className="mt-2 text-sm text-[#8795A8]">
                Masukkan tanggal dimulainya program beasiswa.
              </p>
            </div>

            <div>
              <label className="mb-2 block font-semibold text-[#172B4D]">
                Batas Pendaftaran
              </label>
              <input
                type="date"
                name="deadline"
                value={formData.deadline}
                onChange={handleChange}
                className={inputClass('deadline')}
              />
              {errors.deadline && (
                <p className="mt-2 text-sm text-red-500">{errors.deadline}</p>
              )}
            </div>

            <div>
              <label className="mb-2 block font-semibold text-[#172B4D]">
                Link Pendaftaran
              </label>
              <input
                type="url"
                name="linkPendaftaran"
                value={formData.linkPendaftaran}
                onChange={handleChange}
                placeholder="https://contoh.com/pendaftaran"
                className={inputClass('linkPendaftaran')}
              />
              {errors.linkPendaftaran && (
                <p className="mt-2 text-sm text-red-500">
                  {errors.linkPendaftaran}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3 pt-4">
              <button
                type="submit"
                disabled={mutation.isPending || kategoriLoading || kategoriError}
                className="rounded-lg bg-[#294F98] px-7 py-3 font-semibold text-white transition hover:bg-[#1F3F7D] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {mutation.isPending ? 'Menyimpan...' : 'Simpan Beasiswa'}
              </button>

              <Link
                to="/admin"
                className="rounded-lg border border-[#DCE5F1] px-7 py-3 font-semibold text-[#526581] hover:bg-[#F4F7FC]"
              >
                Batal
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default TambahBeasiswa