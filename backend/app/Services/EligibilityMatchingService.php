<?php

namespace App\Services;

use App\Models\Beasiswa;
use App\Models\Profile;

class EligibilityMatchingService
{
    public function check(Profile $profile, Beasiswa $beasiswa): array
    {
        $kriteria = $beasiswa->kriteria ?? [];
        $hasil = [];
        $memenuhi = true;

        // Pemeriksaan IPK
        if (isset($kriteria['ipk_minimal'])) {
            $lolos = $profile->ipk !== null &&
                $profile->ipk >= $kriteria['ipk_minimal'];

            $hasil[] = [
                'kriteria' => 'IPK minimal ' . $kriteria['ipk_minimal'],
                'nilai_mahasiswa' => $profile->ipk,
                'memenuhi' => $lolos,
            ];

            if (!$lolos) {
                $memenuhi = false;
            }
        }

        // Pemeriksaan semester minimal
        if (isset($kriteria['semester_minimal'])) {
            $lolos = $profile->semester >= $kriteria['semester_minimal'];

            $hasil[] = [
                'kriteria' => 'Semester minimal ' . $kriteria['semester_minimal'],
                'nilai_mahasiswa' => $profile->semester,
                'memenuhi' => $lolos,
            ];

            if (!$lolos) {
                $memenuhi = false;
            }
        }

        // Pemeriksaan semester maksimal
        if (isset($kriteria['semester_maksimal'])) {
            $lolos = $profile->semester <= $kriteria['semester_maksimal'];

            $hasil[] = [
                'kriteria' => 'Semester maksimal ' . $kriteria['semester_maksimal'],
                'nilai_mahasiswa' => $profile->semester,
                'memenuhi' => $lolos,
            ];

            if (!$lolos) {
                $memenuhi = false;
            }
        }

        // Pemeriksaan fakultas
        if (!empty($kriteria['fakultas'])) {
            $lolos = strcasecmp(
                $profile->fakultas,
                $kriteria['fakultas']
            ) === 0;

            $hasil[] = [
                'kriteria' => 'Fakultas ' . $kriteria['fakultas'],
                'nilai_mahasiswa' => $profile->fakultas,
                'memenuhi' => $lolos,
            ];

            if (!$lolos) {
                $memenuhi = false;
            }
        }

        // Pemeriksaan program studi
        if (!empty($kriteria['program_studi'])) {
            $lolos = strcasecmp(
                $profile->program_studi,
                $kriteria['program_studi']
            ) === 0;

            $hasil[] = [
                'kriteria' => 'Program studi ' . $kriteria['program_studi'],
                'nilai_mahasiswa' => $profile->program_studi,
                'memenuhi' => $lolos,
            ];

            if (!$lolos) {
                $memenuhi = false;
            }
        }

        return [
            'beasiswa_id' => $beasiswa->id,
            'nama_beasiswa' => $beasiswa->nama,
            'memenuhi' => $memenuhi,
            'total_kriteria' => count($hasil),
            'kriteria_terpenuhi' => count(
                array_filter($hasil, fn ($item) => $item['memenuhi'])
            ),
            'detail' => $hasil,
        ];
    }

    public function checkAll(Profile $profile): array
    {
        return Beasiswa::latest()
            ->get()
            ->map(fn ($beasiswa) => $this->check($profile, $beasiswa))
            ->toArray();
    }
}