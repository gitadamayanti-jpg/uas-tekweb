<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Profile;
use App\Services\EligibilityMatchingService;
use Illuminate\Http\Request;

class EligibilityController extends Controller
{
    protected $eligibilityService;

    public function __construct(EligibilityMatchingService $eligibilityService)
    {
        $this->eligibilityService = $eligibilityService;
    }

    public function index(Request $request)
    {
        $profile = Profile::where('user_id', $request->user()->id)->first();

        if (!$profile) {
            return response()->json([
                'success' => false,
                'message' => 'Silakan lengkapi data profil terlebih dahulu.',
                'profile_exists' => false,
                'data_belum_lengkap' => [
                    'nim',
                    'fakultas',
                    'program_studi',
                    'semester',
                    'ipk',
                    'minat',
                ],
            ], 200);
        }

        $dataBelumLengkap = [];

        $dataWajib = [
            'nim' => 'NIM',
            'fakultas' => 'Fakultas',
            'program_studi' => 'Program Studi',
            'semester' => 'Semester',
            'ipk' => 'IPK',
        ];

        foreach ($dataWajib as $field => $label) {
            if ($profile->{$field} === null || $profile->{$field} === '') {
                $dataBelumLengkap[] = $label;
            }
        }

        if (empty($profile->minat)) {
            $dataBelumLengkap[] = 'Minat';
        }

        if (!empty($dataBelumLengkap)) {
            return response()->json([
                'success' => false,
                'message' => 'Lengkapi data profil terlebih dahulu sebelum menggunakan pencocokan beasiswa.',
                'profile_exists' => true,
                'data_belum_lengkap' => $dataBelumLengkap,
            ], 200);
        }

        $hasil = $this->eligibilityService->checkAll($profile);

        $ringkasan = [
            'memenuhi_syarat' => 0,
            'berpotensi_memenuhi' => 0,
            'belum_memenuhi' => 0,
            'belum_dapat_dievaluasi' => 0,
        ];

        foreach ($hasil as $item) {
            $status = $item['status_kelayakan'] ?? null;

            if (isset($ringkasan[$status])) {
                $ringkasan[$status]++;
            }
        }

        return response()->json([
    'success' => true,
    'message' => 'Hasil pencocokan beasiswa berhasil ditampilkan.',
    'profile_exists' => true,
    'data' => [
        'total_beasiswa' => count($hasil),
        'ringkasan' => [
            'memenuhi_syarat' => count(array_filter($hasil, fn ($item) => $item['status_kelayakan'] === 'memenuhi_syarat')),
            'berpotensi_memenuhi' => count(array_filter($hasil, fn ($item) => $item['status_kelayakan'] === 'berpotensi_memenuhi')),
            'belum_memenuhi' => count(array_filter($hasil, fn ($item) => $item['status_kelayakan'] === 'belum_memenuhi')),
            'belum_dapat_dievaluasi' => count(array_filter($hasil, fn ($item) => $item['status_kelayakan'] === 'belum_dapat_dievaluasi')),
        ],
        'rekomendasi' => $hasil,
        ],
    ]);
}
}