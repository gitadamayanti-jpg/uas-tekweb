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

        // Pemeriksaan IPK minimal
        if (isset($kriteria['ipk_minimal'])) {
            $lolos = $profile->ipk !== null &&
                (float) $profile->ipk >= (float) $kriteria['ipk_minimal'];

            $hasil[] = [
                'kriteria' => 'IPK minimal ' . $kriteria['ipk_minimal'],
                'nilai_mahasiswa' => $profile->ipk,
                'memenuhi' => $lolos,
            ];
        }

        // Pemeriksaan semester minimal
        if (isset($kriteria['semester_minimal'])) {
            $lolos = $profile->semester !== null &&
                $profile->semester >= $kriteria['semester_minimal'];

            $hasil[] = [
                'kriteria' => 'Semester minimal ' . $kriteria['semester_minimal'],
                'nilai_mahasiswa' => $profile->semester,
                'memenuhi' => $lolos,
            ];
        }

        // Pemeriksaan semester maksimal
        if (isset($kriteria['semester_maksimal'])) {
            $lolos = $profile->semester !== null &&
                $profile->semester <= $kriteria['semester_maksimal'];

            $hasil[] = [
                'kriteria' => 'Semester maksimal ' . $kriteria['semester_maksimal'],
                'nilai_mahasiswa' => $profile->semester,
                'memenuhi' => $lolos,
            ];
        }

        // Pemeriksaan fakultas secara dinamis
        if (!empty($kriteria['fakultas'])) {
            $fakultasMahasiswa = $this->normalizeText(
                $profile->fakultas
            );

            $fakultasBeasiswa = $this->normalizeText(
                $kriteria['fakultas']
            );

            $lolos = $fakultasMahasiswa !== '' &&
                $fakultasMahasiswa === $fakultasBeasiswa;

            $hasil[] = [
                'kriteria' => 'Fakultas ' . $kriteria['fakultas'],
                'nilai_mahasiswa' => $profile->fakultas,
                'memenuhi' => $lolos,
            ];
        }

        // Pemeriksaan program studi secara dinamis
        if (!empty($kriteria['program_studi'])) {
            $prodiMahasiswa = $this->normalizeText(
                $profile->program_studi
            );

            $prodiBeasiswa = $this->normalizeText(
                $kriteria['program_studi']
            );

            $lolos = $prodiMahasiswa !== '' &&
                $prodiMahasiswa === $prodiBeasiswa;

            $hasil[] = [
                'kriteria' => 'Program studi ' . $kriteria['program_studi'],
                'nilai_mahasiswa' => $profile->program_studi,
                'memenuhi' => $lolos,
            ];
        }

        $totalKriteria = count($hasil);

        $kriteriaTerpenuhi = count(
            array_filter($hasil, fn ($item) => $item['memenuhi'])
        );

        return [
            'beasiswa_id' => $beasiswa->id,
            'nama_beasiswa' => $beasiswa->nama,
            'memenuhi' => $totalKriteria > 0 &&
                $kriteriaTerpenuhi === $totalKriteria,
            'total_kriteria' => $totalKriteria,
            'kriteria_terpenuhi' => $kriteriaTerpenuhi,
            'persentase_kecocokan' => $totalKriteria > 0
                ? round(($kriteriaTerpenuhi / $totalKriteria) * 100, 2)
                : null,
            'status' => $totalKriteria === 0
                ? 'belum_dapat_dievaluasi'
                : ($kriteriaTerpenuhi === $totalKriteria
                    ? 'memenuhi_semua'
                    : 'belum_memenuhi_semua'),
            'detail' => $hasil,
        ];
    }

    // Normalisasi teks agar perbedaan huruf besar/kecil dan spasi tidak berpengaruh
    private function normalizeText(?string $text): string
    {
        return strtolower(
            preg_replace('/\s+/', ' ', trim($text ?? ''))
        );
    }

    public function checkAll(Profile $profile): array
    {
    /** @var \Illuminate\Database\Eloquent\Collection<int, Beasiswa> $beasiswas */
    $beasiswas = Beasiswa::query()
        ->latest()
        ->get();

    return $beasiswas
        ->map(function (Beasiswa $beasiswa) use ($profile) {
            return $this->check($profile, $beasiswa);
        })
        ->toArray();
    }
}