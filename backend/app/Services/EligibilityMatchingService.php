<?php

namespace App\Services;

use App\Models\Beasiswa;
use App\Models\Profile;

class EligibilityMatchingService
{
    private const RULE_LABELS = [
        'ipk_minimal' => 'IPK minimal',
        'ipk_maksimal' => 'IPK maksimal',
        'semester_minimal' => 'Semester minimal',
        'semester_maksimal' => 'Semester maksimal',
        'ukt_maksimal' => 'UKT maksimal',
        'fakultas' => 'Fakultas',
        'program_studi' => 'Program studi',
        'harus_memiliki_prestasi' => 'Memiliki prestasi',
        'harus_memiliki_pengalaman_organisasi' => 'Memiliki pengalaman organisasi',
    ];

    public function check(Profile $profile, Beasiswa $beasiswa): array
    {
        $kriteria = $beasiswa->kriteria ?? [];

        if (!is_array($kriteria)) {
            $kriteria = [];
        }

        // Mendukung format nested dan format lama.
        $formatNested = array_key_exists('wajib', $kriteria)
            || array_key_exists('alternatif', $kriteria)
            || array_key_exists('verifikasi_manual', $kriteria);

        if ($formatNested) {
            $wajib = $kriteria['wajib'] ?? [];
            $alternatif = $kriteria['alternatif'] ?? [];
            $verifikasiManual = $kriteria['verifikasi_manual'] ?? [];
        } else {
            $wajib = $kriteria;
            $alternatif = [];
            $verifikasiManual = [];
        }

        $wajib = is_array($wajib) ? $wajib : [];
        $alternatif = is_array($alternatif) ? $alternatif : [];
        $verifikasiManual = is_array($verifikasiManual) ? $verifikasiManual : [];

        $hasilWajib = $this->evaluateRules($profile, $wajib);

        $terpenuhi = $hasilWajib['terpenuhi'];
        $tidak = $hasilWajib['tidak'];
        $manual = $hasilWajib['manual'];

        // Evaluasi jalur alternatif (OR).
        $detailAlternatif = [];

        if (!empty($alternatif)) {
            $jalurTerpenuhi = false;
            $jalurBerpotensi = false;
            $hasilJalurTerbaik = null;

            foreach ($alternatif as $jalur) {
                if (!is_array($jalur)) {
                    continue;
                }

                $namaJalur = $jalur['nama'] ?? 'Jalur alternatif';

                $hasil = $this->evaluateRules(
                    $profile,
                    $jalur['wajib'] ?? []
                );

                $manualJalur = $jalur['verifikasi_manual'] ?? [];

                if (is_array($manualJalur)) {
                    $hasil['manual'] = array_merge(
                        $hasil['manual'],
                        $manualJalur
                    );
                }

                $lulus = empty($hasil['tidak'])
                    && empty($hasil['manual']);

                $berpotensi = empty($hasil['tidak'])
                    && !empty($hasil['manual']);

                if ($lulus) {
                    $jalurTerpenuhi = true;
                } elseif ($berpotensi) {
                    $jalurBerpotensi = true;
                }

                $detailAlternatif[] = [
                    'nama' => $namaJalur,
                    'status' => $lulus
                        ? 'memenuhi_syarat'
                        : ($berpotensi
                            ? 'berpotensi_memenuhi'
                            : 'belum_memenuhi'),
                    'syarat_terpenuhi' => $hasil['terpenuhi'],
                    'syarat_tidak_terpenuhi' => $hasil['tidak'],
                    'syarat_perlu_verifikasi' => $hasil['manual'],
                ];

                if (
                    $hasilJalurTerbaik === null
                    || (
                        count($hasil['tidak']) + count($hasil['manual'])
                        < count($hasilJalurTerbaik['tidak'])
                        + count($hasilJalurTerbaik['manual'])
                    )
                ) {
                    $hasilJalurTerbaik = $hasil;
                }
            }

            if ($jalurTerpenuhi) {
                $terpenuhi[] = 'Memenuhi salah satu jalur alternatif beasiswa.';
            } elseif ($jalurBerpotensi && $hasilJalurTerbaik !== null) {
                $manual[] = 'Salah satu jalur alternatif berpotensi terpenuhi, tetapi masih memerlukan verifikasi.';
                $manual = array_merge($manual, $hasilJalurTerbaik['manual']);
            } elseif ($hasilJalurTerbaik !== null) {
                $tidak[] = 'Belum memenuhi persyaratan jalur alternatif yang tersedia.';

                $manual = array_merge(
                    $manual,
                    $hasilJalurTerbaik['manual']
                );
            }
        }

        // Persyaratan yang harus diverifikasi secara manual.
foreach ($verifikasiManual as $syarat) {
    if (is_string($syarat) && trim($syarat) !== '') {
        $manual[] = trim($syarat);
    }
}

// Persyaratan teks belum dievaluasi otomatis.
$persyaratan = $beasiswa->persyaratan ?? [];

if (is_array($persyaratan)) {
    foreach ($persyaratan as $syarat) {
        if (is_string($syarat) && trim($syarat) !== '') {
            $manual[] = trim($syarat);
        }
    }
} elseif (is_string($persyaratan) && trim($persyaratan) !== '') {
    $manual[] = trim($persyaratan);
}

$manual = array_values(array_unique($manual));

        $totalDinilai = count($terpenuhi) + count($tidak);

        $persentase = $totalDinilai > 0
            ? (int) round(count($terpenuhi) / $totalDinilai * 100)
            : null;

        if ($totalDinilai === 0) {
            $status = 'belum_dapat_dievaluasi';
        } elseif (!empty($tidak)) {
            $status = 'belum_memenuhi';
        } elseif (!empty($manual)) {
            $status = 'berpotensi_memenuhi';
        } else {
            $status = 'memenuhi_syarat';
        }

        return [
            'beasiswa_id' => $beasiswa->id,
            'nama_beasiswa' => $beasiswa->nama,
            'status_kelayakan' => $status,
            'persentase_kecocokan' => $persentase,
            'syarat_terpenuhi' => $terpenuhi,
            'syarat_tidak_terpenuhi' => $tidak,
            'syarat_perlu_verifikasi' => $manual,
            'detail_alternatif' => $detailAlternatif,
        ];
    }

