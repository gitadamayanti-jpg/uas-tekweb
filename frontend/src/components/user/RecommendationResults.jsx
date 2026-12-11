import { Link } from 'react-router-dom'

function labelStatus(status) {
  const labels = {
    memenuhi_syarat: 'Memenuhi syarat',
    berpotensi_memenuhi: 'Berpotensi memenuhi',
    belum_memenuhi: 'Belum memenuhi',
    belum_dapat_dievaluasi: 'Belum dapat dievaluasi',
  }

  return labels[status] || 'Status tidak diketahui'
}


function teksSingkat(nilai, batas = 160) {
  if (!nilai) return ''
  const teks = String(nilai).trim()
  return teks.length > batas ? `${teks.slice(0, batas).trim()}...` : teks
}

function daftarManfaat(manfaat) {
  if (Array.isArray(manfaat)) return manfaat.filter(Boolean)
  if (typeof manfaat === 'string' && manfaat.trim()) {
    try {
      const hasil = JSON.parse(manfaat)
      if (Array.isArray(hasil)) return hasil.filter(Boolean)
    } catch {
      // Bukan JSON, gunakan sebagai teks biasa.
    }
    return [manfaat]
  }
  return []
}

function formatDeadline(deadline) {
  if (!deadline) return '-'
  const tanggal = new Date(String(deadline).slice(0, 10) + 'T00:00:00')
  if (Number.isNaN(tanggal.getTime())) return String(deadline)
  return tanggal.toLocaleDateString('id-ID', {
    day: 'numeric', month: 'long', year: 'numeric',
  })
}

function KriteriaList({ title, items }) {
  return (
    <div>
      <p className="mb-1 font-semibold text-[#526581]">{title}</p>

      {Array.isArray(items) && items.length > 0 ? (
        <ul className="list-disc space-y-1 pl-4 text-[#687B96]">
          {items.map((item, index) => (
            <li key={`${title}-${index}`}>{item}</li>
          ))}
        </ul>
      ) : (
        <p className="text-[#9AA8BA]">-</p>
      )}
    </div>
  )
}

function Persentase({ nilai }) {
  return (
    <div className="mt-2">
      <p className="text-sm text-[#687B96]">
        Kecocokan kriteria otomatis
      </p>

      <p className="text-lg font-bold text-[#294F98]">
        {nilai == null ? 'Belum dapat dihitung' : `${nilai}%`}
      </p>
    </div>
  )
}

function DetailKriteria({ item }) {
  return (
    <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
      <KriteriaList
        title="Syarat terpenuhi"
        items={item.syarat_terpenuhi}
      />

      <KriteriaList
        title="Syarat belum terpenuhi"
        items={item.syarat_tidak_terpenuhi}
      />

      <KriteriaList
        title="Perlu verifikasi manual"
        items={item.syarat_perlu_verifikasi}
      />
    </div>
  )
}

