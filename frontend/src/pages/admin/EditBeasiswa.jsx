
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

function EditBeasiswa() {
  const { id } = useParams()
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

  const [dataDitemukan, setDataDitemukan] = useState(false)

  useEffect(() => {
    const dataTersimpan = JSON.parse(
      localStorage.getItem('daftarBeasiswa') || '[]'
    )

    const dataBeasiswa = dataTersimpan.find(
      (item) => String(item.id) === id
    )

    if (dataBeasiswa) {
      setFormData({
        nama: dataBeasiswa.nama || '',
        penyelenggara: dataBeasiswa.penyelenggara || '',
        kategori: dataBeasiswa.kategori || 'Internal',
        deskripsi: dataBeasiswa.deskripsi || '',
        persyaratan: Array.isArray(dataBeasiswa.persyaratan)
          ? dataBeasiswa.persyaratan.join('\n')
          : dataBeasiswa.persyaratan || '',
        manfaat: Array.isArray(dataBeasiswa.manfaat)
          ? dataBeasiswa.manfaat.join('\n')
          : dataBeasiswa.manfaat || '',
        dokumen: Array.isArray(dataBeasiswa.dokumen)
          ? dataBeasiswa.dokumen.join('\n')
          : dataBeasiswa.dokumen || '',
        deadline: dataBeasiswa.deadline || '',
        linkPendaftaran: dataBeasiswa.linkPendaftaran || '',
      })

      setDataDitemukan(true)
    }
  }, [id])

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

    const dataTerbaru = dataTersimpan.map((item) =>
      String(item.id) === id
        ? {
            ...item,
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
        : item
    )

    localStorage.setItem(
      'daftarBeasiswa',
      JSON.stringify(dataTerbaru)
    )

    alert('Data beasiswa berhasil diperbarui!')

    navigate('/admin/beasiswa')
  }

  if (!dataDitemukan) {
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
                placeholder="Tuliskan satu persyaratan per baris..."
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
                placeholder="Tuliskan satu manfaat per baris..."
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
                placeholder="Tuliskan satu dokumen per baris..."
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
                Simpan Perubahan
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