
import { Link } from 'react-router-dom'
import { useBeasiswa } from '../../hooks/useBeasiswa'

function AdminDashboard() {
  const {
    data: response,
    isLoading,
    isError,
  } = useBeasiswa()

  // Menggabungkan seluruh data beasiswa dari response Laravel
  const beasiswa = [
    ...(Array.isArray(response?.data) ? response.data : []),
    ...(Array.isArray(response?.inactive) ? response.inactive : []),
  ]

  // Mengambil nama kategori, baik dalam bentuk string maupun objek relasi
  const getNamaKategori = (item) => {
    const kategori = item?.kategori

    if (typeof kategori === 'string') {
      return kategori
    }

    if (kategori && typeof kategori === 'object') {
      return (
        kategori.nama_kategori ||
        kategori.nama ||
        ''
      )
    }

    return ''
  }

  const hariIni = new Date()
  hariIni.setHours(0, 0, 0, 0)

  const getStatus = (deadline) => {
    if (!deadline) return 'Belum Ditentukan'

    const tanggalDeadline = new Date(`${deadline}T00:00:00`)

    if (Number.isNaN(tanggalDeadline.getTime())) {
      return 'Belum Ditentukan'
    }

    return tanggalDeadline >= hariIni ? 'Aktif' : 'Tidak Aktif'
  }

  const totalInternal = beasiswa.filter(
    (item) => getNamaKategori(item).toLowerCase() === 'internal'
  ).length

  const totalEksternal = beasiswa.filter(
    (item) => getNamaKategori(item).toLowerCase() === 'eksternal'
  ).length

  const totalAktif = beasiswa.filter(
    (item) => getStatus(item.deadline) === 'Aktif'
  ).length

  const statistics = [
    {
      title: 'Total Beasiswa',
      number: beasiswa.length,
      description: 'Seluruh informasi beasiswa',
    },
    {
      title: 'Beasiswa Aktif',
      number: totalAktif,
      description: 'Masih dalam periode pendaftaran',
    },
    {
      title: 'Beasiswa Internal',
      number: totalInternal,
      description: 'Diselenggarakan oleh Undiksha',
    },
    {
      title: 'Beasiswa Eksternal',
      number: totalEksternal,
      description: 'Diselenggarakan instansi luar',
    },
  ]

  const beasiswaSegeraBerakhir = [...beasiswa]
    .filter((item) => {
      if (!item.deadline) return false

      const tanggal = new Date(`${item.deadline}T00:00:00`)

      return (
        !Number.isNaN(tanggal.getTime()) &&
        tanggal >= hariIni
      )
    })
    .sort(
      (a, b) =>
        new Date(`${a.deadline}T00:00:00`) -
        new Date(`${b.deadline}T00:00:00`)
    )
    .slice(0, 5)

  const beasiswaTerbaru = [...beasiswa]
    .filter((item) => getStatus(item.deadline) === 'Aktif')
    .sort((a, b) => Number(b.id) - Number(a.id))
    .slice(0, 5)

  const formatTanggal = (tanggal) => {
    if (!tanggal) return '-'

    const date = new Date(`${tanggal}T00:00:00`)

    if (Number.isNaN(date.getTime())) return '-'

    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  const StatusBadge = ({ status }) => {
    const warna = {
      Aktif: 'bg-green-50 text-green-700',
      'Tidak Aktif': 'bg-gray-100 text-gray-600',
      'Belum Ditentukan': 'bg-yellow-50 text-yellow-700',
    }

    return (
      <span
        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
          warna[status] || warna['Belum Ditentukan']
        }`}
      >
        {status}
      </span>
    )
  }

  // Efek hover untuk setiap sel tabel
  const hoverCell = 'px-4 py-4'

  return (
    <div className="min-h-screen bg-[#F4F7FC] px-6 py-8 md:px-10">

      {/* HEADER */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-[#687B96]">
            Halaman Administrator
          </p>

          <h1 className="mt-1 text-3xl font-bold text-[#172B4D]">
            Dashboard
          </h1>

          <p className="mt-2 text-sm text-[#8795A8]">
            Ringkasan pengelolaan informasi beasiswa.
          </p>
        </div>
      </header>

      {/* SAMBUTAN */}
      <section className="mt-8 overflow-hidden rounded-2xl bg-gradient-to-r from-[#294F98] to-[#3C65AD] p-8 text-white shadow-md transition-all duration-300 ease-out hover:-translate-y-2 hover:scale-[1.01] hover:shadow-[0_15px_30px_rgba(41,79,152,0.30)]">
        <p className="text-xs font-semibold tracking-widest text-blue-200">
          ADMINISTRATOR BEASISWAHUB
        </p>

        <h2 className="mt-3 text-2xl font-bold md:text-3xl">
          Selamat Datang, Admin!
        </h2>

        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-blue-100 md:text-base">
          Kelola informasi beasiswa internal dan eksternal
          Universitas Pendidikan Ganesha dengan lebih mudah
          melalui BeasiswaHub.
        </p>

        <Link
          to="/admin/beasiswa/tambah"
          className="mt-6 inline-flex rounded-lg bg-white px-6 py-3 text-sm font-semibold text-[#294F98] transition hover:bg-blue-50"
        >
          + Tambah Beasiswa
        </Link>
      </section>

      {/* RINGKASAN DATA */}
      <section id="dashboard" className="mt-9">
        <div className="mb-5">
          <h2 className="text-xl font-bold text-[#172B4D]">
            Ringkasan Data
          </h2>

          <p className="mt-1 text-sm text-[#8795A8]">
            Gambaran umum informasi beasiswa yang dikelola.
          </p>
        </div>

        {isLoading ? (
          <div className="rounded-xl bg-white p-6 text-sm text-[#687B96]">
            Memuat data statistik...
          </div>
        ) : isError ? (
          <div className="rounded-xl bg-red-50 p-6 text-sm text-red-600">
            Gagal memuat data beasiswa.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {statistics.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-[#DCE8F8] bg-[#EFF6FF] p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:scale-[1.02] hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-[#687B96]">
                    {item.title}
                  </p>

                  <span className="inline-block h-3 w-3 shrink-0 rounded-full bg-[#2563EB]" />
                </div>

                <h3 className="mt-5 text-3xl font-bold text-[#2563EB]">
                  {item.number}
                </h3>

                <p className="mt-2 text-xs text-[#8795A8]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* BEASISWA SEGERA BERAKHIR */}
      <section className="mt-9 rounded-xl border border-[#E1E9F5] bg-white p-6 shadow-sm md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#172B4D]">
              Beasiswa Segera Berakhir
            </h2>

            <p className="mt-1 text-sm text-[#8795A8]">
              Lima beasiswa dengan batas pendaftaran terdekat.
            </p>
          </div>

          <Link
            to="/admin/beasiswa"
            className="text-sm font-semibold text-[#294F98] hover:underline"
          >
            Lihat Semua
          </Link>
        </div>

        {isLoading ? (
          <p className="mt-6 text-sm text-[#687B96]">
            Memuat data...
          </p>
        ) : isError ? (
          <p className="mt-6 text-sm text-red-600">
            Data gagal dimuat.
          </p>
        ) : beasiswaSegeraBerakhir.length === 0 ? (
          <div className="mt-6 rounded-lg bg-[#F4F7FC] px-5 py-8 text-center">
            <p className="font-medium text-[#526581]">
              Belum ada informasi batas pendaftaran.
            </p>

            <p className="mt-2 text-sm text-[#8795A8]">
              Beasiswa dengan deadline mendatang akan muncul di sini.
            </p>
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto px-2 py-3">
            <table className="w-full min-w-[800px] table-fixed border-collapse text-left text-sm">
              <thead>
                <tr className="text-[#687B96]">
                  <th className="w-[24%] border-b border-[#E1E9F5] px-4 py-4 font-semibold">
                    Nama Beasiswa
                  </th>

                  <th className="w-[19%] border-b border-[#E1E9F5] px-4 py-4 font-semibold">
                    Penyelenggara
                  </th>

                  <th className="w-[14%] border-b border-[#E1E9F5] px-4 py-4 font-semibold">
                    Kategori
                  </th>

                  <th className="w-[17%] border-b border-[#E1E9F5] px-4 py-4 font-semibold">
                    Tanggal Dimulai
                  </th>

                  <th className="w-[16%] border-b border-[#E1E9F5] px-4 py-4 font-semibold">
                    Batas Pendaftaran
                  </th>

                  <th className="w-[10%] border-b border-[#E1E9F5] px-4 py-4 font-semibold">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {beasiswaSegeraBerakhir.map((item) => (
                  <tr key={item.id} className="border-b border-[#E1E9F5]">
                    <td className={`${hoverCell} font-semibold text-[#172B4D]`}>
                      {item.nama}
                    </td>

                    <td className={`${hoverCell} text-[#687B96]`}>
                      {item.penyelenggara}
                    </td>

                    <td className={hoverCell}>
                      {getNamaKategori(item) || '-'}
                    </td>

                    <td className={`${hoverCell} text-[#526581]`}>
                      {formatTanggal(item.tanggal_mulai)}
                    </td>

                    <td className={`${hoverCell} text-[#526581]`}>
                      {formatTanggal(item.deadline)}
                    </td>

                    <td className={hoverCell}>
                      <StatusBadge status={getStatus(item.deadline)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* BEASISWA TERBARU */}
      <section className="mt-8 rounded-xl border border-[#E1E9F5] bg-white p-6 shadow-sm md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#172B4D]">
              Beasiswa Terbaru
            </h2>

            <p className="mt-1 text-sm text-[#8795A8]">
              Informasi beasiswa yang baru ditambahkan.
            </p>
          </div>

          <Link
            to="/admin/beasiswa"
            className="text-sm font-semibold text-[#294F98] hover:underline"
          >
            Lihat Semua
          </Link>
        </div>

        {isLoading ? (
          <p className="mt-6 text-sm text-[#687B96]">
            Memuat data...
          </p>
        ) : isError ? (
          <p className="mt-6 text-sm text-red-600">
            Data gagal dimuat.
          </p>
        ) : beasiswaTerbaru.length === 0 ? (
          <div className="mt-6 rounded-lg bg-[#F4F7FC] px-5 py-8 text-center">
            <p className="font-medium text-[#526581]">
              Belum ada data beasiswa.
            </p>

            <p className="mt-2 text-sm text-[#8795A8]">
              Tambahkan informasi beasiswa untuk mulai mengelolanya.
            </p>
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto px-2 py-3">
            <table className="w-full min-w-[800px] table-fixed border-collapse text-left text-sm">
              <thead>
                <tr className="text-[#687B96]">
                  <th className="w-[24%] border-b border-[#E1E9F5] px-4 py-4 font-semibold">
                    Nama Beasiswa
                  </th>

                  <th className="w-[19%] border-b border-[#E1E9F5] px-4 py-4 font-semibold">
                    Penyelenggara
                  </th>

                  <th className="w-[14%] border-b border-[#E1E9F5] px-4 py-4 font-semibold">
                    Kategori
                  </th>

                  <th className="w-[17%] border-b border-[#E1E9F5] px-4 py-4 font-semibold">
                    Tanggal Dimulai
                  </th>

                  <th className="w-[16%] border-b border-[#E1E9F5] px-4 py-4 font-semibold">
                    Batas Pendaftaran
                  </th>

                  <th className="w-[10%] border-b border-[#E1E9F5] px-4 py-4 font-semibold">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {beasiswaTerbaru.map((item) => (
                  <tr key={item.id} className="border-b border-[#E1E9F5]">
                    <td className={`${hoverCell} font-semibold text-[#172B4D]`}>
                      {item.nama}
                    </td>

                    <td className={`${hoverCell} text-[#687B96]`}>
                      {item.penyelenggara}
                    </td>

                    <td className={hoverCell}>
                      {getNamaKategori(item) || '-'}
                    </td>

                    <td className={`${hoverCell} text-[#526581]`}>
                      {formatTanggal(item.tanggal_mulai)}
                    </td>

                    <td className={`${hoverCell} text-[#526581]`}>
                      {formatTanggal(item.deadline)}
                    </td>

                    <td className={hoverCell}>
                      <StatusBadge status={getStatus(item.deadline)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* FOOTER */}
      <footer className="py-8 text-center text-xs text-[#8795A8]">
        © 2026 BeasiswaHub. Universitas Pendidikan Ganesha.
      </footer>
    </div>
  )
}

export default AdminDashboard