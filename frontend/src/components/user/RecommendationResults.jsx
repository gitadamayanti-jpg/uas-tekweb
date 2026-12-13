
import { useState } from 'react'
import { Link } from 'react-router-dom'

function labelStatus(status) {
  const labels = {
    memenuhi_syarat: 'Memenuhi syarat',
    berpotensi_memenuhi: 'Berpotensi memenuhi',
    belum_memenuhi: 'Belum memenuhi',
    belum_dapat_dievaluasi: 'Belum dievaluasi',
  }

  return labels[status] || 'Status tidak diketahui'
}

function teksSingkat(nilai, batas = 160) {
  if (!nilai) return ''

  const teks = String(nilai).trim()

  return teks.length > batas
    ? `${teks.slice(0, batas).trim()}...`
    : teks
}

// Menyesuaikan manfaat dari format string maupun objek.
function daftarManfaat(manfaat) {
  const normalisasi = (items) =>
    items
      .map((item) =>
        typeof item === 'string' ? item : item?.deskripsi
      )
      .filter(
        (item) => typeof item === 'string' && item.trim() !== ''
      )

  if (Array.isArray(manfaat)) {
    return normalisasi(manfaat)
  }

  if (typeof manfaat === 'string' && manfaat.trim()) {
    try {
      const hasil = JSON.parse(manfaat)

      if (Array.isArray(hasil)) {
        return normalisasi(hasil)
      }

      return [manfaat.trim()]
    } catch {
      return [manfaat.trim()]
    }
  }

  return []
}

