<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Beasiswa;
use App\Models\Profile;
use App\Services\GroqService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use RuntimeException;
use Throwable;

class RecommendationController extends Controller
{
    protected GroqService $groqService;

    public function __construct(GroqService $groqService)
    {
        $this->groqService = $groqService;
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
                    'message' => 'Profil mahasiswa belum dilengkapi.',
                ], 404);
            }

            // Hanya mengambil beasiswa yang sedang membuka pendaftaran.
            $hariIni = now()->toDateString();

            $beasiswas = Beasiswa::where(function ($query) use ($hariIni) {
                $query->whereNull('tanggal_mulai')
                    ->orWhereDate('tanggal_mulai', '<=', $hariIni);
            })
                ->where(function ($query) use ($hariIni) {
                    $query->whereNull('deadline')
                        ->orWhereDate('deadline', '>=', $hariIni);
                })
                ->latest()
                ->get();

            if ($beasiswas->isEmpty()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Belum ada beasiswa yang sedang membuka pendaftaran.',
                    'data' => [
                        'profil' => [],
                        'total_beasiswa' => 0,
                        'ringkasan_ai' => 'Belum ada beasiswa yang dapat direkomendasikan saat ini.',
                        'daftar_beasiswa' => [],
                        'rekomendasi_ai' => [],
                    ],
                ], 200);
            }

            // Data profil mahasiswa dari database.
            $dataProfil = [
                'fakultas' => $profile->fakultas,
                'program_studi' => $profile->program_studi,
                'semester' => $profile->semester,
                'ipk' => $profile->ipk,
                'provinsi' => $profile->provinsi,
                'kabupaten_kota' => $profile->kabupaten_kota,
                'nominal_ukt' => $profile->nominal_ukt,
                'prestasi' => $profile->prestasi ?? [],
                'pengalaman_organisasi' => $profile->pengalaman_organisasi ?? [],
                'minat' => $profile->minat ?? [],
            ];

            // Data beasiswa yang akan dianalisis AI.
            $dataBeasiswa = $beasiswas->map(function ($beasiswa) {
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
                ];
            })->values();

            // Instruksi analisis AI Recommendation.
            $prompt = "
Kamu adalah AI Recommendation BeasiswaHub.

Tugasmu adalah memilih beasiswa yang paling relevan untuk mahasiswa.

PROFIL MAHASISWA:
" . json_encode($dataProfil, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "

DATA BEASISWA:
" . json_encode($dataBeasiswa, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "

ATURAN ANALISIS:

1. Analisis relevansi berdasarkan profil, minat, program studi, prestasi, dan pengalaman mahasiswa.
2. Pertimbangkan deskripsi, persyaratan, kategori, dan manfaat beasiswa.
3. Prioritaskan beasiswa yang paling sesuai dengan profil mahasiswa.
4. Jangan merekomendasikan semua beasiswa secara otomatis.
5. Pilih maksimal 5 beasiswa dengan relevansi terbaik.
6. Urutkan rekomendasi berdasarkan relevansi tertinggi.
7. Tingkat relevansi hanya boleh tinggi, sedang, atau rendah.
8. Jangan mengarang informasi yang tidak tersedia.
9. Jangan menyatakan mahasiswa pasti diterima.
10. Jangan menghitung persentase kelayakan.
11. Jangan merekomendasikan beasiswa yang periode pendaftarannya sudah berakhir.
12. Jika tidak ada beasiswa yang relevan, kembalikan array rekomendasi kosong.
13. Gunakan bahasa Indonesia yang jelas dan mudah dipahami.

FORMAT RESPONS:

Berikan JSON valid tanpa markdown dan tanpa teks tambahan.

{
    \"ringkasan\": \"Ringkasan hasil analisis rekomendasi.\",
    \"rekomendasi\": [
        {
            \"beasiswa_id\": 1,
            \"tingkat_relevansi\": \"tinggi\",
            \"alasan_rekomendasi\": \"Alasan berdasarkan profil mahasiswa.\",
            \"saran\": \"Saran untuk mahasiswa.\"
        }
    ]
}
";

            // Cache berdasarkan profil, data beasiswa, dan tanggal.
            $cacheKey = 'recommendation_ai_' . hash(
                'sha256',
                json_encode([
                    'tanggal' => $hariIni,
                    'profil' => $dataProfil,
                    'beasiswa' => $dataBeasiswa,
                ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)
            );

            $hasilAI = Cache::get($cacheKey);

            if (!is_array($hasilAI)) {
                $lock = Cache::lock($cacheKey . '_lock', 90);

                $hasilAI = $lock->block(65, function () use (
                    $cacheKey,
                    $prompt
                ) {
                    $cached = Cache::get($cacheKey);

                    if (is_array($cached)) {
                        return $cached;
                    }

                    $responsAI = $this->groqService->chat([
                        [
                            'role' => 'system',
                            'content' => 'Kamu adalah AI Recommendation BeasiswaHub. Berikan hanya JSON valid sesuai instruksi.',
                        ],
                        [
                            'role' => 'user',
                            'content' => $prompt,
                        ],
                    ]);

                    $responsAI = trim($responsAI);

                    $responsAI = preg_replace(
                        '/^```(?:json)?\s*|\s*```$/i',
                        '',
                        $responsAI
                    );

                    $hasil = json_decode($responsAI, true);

                    if (
                        !is_array($hasil) ||
                        !isset($hasil['rekomendasi']) ||
                        !is_array($hasil['rekomendasi'])
                    ) {
                        throw new RuntimeException(
                            'Format respons AI Recommendation tidak valid.'
                        );
                    }

                    Cache::put(
                        $cacheKey,
                        $hasil,
                        now()->addMinutes(30)
                    );

                    return $hasil;
                });
            }

            // Validasi ID dan hasil rekomendasi AI.
            $beasiswaIds = $beasiswas->pluck('id')->map(
                fn ($id) => (int) $id
            )->all();

            $rekomendasiAI = collect($hasilAI['rekomendasi'])
                ->filter(function ($item) use ($beasiswaIds) {
                    return is_array($item)
                        && isset($item['beasiswa_id'])
                        && in_array(
                            (int) $item['beasiswa_id'],
                            $beasiswaIds,
                            true
                        );
                })
                ->unique('beasiswa_id')
                ->map(function ($item) {
                    $tingkat = $item['tingkat_relevansi'] ?? 'sedang';

                    return [
                        'beasiswa_id' => (int) $item['beasiswa_id'],
                        'tingkat_relevansi' => in_array(
                            $tingkat,
                            ['tinggi', 'sedang', 'rendah'],
                            true
                        ) ? $tingkat : 'sedang',
                        'alasan_rekomendasi' => $item['alasan_rekomendasi'] ?? '',
                        'saran' => $item['saran'] ?? '',
                    ];
                })
                ->sortBy(function ($item) {
                    return match ($item['tingkat_relevansi']) {
                        'tinggi' => 1,
                        'sedang' => 2,
                        'rendah' => 3,
                        default => 4,
                    };
                })
                ->take(5)
                ->values();

            return response()->json([
                'success' => true,
                'message' => 'Rekomendasi beasiswa berhasil dibuat.',
                'data' => [
                    'profil' => $dataProfil,
                    'total_beasiswa' => $beasiswas->count(),
                    'ringkasan_ai' => $hasilAI['ringkasan'] ?? '',
                    'daftar_beasiswa' => $dataBeasiswa,
                    'rekomendasi_ai' => $rekomendasiAI,
                ],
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