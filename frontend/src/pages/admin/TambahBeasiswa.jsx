
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function TambahBeasiswa() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    nama: '',
    penyelenggara: '',
    kategori: 'Internal',
    deskripsi: '',
    persyaratan: '',
    manfaat: '',
    dokumen: '',
    deadline: '',
    linkPendaftaran: '',
  })

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    const dataTersimpan = JSON.parse(
      localStorage.getItem('daftarBeasiswa') || '[]'
    )

    const beasiswaBaru = {
      id: Date.now(),
      ...formData,
      persyaratan: formData.persyaratan
        .split('\n')
        .filter((item) => item.trim()),
      manfaat: formData.manfaat
        .split('\n')
        .filter((item) => item.trim()),
      dokumen: formData.dokumen
        .split('\n')
        .filter((item) => item.trim()),
    }

    localStorage.setItem(
      'daftarBeasiswa',
      JSON.stringify([...dataTersimpan, beasiswaBaru])
    )

    alert('Data beasiswa berhasil ditambahkan!')

    navigate('/admin/beasiswa')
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
                className="rounded-lg bg-[#294F98] px-7 py-3 font-semibold text-white transition hover:bg-[#1F3F7D]"
              >
                Simpan Beasiswa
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