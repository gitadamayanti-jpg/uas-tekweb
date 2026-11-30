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

        if (!$profile) {
            return response()->json([
                'success' => false,
                'message' => 'Silakan lengkapi profil mahasiswa terlebih dahulu.'
            ], 404);
        }

        $hasil = $this->eligibilityService->checkAll($profile);

        return response()->json([
            'success' => true,
            'message' => 'Hasil pencocokan beasiswa berhasil ditampilkan.',
            'data' => [
                'total_beasiswa' => count($hasil),
                'memenuhi_syarat' => count(
                    array_filter($hasil, fn ($item) => $item['memenuhi'])
                ),
                'hasil_pencocokan' => $hasil
            ]
        ], 200);
    }
}