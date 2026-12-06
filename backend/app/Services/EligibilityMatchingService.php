<?php

namespace App\Services;

use App\Models\Beasiswa;
use App\Models\Profile;

class EligibilityMatchingService
{
    public function check(Profile $profile, Beasiswa $beasiswa): array
    {
        $kriteria = $beasiswa->kriteria;

        if (is_string($kriteria)) {
            $kriteria = json_decode($kriteria, true) ?? [];
        }

        if (!is_array($kriteria)) {
            $kriteria = [];
        }

        $hasil = $this->evaluasi($profile, $kriteria['wajib'] ?? []);

        $terpenuhi = $hasil['terpenuhi'];
        $tidak = $hasil['tidak'];
        $manual = array_merge(
            $hasil['manual'],
            $this->normalisasiManual($kriteria['verifikasi_manual'] ?? [])
        );

        $detailAlternatif = [];
        $alternatif = $kriteria['alternatif'] ?? [];

        if (is_array($alternatif) && !empty($alternatif)) {
            $pilihan = [];

            foreach ($alternatif as $jalur) {
                if (!is_array($jalur)) {
                    continue;
                }

                $hasilJalur = $this->evaluasi(
                    $profile,
                    $jalur['wajib'] ?? []
                );

                $manualJalur = array_merge(
                    $hasilJalur['manual'],
                    $this->normalisasiManual($jalur['verifikasi_manual'] ?? [])
                );

                $statusJalur = $this->tentukanStatus(
                    $hasilJalur['terpenuhi'],
                    $hasilJalur['tidak'],
                    $manualJalur
                );

                $persentaseJalur = $this->hitungPersentase(
                    $hasilJalur['terpenuhi'],
                    $hasilJalur['tidak'],
                    $manualJalur
                );

                $namaJalur = $jalur['nama'] ?? 'Jalur alternatif';

                $detailAlternatif[] = [
                    'nama_jalur' => $namaJalur,
                    'status_kelayakan' => $statusJalur,
                    'persentase_kecocokan' => $persentaseJalur,
                    'syarat_terpenuhi' => $hasilJalur['terpenuhi'],
                    'syarat_tidak_terpenuhi' => $hasilJalur['tidak'],
                    'syarat_perlu_verifikasi' => $manualJalur,
                ];

                $pilihan[] = [
                    'nama' => $namaJalur,
                    'status' => $statusJalur,
                    'terpenuhi' => $hasilJalur['terpenuhi'],
                    'tidak' => $hasilJalur['tidak'],
                    'manual' => $manualJalur,
                    'persentase' => $persentaseJalur,
                ];
            }

            if (!empty($pilihan)) {
                usort($pilihan, function ($a, $b) {
                    $prioritas = [
                        'memenuhi_syarat' => 4,
                        'berpotensi_memenuhi' => 3,
                        'belum_dapat_dievaluasi' => 2,
                        'belum_memenuhi' => 1,
                    ];

                    $selisih = $prioritas[$b['status']] - $prioritas[$a['status']];

                    if ($selisih !== 0) {
                        return $selisih;
                    }

                    return ($b['persentase'] ?? -1) <=> ($a['persentase'] ?? -1);
                });

                $terbaik = $pilihan[0];

                if ($terbaik['status'] === 'memenuhi_syarat') {
                    $terpenuhi[] = 'Memenuhi salah satu jalur alternatif: ' . $terbaik['nama'];
                } elseif ($terbaik['status'] === 'belum_memenuhi') {
                    $tidak[] = 'Tidak memenuhi seluruh jalur alternatif';
                } else {
                    $manual = array_merge(
                        $manual,
                        $terbaik['manual']
                    );

                    if ($terbaik['status'] === 'belum_dapat_dievaluasi') {
                        $manual[] = 'Persyaratan jalur alternatif perlu diperiksa';
                    }
                }

                if ($terbaik['status'] === 'memenuhi_syarat') {
                    $terpenuhi = array_merge($terpenuhi, $terbaik['terpenuhi']);
                }
            } else {
                $manual[] = 'Persyaratan jalur alternatif belum dapat dievaluasi';
            }
        }

        $terpenuhi = array_values(array_unique($terpenuhi));
        $tidak = array_values(array_unique($tidak));
        $manual = array_values(array_unique($manual));

        return [
            'beasiswa_id' => $beasiswa->id,
            'nama_beasiswa' => $beasiswa->nama,
            'status_kelayakan' => $this->tentukanStatus(
                $terpenuhi,
                $tidak,
                $manual
            ),
            'persentase_kecocokan' => $this->hitungPersentase(
                $terpenuhi,
                $tidak,
                $manual
            ),
            'syarat_terpenuhi' => $terpenuhi,
            'syarat_tidak_terpenuhi' => $tidak,
            'syarat_perlu_verifikasi' => $manual,
            'detail_alternatif' => $detailAlternatif,
        ];
    }

    private function evaluasi(Profile $profile, mixed $kriteria): array
    {
        $hasil = [
            'terpenuhi' => [],
            'tidak' => [],
            'manual' => [],
        ];

        if (!is_array($kriteria)) {
            return $hasil;
        }

        foreach ($kriteria as $nama => $nilai) {
            $cek = $this->periksaKriteria($profile, $nama, $nilai);

            if ($cek['status'] === 'terpenuhi') {
                $hasil['terpenuhi'][] = $cek['pesan'];
            } elseif ($cek['status'] === 'tidak') {
                $hasil['tidak'][] = $cek['pesan'];
            } elseif ($cek['status'] === 'manual') {
                $hasil['manual'][] = $cek['pesan'];
            }
        }

        return $hasil;
    }

