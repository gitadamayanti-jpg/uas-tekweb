<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Beasiswa;
use App\Models\Profile;
use App\Services\GroqService;
use App\Services\EligibilityMatchingService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Cache;
use Throwable;

class RecommendationController extends Controller
{
    protected GroqService $groqService;
    protected EligibilityMatchingService $eligibilityService;

    public function __construct(
        GroqService $groqService,
        EligibilityMatchingService $eligibilityService
    ) {
        $this->groqService = $groqService;
        $this->eligibilityService = $eligibilityService;
    }

    public function index(Request $request)
    {
        try {
            $profile = Profile::where(
                'user_id',
                $request->user()->id
            )->first();

            if (!$profile) {
                return response()->json([
                    'success' => false,
                    'message' => 'Profil mahasiswa belum dilengkapi.'
                ], 404);
            }

            $beasiswas = Beasiswa::latest()->get();

            if ($beasiswas->isEmpty()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Belum ada data beasiswa tersedia.'
                ], 404);
            }

            // 1. Eligibility tetap dihitung oleh Laravel.
            $hasilEligibility = $this->eligibilityService->checkAll($profile);

            $eligibilityById = collect($hasilEligibility)
                ->keyBy('beasiswa_id');

            // 2. Mengambil data profil mahasiswa.
            $dataProfil = [
                'fakultas' => $profile->fakultas,
                'program_studi' => $profile->program_studi,
                'semester' => $profile->semester,
                'ipk' => $profile->ipk,
                'nominal_ukt' => $profile->nominal_ukt,
                'prestasi' => $profile->prestasi ?? [],
                'pengalaman_organisasi' => $profile->pengalaman_organisasi ?? [],
                'minat' => $profile->minat ?? [],
            ];

            // 3. Menggabungkan data beasiswa dengan hasil eligibility.
            $dataBeasiswa = $beasiswas->map(function ($beasiswa) use ($eligibilityById) {
                $hasil = $eligibilityById->get($beasiswa->id);

                return [
                    'id' => $beasiswa->id,
                    'nama' => $beasiswa->nama,
                    'penyelenggara' => $beasiswa->penyelenggara,
                    'kategori' => $beasiswa->kategori,
                    'deskripsi' => $beasiswa->deskripsi,
                    'persyaratan' => $beasiswa->persyaratan,
                    'manfaat' => $beasiswa->manfaat,
                    'deadline' => $beasiswa->deadline,
                    'link_pendaftaran' => $beasiswa->link_pendaftaran,
                    'hasil_eligibility' => $hasil,
                ];
            })->values();

            // 4. Data yang dikirim ke AI.
            $dataUntukAI = $dataBeasiswa->map(function ($beasiswa) {
                return [
                    'id' => $beasiswa['id'],
                    'nama' => $beasiswa['nama'],
                    'penyelenggara' => $beasiswa['penyelenggara'],
                    'kategori' => $beasiswa['kategori'],
                    'deskripsi' => $beasiswa['deskripsi'],
                    'manfaat' => $beasiswa['manfaat'],
                ];
            });

            // 5. Instruksi analisis AI.
            $prompt = "
Kamu adalah AI Recommendation BeasiswaHub.

Tugasmu adalah menganalisis relevansi beasiswa berdasarkan profil dan minat mahasiswa.

PROFIL MAHASISWA:
" . json_encode($dataProfil, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "

DATA BEASISWA:
" . json_encode($dataUntukAI, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "

HASIL ELIGIBILITY MATCHING:
" . json_encode($hasilEligibility, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "

PEMBAGIAN TUGAS:

1. Eligibility Matching adalah sistem yang menentukan kelayakan mahasiswa.
2. Kamu bertugas menentukan relevansi beasiswa berdasarkan profil, minat, deskripsi, kategori, dan manfaat beasiswa.
3. Jangan menghitung ulang kelayakan mahasiswa.
4. Jangan mengubah status kelayakan atau persentase kecocokan dari hasil Eligibility Matching.
5. Jangan membuat persyaratan, manfaat, atau informasi beasiswa yang tidak tersedia.
6. Jangan menganggap beasiswa yang relevan pasti dapat diperoleh mahasiswa.
7. Jangan merekomendasikan beasiswa yang berstatus belum_memenuhi sebagai rekomendasi utama.
8. Beasiswa berstatus berpotensi_memenuhi boleh menjadi alternatif dengan catatan verifikasi.
9. Beasiswa berstatus belum_dapat_dievaluasi tidak boleh dianggap gagal memenuhi syarat.
10. Gunakan minat mahasiswa sebagai salah satu pertimbangan utama relevansi.
11. Jika informasi tidak cukup untuk menentukan relevansi, sampaikan bahwa informasi belum cukup.
12. Gunakan bahasa Indonesia yang jelas dan mudah dipahami.

STATUS ELIGIBILITY YANG DIGUNAKAN:
- memenuhi_syarat
- berpotensi_memenuhi
- belum_memenuhi
- belum_dapat_dievaluasi

FORMAT RESPONS:

Berikan respons dalam JSON valid tanpa markdown dan tanpa teks tambahan.

Gunakan struktur berikut:

{
    \"ringkasan\": \"Penjelasan singkat hasil analisis rekomendasi mahasiswa.\",
    \"rekomendasi\": [
        {
            \"beasiswa_id\": 1,
            \"tingkat_relevansi\": \"tinggi\",
            \"alasan_rekomendasi\": \"Alasan berdasarkan profil dan minat mahasiswa.\",
            \"saran\": \"Saran yang relevan untuk mahasiswa.\"
        }
    ]
}

