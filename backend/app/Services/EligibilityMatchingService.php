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
        'provinsi' => 'Provinsi domisili',
        'kabupaten_kota' => 'Kabupaten/Kota domisili',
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
        $verifikasiManual = is_array($verifikasiManual)
            ? $verifikasiManual
            : [];

        // Evaluasi kriteria wajib (AND).
        $hasilWajib = $this->evaluateRules($profile, $wajib);

        $terpenuhi = $hasilWajib['terpenuhi'];
        $tidak = $hasilWajib['tidak'];
        $manual = $hasilWajib['manual'];

        $detailAlternatif = [];

        // Evaluasi kriteria alternatif (OR).
        if (!empty($alternatif)) {
            $jalurLulus = false;
            $jalurPotensial = [];
            $jalurGagal = 0;
            $jalurTidakDapatDievaluasi = 0;

            foreach ($alternatif as $index => $jalur) {
                $namaDefault = 'Jalur alternatif ' . ($index + 1);

                if (!is_array($jalur)) {
                    $jalurTidakDapatDievaluasi++;

                    $detailAlternatif[] = [
                        'nama' => $namaDefault,
                        'status' => 'belum_dapat_dievaluasi',
                        'syarat_terpenuhi' => [],
                        'syarat_tidak_terpenuhi' => [],
                        'syarat_perlu_verifikasi' => [
                            'Format jalur alternatif tidak valid.',
                        ],
                    ];

                    continue;
                }

                $namaJalur = trim((string) ($jalur['nama'] ?? ''));

                if ($namaJalur === '') {
                    $namaJalur = $namaDefault;
                }

                $aturanJalur = $jalur['wajib'] ?? [];

                if (!is_array($aturanJalur)) {
                    $aturanJalur = [];
                }

                $manualJalur = $jalur['verifikasi_manual'] ?? [];

                if (!is_array($manualJalur)) {
                    $manualJalur = [];
                }

                $manualJalur = array_values(array_filter(
                    $manualJalur,
                    fn ($item) => is_string($item) && trim($item) !== ''
                ));

                $manualJalur = array_map('trim', $manualJalur);

                // Jalur tanpa kriteria tidak boleh otomatis dianggap lulus.
                if (empty($aturanJalur) && empty($manualJalur)) {
                    $jalurTidakDapatDievaluasi++;

                    $detailAlternatif[] = [
                        'nama' => $namaJalur,
                        'status' => 'belum_dapat_dievaluasi',
                        'syarat_terpenuhi' => [],
                        'syarat_tidak_terpenuhi' => [],
                        'syarat_perlu_verifikasi' => [
                            'Jalur alternatif belum memiliki kriteria untuk dievaluasi.',
                        ],
                    ];

                    continue;
                }

                $hasilJalur = $this->evaluateRules(
                    $profile,
                    $aturanJalur
                );

                $hasilJalur['manual'] = array_values(array_unique(
                    array_merge($hasilJalur['manual'], $manualJalur)
                ));

                // Satu jalur dinyatakan lulus jika semua kriteria
                // otomatis terpenuhi dan tidak ada verifikasi manual.
                if (
                    empty($hasilJalur['tidak'])
                    && empty($hasilJalur['manual'])
                ) {
                    $statusJalur = 'memenuhi_syarat';
                    $jalurLulus = true;
                } elseif (!empty($hasilJalur['tidak'])) {
                    // Kriteria wajib dalam jalur ini tidak terpenuhi.
                    $statusJalur = 'belum_memenuhi';
                    $jalurGagal++;
                } else {
                    // Tidak ada kriteria yang gagal, tetapi masih ada
                    // informasi yang perlu diverifikasi.
                    $statusJalur = 'berpotensi_memenuhi';

                    $jalurPotensial[] = [
                        'hasil' => $hasilJalur,
                        'nama' => $namaJalur,
                    ];
                }

                $detailAlternatif[] = [
                    'nama' => $namaJalur,
                    'status' => $statusJalur,
                    'syarat_terpenuhi' => $hasilJalur['terpenuhi'],
                    'syarat_tidak_terpenuhi' => $hasilJalur['tidak'],
                    'syarat_perlu_verifikasi' => $hasilJalur['manual'],
                ];
            }

            // Satu jalur yang lulus sudah cukup untuk memenuhi OR.
            if ($jalurLulus) {
                $terpenuhi[] = 'Memenuhi salah satu jalur alternatif beasiswa.';
            } elseif (!empty($jalurPotensial)) {
                // Pilih jalur potensial dengan jumlah verifikasi
                // paling sedikit.
                usort($jalurPotensial, function ($a, $b) {
                    return count($a['hasil']['manual'])
                        <=> count($b['hasil']['manual']);
                });

                $jalurTerbaik = $jalurPotensial[0];

                $manual[] = 'Jalur alternatif "' . $jalurTerbaik['nama']
                    . '" berpotensi terpenuhi dan memerlukan verifikasi.';

                $manual = array_merge(
                    $manual,
                    $jalurTerbaik['hasil']['manual']
                );
            } elseif (
                $jalurGagal > 0
                && $jalurGagal === count($alternatif)
            ) {
                // Semua jalur alternatif memiliki kriteria yang jelas,
                // tetapi seluruhnya gagal.
                $tidak[] = 'Tidak memenuhi persyaratan pada seluruh jalur alternatif.';
            } else {
                // Masih ada jalur yang belum bisa dievaluasi.
                // Jangan menyimpulkan mahasiswa gagal.
                $manual[] = 'Persyaratan jalur alternatif belum dapat dievaluasi secara lengkap.';
            }
        }

        // Tambahkan persyaratan yang harus diperiksa manual.
        foreach ($verifikasiManual as $syarat) {
            if (is_string($syarat) && trim($syarat) !== '') {
                $manual[] = trim($syarat);
            }
        }

        $terpenuhi = array_values(array_unique($terpenuhi));
        $tidak = array_values(array_unique($tidak));
        $manual = array_values(array_unique($manual));

        // Persentase hanya menghitung kriteria yang dapat dinilai otomatis.
        $totalDinilai = count($terpenuhi) + count($tidak);

        $persentase = $totalDinilai > 0
            ? (int) round(
                count($terpenuhi) / $totalDinilai * 100
            )
            : null;

        // Penentuan status akhir.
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
                $manual[] = 'Kriteria "' . $key
                    . '" belum didukung evaluasi otomatis.';
                continue;
            }

            $label = self::RULE_LABELS[$key];

            // Persyaratan prestasi.
            if ($key === 'harus_memiliki_prestasi') {
                if ($this->isEnabled($value)) {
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

            // Persyaratan pengalaman organisasi.
            if ($key === 'harus_memiliki_pengalaman_organisasi') {
                if ($this->isEnabled($value)) {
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

            // Persyaratan fakultas, program studi, dan domisili.
            if (in_array($key, [
                'fakultas',
                'program_studi',
                'provinsi',
                'kabupaten_kota',
            ], true)) {
                $nilaiProfil = match ($key) {
                    'fakultas' => $profile->fakultas,
                    'program_studi' => $profile->program_studi,
                    'provinsi' => $profile->provinsi,
                    'kabupaten_kota' => $profile->kabupaten_kota,
                };

                if (
                    $nilaiProfil === null
                    || trim((string) $nilaiProfil) === ''
                ) {
                    $manual[] = $label . ' perlu diverifikasi.';
                    continue;
                }

                $pilihan = is_array($value) ? $value : [$value];

                $pilihan = array_values(array_filter(
                    $pilihan,
                    fn ($item) => is_string($item)
                        || is_numeric($item)
                ));

                $pilihan = array_map(
                    fn ($item) => trim((string) $item),
                    $pilihan
                );

                $pilihan = array_values(array_filter($pilihan));

                if (empty($pilihan)) {
                    $manual[] = 'Kriteria ' . $label
                        . ' tidak valid dan perlu diverifikasi.';
                    continue;
                }

                $nilaiMahasiswa = mb_strtolower(
                    trim((string) $nilaiProfil)
                );

                $cocok = false;

                foreach ($pilihan as $pilihanNilai) {
                    if (
                        $nilaiMahasiswa
                        === mb_strtolower($pilihanNilai)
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

                continue;
            }

            // Ambil nilai numerik dari profil.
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

            // Nilai tidak valid perlu verifikasi, bukan otomatis gagal.
            if (!is_numeric($nilaiProfil) || !is_numeric($value)) {
                $manual[] = 'Kriteria ' . $label
                    . ' memiliki nilai tidak valid dan perlu diverifikasi.';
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

    private function isEnabled($value): bool
    {
        return $value === true
            || $value === 1
            || $value === '1'
            || $value === 'true';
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
            return;
        }

        if (is_string($nilai)) {
            $nilai = trim($nilai);
        }

        if (!empty($nilai)) {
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