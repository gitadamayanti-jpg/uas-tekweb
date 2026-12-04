import { useState } from 'react'

const defaultProfil = {
  nama: 'Administrator',
  email: 'admin@beasiswahub.com',
}

const defaultWebsite = {
  nama: 'BeasiswaHub',
  deskripsi:
    'Platform informasi beasiswa untuk masa depan pendidikan yang lebih baik.',
  kontak: 'info@beasiswahub.com',
}

const defaultNotifikasi = {
  beasiswaBaru: true,
  deadline: true,
  pembaruan: false,
}

const getSavedData = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : fallback
  } catch {
    return fallback
  }
}

function AdminPengaturan() {
  const [profil, setProfil] = useState(() =>
    getSavedData('adminProfil', defaultProfil)
  )

  const [website, setWebsite] = useState(() =>
    getSavedData('websiteSettings', defaultWebsite)
  )

  const [notifikasi, setNotifikasi] = useState(() =>
    getSavedData('adminNotifikasi', defaultNotifikasi)
  )

  const [editProfil, setEditProfil] = useState(false)
  const [editWebsite, setEditWebsite] = useState(false)
  const [pesan, setPesan] = useState('')
  const [animasiSukses, setAnimasiSukses] = useState(false)

  const tampilkanPesan = (teks) => {
    setPesan(teks)
    setAnimasiSukses(false)

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })

    setTimeout(() => {
      setAnimasiSukses(true)
    }, 400)
  }

  // SIMPAN PROFIL ADMIN
  const simpanProfil = (e) => {
    e.preventDefault()

    localStorage.setItem('adminProfil', JSON.stringify(profil))

    // Memberi tahu AdminLayout bahwa profil sudah diperbarui
    window.dispatchEvent(new Event('profilAdminUpdated'))

    setEditProfil(false)

    tampilkanPesan('Profil admin berhasil disimpan!')
  }

  // SIMPAN PENGATURAN WEBSITE
  const simpanWebsite = (e) => {
    e.preventDefault()

    localStorage.setItem(
      'websiteSettings',
      JSON.stringify(website)
    )

    setEditWebsite(false)

    tampilkanPesan('Pengaturan website berhasil disimpan!')
  }

  // BATAL EDIT PROFIL
  const batalProfil = () => {
    setProfil(getSavedData('adminProfil', defaultProfil))
    setEditProfil(false)
  }

  // BATAL EDIT WEBSITE
  const batalWebsite = () => {
    setWebsite(getSavedData('websiteSettings', defaultWebsite))
    setEditWebsite(false)
  }

  // NOTIFIKASI LANGSUNG TERSIMPAN SAAT SWITCH DIKLIK
  const ubahNotifikasi = (key) => {
    const perubahan = {
      ...notifikasi,
      [key]: !notifikasi[key],
    }

    setNotifikasi(perubahan)

    localStorage.setItem(
      'adminNotifikasi',
      JSON.stringify(perubahan)
    )
  }

  const inputClass =
    'mt-2 w-full rounded-xl border border-[#DCE5F1] px-4 py-3 text-sm text-[#294F98] outline-none transition disabled:cursor-not-allowed disabled:bg-[#F3F6FA] disabled:text-[#71829B] focus:border-[#4778C8] focus:ring-2 focus:ring-[#4778C8]/10'

  const labelClass =
    'text-sm font-semibold text-[#294F98]'

  const sectionClass =
    'rounded-2xl border border-[#E1E9F5] bg-white p-6 shadow-sm md:p-8'

  const editButton =
    'rounded-xl border border-[#294F98] px-5 py-2.5 text-sm font-semibold text-[#294F98] transition hover:bg-[#EFF6FF]'

  const saveButton =
    'rounded-xl bg-[#294F98] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1F3F7C]'

  const cancelButton =
    'rounded-xl border border-[#DCE5F1] px-5 py-3 text-sm font-semibold text-[#71829B] transition hover:bg-[#F3F6FA]'

  return (
    <div className="min-h-screen bg-[#F5F8FD] p-4 md:p-8">
      <div className="mx-auto max-w-6xl">

        {/* HEADER */}
        <div className="mb-8">
          <p className="text-sm font-medium text-[#6D85A8]">
            Admin / Pengaturan
          </p>

          <h1 className="mt-2 text-2xl font-bold text-[#294F98]">
            Pengaturan
          </h1>

          <p className="mt-2 text-sm text-[#71829B]">
            Kelola profil admin dan pengaturan BeasiswaHub.
          </p>
        </div>

        {/* NOTIFIKASI SUKSES */}
        {pesan && (
          <div
            key={pesan}
            role="status"
            className={`mb-6 flex items-center justify-between rounded-xl border border-[#BBDCC8] bg-[#F0FDF4] px-5 py-4 text-sm font-medium text-[#247A45] shadow-sm transition-all duration-300 ${
              animasiSukses
                ? 'translate-y-0 scale-100 opacity-100'
                : 'translate-y-2 scale-[0.98] opacity-60'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#DCFCE7] font-bold">
                ✓
              </span>

              {pesan}
            </div>

            <button
              type="button"
              onClick={() => setPesan('')}
              className="ml-3 font-bold"
            >
              ✕
            </button>
          </div>
        )}

        <div className="space-y-6">

          {/* PROFIL ADMIN */}
          <section className={sectionClass}>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#EAF0F7] pb-5">
              <div>
                <h2 className="text-lg font-bold text-[#294F98]">
                  Profil Admin
                </h2>

                <p className="mt-1 text-sm text-[#8795A8]">
                  Kelola informasi akun administrator.
                </p>
              </div>

              {!editProfil && (
                <button
                  type="button"
                  onClick={() => setEditProfil(true)}
                  className={editButton}
                >
                  Edit
                </button>
              )}
            </div>

            <form onSubmit={simpanProfil} className="space-y-5">
              <div>
                <label className={labelClass}>
                  Nama Admin
                </label>

                <input
                  type="text"
                  value={profil.nama}
                  disabled={!editProfil}
                  onChange={(e) =>
                    setProfil({
                      ...profil,
                      nama: e.target.value,
                    })
                  }
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Email Admin
                </label>

                <input
                  type="email"
                  value={profil.email}
                  disabled={!editProfil}
                  onChange={(e) =>
                    setProfil({
                      ...profil,
                      email: e.target.value,
                    })
                  }
                  className={inputClass}
                  required
                />
              </div>

              {editProfil && (
                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    className={saveButton}
                  >
                    Simpan Perubahan
                  </button>

                  <button
                    type="button"
                    onClick={batalProfil}
                    className={cancelButton}
                  >
                    Batal
                  </button>
                </div>
              )}
            </form>
          </section>

          {/* PENGATURAN WEBSITE */}
          <section className={sectionClass}>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#EAF0F7] pb-5">
              <div>
                <h2 className="text-lg font-bold text-[#294F98]">
                  Pengaturan Website
                </h2>

                <p className="mt-1 text-sm text-[#8795A8]">
                  Atur informasi dasar platform BeasiswaHub.
                </p>
              </div>

              {!editWebsite && (
                <button
                  type="button"
                  onClick={() => setEditWebsite(true)}
                  className={editButton}
                >
                  Edit
                </button>
              )}
            </div>

            <form onSubmit={simpanWebsite} className="space-y-5">
              <div>
                <label className={labelClass}>
                  Nama Website
                </label>

                <input
                  type="text"
                  value={website.nama}
                  disabled={!editWebsite}
                  onChange={(e) =>
                    setWebsite({
                      ...website,
                      nama: e.target.value,
                    })
                  }
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Deskripsi Website
                </label>

                <textarea
                  rows="3"
                  value={website.deskripsi}
                  disabled={!editWebsite}
                  onChange={(e) =>
                    setWebsite({
                      ...website,
                      deskripsi: e.target.value,
                    })
                  }
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Email Kontak
                </label>

                <input
                  type="email"
                  value={website.kontak}
                  disabled={!editWebsite}
                  onChange={(e) =>
                    setWebsite({
                      ...website,
                      kontak: e.target.value,
                    })
                  }
                  className={inputClass}
                  required
                />
              </div>

              {editWebsite && (
                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    className={saveButton}
                  >
                    Simpan Perubahan
                  </button>

                  <button
                    type="button"
                    onClick={batalWebsite}
                    className={cancelButton}
                  >
                    Batal
                  </button>
                </div>
              )}
            </form>
          </section>

          {/* PENGATURAN NOTIFIKASI */}
          <section className={sectionClass}>
            <div className="mb-6 border-b border-[#EAF0F7] pb-5">
              <h2 className="text-lg font-bold text-[#294F98]">
                Pengaturan Notifikasi
              </h2>

              <p className="mt-1 text-sm text-[#8795A8]">
                Atur jenis pemberitahuan yang ingin diaktifkan.
              </p>
            </div>

            <div className="space-y-5">
              {[
                {
                  key: 'beasiswaBaru',
                  title: 'Beasiswa Baru',
                  desc: 'Pemberitahuan ketika beasiswa baru ditambahkan.',
                },
                {
                  key: 'deadline',
                  title: 'Deadline Beasiswa',
                  desc: 'Pemberitahuan ketika deadline beasiswa sudah dekat.',
                },
                {
                  key: 'pembaruan',
                  title: 'Pembaruan Data',
                  desc: 'Pemberitahuan ketika informasi beasiswa diperbarui.',
                },
              ].map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#294F98]">
                      {item.title}
                    </p>

                    <p className="mt-1 text-xs text-[#8795A8]">
                      {item.desc}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={notifikasi[item.key]}
                    onClick={() => ubahNotifikasi(item.key)}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 ${
                      notifikasi[item.key]
                        ? 'bg-[#294F98]'
                        : 'bg-[#CBD5E1]'
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all duration-200 ${
                        notifikasi[item.key]
                          ? 'left-6'
                          : 'left-1'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* KEAMANAN AKUN */}
          <section className={sectionClass}>
            <div className="mb-5 border-b border-[#EAF0F7] pb-5">
              <h2 className="text-lg font-bold text-[#294F98]">
                Keamanan Akun
              </h2>

              <p className="mt-1 text-sm text-[#8795A8]">
                Informasi mengenai keamanan akun administrator.
              </p>
            </div>

            <div className="rounded-xl border border-[#DCE8F8] bg-[#EFF6FF] p-5">
              <p className="text-sm font-semibold text-[#294F98]">
                Perlindungan Akun
              </p>

              <p className="mt-2 text-sm leading-relaxed text-[#71829B]">
                Pastikan informasi akun administrator tetap terjaga.
                Fitur perubahan password dapat diintegrasikan dengan
                autentikasi backend.
              </p>
            </div>
          </section>

          {/* INFORMASI WEBSITE */}
          <section className={sectionClass}>
            <h2 className="text-lg font-bold text-[#294F98]">
              Informasi Website
            </h2>

            <div className="mt-5 space-y-4">
              <div className="flex justify-between border-b border-[#EAF0F7] pb-4">
                <span className="text-sm text-[#8795A8]">
                  Nama Website
                </span>

                <span className="text-sm font-semibold text-[#294F98]">
                  BeasiswaHub
                </span>
              </div>

              <div className="flex justify-between border-b border-[#EAF0F7] pb-4">
                <span className="text-sm text-[#8795A8]">
                  Versi
                </span>

                <span className="text-sm font-semibold text-[#294F98]">
                  1.0.0
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-sm text-[#8795A8]">
                  Hak Cipta
                </span>

                <span className="text-sm font-semibold text-[#294F98]">
                  © 2026 BeasiswaHub
                </span>
              </div>
            </div>
          </section>

        </div>
      </div>
    </div>
  )
}

export default AdminPengaturan