ATURAN TAMBAHAN:
- Gunakan ID beasiswa yang benar-benar tersedia.
- Analisis seluruh beasiswa yang diberikan.
- Tingkat relevansi hanya boleh menggunakan tinggi, sedang, atau rendah.
- Jangan memasukkan status kelayakan atau persentase buatan ke dalam respons.
- Jangan menghilangkan beasiswa hanya karena status kelayakannya belum memenuhi.
- Jangan mengubah data asli beasiswa.
";

            // 6. Membuat cache key berdasarkan data yang dianalisis.
            $cacheKey = 'recommendation_ai_' . hash(
                'sha256',
                json_encode([
                    'profil' => $dataProfil,
                    'beasiswa' => $dataUntukAI,
                    'eligibility' => $hasilEligibility,
                ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)
            );

            // 7. Periksa apakah hasil AI sudah tersedia di cache.
            $hasilAI = Cache::get($cacheKey);

            if (!is_array($hasilAI)) {

                // Mencegah request bersamaan memanggil Groq berulang kali.
                $lock = Cache::lock($cacheKey . '_lock', 90);

                $groqService = $this->groqService;

                $hasilAI = $lock->block(65, function () use (
                    $cacheKey,
                    $prompt,
                    $groqService
                ) {
                    // Periksa ulang cache setelah mendapatkan lock.
                    $cached = Cache::get($cacheKey);

                    if (is_array($cached)) {
                        return $cached;
                    }

                    // Panggil Groq jika hasil belum tersedia.
                    $responsAI = $groqService->chat([
                        [
                            'role' => 'system',
                            'content' => 'Kamu adalah AI Recommendation BeasiswaHub. Analisis relevansi beasiswa saja. Eligibility Matching Laravel merupakan sumber kebenaran untuk kelayakan.'
                        ],
                        [
                            'role' => 'user',
                            'content' => $prompt
                        ]
                    ]);

                    $responsAI = trim($responsAI);

                    $responsAI = preg_replace(
                        '/^```(?:json)?\s*|\s*```$/i',
                        '',
                        $responsAI
                    );

                    $hasilAI = json_decode($responsAI, true);

                    if (
                        !is_array($hasilAI) ||
                        !isset($hasilAI['rekomendasi']) ||
                        !is_array($hasilAI['rekomendasi'])
                    ) {
                        throw new \RuntimeException(
                            'Format respons AI tidak valid.'
                        );
                    }

                    // Simpan hasil AI selama 30 menit.
                    Cache::put(
                        $cacheKey,
                        $hasilAI,
                        now()->addMinutes(30)
                    );

                    return $hasilAI;
                });
            }

            // 8. Gabungkan hasil AI dengan eligibility dari Laravel.
            $rekomendasiAI = collect($hasilAI['rekomendasi'])
                ->filter(function ($item) use ($eligibilityById) {
                    return isset($item['beasiswa_id'])
                        && $eligibilityById->has($item['beasiswa_id']);
                })
                ->map(function ($item) use ($eligibilityById) {
                    $eligibility = $eligibilityById->get($item['beasiswa_id']);

                    return [
                        'beasiswa_id' => $item['beasiswa_id'],
                        'tingkat_relevansi' => in_array(
                            $item['tingkat_relevansi'] ?? '',
                            ['tinggi', 'sedang', 'rendah'],
                            true
                        ) ? $item['tingkat_relevansi'] : 'sedang',

                        'alasan_rekomendasi' => $item['alasan_rekomendasi'] ?? '',
                        'saran' => $item['saran'] ?? '',

                        'status_kelayakan' => $eligibility['status_kelayakan'],
                        'persentase_kecocokan' => $eligibility['persentase_kecocokan'],
                        'syarat_terpenuhi' => $eligibility['syarat_terpenuhi'],
                        'syarat_tidak_terpenuhi' => $eligibility['syarat_tidak_terpenuhi'],
                        'syarat_perlu_verifikasi' => $eligibility['syarat_perlu_verifikasi'],
                    ];
                })
                ->values();

            // 9. Mengembalikan respons API.
            return response()->json([
                'success' => true,
                'message' => 'Rekomendasi beasiswa berhasil dibuat.',
                'data' => [
                    'profil' => $dataProfil,
                    'total_beasiswa' => $beasiswas->count(),
                    'ringkasan_ai' => $hasilAI['ringkasan'] ?? '',
                    'hasil_eligibility' => $hasilEligibility,
                    'daftar_beasiswa' => $dataBeasiswa,
                    'rekomendasi_ai' => $rekomendasiAI,
                ]
            ], 200);

        } catch (Throwable $e) {
            Log::error('AI Recommendation Error: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan saat membuat rekomendasi beasiswa.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }
}