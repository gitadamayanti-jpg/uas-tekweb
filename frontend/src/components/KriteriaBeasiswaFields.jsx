const inputClass =
  'w-full rounded-lg border border-[#DCE5F1] px-4 py-3 outline-none focus:border-[#294F98]'

const numericFields = [
  { label: 'IPK Minimal', name: 'ipk_minimal', type: 'number', min: 0, max: 4, step: '0.01', placeholder: 'Contoh: 3.00' },
  { label: 'IPK Maksimal', name: 'ipk_maksimal', type: 'number', min: 0, max: 4, step: '0.01', placeholder: 'Opsional' },
  { label: 'Semester Minimal', name: 'semester_minimal', type: 'number', min: 1, max: 14, placeholder: 'Contoh: 3' },
  { label: 'Semester Maksimal', name: 'semester_maksimal', type: 'number', min: 1, max: 14, placeholder: 'Opsional' },
  { label: 'UKT Maksimal (Rp)', name: 'ukt_maksimal', type: 'number', min: 0, placeholder: 'Contoh: 2500000' },
]

const textFields = [
  { label: 'Fakultas yang diperbolehkan', name: 'fakultas' },
  { label: 'Program studi yang diperbolehkan', name: 'program_studi' },
  { label: 'Provinsi domisili', name: 'provinsi' },
  { label: 'Kabupaten/Kota domisili', name: 'kabupaten_kota' },
]

const booleanFields = [
  { label: 'Prestasi wajib dimiliki?', name: 'harus_memiliki_prestasi' },
  { label: 'Pengalaman organisasi wajib?', name: 'harus_memiliki_pengalaman_organisasi' },
]

function KriteriaInputFields({ value = {}, onChange }) {
  const handleChange = (event) => {
    onChange({
      ...value,
      [event.target.name]: event.target.value,
    })
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {numericFields.map((field) => (
        <div key={field.name}>
          <label className="mb-2 block text-sm font-medium text-[#526581]">
            {field.label}
          </label>
          <input
            {...field}
            value={value[field.name] ?? ''}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
      ))}

      {textFields.map((field) => (
        <div key={field.name}>
          <label className="mb-2 block text-sm font-medium text-[#526581]">
            {field.label}
          </label>
          <input
            name={field.name}
            value={value[field.name] ?? ''}
            onChange={handleChange}
            placeholder="Pisahkan beberapa pilihan dengan koma"
            className={inputClass}
          />
        </div>
      ))}

      {booleanFields.map((field) => (
        <div key={field.name}>
          <label className="mb-2 block text-sm font-medium text-[#526581]">
            {field.label}
          </label>
          <select
            name={field.name}
            value={value[field.name] ?? ''}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="">Tidak ditentukan</option>
            <option value="true">Ya, wajib</option>
          </select>
        </div>
      ))}
    </div>
  )
}