    private function evaluateRules(Profile $profile, array $rules): array
    {
        $terpenuhi = [];
        $tidak = [];
        $manual = [];

        foreach ($rules as $key => $value) {
            if (!isset(self::RULE_LABELS[$key])) {
                $manual[] = 'Kriteria "' . $key . '" belum didukung evaluasi otomatis.';
                continue;
            }

            $label = self::RULE_LABELS[$key];

            if ($key === 'harus_memiliki_prestasi') {
                if ($value === true || $value === 1 || $value === '1') {
                    $this->checkArrayRequirement(
                        $label,
                        $profile->prestasi,
                        $terpenuhi,
                        $tidak,
                        $manual
                    );
                }

                continue;
            }

            if ($key === 'harus_memiliki_pengalaman_organisasi') {
                if ($value === true || $value === 1 || $value === '1') {
                    $this->checkArrayRequirement(
                        $label,
                        $profile->pengalaman_organisasi,
                        $terpenuhi,
                        $tidak,
                        $manual
                    );
                }

                continue;
            }

            if (in_array($key, ['fakultas', 'program_studi'], true)) {
                $nilaiProfil = $key === 'fakultas'
                    ? $profile->fakultas
                    : $profile->program_studi;

                $pilihan = is_array($value) ? $value : [$value];

                if (empty($nilaiProfil)) {
                    $manual[] = $label . ' perlu diverifikasi.';
                } else {
                    $cocok = false;

                    foreach ($pilihan as $pilihanNilai) {
                        if (
                            mb_strtolower(trim((string) $nilaiProfil))
                            === mb_strtolower(trim((string) $pilihanNilai))
                        ) {
                            $cocok = true;
                            break;
                        }
                    }

                    if ($cocok) {
                        $terpenuhi[] = $label . ' sesuai.';
                    } else {
                        $tidak[] = $label . ' tidak sesuai.';
                    }
                }

                continue;
            }

            $nilaiProfil = match ($key) {
                'ipk_minimal', 'ipk_maksimal' => $profile->ipk,
                'semester_minimal', 'semester_maksimal' => $profile->semester,
                'ukt_maksimal' => $profile->nominal_ukt,
                default => null,
            };

            if ($nilaiProfil === null || $nilaiProfil === '') {
                $manual[] = $label . ' perlu diverifikasi.';
                continue;
            }

            $nilaiProfil = (float) $nilaiProfil;
            $nilaiKriteria = (float) $value;

            $lulus = match ($key) {
                'ipk_minimal',
                'semester_minimal' => $nilaiProfil >= $nilaiKriteria,

                'ipk_maksimal',
                'semester_maksimal',
                'ukt_maksimal' => $nilaiProfil <= $nilaiKriteria,

                default => false,
            };

            $keterangan = $label . ' ' . $value;

            if ($key === 'ukt_maksimal') {
                $keterangan = $label . ' Rp'
                    . number_format($nilaiKriteria, 0, ',', '.');
            }

            if ($lulus) {
                $terpenuhi[] = $keterangan . ' terpenuhi.';
            } else {
                $tidak[] = $keterangan . ' tidak terpenuhi.';
            }
        }

        return [
            'terpenuhi' => $terpenuhi,
            'tidak' => $tidak,
            'manual' => $manual,
        ];
    }

    private function checkArrayRequirement(
        string $label,
        $nilai,
        array &$terpenuhi,
        array &$tidak,
        array &$manual
    ): void {
        if ($nilai === null) {
            $manual[] = $label . ' perlu diverifikasi.';
        } elseif (!empty($nilai)) {
            $terpenuhi[] = $label . ' terpenuhi.';
        } else {
            $tidak[] = 'Belum ' . mb_strtolower($label) . '.';
        }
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