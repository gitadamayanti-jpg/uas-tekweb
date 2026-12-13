
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useBeasiswa } from '../../hooks/useBeasiswa'
import { hapusBeasiswa } from '../../services/beasiswaService'

// Mengambil nama kategori, baik dalam bentuk string maupun objek
const getNamaKategori = (item) => {
  const kategori = item?.kategori

  if (typeof kategori === 'string') {
    return kategori
  }

  if (kategori && typeof kategori === 'object') {
    return kategori.nama_kategori || kategori.nama || ''
  }

  return ''
}

function DataBeasiswa() {
  const queryClient = useQueryClient()
  const location = useLocation()
  const navigate = useNavigate()

  const [pesan, setPesan] = useState(location.state?.pesan || '')
  const [animasiSukses, setAnimasiSukses] = useState(false)
  const [jenisPesan, setJenisPesan] = useState('success')
  const [beasiswaDipilih, setBeasiswaDipilih] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: 'default',
  })

  const itemsPerPage = 10

  // Menampilkan notifikasi
  const tampilkanPesan = (teks, jenis = 'success') => {
    setPesan(teks)
    setJenisPesan(jenis)
    setAnimasiSukses(false)

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })

    setTimeout(() => {
      setAnimasiSukses(true)
    }, 400)
  }

  useEffect(() => {
    if (pesan) {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      })

      const timer = setTimeout(() => {
        setAnimasiSukses(true)
      }, 400)

      return () => clearTimeout(timer)
    }
  }, [pesan])

  // Menghapus pesan dari state navigasi setelah ditampilkan
  useEffect(() => {
    if (location.state?.pesan) {
      navigate(location.pathname, {
        replace: true,
        state: null,
      })
    }
  }, [location, navigate])

  // Mengambil data beasiswa
  const {
    data: response,
    isLoading,
    isError,
    error,
  } = useBeasiswa()

  // Menggabungkan beasiswa aktif dan tidak aktif
  const beasiswa = [
    ...(Array.isArray(response?.data) ? response.data : []),
    ...(Array.isArray(response?.inactive) ? response.inactive : []),
  ]

  // Menghapus data beasiswa
  const mutationHapus = useMutation({
    mutationFn: hapusBeasiswa,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['beasiswa'],
      })

      setBeasiswaDipilih(null)
      setCurrentPage(1)
      tampilkanPesan('Data beasiswa berhasil dihapus!')
    },

    onError: (error) => {
      setBeasiswaDipilih(null)

      tampilkanPesan(
        error?.response?.data?.message ||
          'Gagal menghapus data beasiswa.',
        'error'
      )
    },
  })

  // Mengurutkan data beasiswa
  const beasiswaTerurut = [...beasiswa].sort((a, b) => {
    if (!sortConfig.key || sortConfig.direction === 'default') {
      return 0
    }

    // Kategori harus diambil dari nama kategori, bukan objeknya
    const nilaiA =
      sortConfig.key === 'kategori'
        ? getNamaKategori(a)
        : a[sortConfig.key] || ''

    const nilaiB =
      sortConfig.key === 'kategori'
        ? getNamaKategori(b)
        : b[sortConfig.key] || ''

    const hasil = String(nilaiA).localeCompare(
      String(nilaiB),
      'id',
      {
        numeric: true,
        sensitivity: 'base',
      }
    )

    return sortConfig.direction === 'asc' ? hasil : -hasil
  })

  // Mengatur urutan sorting
  const handleSort = (key) => {
    setCurrentPage(1)

    setSortConfig((prev) => {
      if (prev.key !== key) {
        return { key, direction: 'asc' }
      }

      if (prev.direction === 'asc') {
        return { key, direction: 'desc' }
      }

      return { key: null, direction: 'default' }
    })
  }

  // Pagination
  const totalPages = Math.ceil(beasiswaTerurut.length / itemsPerPage)

  const beasiswaDitampilkan = beasiswaTerurut.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  // Memilih beasiswa untuk dihapus
  const handleHapus = (item) => {
    setBeasiswaDipilih(item)
  }

  // Konfirmasi penghapusan
  const konfirmasiHapus = () => {
    if (!beasiswaDipilih) return

    mutationHapus.mutate(beasiswaDipilih.id)
  }

  // Format tanggal
  const formatTanggal = (tanggal) => {
    if (!tanggal) return '-'

    const date = new Date(tanggal)

    if (isNaN(date.getTime())) return '-'

    const hari = String(date.getUTCDate()).padStart(2, '0')
    const bulan = String(date.getUTCMonth() + 1).padStart(2, '0')
    const tahun = date.getUTCFullYear()

    return `${hari}-${bulan}-${tahun}`
  }

  return (
    <div className="min-h-screen bg-[#F4F7FC] px-6 py-10">
      <div className="mx-auto max-w-6xl">

        {/* NOTIFIKASI */}
        {pesan && (
          <div
            key={pesan}
            role="status"
            className={`mb-6 flex items-center justify-between rounded-xl border px-5 py-4 text-sm font-medium shadow-sm transition-all duration-300 ${
              jenisPesan === 'success'
                ? 'border-[#BBDCC8] bg-[#F0FDF4] text-[#247A45]'
                : 'border-red-200 bg-red-50 text-red-700'
            } ${
              animasiSukses
                ? 'translate-y-0 scale-100 opacity-100'
                : 'translate-y-2 scale-[0.98] opacity-60'
            }`}
          >
            <div className="flex items-center gap-3">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full font-bold ${
                  jenisPesan === 'success'
                    ? 'bg-[#DCFCE7]'
                    : 'bg-red-100'
                }`}
              >
                {jenisPesan === 'success' ? '✓' : '!'}
              </span>

              {pesan}
            </div>

            <button
              type="button"
              onClick={() => setPesan('')}
              className="ml-3 font-bold"
              aria-label="Tutup notifikasi"
            >
              ✕
            </button>
          </div>
        )}

        {/* JUDUL HALAMAN */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-[#294F98]">
              ADMINISTRATOR
            </p>

            <h1 className="mt-2 text-3xl font-bold text-[#172B4D]">
              Data Beasiswa
            </h1>

            <p className="mt-2 text-[#687B96]">
              Kelola informasi beasiswa yang telah ditambahkan.
            </p>
          </div>

          <Link
            to="/admin/beasiswa/tambah"
            className="rounded-lg bg-[#294F98] px-6 py-3 font-semibold text-white transition hover:bg-[#1F3F7D]"
          >
            + Tambah Beasiswa
          </Link>
        </div>

        {/* TABEL DATA */}
        <div className="mt-8 rounded-2xl border border-[#E1E9F5] bg-white p-6 shadow-sm">

          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-[#172B4D]">
              Daftar Beasiswa
            </h2>

            <span className="rounded-full bg-[#EAF2FC] px-4 py-2 text-sm font-semibold text-[#294F98]">
              {beasiswa.length} Data
            </span>
          </div>

          {/* LOADING */}
          {isLoading && (
            <div className="rounded-xl bg-[#F4F7FC] px-6 py-12 text-center">
              <p className="font-semibold text-[#294F98]">
                Memuat data beasiswa...
              </p>
            </div>
          )}

          {/* ERROR */}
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

          {/* DATA KOSONG */}
          {!isLoading && !isError && beasiswa.length === 0 && (
            <div className="rounded-xl bg-[#F4F7FC] px-6 py-12 text-center">
              <div className="text-4xl">📚</div>

              <h3 className="mt-4 text-lg font-bold text-[#172B4D]">
                Belum Ada Data Beasiswa
              </h3>

              <p className="mt-2 text-sm text-[#687B96]">
                Tambahkan beasiswa terlebih dahulu.
              </p>
            </div>
          )}

          {/* TABEL BEASISWA */}
          {!isLoading && !isError && beasiswa.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead>
                  <tr className="border-b border-[#E1E9F5] text-sm text-[#687B96]">
                    <th className="px-4 py-4">No.</th>

                    {[
                      { label: 'Nama Beasiswa', key: 'nama' },
                      { label: 'Penyelenggara', key: 'penyelenggara' },
                      { label: 'Kategori', key: 'kategori' },
                      { label: 'Tanggal Dimulai', key: 'tanggal_mulai' },
                      { label: 'Tanggal Berakhir', key: 'deadline' },
                    ].map((column) => (
                      <th key={column.key} className="px-4 py-4">
                        <button
                          type="button"
                          onClick={() => handleSort(column.key)}
                          className="flex items-center gap-2 whitespace-nowrap transition hover:text-[#294F98]"
                        >
                          {column.label}

                          <span className="flex flex-col items-center text-[9px] leading-[7px]">
                            <span
                              className={
                                sortConfig.key === column.key &&
                                sortConfig.direction === 'asc'
                                  ? 'text-[#294F98]'
                                  : 'text-[#AAB6C8]'
                              }
                            >
                              ▲
                            </span>

                            <span
                              className={
                                sortConfig.key === column.key &&
                                sortConfig.direction === 'desc'
                                  ? 'text-[#294F98]'
                                  : 'text-[#AAB6C8]'
                              }
                            >
                              ▼
                            </span>
                          </span>
                        </button>
                      </th>
                    ))}

                    <th className="px-4 py-4">Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {beasiswaDitampilkan.map((item, index) => {
                    const namaKategori = getNamaKategori(item)

                    return (
                      <tr
                        key={item.id}
                        className="border-b border-[#E1E9F5]"
                      >
                        <td className="px-4 py-4">
                          {(currentPage - 1) * itemsPerPage + index + 1}
                        </td>

                        <td className="px-4 py-4 font-semibold text-[#172B4D]">
                          {item.nama}
                        </td>

                        <td className="px-4 py-4 text-[#687B96]">
                          {item.penyelenggara}
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              namaKategori.toLowerCase() === 'internal'
                                ? 'bg-blue-50 text-blue-700'
                                : 'bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {namaKategori || '-'}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          {formatTanggal(item.tanggal_mulai)}
                        </td>

                        <td className="px-4 py-4">
                          {formatTanggal(item.deadline)}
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
                              type="button"
                              onClick={() => handleHapus(item)}
                              disabled={mutationHapus.isPending}
                              className="rounded-lg bg-red-50 px-4 py-2 font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* PAGINATION */}
        {!isLoading && !isError && beasiswa.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#E1E9F5] pt-5">
            <p className="text-sm text-[#687B96]">
              Menampilkan{' '}
              {(currentPage - 1) * itemsPerPage + 1}
              {'–'}
              {Math.min(currentPage * itemsPerPage, beasiswa.length)}
              {' '}dari {beasiswa.length} beasiswa
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentPage((prev) => prev - 1)}
                disabled={currentPage === 1}
                className="rounded-lg border border-[#DCE5F1] px-4 py-2 text-sm font-semibold text-[#526581] transition hover:bg-[#EAF2FC] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Sebelumnya
              </button>

              <span className="rounded-lg bg-[#294F98] px-4 py-2 text-sm font-semibold text-white">
                {currentPage} / {totalPages}
              </span>

              <button
                type="button"
                onClick={() => setCurrentPage((prev) => prev + 1)}
                disabled={currentPage === totalPages}
                className="rounded-lg border border-[#DCE5F1] px-4 py-2 text-sm font-semibold text-[#526581] transition hover:bg-[#EAF2FC] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Selanjutnya
              </button>
            </div>
          </div>
        )}
      </div>

      {/* POPUP KONFIRMASI HAPUS */}
      {beasiswaDipilih && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl text-red-600">
              !
            </div>

            <h2 className="mt-5 text-center text-xl font-bold text-[#172B4D]">
              Konfirmasi Hapus
            </h2>

            <p className="mt-3 text-center text-sm leading-relaxed text-[#687B96]">
              Apakah Anda yakin ingin menghapus beasiswa
              <span className="font-bold text-[#172B4D]">
                {' '}{beasiswaDipilih.nama}
              </span>
              ?
              <br />
              Data yang sudah dihapus tidak dapat dikembalikan.
            </p>

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                onClick={() => setBeasiswaDipilih(null)}
                disabled={mutationHapus.isPending}
                className="flex-1 rounded-lg border border-[#DCE5F1] px-4 py-3 font-semibold text-[#526581] transition hover:bg-[#F4F7FC] disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={konfirmasiHapus}
                disabled={mutationHapus.isPending}
                className="flex-1 rounded-lg bg-red-600 px-4 py-3 font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {mutationHapus.isPending ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DataBeasiswa