const inputClass = 'w-full rounded-lg border border-[#DCE5F1] px-4 py-3 outline-none focus:border-[#294F98]'

function KriteriaBeasiswaFields({ value, onChange }) {
  const handleChange = (event) => {
    onChange({ ...value, [event.target.name]: event.target.value })
  }

  const fields = [
    { label: 'IPK Minimal', name: 'ipk_minimal', type: 'number', min: 0, max: 4, step: '0.01', placeholder: 'Contoh: 3.00' },
    { label: 'IPK Maksimal', name: 'ipk_maksimal', type: 'number', min: 0, max: 4, step: '0.01', placeholder: 'Opsional' },
    { label: 'Semester Minimal', name: 'semester_minimal', type: 'number', min: 1, max: 14, placeholder: 'Contoh: 3' },
    { label: 'Semester Maksimal', name: 'semester_maksimal', type: 'number', min: 1, max: 14, placeholder: 'Opsional' },
    { label: 'UKT Maksimal (Rp)', name: 'ukt_maksimal', type: 'number', min: 0, placeholder: 'Opsional' },
  ]

  return (
    <section className="rounded-xl border border-[#DCE5F1] p-5">
      <h2 className="font-semibold text-[#172B4D]">Kriteria untuk Eligibility Matching</h2>
      <p className="mt-1 text-sm text-[#687B96]">
        Isi hanya kriteria resmi yang tercantum pada informasi beasiswa. Bagian kosong tidak akan dianggap sebagai persyaratan.
      </p>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {fields.map((field) => {
          const { label, ...inputProps } = field
          return (
          <div key={field.name}>
            <label className="mb-2 block text-sm font-medium text-[#526581]">{label}</label>
            <input
              {...inputProps}
              name={field.name}
              value={value[field.name] ?? ''}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
          )
        })}
        {[
          ['fakultas', 'Fakultas yang diperbolehkan'],
          ['program_studi', 'Program studi yang diperbolehkan'],
        ].map(([name, label]) => (
          <div key={name}>
            <label className="mb-2 block text-sm font-medium text-[#526581]">{label}</label>
            <input
              name={name}
              value={value[name] ?? ''}
              onChange={handleChange}
              placeholder="Pisahkan beberapa pilihan dengan koma"
              className={inputClass}
            />
          </div>
        ))}
        {[
          ['harus_memiliki_prestasi', 'Prestasi wajib dimiliki?'],
          ['harus_memiliki_pengalaman_organisasi', 'Pengalaman organisasi wajib?'],
        ].map(([name, label]) => (
          <div key={name}>
            <label className="mb-2 block text-sm font-medium text-[#526581]">{label}</label>
            <select name={name} value={value[name] ?? ''} onChange={handleChange} className={inputClass}>
              <option value="">Tidak ditentukan</option>
              <option value="true">Ya, wajib</option>
              <option value="false">Tidak wajib</option>
            </select>
          </div>
        ))}
      </div>
    </section>
  )
}

export default KriteriaBeasiswaFields