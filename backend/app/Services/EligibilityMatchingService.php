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
            $dapatDievaluasi = $profile->ipk !== null;

            $lolos = $dapatDievaluasi &&
                (float) $profile->ipk >= (float) $kriteria['ipk_minimal'];

            $hasil[] = [
                'kriteria' => 'IPK minimal ' . $kriteria['ipk_minimal'],
                'nilai_mahasiswa' => $profile->ipk,
                'dapat_dievaluasi' => $dapatDievaluasi,
                'memenuhi' => $dapatDievaluasi ? $lolos : null,
            ];
        }

        // Pemeriksaan semester minimal
        if (isset($kriteria['semester_minimal'])) {
            $dapatDievaluasi = $profile->semester !== null;

            $lolos = $dapatDievaluasi &&
                $profile->semester >= $kriteria['semester_minimal'];

            $hasil[] = [
                'kriteria' => 'Semester minimal ' . $kriteria['semester_minimal'],
                'nilai_mahasiswa' => $profile->semester,
                'dapat_dievaluasi' => $dapatDievaluasi,
                'memenuhi' => $dapatDievaluasi ? $lolos : null,
            ];
        }

        // Pemeriksaan semester maksimal
        if (isset($kriteria['semester_maksimal'])) {
            $dapatDievaluasi = $profile->semester !== null;

            $lolos = $dapatDievaluasi &&
                $profile->semester <= $kriteria['semester_maksimal'];

            $hasil[] = [
                'kriteria' => 'Semester maksimal ' . $kriteria['semester_maksimal'],
                'nilai_mahasiswa' => $profile->semester,
                'dapat_dievaluasi' => $dapatDievaluasi,
                'memenuhi' => $dapatDievaluasi ? $lolos : null,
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

            $dapatDievaluasi = $fakultasMahasiswa !== '';

            $lolos = $dapatDievaluasi &&
                $fakultasMahasiswa === $fakultasBeasiswa;

            $hasil[] = [
                'kriteria' => 'Fakultas ' . $kriteria['fakultas'],
                'nilai_mahasiswa' => $profile->fakultas,
                'dapat_dievaluasi' => $dapatDievaluasi,
                'memenuhi' => $dapatDievaluasi ? $lolos : null,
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

            $dapatDievaluasi = $prodiMahasiswa !== '';

            $lolos = $dapatDievaluasi &&
                $prodiMahasiswa === $prodiBeasiswa;

            $hasil[] = [
                'kriteria' => 'Program studi ' . $kriteria['program_studi'],
                'nilai_mahasiswa' => $profile->program_studi,
                'dapat_dievaluasi' => $dapatDievaluasi,
                'memenuhi' => $dapatDievaluasi ? $lolos : null,
            ];
        }

        $totalKriteria = count($hasil);

        // Kriteria yang sudah bisa diperiksa
        $kriteriaDapatDievaluasi = array_filter(
            $hasil,
            fn ($item) => $item['dapat_dievaluasi']
        );

        // Kriteria yang belum bisa diperiksa karena data mahasiswa kosong
        $kriteriaBelumDievaluasi = array_filter(
            $hasil,
            fn ($item) => !$item['dapat_dievaluasi']
        );

        // Kriteria yang benar-benar terpenuhi
        $kriteriaTerpenuhi = count(
            array_filter(
                $hasil,
                fn ($item) => $item['memenuhi'] === true
            )
        );

        $jumlahDapatDievaluasi = count($kriteriaDapatDievaluasi);
        $jumlahBelumDievaluasi = count($kriteriaBelumDievaluasi);

        // Persentase hanya dihitung dari kriteria yang dapat dievaluasi
        $persentase = $jumlahDapatDievaluasi > 0
            ? round(
                ($kriteriaTerpenuhi / $jumlahDapatDievaluasi) * 100,
                2
            )
            : null;

        // Menentukan status akhir
        if ($totalKriteria === 0) {
            $status = 'belum_dapat_dievaluasi';
        } elseif ($jumlahBelumDievaluasi > 0) {
            $status = 'belum_dapat_dievaluasi';
        } elseif ($kriteriaTerpenuhi === $totalKriteria) {
            $status = 'memenuhi_semua';
        } else {
            $status = 'belum_memenuhi_semua';
        }

        return [
            'beasiswa_id' => $beasiswa->id,
            'nama_beasiswa' => $beasiswa->nama,
            'memenuhi' => $status === 'memenuhi_semua',
            'total_kriteria' => $totalKriteria,
            'kriteria_terpenuhi' => $kriteriaTerpenuhi,
            'persentase_kecocokan' => $persentase,
            'status' => $status,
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