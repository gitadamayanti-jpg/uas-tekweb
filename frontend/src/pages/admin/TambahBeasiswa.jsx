
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { tambahBeasiswa } from '../../services/beasiswaService'
import KriteriaBeasiswaFields from '../../components/KriteriaBeasiswaFields'
import { kriteriaToPayload } from '../../utils/kriteriaBeasiswa'

function TambahBeasiswa() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [formData, setFormData] = useState({
    nama: '',
    penyelenggara: '',
    kategori: 'Internal',
    deskripsi: '',
    kriteria: {},
    persyaratan: '',
    manfaat: '',
    dokumen: '',
    deadline: '',
    linkPendaftaran: '',
    tanggal_mulai: '',
  })

  // Menghubungkan proses tambah data dengan API
  const mutation = useMutation({
    mutationFn: tambahBeasiswa,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['beasiswa'] })
      alert('Data beasiswa berhasil ditambahkan!')
      navigate('/admin/beasiswa')
    },
  })

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    const dataBeasiswa = {
      nama: formData.nama,
      penyelenggara: formData.penyelenggara,
      kategori: formData.kategori,
      deskripsi: formData.deskripsi,
      kriteria: kriteriaToPayload(formData.kriteria),
      persyaratan: formData.persyaratan
        .split('\n')
        .map((item) => item.trim())
        .filter((item) => item !== ''),
      manfaat: formData.manfaat
        .split('\n')
        .map((item) => item.trim())
        .filter((item) => item !== ''),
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
          <h1 className="text-3xl font-bold text-[#172B4D]">
            Tambah Beasiswa
          </h1>

          <p className="mt-2 text-[#687B96]">
            Masukkan informasi beasiswa yang akan ditampilkan
            pada platform BeasiswaHub.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">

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
                className="w-full rounded-lg border border-[#DCE5F1] px-4 py-3 outline-none focus:border-[#294F98]"
              />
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
                className="w-full rounded-lg border border-[#DCE5F1] px-4 py-3 outline-none focus:border-[#294F98]"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-[#172B4D]">
                Kategori Beasiswa
              </label>
              <select
                name="kategori"
                value={formData.kategori}
                onChange={handleChange}
                className="w-full rounded-lg border border-[#DCE5F1] px-4 py-3 outline-none focus:border-[#294F98]"
              >
                <option value="Internal">Internal Undiksha</option>
                <option value="Eksternal">Eksternal Undiksha</option>
              </select>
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
                className="w-full rounded-lg border border-[#DCE5F1] px-4 py-3 outline-none focus:border-[#294F98]"
              />
            </div>

            <KriteriaBeasiswaFields
              value={formData.kriteria}
              onChange={(kriteria) => setFormData((prev) => ({ ...prev, kriteria }))}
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
                className="w-full rounded-lg border border-[#DCE5F1] px-4 py-3 outline-none focus:border-[#294F98]"
              />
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
                className="w-full rounded-lg border border-[#DCE5F1] px-4 py-3 outline-none focus:border-[#294F98]"
              />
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
                className="w-full rounded-lg border border-[#DCE5F1] px-4 py-3 outline-none focus:border-[#294F98]"
              />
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
              className="w-full rounded-lg border border-[#DCE5F1] px-4 py-3 outline-none focus:border-[#294F98]"
            />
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

            {/* PESAN ERROR */}
            {mutation.isError && (
              <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                Gagal menambahkan beasiswa. Periksa kembali data dan koneksi
                server Laravel.
                <p className="mt-1">
                  {mutation.error?.response?.data?.message ||
                    mutation.error?.message}
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-4">
              <button
                type="submit"
                disabled={mutation.isPending}
                className="rounded-lg bg-[#294F98] px-7 py-3 font-semibold text-white transition hover:bg-[#1F3F7D] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {mutation.isPending
                  ? 'Menyimpan...'
                  : 'Simpan Beasiswa'}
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