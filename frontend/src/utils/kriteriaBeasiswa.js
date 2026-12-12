const numericFields = [
  'ipk_minimal',
  'ipk_maksimal',
  'semester_minimal',
  'semester_maksimal',
  'ukt_maksimal',
]

const textFields = [
  'fakultas',
  'program_studi',
  'provinsi',
  'kabupaten_kota',
]

const booleanFields = [
  'harus_memiliki_prestasi',
  'harus_memiliki_pengalaman_organisasi',
]

function parseKriteriaFields(data = {}) {
  const result = {}

  numericFields.forEach((field) => {
    if (data[field] !== '' && data[field] != null) {
      const number = Number(data[field])

      if (Number.isFinite(number)) {
        result[field] = number
      }
    }
  })

  textFields.forEach((field) => {
    const values = Array.isArray(data[field])
      ? data[field]
      : String(data[field] ?? '').split(',')

    const cleaned = values
      .map((item) => String(item).trim())
      .filter(Boolean)

    if (cleaned.length) {
      result[field] = cleaned
    }
  })

  booleanFields.forEach((field) => {
    if (data[field] === true || data[field] === 'true') {
      result[field] = true
    }
  })

  return result
}

function fieldsToForm(data = {}) {
  const form = {}

  numericFields.forEach((field) => {
    form[field] = data[field] ?? ''
  })

  textFields.forEach((field) => {
    const value = data[field]

    form[field] = Array.isArray(value)
      ? value.join(', ')
      : value ?? ''
  })

  booleanFields.forEach((field) => {
    form[field] = data[field] === true ? 'true' : ''
  })

  return form
}

export function kriteriaToForm(kriteria = {}) {
  // Mendukung struktur kriteria baru.
  if (
    Object.hasOwn(kriteria, 'wajib') ||
    Object.hasOwn(kriteria, 'alternatif') ||
    Object.hasOwn(kriteria, 'verifikasi_manual')
  ) {
    return {
      wajib: fieldsToForm(kriteria.wajib ?? {}),

      alternatif: (kriteria.alternatif ?? []).map((jalur) => ({
        nama: jalur.nama ?? '',
        wajib: fieldsToForm(jalur.wajib ?? {}),
        verifikasi_manual: Array.isArray(jalur.verifikasi_manual)
          ? jalur.verifikasi_manual
          : [],
      })),

      verifikasi_manual: Array.isArray(kriteria.verifikasi_manual)
        ? kriteria.verifikasi_manual
        : [],
    }
  }

  // Kompatibilitas dengan kriteria lama berbentuk datar.
  return {
    wajib: fieldsToForm(kriteria),
    alternatif: [],
    verifikasi_manual: [],
  }
}

export function kriteriaToPayload(form = {}) {
  const wajib = parseKriteriaFields(form.wajib ?? {})

  const alternatif = (form.alternatif ?? [])
    .map((jalur) => ({
      nama: String(jalur.nama ?? '').trim(),
      wajib: parseKriteriaFields(jalur.wajib ?? {}),
      verifikasi_manual: (jalur.verifikasi_manual ?? [])
        .map((item) => String(item).trim())
        .filter(Boolean),
    }))
    .filter(
      (jalur) =>
        jalur.nama ||
        Object.keys(jalur.wajib).length > 0 ||
        jalur.verifikasi_manual.length > 0
    )

  const verifikasiManual = (form.verifikasi_manual ?? [])
    .map((item) => String(item).trim())
    .filter(Boolean)

  if (
    !Object.keys(wajib).length &&
    !alternatif.length &&
    !verifikasiManual.length
  ) {
    return null
  }

  return {
    wajib,
    alternatif,
    verifikasi_manual: verifikasiManual,
  }
}