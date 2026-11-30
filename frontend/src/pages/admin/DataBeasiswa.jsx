
import { Link } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useBeasiswa } from '../../hooks/useBeasiswa'
import { hapusBeasiswa } from '../../services/beasiswaService'

function DataBeasiswa() {
  const queryClient = useQueryClient()

  // Mengambil data dari API Laravel
  const {
    data: beasiswa = [],
    isLoading,
    isError,
    error,
  } = useBeasiswa()

  // Proses menghapus data melalui API
  const mutationHapus = useMutation({
    mutationFn: hapusBeasiswa,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['beasiswa'] })
      alert('Data beasiswa berhasil dihapus!')
    },
    onError: (error) => {
      alert(
        error?.response?.data?.message ||
        'Gagal menghapus data beasiswa.'
      )
    },
  })

  const handleHapus = (id) => {
    const konfirmasi = window.confirm(
      'Apakah kamu yakin ingin menghapus beasiswa ini?'
    )

    if (!konfirmasi) return

    mutationHapus.mutate(id)
  }

  return (
    <div className="min-h-screen bg-[#F4F7FC] px-6 py-10">
      <div className="mx-auto max-w-6xl">

        <Link to="/admin" className="font-semibold text-[#294F98]">
          ← Kembali ke Dashboard
        </Link>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-[#294F98]">ADMINISTRATOR</p>
            <h1 className="mt-2 text-3xl font-bold text-[#172B4D]">
              Data Beasiswa
            </h1>
            <p className="mt-2 text-[#687B96]">
              Kelola informasi beasiswa yang telah ditambahkan.
            </p>
          </div>

          <Link
            to="/admin/beasiswa/tambah"
            className="rounded-lg bg-[#294F98] px-6 py-3 font-semibold text-white"
          >
            + Tambah Beasiswa
          </Link>
        </div>

        <div className="mt-8 rounded-2xl border border-[#E1E9F5] bg-white p-6 shadow-sm">

          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-[#172B4D]">
              Daftar Beasiswa
            </h2>

            <span className="rounded-full bg-[#EAF2FC] px-4 py-2 text-sm font-semibold text-[#294F98]">
              {beasiswa.length} Data
            </span>
          </div>

          {/* STATUS LOADING */}
          {isLoading && (
            <div className="rounded-xl bg-[#F4F7FC] px-6 py-12 text-center">
              <p className="font-semibold text-[#294F98]">
                Memuat data beasiswa...
              </p>
            </div>
          )}

          {/* STATUS ERROR */}
          {isError && (
            <div className="rounded-xl bg-red-50 px-6 py-12 text-center">
              <h3 className="font-bold text-red-700">
                Gagal Memuat Data
              </h3>
              <p className="mt-2 text-sm text-red-600">
                {error?.message || 'Periksa koneksi server Laravel.'}
              </p>
            </div>
          )}

          {/* JIKA DATA KOSONG */}
          {!isLoading && !isError && beasiswa.length === 0 && (
            <div className="rounded-xl bg-[#F4F7FC] px-6 py-12 text-center">
              <div className="text-4xl">📚</div>
              <h3 className="mt-4 text-lg font-bold text-[#172B4D]">
                Belum Ada Data Beasiswa
              </h3>
              <p className="mt-2 text-sm text-[#687B96]">
                Tambahkan beasiswa terlebih dahulu.
              </p>

              <Link
                to="/admin/beasiswa/tambah"
                className="mt-5 inline-block rounded-lg bg-[#294F98] px-6 py-3 font-semibold text-white"
              >
                Tambah Beasiswa
              </Link>
            </div>
          )}

          {/* TABEL DATA BEASISWA */}
          {!isLoading && !isError && beasiswa.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead>
                  <tr className="border-b border-[#E1E9F5] text-sm text-[#687B96]">
                    <th className="px-4 py-4">No.</th>
                    <th className="px-4 py-4">Nama Beasiswa</th>
                    <th className="px-4 py-4">Penyelenggara</th>
                    <th className="px-4 py-4">Kategori</th>
                    <th className="px-4 py-4">Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {beasiswa.map((item, index) => (
                    <tr key={item.id} className="border-b border-[#E1E9F5]">
                      <td className="px-4 py-4">{index + 1}</td>

                      <td className="px-4 py-4 font-semibold text-[#172B4D]">
                        {item.nama}
                      </td>

                      <td className="px-4 py-4 text-[#687B96]">
                        {item.penyelenggara}
                      </td>

                      <td className="px-4 py-4">
                        <span className="rounded-full bg-[#EAF2FC] px-3 py-1 text-xs font-semibold text-[#294F98]">
                          {item.kategori}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/admin/beasiswa/edit/${item.id}`}
                            className="rounded-lg bg-blue-50 px-4 py-2 font-semibold text-[#294F98] hover:bg-blue-100"
                          >
                            Edit
                          </Link>

                          <button
                            onClick={() => handleHapus(item.id)}
                            disabled={mutationHapus.isPending}
                            className="rounded-lg bg-red-50 px-4 py-2 font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                          >
                            {mutationHapus.isPending ? 'Menghapus...' : 'Hapus'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}

export default DataBeasiswa