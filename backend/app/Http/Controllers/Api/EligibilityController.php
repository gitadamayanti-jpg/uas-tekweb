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
        $profile = Profile::where('user_id', $request->user()->id)
            ->first();

        // Periksa apakah profil sudah tersedia
        if (!$profile) {
            return response()->json([
                'success' => false,
                'message' => 'Silakan lengkapi data terlebih dahulu.',
                'profile_exists' => false,
                'data_belum_lengkap' => [
                    'nim',
                    'fakultas',
                    'program_studi',
                    'semester',
                    'ipk',
                    'nominal_ukt',
                    'minat',
                ],
            ], 200);
        }

        // Periksa kelengkapan data wajib
        $dataBelumLengkap = [];

        $dataWajib = [
            'nim' => 'NIM',
            'fakultas' => 'Fakultas',
            'program_studi' => 'Program Studi',
            'semester' => 'Semester',
            'ipk' => 'IPK',
            'nominal_ukt' => 'Nominal UKT',
        ];

        foreach ($dataWajib as $field => $label) {
            if ($profile->{$field} === null || $profile->{$field} === '') {
                $dataBelumLengkap[] = $label;
            }
        }

        // Minat wajib dipilih minimal satu
        if (empty($profile->minat)) {
            $dataBelumLengkap[] = 'Minat';
        }

        // Jika masih ada data yang belum lengkap
        if (!empty($dataBelumLengkap)) {
            return response()->json([
                'success' => false,
                'message' => 'Lengkapi data terlebih dahulu sebelum menggunakan rekomendasi beasiswa.',
                'profile_exists' => true,
                'data_belum_lengkap' => $dataBelumLengkap,
            ], 200);
        }

        // Jalankan pencocokan beasiswa
        $hasil = $this->eligibilityService->checkAll($profile);

        return response()->json([
            'success' => true,
            'message' => 'Hasil rekomendasi beasiswa berhasil ditampilkan.',
            'profile_exists' => true,
            'data' => [
                'total_beasiswa' => count($hasil),
                'memenuhi_syarat' => count(
                    array_filter($hasil, fn ($item) => $item['memenuhi'])
                ),
                'hasil_pencocokan' => $hasil,
            ],
        ], 200);
    }
}
