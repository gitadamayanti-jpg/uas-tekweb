<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Beasiswa;
use App\Models\Profile;
use App\Services\GroqService;
use App\Services\EligibilityMatchingService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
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
            // 1. Mengambil profil mahasiswa yang sedang login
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

            // 2. Mengambil seluruh data beasiswa
            $beasiswas = Beasiswa::latest()->get();

            if ($beasiswas->isEmpty()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Belum ada data beasiswa tersedia.'
                ], 404);
            }

            // 3. Melakukan Eligibility Matching menggunakan Laravel
            $hasilPencocokan = $this->eligibilityService
                ->checkAll($profile);

            $pencocokanById = collect($hasilPencocokan)
                ->keyBy('beasiswa_id');

            // 4. Menggabungkan informasi beasiswa dan hasil pencocokan
            $dataBeasiswa = $beasiswas->map(function ($beasiswa) use ($pencocokanById) {
                return [
                    'id' => $beasiswa->id,
                    'nama' => $beasiswa->nama,
                    'penyelenggara' => $beasiswa->penyelenggara,
                    'kategori' => $beasiswa->kategori,
                    'deskripsi' => $beasiswa->deskripsi,
                    'persyaratan' => $beasiswa->persyaratan,
                    'kriteria' => $beasiswa->kriteria,
                    'manfaat' => $beasiswa->manfaat,
                    'deadline' => $beasiswa->deadline,
                    'link_pendaftaran' => $beasiswa->link_pendaftaran,
                    'hasil_pencocokan' => $pencocokanById->get($beasiswa->id),
                ];
            })->values();

            // 5. Mengambil data profil mahasiswa
           $dataProfil = [
                'fakultas' => $profile->fakultas,
                'program_studi' => $profile->program_studi,
                'semester' => $profile->semester,
                'ipk' => $profile->ipk,
                'nominal_ukt' => $profile->ukt,
                'prestasi' => $profile->prestasi ?? [],
                'pengalaman_organisasi' => $profile->pengalaman_organisasi ?? [],
                'minat' => $profile->minat ?? [],
            ];

            // 6. Menyiapkan data khusus untuk dianalisis AI
            // Deadline dan link tidak dikirim karena bukan tugas AI.
            $dataUntukAI = $dataBeasiswa->map(function ($beasiswa) {
                return [
                    'id' => $beasiswa['id'],
                    'nama' => $beasiswa['nama'],
                    'penyelenggara' => $beasiswa['penyelenggara'],
                    'deskripsi' => $beasiswa['deskripsi'],
                    'persyaratan' => $beasiswa['persyaratan'],
                    'manfaat' => $beasiswa['manfaat'],
                    'hasil_pencocokan' => $beasiswa['hasil_pencocokan'],
                ];
            });

            // 7. Instruksi untuk Groq AI
            $prompt = "
Kamu adalah AI Recommendation BeasiswaHub.

Tugasmu adalah membantu mahasiswa memahami kecocokan profil mereka dengan beasiswa yang tersedia.

Berikut profil mahasiswa:
" . json_encode($dataProfil, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "

Berikut data beasiswa dan hasil pencocokan dari sistem:
" . json_encode($dataUntukAI, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "

ATURAN WAJIB:

1. Gunakan hanya informasi yang tersedia dalam data.
2. Jangan membuat atau menambahkan persyaratan beasiswa yang tidak tercantum.
3. Jangan mengubah hasil pencocokan yang sudah dihitung sistem.
4. Jangan menghitung ulang atau mengarang persentase kecocokan.
5. Gunakan nilai persentase dan status persis seperti hasil_pencocokan.
6. Jika status adalah memenuhi_semua, jelaskan bahwa seluruh kriteria yang tercatat telah terpenuhi.
7. Jika status adalah belum_memenuhi_semua, jelaskan kriteria yang belum terpenuhi berdasarkan detail.
8. Jika status adalah belum_dapat_dievaluasi, jelaskan bahwa data kriteria belum tersedia dan jangan menganggap mahasiswa gagal memenuhi syarat.
9. UKT hanya merupakan informasi pendukung, bukan penentu kelayakan otomatis.
10. Jangan membuat deadline, tautan pendaftaran, nama dokumen, atau informasi lain yang tidak tersedia dalam data.
11. Jangan menjanjikan mahasiswa pasti mendapatkan beasiswa.
12. Jangan menyatakan peluang diterima tinggi atau pasti lolos seleksi.
13. Berikan saran yang relevan berdasarkan profil mahasiswa, bukan berdasarkan persyaratan yang dibuat sendiri.
14. Gunakan bahasa Indonesia yang jelas dan mudah dipahami.

FORMAT JAWABAN:

Untuk setiap beasiswa, berikan:

- Nama beasiswa dan penyelenggara.
- Tingkat kecocokan sesuai hasil sistem.
- Status kelayakan sesuai hasil sistem.
- Alasan rekomendasi berdasarkan profil mahasiswa.
- Kriteria yang sudah terpenuhi.
- Kriteria yang belum terpenuhi.
- Saran untuk mahasiswa.

Jika beasiswa belum dapat dievaluasi, jelaskan alasannya.

Akhiri dengan ringkasan rekomendasi secara keseluruhan.

Ingat: hasil perhitungan Laravel adalah sumber kebenaran. Kamu hanya bertugas menjelaskan hasil tersebut.
";

            // 8. Meminta Groq memberikan penjelasan rekomendasi
            $rekomendasi = $this->groqService->chat([
                [
                    'role' => 'system',
                    'content' => 'Kamu adalah asisten AI BeasiswaHub. Kamu hanya boleh menjelaskan data dan hasil pencocokan yang diberikan sistem. Jangan mengarang informasi atau mengubah hasil perhitungan Laravel.'
                ],
                [
                    'role' => 'user',
                    'content' => $prompt
                ]
            ]);

            // 9. Mengembalikan hasil ke frontend
            return response()->json([
                'success' => true,
                'message' => 'Rekomendasi beasiswa berhasil dibuat.',
                'data' => [
                    'profil' => $dataProfil,
                    'total_beasiswa' => $beasiswas->count(),

                    // Hasil resmi dari perhitungan Laravel
                    'hasil_eligibility' => $hasilPencocokan,

                    // Informasi resmi beasiswa dari database
                    'daftar_beasiswa' => $dataBeasiswa,

                    // Penjelasan dari Groq AI
                    'rekomendasi_ai' => $rekomendasi,
                ]
            ], 200);

        } catch (Throwable $e) {
            Log::error('AI Recommendation Error: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan saat membuat rekomendasi beasiswa.',
                'error' => config('app.debug')
                    ? $e->getMessage()
                    : null,
            ], 500);
        }
    }
}