function formatDeadline(deadline) {
  if (!deadline) return '-'

  const tanggal = new Date(
    String(deadline).slice(0, 10) + 'T00:00:00'
  )

  if (Number.isNaN(tanggal.getTime())) {
    return String(deadline)
  }

  return tanggal.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function KriteriaList({ title, items }) {
  const itemsBersih = Array.isArray(items)
    ? items.map((item) =>
        String(item).replace(/^\s*\d+\s*[\.\)]\s*/, '').trim()
      )
    : []

  return (
    <div className="rounded-lg bg-[#F6F8FC] p-4">
      <p className="mb-2 text-sm font-semibold text-[#405779]">
        {title}
      </p>

      {itemsBersih.length > 0 ? (
        <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-[#687B96]">
          {itemsBersih.map((item, index) => (
            <li key={`${title}-${index}`}>{item}</li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-[#9AA8BA]">Tidak ada</p>
      )}
    </div>
  )
}

function Persentase({ nilai }) {
  return (
    <div className="mt-3">
      <p className="text-xs text-[#8291A8]">
        Kecocokan kriteria otomatis
      </p>

      <p className="mt-1 text-xl font-bold text-[#294F98]">
        {nilai == null ? 'Belum dapat dihitung' : `${nilai}%`}
      </p>
    </div>
  )
}

function DetailKriteria({ item }) {
  return (
    <div className="mt-4 flex flex-col gap-3">
      <KriteriaList
        title="✓ Syarat terpenuhi"
        items={item.syarat_terpenuhi}
      />

      <KriteriaList
        title="✕ Belum terpenuhi"
        items={item.syarat_tidak_terpenuhi}
      />

      <KriteriaList
        title="◷ Perlu verifikasi"
        items={item.syarat_perlu_verifikasi}
      />
    </div>
  )
}

function tingkatRelevansi(value) {
  const nilai = String(value || '').toLowerCase()

  if (nilai.includes('tinggi')) {
    return {
      label: 'Sangat relevan',
      className: 'bg-[#EAF5EF] text-[#397653]',
    }
  }

  if (nilai.includes('sedang')) {
    return {
      label: 'Cukup relevan',
      className: 'bg-[#F9F3E7] text-[#987332]',
    }
  }

  if (nilai.includes('rendah')) {
    return {
      label: 'Relevansi rendah',
      className: 'bg-[#F0F2F5] text-[#687B96]',
    }
  }

  return {
    label: value || 'Rekomendasi',
    className: 'bg-[#EAF2FC] text-[#294F98]',
  }
}

// KARTU REKOMENDASI AI
function RecommendationCard({ item, beasiswa, index }) {
  const relevansi = tingkatRelevansi(item.tingkat_relevansi)
  const manfaat = daftarManfaat(beasiswa?.manfaat)

  const [detailTerbuka, setDetailTerbuka] = useState(false)

  return (
    <article className="rounded-xl border border-[#E3EAF4] bg-white p-5 transition hover:border-[#B8CBEA] sm:p-6">
      {/* NAMA BEASISWA */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF2FC] text-sm font-bold text-[#294F98]">
            {index + 1}
          </span>

          <div>
            <h4 className="font-bold leading-snug text-[#172B4D]">
              {beasiswa?.nama || `Beasiswa #${item.beasiswa_id}`}
            </h4>

            <p className="mt-1 text-sm text-[#8291A8]">
              {beasiswa?.penyelenggara || 'Penyelenggara beasiswa'}
            </p>
          </div>
        </div>

        <span
          className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${relevansi.className}`}
        >
          {relevansi.label}
        </span>
      </div>

      {/* ALASAN REKOMENDASI */}
      <div className="mt-5">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-[#8291A8]">
          Mengapa cocok untukmu?
        </p>

        <p className="text-sm leading-7 text-[#526581]">
          {item.alasan_rekomendasi ||
            'Beasiswa ini dipilih berdasarkan kesesuaian dengan profilmu.'}
        </p>
      </div>

      {/* SARAN AI */}
      {item.saran && (
        <div className="mt-4 border-l-2 border-[#9BB5DF] pl-3">
          <p className="text-xs font-semibold text-[#5573A5]">
            Saran
          </p>

          <p className="mt-1 text-sm leading-6 text-[#687B96]">
            {item.saran}
          </p>
        </div>
      )}

      {/* DETAIL TAMBAHAN */}
      {(beasiswa?.deskripsi || manfaat.length > 0) && (
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setDetailTerbuka(!detailTerbuka)}
            className="text-sm font-semibold text-[#294F98] hover:text-[#1D3D7B]"
          >
            {detailTerbuka
              ? 'Sembunyikan informasi ↑'
              : 'Informasi beasiswa ↓'}
          </button>

          {detailTerbuka && (
            <div className="mt-3 space-y-4 border-t border-[#EDF1F7] pt-4">
              {beasiswa?.deskripsi && (
                <div>
                  <p className="mb-1 text-xs font-semibold text-[#405779]">
                    Tentang beasiswa
                  </p>

                  <p className="text-sm leading-6 text-[#687B96]">
                    {teksSingkat(beasiswa.deskripsi, 350)}
                  </p>
                </div>
              )}

              {manfaat.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-semibold text-[#405779]">
                    Manfaat beasiswa
                  </p>

                  <ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-[#687B96]">
                    {manfaat.slice(0, 5).map((manfaatItem, i) => (
                      <li key={i}>{manfaatItem}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* DEADLINE DAN TOMBOL */}
      <div className="mt-5 flex flex-col gap-3 border-t border-[#EDF1F7] pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs text-[#8291A8]">
            Batas pendaftaran
          </p>

          <p className="mt-1 text-sm font-semibold text-[#526581]">
            {formatDeadline(beasiswa?.deadline)}
          </p>
        </div>

        <Link
          to={`/beasiswa/${item.beasiswa_id}`}
          state={{
            from: '/rekomendasi-beasiswa',
            fromLabel: 'Rekomendasi AI',
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#294F98] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D3D7B]"
        >
          Lihat detail
          <span>→</span>
        </Link>
      </div>
    </article>
  )
}

function RecommendationResults({
  eligibility,
  eligibilityError,
  recommendation,
  recommendationError,
  loadingEligibility,
  loadingRecommendation,
  onEdit,
}) {
  const [kategoriAktif, setKategoriAktif] = useState(null)

  const kategoriEligibility = [
    { label: 'Memenuhi syarat', key: 'memenuhi_syarat' },
    { label: 'Berpotensi memenuhi', key: 'berpotensi_memenuhi' },
    { label: 'Belum memenuhi', key: 'belum_memenuhi' },
    { label: 'Belum dievaluasi', key: 'belum_dapat_dievaluasi' },
  ]

  const semuaBeasiswa = eligibility?.rekomendasi || []

  const daftarEligibility = semuaBeasiswa.filter(
    (item) => item.status_kelayakan === kategoriAktif
  )

  const kategoriTerpilih = kategoriEligibility.find(
    (kategori) => kategori.key === kategoriAktif
  )

  return (
    <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm sm:p-6 md:p-8">
      {/* HEADER UTAMA */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#EAF2FC] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#294F98]">
            Hasil analisis beasiswa
          </div>

          <h2 className="text-2xl font-bold text-[#172B4D] sm:text-3xl">
            Kelayakan dan Rekomendasi Beasiswa
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#687B96]">
            Temukan beasiswa yang sesuai dengan profil akademik,
            persyaratan, dan minatmu.
          </p>
        </div>

        <button
          type="button"
          onClick={onEdit}
          className="w-fit rounded-lg border border-[#294F98] px-4 py-2.5 text-sm font-semibold text-[#294F98] transition hover:bg-[#EAF2FC]"
        >
          ✎ Ubah Data Profil
        </button>
      </div>

      {/* ELIGIBILITY MATCHING */}
      {eligibility ? (
        <section className="mt-8">
          <div className="mb-4">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF2FC] font-bold text-[#294F98]">
                1
              </span>

              <h3 className="text-lg font-bold text-[#172B4D]">
                Eligibility Matching
              </h3>
            </div>

            <p className="mt-2 text-sm leading-6 text-[#687B96]">
              Hasil pencocokan persyaratan beasiswa dengan data profilmu.
            </p>
          </div>

          {/* KATEGORI */}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {kategoriEligibility.map((kategori) => {
              const aktif = kategoriAktif === kategori.key
              const jumlah = eligibility.ringkasan?.[kategori.key] ?? 0

              return (
                <button
                  key={kategori.key}
                  type="button"
                  onClick={() =>
                    setKategoriAktif(aktif ? null : kategori.key)
                  }
                  aria-pressed={aktif}
                  className={`rounded-xl border p-4 text-left transition hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-[#294F98] focus:ring-offset-2 ${
                    aktif
                      ? 'border-[#294F98] bg-[#EAF2FC]'
                      : 'border-[#E8EDF5] bg-white hover:border-[#B8CBEA]'
                  }`}
                >
                  <p className="text-xs font-medium text-[#687B96]">
                    {kategori.label}
                  </p>

                  <p className="mt-1 text-2xl font-bold text-[#294F98]">
                    {jumlah}
                  </p>

                  <p className="mt-2 text-xs font-medium text-[#5573A5]">
                    {aktif ? 'Sedang dipilih ✓' : 'Lihat hasil →'}
                  </p>
                </button>
              )
            })}
          </div>

          <p className="mt-3 text-sm text-[#687B96]">
            Total beasiswa diperiksa:{' '}
            <strong className="text-[#294F98]">
              {eligibility.total_beasiswa ?? 0}
            </strong>
          </p>

          {/* HASIL KATEGORI */}
          {kategoriAktif && (
            <div className="mt-5 rounded-xl border border-[#E3EAF4] p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h4 className="font-bold text-[#172B4D]">
                    {kategoriTerpilih?.label}
                  </h4>

                  <p className="mt-1 text-sm text-[#8291A8]">
                    {daftarEligibility.length} beasiswa ditemukan
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setKategoriAktif(null)}
                  className="text-sm font-semibold text-[#294F98] hover:underline"
                >
                  Tutup ✕
                </button>
              </div>

              {daftarEligibility.length > 0 ? (
                <div className="space-y-4">
                  {daftarEligibility.map((item) => (
                    <article
                      key={item.beasiswa_id}
                      className="rounded-lg bg-[#FAFBFD] p-4"
                    >
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <h4 className="font-semibold text-[#172B4D]">
                            {item.nama_beasiswa}
                          </h4>

                          <Persentase
                            nilai={item.persentase_kecocokan}
                          />
                        </div>

                        <span className="w-fit rounded-full bg-[#EAF2FC] px-3 py-1 text-xs font-semibold text-[#294F98]">
                          {labelStatus(item.status_kelayakan)}
                        </span>
                      </div>

                      <DetailKriteria item={item} />

                      {/* DETAIL JALUR ALTERNATIF */}
                      {Array.isArray(item.detail_alternatif) &&
                        item.detail_alternatif.length > 0 && (
                          <div className="mt-4 border-t border-[#E8EDF5] pt-4">
                            <h5 className="mb-3 font-semibold text-[#405779]">
                              Pilihan Jalur Beasiswa
                            </h5>

                            <div className="space-y-3">
                              {item.detail_alternatif.map((jalur, index) => (
                                <div
                                  key={`${jalur.nama}-${index}`}
                                  className="rounded-lg bg-white p-4"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h6 className="font-semibold text-[#294F98]">
                                      {jalur.nama}
                                    </h6>

                                    <span className="text-xs font-semibold text-[#526581]">
                                      {labelStatus(jalur.status)}
                                    </span>
                                  </div>

                                  <DetailKriteria item={jalur} />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                    </article>
                  ))}
                </div>
              ) : (
                <p className="py-6 text-center text-sm text-[#8291A8]">
                  Belum ada beasiswa dalam kategori ini.
                </p>
              )}
            </div>
          )}

          {!kategoriAktif && (
            <p className="mt-4 rounded-lg bg-[#F6F8FC] p-4 text-center text-sm text-[#687B96]">
              Pilih kategori untuk melihat hasil pencocokan beasiswa.
            </p>
          )}
        </section>
      ) : loadingEligibility ? (
        <div className="mt-8 rounded-xl border border-blue-100 bg-[#F6F8FC] p-6">
          <h3 className="font-bold text-[#172B4D]">
            Memeriksa Kelayakan Beasiswa...
          </h3>

          <p className="mt-2 text-sm leading-6 text-[#687B96]">
            Sistem sedang mencocokkan persyaratan beasiswa dengan profilmu.
          </p>
        </div>
      ) : (
        <div className="mt-8 rounded-xl border border-blue-100 bg-[#F6F8FC] p-6">
          <h3 className="font-bold text-[#172B4D]">
            Eligibility Matching Belum Tersedia
          </h3>

          <p className="mt-2 text-sm leading-6 text-[#687B96]">
            {eligibilityError ||
              'Hasil pencocokan kelayakan belum dapat ditampilkan.'}
          </p>

          <button
            type="button"
            onClick={onEdit}
            className="mt-4 rounded-lg bg-[#294F98] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
          >
            Periksa Profil Mahasiswa
          </button>
        </div>
      )}

      {/* AI RECOMMENDATION */}
      <section className="mt-9 border-t border-[#E8EDF5] pt-7">
        <div className="mb-5">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF2FC] font-bold text-[#294F98]">
              2
            </span>

            <h3 className="text-lg font-bold text-[#172B4D]">
              Rekomendasi Beasiswa
            </h3>

            <span className="rounded-full bg-[#F1EEFC] px-2.5 py-1 text-xs font-semibold text-[#7258B5]">
              AI
            </span>
          </div>

          <p className="mt-2 text-sm leading-6 text-[#687B96]">
            Pilihan beasiswa yang paling relevan dengan profil dan kebutuhanmu.
          </p>
        </div>

        {recommendation ? (
          <>
            {recommendation.ringkasan_ai && (
              <div className="mb-5 rounded-xl bg-[#F6F8FC] p-4 sm:p-5">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#5573A5]">
                  Ringkasan
                </p>

                <p className="text-sm leading-7 text-[#526581]">
                  {recommendation.ringkasan_ai}
                </p>
              </div>
            )}

            {Array.isArray(recommendation.rekomendasi_ai) &&
            recommendation.rekomendasi_ai.length > 0 ? (
              <div className="space-y-3">
                {recommendation.rekomendasi_ai.map((item, index) => {
                  const beasiswa = (
                    recommendation.daftar_beasiswa || []
                  ).find(
                    (data) =>
                      String(data.id) === String(item.beasiswa_id)
                  )

                  return (
                    <RecommendationCard
                      key={item.beasiswa_id}
                      item={item}
                      beasiswa={beasiswa}
                      index={index}
                    />
                  )
                })}
              </div>
            ) : (
              <div className="rounded-xl bg-[#F6F8FC] p-6 text-center">
                <h4 className="font-semibold text-[#344563]">
                  Belum ada rekomendasi yang sesuai
                </h4>

                <p className="mt-2 text-sm leading-6 text-[#8291A8]">
                  Belum ditemukan beasiswa yang cukup relevan dengan profilmu.
                </p>
              </div>
            )}
          </>
        ) : loadingRecommendation ? (
          <div className="rounded-xl bg-[#F6F8FC] p-5">
            <h4 className="font-semibold text-[#344563]">
              AI sedang menganalisis...
            </h4>

            <p className="mt-1 text-sm leading-6 text-[#8291A8]">
              Sistem sedang mencari beasiswa yang paling relevan dengan profilmu.
            </p>
          </div>
        ) : (
          <div className="rounded-xl bg-[#FFFBF1] p-5">
            <h4 className="font-semibold text-[#8A6828]">
              Analisis AI belum tersedia
            </h4>

            <p className="mt-1 text-sm leading-6 text-[#987D4D]">
              {recommendationError ||
                'Analisis AI belum berhasil dimuat. Silakan coba kembali beberapa saat lagi.'}
            </p>
          </div>
        )}
      </section>

      {/* CATATAN */}
      <div className="mt-7 border-t border-[#E8EDF5] pt-4">
        <p className="text-xs leading-6 text-[#8291A8]">
          <strong className="text-[#526581]">Catatan:</strong>{' '}
          Persentase menunjukkan kecocokan kriteria yang dapat diperiksa
          otomatis, bukan peluang penerimaan. Persyaratan yang memerlukan
          verifikasi manual tetap harus diperiksa. Rekomendasi AI bukan
          jaminan diterima oleh penyelenggara beasiswa.
        </p>
      </div>
    </div>
  )
}

export default RecommendationResults