    private function periksaKriteria(
        Profile $profile,
        string $nama,
        mixed $nilai
    ): array {
        $data = match ($nama) {
            'ipk_minimal', 'ipk_maksimal' => $profile->ipk,
            'semester_minimal', 'semester_maksimal' => $profile->semester,
            'ukt_maksimal' => $profile->nominal_ukt,
            'fakultas' => $profile->fakultas,
            'program_studi' => $profile->program_studi,
            'harus_memiliki_prestasi' => $profile->prestasi,
            'harus_memiliki_pengalaman_organisasi' => $profile->pengalaman_organisasi,
            default => null,
        };

        $label = match ($nama) {
            'ipk_minimal' => "IPK minimal {$nilai}",
            'ipk_maksimal' => "IPK maksimal {$nilai}",
            'semester_minimal' => "Semester minimal {$nilai}",
            'semester_maksimal' => "Semester maksimal {$nilai}",
            'ukt_maksimal' => "UKT maksimal {$nilai}",
            'fakultas' => 'Fakultas: ' . $this->labelNilai($nilai),
            'program_studi' => 'Program studi: ' . $this->labelNilai($nilai),
            'harus_memiliki_prestasi' => 'Memiliki prestasi',
            'harus_memiliki_pengalaman_organisasi' => 'Memiliki pengalaman organisasi',
            default => ucfirst(str_replace('_', ' ', $nama)),
        };

        if (
            in_array($nama, [
                'harus_memiliki_prestasi',
                'harus_memiliki_pengalaman_organisasi'
            ], true) && $nilai === false
        ) {
            return ['status' => 'skip', 'pesan' => $label];
        }

        if ($data === null || $data === '') {
            return ['status' => 'manual', 'pesan' => $label];
        }

        $hasil = match ($nama) {
            'ipk_minimal',
            'semester_minimal',
            'ukt_maksimal',
            'ipk_maksimal',
            'semester_maksimal' => is_numeric($data) && is_numeric($nilai)
                ? match ($nama) {
                    'ipk_minimal', 'semester_minimal' => (float) $data >= (float) $nilai,
                    'ipk_maksimal', 'semester_maksimal' => (float) $data <= (float) $nilai,
                    'ukt_maksimal' => (float) $data <= (float) $nilai,
                }
                : null,

            'fakultas', 'program_studi' => $this->cocok($data, $nilai),

            'harus_memiliki_prestasi',
            'harus_memiliki_pengalaman_organisasi' => $this->statusKepemilikan($data),

            default => null,
        };

        if ($hasil === null) {
            return ['status' => 'manual', 'pesan' => $label];
        }

        return [
            'status' => $hasil ? 'terpenuhi' : 'tidak',
            'pesan' => $label,
        ];
    }

    private function statusKepemilikan(mixed $data): ?bool
    {
        if (is_bool($data)) {
            return $data;
        }

        if (is_array($data)) {
            if (empty($data)) {
                return null;
            }

            $data = array_filter($data, function ($item) {
                $nilai = strtolower(trim((string) $item));
                return $nilai !== '' && !str_starts_with($nilai, 'belum memiliki');
            });

            return count($data) > 0;
        }

        $nilai = strtolower(trim((string) $data));

        if (
            in_array($nilai, ['tidak', 'tidak ada', 'belum', 'false', '0'], true)
            || str_starts_with($nilai, 'belum memiliki')
        ) {
            return false;
        }

        if ($nilai === '') {
            return null;
        }

        return true;
    }

    private function cocok(mixed $data, mixed $nilai): ?bool
    {
        if ($data === null || $data === '') {
            return null;
        }

        $data = strtolower(trim((string) $data));
        $daftar = is_array($nilai) ? $nilai : [$nilai];

        foreach ($daftar as $item) {
            if ($data === strtolower(trim((string) $item))) {
                return true;
            }
        }

        return false;
    }

    private function labelNilai(mixed $nilai): string
    {
        return is_array($nilai)
            ? implode(', ', $nilai)
            : (string) $nilai;
    }

    private function normalisasiManual(mixed $data): array
    {
        if (is_string($data) && trim($data) !== '') {
            return [trim($data)];
        }

        if (!is_array($data)) {
            return [];
        }

        return array_values(array_filter(
            $data,
            fn ($item) => is_string($item) && trim($item) !== ''
        ));
    }

    private function tentukanStatus(
        array $terpenuhi,
        array $tidak,
        array $manual
    ): string {
        if (!empty($tidak)) {
            return 'belum_memenuhi';
        }

        if (!empty($manual)) {
            return 'berpotensi_memenuhi';
        }

        if (!empty($terpenuhi)) {
            return 'memenuhi_syarat';
        }

        return 'belum_dapat_dievaluasi';
    }

    private function hitungPersentase(
        array $terpenuhi,
        array $tidak,
        array $manual
    ): ?int {
        $total = count($terpenuhi) + count($tidak) + count($manual);

        if ($total === 0 || (count($terpenuhi) + count($tidak)) === 0) {
            return null;
        }

        return (int) round(count($terpenuhi) / $total * 100);
    }

    public function checkAll(Profile $profile): array
    {
        return Beasiswa::all()
            ->map(fn ($beasiswa) => $this->check($profile, $beasiswa))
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