function KriteriaBeasiswaFields({ value = {}, onChange }) {
  const wajib = value.wajib ?? {}
  const alternatif = value.alternatif ?? []
  const verifikasiManual = value.verifikasi_manual ?? []

  const updateWajib = (updated) => {
    onChange({
      ...value,
      wajib: updated,
    })
  }

  const updateAlternatif = (index, updated) => {
    const next = [...alternatif]
    next[index] = updated

    onChange({
      ...value,
      alternatif: next,
    })
  }

  const tambahAlternatif = () => {
    onChange({
      ...value,
      alternatif: [
        ...alternatif,
        {
          nama: `Jalur Alternatif ${alternatif.length + 1}`,
          wajib: {},
          verifikasi_manual: [],
        },
      ],
    })
  }

  const hapusAlternatif = (index) => {
    onChange({
      ...value,
      alternatif: alternatif.filter((_, i) => i !== index),
    })
  }

  const updateManual = (text) => {
    onChange({
      ...value,
      verifikasi_manual: text
        .split('\n')
        .map((item) => item.trim())
        .filter(Boolean),
    })
  }

  return (
    <section className="space-y-6 rounded-xl border border-[#DCE5F1] p-5">
      <div>
        <h2 className="font-semibold text-[#172B4D]">
          Kriteria untuk Eligibility Matching
        </h2>
        <p className="mt-1 text-sm text-[#687B96]">
          Masukkan kriteria sesuai persyaratan resmi beasiswa. Kriteria
          wajib harus dipenuhi seluruhnya, sedangkan kriteria alternatif
          cukup dipenuhi melalui salah satu jalur.
        </p>
      </div>

      {/* KRITERIA WAJIB */}
      <div className="space-y-4">
        <div>
          <h3 className="font-semibold text-[#172B4D]">
            1. Kriteria Wajib (AND)
          </h3>
          <p className="mt-1 text-sm text-[#687B96]">
            Seluruh kriteria yang diisi pada bagian ini harus dipenuhi
            mahasiswa.
          </p>
        </div>

        <KriteriaInputFields
          value={wajib}
          onChange={updateWajib}
        />
      </div>

      <hr className="border-[#DCE5F1]" />

      {/* KRITERIA ALTERNATIF */}
      <div className="space-y-4">
        <div>
          <h3 className="font-semibold text-[#172B4D]">
            2. Kriteria Alternatif (OR)
          </h3>
          <p className="mt-1 text-sm text-[#687B96]">
            Gunakan bagian ini jika beasiswa memiliki beberapa jalur
            pendaftaran. Mahasiswa cukup memenuhi salah satu jalur.
          </p>
        </div>

        {alternatif.map((jalur, index) => (
          <div
            key={index}
            className="space-y-4 rounded-lg border border-[#DCE5F1] p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <h4 className="font-medium text-[#294F98]">
                Jalur {index + 1}
              </h4>

              <button
                type="button"
                onClick={() => hapusAlternatif(index)}
                className="text-sm font-medium text-red-600 hover:text-red-700"
              >
                Hapus jalur
              </button>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#526581]">
                Nama jalur
              </label>
              <input
                value={jalur.nama ?? ''}
                onChange={(event) =>
                  updateAlternatif(index, {
                    ...jalur,
                    nama: event.target.value,
                  })
                }
                placeholder="Contoh: Jalur Ekonomi"
                className={inputClass}
              />
            </div>

            <div>
              <h5 className="mb-3 text-sm font-semibold text-[#172B4D]">
                Kriteria wajib jalur ini
              </h5>

              <KriteriaInputFields
                value={jalur.wajib ?? {}}
                onChange={(updated) =>
                  updateAlternatif(index, {
                    ...jalur,
                    wajib: updated,
                  })
                }
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#526581]">
                Persyaratan jalur yang perlu diverifikasi manual
              </label>
              <textarea
                rows={3}
                value={(jalur.verifikasi_manual ?? []).join('\n')}
                onChange={(event) =>
                  updateAlternatif(index, {
                    ...jalur,
                    verifikasi_manual: event.target.value
                      .split('\n')
                      .map((item) => item.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="Satu persyaratan per baris"
                className={inputClass}
              />
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={tambahAlternatif}
          className="rounded-lg border border-[#294F98] px-4 py-2 text-sm font-medium text-[#294F98] hover:bg-[#F0F5FC]"
        >
          + Tambah Jalur Alternatif
        </button>
      </div>

      <hr className="border-[#DCE5F1]" />

      {/* VERIFIKASI MANUAL */}
      <div>
        <h3 className="font-semibold text-[#172B4D]">
          3. Verifikasi Manual
        </h3>
        <p className="mt-1 text-sm text-[#687B96]">
          Masukkan persyaratan yang belum bisa diperiksa otomatis
          menggunakan data profil mahasiswa.
        </p>

        <textarea
          rows={4}
          value={verifikasiManual.join('\n')}
          onChange={(event) => updateManual(event.target.value)}
          placeholder={
            'Satu persyaratan per baris.\nContoh:\nBerstatus mahasiswa aktif\nBelum menikah\nBerasal dari keluarga kurang mampu'
          }
          className={`${inputClass} mt-3`}
        />
      </div>
    </section>
  )
}

export default KriteriaBeasiswaFields