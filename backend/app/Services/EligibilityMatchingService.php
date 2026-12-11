<?php

namespace App\Services;

use App\Models\Beasiswa;
use App\Models\Profile;
use Illuminate\Support\Facades\Log;
use Throwable;

class EligibilityMatchingService
{
    public function __construct(
        private EligibilityAIService $ai
    ) {}

    public function check(Profile $profile, Beasiswa $beasiswa): array
    {
        $hasil = $this->ai->analisis($profile, $beasiswa);

        $terpenuhi = $hasil['terpenuhi'];
        $tidak = $hasil['tidak'];
        $manual = $hasil['manual'];

        $total = count($terpenuhi) + count($tidak);

        $persentase = $total > 0
            ? (int) round(count($terpenuhi) / $total * 100)
            : null;

        if ($total === 0 && !empty($manual)) {
            $status = 'belum_dapat_dievaluasi';
        } elseif (!empty($tidak)) {
            $status = 'belum_memenuhi';
        } elseif (!empty($manual)) {
            $status = 'berpotensi_memenuhi';
        } elseif (!empty($terpenuhi)) {
            $status = 'memenuhi_syarat';
        } else {
            $status = 'belum_dapat_dievaluasi';
        }

        return [
            'beasiswa_id' => $beasiswa->id,
            'nama_beasiswa' => $beasiswa->nama,
            'status_kelayakan' => $status,
            'persentase_kecocokan' => $persentase,
            'syarat_terpenuhi' => $terpenuhi,
            'syarat_tidak_terpenuhi' => $tidak,
            'syarat_perlu_verifikasi' => $manual,
            'detail_alternatif' => [],
        ];
    }

    public function checkAll(Profile $profile): array
    {
        // Analisis AI dapat memakan waktu karena batas token Groq.
        set_time_limit(300);

        return Beasiswa::all()
            ->map(function ($beasiswa) use ($profile) {
                try {
                    return $this->check($profile, $beasiswa);
                } catch (Throwable $e) {
                    // Satu beasiswa gagal dianalisis tidak boleh
                    // membatalkan seluruh hasil. Hasil gagal tidak di-cache,
                    // sehingga akan dicoba lagi pada pemuatan berikutnya.
                    Log::warning(
                        'Eligibility beasiswa #' . $beasiswa->id . ' gagal: ' . $e->getMessage()
                    );

                    return [
                        'beasiswa_id' => $beasiswa->id,
                        'nama_beasiswa' => $beasiswa->nama,
                        'status_kelayakan' => 'belum_dapat_dievaluasi',
                        'persentase_kecocokan' => null,
                        'syarat_terpenuhi' => [],
                        'syarat_tidak_terpenuhi' => [],
                        'syarat_perlu_verifikasi' => [
                            'Analisis otomatis sementara belum tersedia. Muat ulang halaman untuk mencoba lagi.',
                        ],
                        'detail_alternatif' => [],
                    ];
                }
            })
            ->sortBy(function ($item) {
                return match ($item['status_kelayakan']) {
                    'memenuhi_syarat' => 1,
                    'berpotensi_memenuhi' => 2,
                    'belum_dapat_dievaluasi' => 3,
                    'belum_memenuhi' => 4,
                    default => 5,
                };
            })
            ->values()
            ->toArray();
    }
}