function RecommendationResults({
  eligibility,
  recommendation,
  recommendationError,
  onEdit,
}) {
  return (
    <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm md:p-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-[#294F98]">
            HASIL ANALISIS BEASISWA
          </p>

          <h2 className="mt-1 text-2xl font-bold text-[#172B4D]">
            Kelayakan dan Rekomendasi Beasiswa
          </h2>

          <p className="mt-2 text-sm text-[#687B96]">
            Eligibility ditentukan oleh sistem Laravel, sedangkan AI
            menganalisis relevansi beasiswa berdasarkan profil mahasiswa.
          </p>
        </div>

        <button
          type="button"
          onClick={onEdit}
          className="mt-2 rounded-lg border border-[#294F98] px-4 py-2 text-sm font-semibold text-[#294F98] transition hover:bg-[#EAF2FC] sm:mt-0"
        >
          Ubah Data Profil
        </button>
      </div>

      {/* ELIGIBILITY MATCHING */}
      <section className="mt-6">
        <h3 className="text-lg font-bold text-[#172B4D]">
          1. Eligibility Matching
        </h3>

        <p className="mt-1 text-sm text-[#687B96]">
          Pemeriksaan persyaratan beasiswa berdasarkan aturan yang
          tersimpan di sistem.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            ['Memenuhi syarat', 'memenuhi_syarat'],
            ['Berpotensi memenuhi', 'berpotensi_memenuhi'],
            ['Belum memenuhi', 'belum_memenuhi'],
            ['Belum dievaluasi', 'belum_dapat_dievaluasi'],
          ].map(([label, key]) => (
            <div
              key={key}
              className="rounded-xl bg-[#F4F7FC] p-4"
            >
              <p className="text-xs text-[#687B96]">{label}</p>

              <p className="mt-1 text-2xl font-bold text-[#294F98]">
                {eligibility.ringkasan?.[key] ?? 0}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-3 text-sm text-[#687B96]">
          Total beasiswa diperiksa: {eligibility.total_beasiswa ?? 0}
        </p>

        <div className="mt-4 space-y-3">
          {(eligibility.rekomendasi || []).map((item) => (
            <article
              key={item.beasiswa_id}
              className="rounded-xl border border-gray-200 p-4"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h4 className="font-semibold text-[#172B4D]">
                    {item.nama_beasiswa}
                  </h4>

                  <Persentase nilai={item.persentase_kecocokan} />
                </div>

                <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#294F98]">
                  {labelStatus(item.status_kelayakan)}
                </span>
              </div>

              <DetailKriteria item={item} />

              {/* DETAIL JALUR ALTERNATIF */}
              {Array.isArray(item.detail_alternatif) &&
                item.detail_alternatif.length > 0 && (
                  <div className="mt-4 border-t border-gray-100 pt-4">
                    <h5 className="mb-3 font-semibold text-[#172B4D]">
                      Pilihan Jalur Beasiswa
                    </h5>

                    <div className="space-y-3">
                      {item.detail_alternatif.map((jalur, index) => (
                        <div
                          key={`${jalur.nama_jalur}-${index}`}
                          className="rounded-lg bg-[#F4F7FC] p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h6 className="font-semibold text-[#294F98]">
                              {jalur.nama_jalur}
                            </h6>

                            <span className="text-xs font-semibold text-[#526581]">
                              {labelStatus(jalur.status_kelayakan)}
                            </span>
                          </div>

                          <Persentase
                            nilai={jalur.persentase_kecocokan}
                          />

                          <DetailKriteria item={jalur} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
            </article>
          ))}
        </div>
      </section>

      {/* AI RECOMMENDATION */}
      <section className="mt-8 border-t border-gray-100 pt-6">
        <h3 className="text-lg font-bold text-[#172B4D]">
          2. AI Recommendation
        </h3>

        <p className="mt-1 text-sm text-[#687B96]">
          Analisis relevansi berdasarkan profil, minat, deskripsi,
          kategori, dan manfaat beasiswa.
        </p>

        {recommendation ? (
          <>
            {recommendation.ringkasan_ai && (
              <div className="mt-4 rounded-xl bg-blue-50 p-4 text-sm leading-6 text-[#294F98]">
                {recommendation.ringkasan_ai}
              </div>
            )}

            {Array.isArray(recommendation.rekomendasi_ai) &&
            recommendation.rekomendasi_ai.length > 0 ? (
              <div className="mt-4 space-y-3">
                {recommendation.rekomendasi_ai.map((item) => {
                  const beasiswa = (
                    recommendation.daftar_beasiswa || []
                  ).find((data) => data.id === item.beasiswa_id)

                  return (
                    <article
                      key={item.beasiswa_id}
                      className="rounded-xl border border-gray-200 p-4"
                    >
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <h4 className="font-semibold text-[#172B4D]">
                            {beasiswa?.nama || `Beasiswa #${item.beasiswa_id}`}
                          </h4>

                          <p className="mt-1 text-sm text-[#687B96]">
                            {beasiswa?.penyelenggara || ''}
                          </p>
                        </div>

                        <span className="w-fit rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                          Relevansi {item.tingkat_relevansi}
                        </span>
                      </div>

                      <p className="mt-3 text-sm leading-6 text-[#526581]">
                        {item.alasan_rekomendasi}
                      </p>

                      {item.saran && (
                        <p className="mt-2 text-sm leading-6 text-[#526581]">
                          <strong>Saran:</strong> {item.saran}
                        </p>
                      )}

                      {beasiswa?.deskripsi && (
                        <p className="mt-3 text-sm leading-6 text-[#687B96]">
                          {teksSingkat(beasiswa.deskripsi)}
                        </p>
                      )}

                      {daftarManfaat(beasiswa?.manfaat).length > 0 && (
                        <div className="mt-3 text-sm">
                          <p className="font-semibold text-[#526581]">Manfaat</p>
                          <ul className="mt-1 list-disc space-y-1 pl-5 text-[#687B96]">
                            {daftarManfaat(beasiswa.manfaat).slice(0, 4).map((m, i) => (
                              <li key={i}>{m}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                        <span className="rounded-full bg-gray-100 px-3 py-1 text-gray-700">
                          Deadline: {formatDeadline(beasiswa?.deadline)}
                        </span>

                        <Link
                          to={`/beasiswa/${item.beasiswa_id}`}
                          className="text-sm font-semibold text-[#294F98] hover:underline"
                        >
                          Lihat detail beasiswa →
                        </Link>
                      </div>
                    </article>
                  )
                })}
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-gray-300 p-5 text-sm text-[#687B96]">
                AI belum menemukan rekomendasi yang cukup relevan.
                Beasiswa tetap dapat dilihat melalui daftar Eligibility di atas.
              </p>
            )}
          </>
        ) : (
          <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
            {recommendationError ||
              'Hasil Eligibility tersedia, tetapi analisis AI belum berhasil dimuat.'}
          </p>
        )}
      </section>

      <p className="mt-6 border-t border-gray-100 pt-4 text-xs leading-5 text-[#687B96]">
        Catatan: Persentase menunjukkan kecocokan kriteria yang dapat
        diperiksa otomatis, bukan peluang penerimaan. Syarat yang memerlukan
        verifikasi manual tetap harus diperiksa. Rekomendasi AI bukan
        jaminan diterima oleh penyelenggara beasiswa.
      </p>
    </div>
  )
}

export default RecommendationResults