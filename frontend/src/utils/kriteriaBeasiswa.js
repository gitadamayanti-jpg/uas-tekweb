const numericFields = [
  'ipk_minimal',
  'ipk_maksimal',
  'semester_minimal',
  'semester_maksimal',
  'ukt_maksimal',
]

const textFields = ['fakultas', 'program_studi']
const booleanFields = ['harus_memiliki_prestasi', 'harus_memiliki_pengalaman_organisasi']

export function kriteriaToForm(kriteria = {}) {
  const form = {}
  numericFields.forEach((field) => { form[field] = kriteria[field] ?? '' })
  textFields.forEach((field) => {
    const value = kriteria[field]
    form[field] = Array.isArray(value) ? value.join(', ') : value ?? ''
  })
  booleanFields.forEach((field) => {
    form[field] = typeof kriteria[field] === 'boolean' ? String(kriteria[field]) : ''
  })
  return form
}

export function kriteriaToPayload(form = {}) {
  const kriteria = {}

  numericFields.forEach((field) => {
    if (form[field] !== '' && form[field] != null) kriteria[field] = Number(form[field])
  })

  textFields.forEach((field) => {
    const values = String(form[field] ?? '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
    if (values.length) kriteria[field] = values
  })

  booleanFields.forEach((field) => {
    if (form[field] !== '' && form[field] != null) kriteria[field] = form[field] === 'true'
  })

  return Object.keys(kriteria).length ? kriteria : null
}
