import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getKategori,
  getDetailBeasiswa,
  editBeasiswa,
} from '../../services/beasiswaService'
import KriteriaBeasiswaFields from '../../components/KriteriaBeasiswaFields'
import { kriteriaToForm, kriteriaToPayload } from '../../utils/kriteriaBeasiswa'

function EditBeasiswa() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [formOverrides, setFormOverrides] = useState(null)

  const {
    data: daftarKategori = [],
    isLoading: kategoriLoading,
    isError: kategoriError,
  } = useQuery({
    queryKey: ['kategori'],
    queryFn: getKategori,
  })

  const {
    data: beasiswa,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['beasiswa', id],
    queryFn: () => getDetailBeasiswa(id),
    enabled: !!id,
  })

  const ubahKeTeks = (data) => {
    if (!data) return ''

    if (typeof data === 'string') {
      try {
        const parsed = JSON.parse(data)

        if (Array.isArray(parsed)) {
          return parsed
            .map((item) =>
              typeof item === 'string' ? item : item?.deskripsi || ''
            )
            .filter(Boolean)
            .join('\n')
        }

        return data
      } catch {
        return data
      }
    }

    if (Array.isArray(data)) {
      return data
        .map((item) =>
          typeof item === 'string' ? item : item?.deskripsi || ''
        )
        .filter(Boolean)
        .join('\n')
    }

    return ''
  }

  const kategoriAwal = beasiswa
    ? (
        beasiswa.kategori_id ??
        beasiswa.kategori?.id ??
        daftarKategori.find(
          (item) =>
            item.nama ===
            (typeof beasiswa.kategori === 'string'
              ? beasiswa.kategori
              : beasiswa.kategori?.nama)
        )?.id ??
        ''
      )
    : ''

  const formData = formOverrides ?? (beasiswa ? {
    nama: beasiswa.nama || '',
    penyelenggara: beasiswa.penyelenggara || '',
    kategori_id: String(kategoriAwal),
    deskripsi: beasiswa.deskripsi || '',
    kriteria: kriteriaToForm(beasiswa.kriteria || {}),
    persyaratan: ubahKeTeks(beasiswa.persyaratan),
    manfaat: ubahKeTeks(beasiswa.manfaat),
    dokumen: ubahKeTeks(beasiswa.dokumen),
    tanggal_mulai: beasiswa.tanggal_mulai || '',
    deadline: beasiswa.deadline || '',
    linkPendaftaran: beasiswa.link_pendaftaran || '',
  } : null)

  const mutation = useMutation({
    mutationFn: (data) => editBeasiswa(id, data),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['beasiswa'],
      })

      navigate('/admin/beasiswa', {
        state: {
          pesan: 'Data beasiswa berhasil diperbarui!',
        },
      })
    },

    onError: (error) => {
      window.alert(
        error?.response?.data?.message ||
        'Data beasiswa gagal diperbarui. Silakan coba lagi.'
      )
    },
  })

  const handleChange = (e) => {
    setFormOverrides({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!formData.kategori_id) {
      window.alert('Silakan pilih kategori beasiswa.')
      return
    }

    const dataKirim = {
      nama: formData.nama,
      penyelenggara: formData.penyelenggara,
      kategori_id: Number(formData.kategori_id),
      deskripsi: formData.deskripsi,
      kriteria: kriteriaToPayload(formData.kriteria),

      persyaratan: formData.persyaratan
        .split('\n')
        .map((item) => item.trim())
        .filter(Boolean)
        .map((deskripsi) => ({ deskripsi })),

      manfaat: formData.manfaat
        .split('\n')
        .map((item) => item.trim())
        .filter(Boolean)
        .map((deskripsi) => ({ deskripsi })),

      dokumen: formData.dokumen
        .split('\n')
        .map((item) => item.trim())
        .filter(Boolean),

      tanggal_mulai: formData.tanggal_mulai || null,
      deadline: formData.deadline || null,
      link_pendaftaran: formData.linkPendaftaran || null,
    }

    mutation.mutate(dataKirim)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F4F7FC] px-6 py-16 text-center text-[#687B96]">
        Memuat data beasiswa...
      </div>
    )
  }

  if (isError || !beasiswa) {
    return (
      <div className="min-h-screen bg-[#F4F7FC] px-6 py-16">
        <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-[#172B4D]">
            Data Beasiswa Tidak Ditemukan
          </h1>

          <p className="mt-3 text-[#687B96]">
            Data yang ingin kamu ubah tidak tersedia.
          </p>

          <Link
            to="/admin/beasiswa"
            className="mt-6 inline-block rounded-lg bg-[#294F98] px-6 py-3 font-semibold text-white"
          >
            Kembali ke Data Beasiswa
          </Link>
        </div>
      </div>
    )
  }

  if (!formData) return null

  return (
    <div className="min-h-screen bg-[#F4F7FC] px-6 py-10">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/admin/beasiswa"
          className="font-semibold text-[#294F98] hover:underline"
        >
          ← Kembali ke Data Beasiswa
        </Link>

        <div className="mt-6 rounded-2xl bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-bold text-[#172B4D]">
            Edit Beasiswa
          </h1>

          <p className="mt-2 text-[#687B96]">
            Ubah informasi beasiswa melalui formulir berikut.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            {[
              { label: 'Nama Beasiswa', name: 'nama', required: true },
              { label: 'Nama Penyelenggara', name: 'penyelenggara', required: true },
            ].map((field) => (
              <div key={field.name}>
                <label className="mb-2 block font-semibold text-[#172B4D]">
                  {field.label}
                </label>

                <input
                  type="text"
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  required={field.required}
                  className="w-full rounded-lg border border-[#DCE5F1] px-4 py-3 outline-none focus:border-[#294F98]"
                />
              </div>
            ))}

            <div>
              <label className="mb-2 block font-semibold text-[#172B4D]">
                Kategori Beasiswa
              </label>

              <select
                name="kategori_id"
                value={formData.kategori_id}
                onChange={handleChange}
                required
                disabled={kategoriLoading || kategoriError}
                className="w-full rounded-lg border border-[#DCE5F1] px-4 py-3 outline-none focus:border-[#294F98] disabled:bg-gray-100"
              >
                <option value="">
                  {kategoriLoading
                    ? 'Memuat kategori...'
                    : 'Pilih Kategori Beasiswa'}
                </option>

                {daftarKategori.map((kategori) => (
                  <option key={kategori.id} value={kategori.id}>
                    {kategori.nama}
                  </option>
                ))}
              </select>

              {kategoriError && (
                <p className="mt-2 text-sm text-red-600">
                  Gagal mengambil daftar kategori. Silakan muat ulang halaman.
                </p>
              )}
            </div>

            <KriteriaBeasiswaFields
              value={formData.kriteria}
              onChange={(kriteria) =>
                setFormOverrides((prev) => ({
                  ...(prev ?? formData),
                  kriteria,
                }))
              }
            />

            {[
              { label: 'Deskripsi Beasiswa', name: 'deskripsi', rows: 4, required: true },
              { label: 'Persyaratan', name: 'persyaratan', rows: 4, required: true },
              { label: 'Manfaat Beasiswa', name: 'manfaat', rows: 3, required: true },
              { label: 'Dokumen yang Dibutuhkan', name: 'dokumen', rows: 4, required: true },
            ].map((field) => (
              <div key={field.name}>
                <label className="mb-2 block font-semibold text-[#172B4D]">
                  {field.label}
                </label>

                <textarea
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  required={field.required}
                  rows={field.rows}
                  placeholder={
                    field.name === 'deskripsi'
                      ? ''
                      : 'Tuliskan satu item per baris...'
                  }
                  className="w-full rounded-lg border border-[#DCE5F1] px-4 py-3 outline-none focus:border-[#294F98]"
                />

                {field.name !== 'deskripsi' && (
                  <p className="mt-2 text-sm text-[#8795A8]">
                    Pisahkan setiap item dengan menekan Enter.
                  </p>
                )}
              </div>
            ))}

            <div>
              <label className="mb-2 block font-semibold text-[#172B4D]">
                Tanggal Dimulai
              </label>

              <input
                type="date"
                name="tanggal_mulai"
                value={formData.tanggal_mulai}
                onChange={handleChange}
                className="w-full rounded-lg border border-[#DCE5F1] px-4 py-3 outline-none focus:border-[#294F98]"
              />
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
                className="w-full rounded-lg border border-[#DCE5F1] px-4 py-3 outline-none focus:border-[#294F98]"
              />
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
                className="w-full rounded-lg border border-[#DCE5F1] px-4 py-3 outline-none focus:border-[#294F98]"
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-4">
              <button
                type="submit"
                disabled={mutation.isPending || kategoriLoading || kategoriError}
                className="rounded-lg bg-[#294F98] px-7 py-3 font-semibold text-white transition hover:bg-[#1F3F7D] disabled:opacity-60"
              >
                {mutation.isPending ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>

              <Link
                to="/admin/beasiswa"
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

export default EditBeasiswa