<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Profile;
use App\Services\EligibilityMatchingService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Throwable;

class EligibilityController extends Controller
{
    protected EligibilityMatchingService $eligibilityService;

    public function __construct(EligibilityMatchingService $eligibilityService)
    {
        $this->eligibilityService = $eligibilityService;
    }

    public function index(Request $request)
    {
        try {
            // Ambil profil mahasiswa berdasarkan akun yang sedang login.
            $profile = Profile::where(
                'user_id',
                $request->user()->id
            )->first();

            // Periksa keberadaan profil.
            if (!$profile) {
                return response()->json([
                    'success' => false,
                    'message' => 'Silakan lengkapi data profil terlebih dahulu.',
                    'profile_exists' => false,
                    'data_belum_lengkap' => [
                        'NIM',
                        'Fakultas',
                        'Program Studi',
                        'Semester',
                        'IPK',
                    ],
                ], 200);
            }

            // Data wajib untuk Eligibility Matching.
            // Minat tidak diwajibkan karena digunakan untuk AI Recommendation.
            $dataWajib = [
                'nim' => 'NIM',
                'fakultas' => 'Fakultas',
                'program_studi' => 'Program Studi',
                'semester' => 'Semester',
                'ipk' => 'IPK',
            ];

            $dataBelumLengkap = [];

            foreach ($dataWajib as $field => $label) {
                $value = $profile->{$field};

                if (
                    $value === null ||
                    $value === '' ||
                    (is_array($value) && empty($value))
                ) {
                    $dataBelumLengkap[] = $label;
                }
            }

            // Hentikan pencocokan jika data dasar belum lengkap.
            if (!empty($dataBelumLengkap)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Lengkapi data profil terlebih dahulu sebelum menggunakan pencocokan beasiswa.',
                    'profile_exists' => true,
                    'data_belum_lengkap' => $dataBelumLengkap,
                ], 200);
            }

            // Analisis seluruh beasiswa, termasuk yang sudah kedaluwarsa.
            $hasil = $this->eligibilityService->checkAll($profile);

            // Hitung ringkasan berdasarkan hasil pencocokan.
            $ringkasan = [
                'memenuhi_syarat' => 0,
                'berpotensi_memenuhi' => 0,
                'belum_memenuhi' => 0,
                'belum_dapat_dievaluasi' => 0,
            ];

            foreach ($hasil as $item) {
                $status = $item['status_kelayakan'] ?? null;

                if (array_key_exists($status, $ringkasan)) {
                    $ringkasan[$status]++;
                }
            }

            return response()->json([
                'success' => true,
                'message' => 'Hasil pencocokan beasiswa berhasil ditampilkan.',
                'profile_exists' => true,
                'data' => [
                    'total_beasiswa' => count($hasil),
                    'ringkasan' => $ringkasan,
                    'rekomendasi' => $hasil,
                ],
            ], 200);

        } catch (Throwable $e) {
            Log::error('Eligibility Matching Error: ' . $e->getMessage(), [
                'user_id' => $request->user()?->id,
                'file' => $e->getFile(),
                'line' => $e->getLine(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan saat menganalisis kelayakan beasiswa.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }
}
