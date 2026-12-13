<?php

namespace App\Services;

use App\Models\Beasiswa;
use App\Models\Kategori;
use Illuminate\Support\Facades\DB;

class BeasiswaService
{
    public function store(array $data): Beasiswa
    {
        return DB::transaction(function () use ($data) {
            $kategori = $this->getKategori($data);

            $beasiswa = Beasiswa::create([
                ...$data,
                'kategori' => $kategori->nama_kategori,
                'kategori_id' => $kategori->id,
                'persyaratan' => $this->getDescriptions($data['persyaratan']),
                'manfaat' => $this->getDescriptions($data['manfaat']),
            ]);

            $this->syncPersyaratan($beasiswa, $data['persyaratan']);
            $this->syncManfaat($beasiswa, $data['manfaat']);

            return $beasiswa->load([
                'kategoriRelasi',
                'daftarPersyaratan',
                'daftarManfaat',
            ]);
        });
    }

    public function update(Beasiswa $beasiswa, array $data): Beasiswa
    {
        return DB::transaction(function () use ($beasiswa, $data) {
            if (isset($data['kategori']) || isset($data['kategori_id'])) {
                $kategori = $this->getKategori($data);

                $data['kategori'] = $kategori->nama_kategori;
                $data['kategori_id'] = $kategori->id;
            }

            if (array_key_exists('persyaratan', $data)) {
                $data['persyaratan'] = $this->getDescriptions(
                    $data['persyaratan']
                );

                $this->syncPersyaratan($beasiswa, $data['persyaratan']);
            }

            if (array_key_exists('manfaat', $data)) {
                $data['manfaat'] = $this->getDescriptions(
                    $data['manfaat']
                );

                $this->syncManfaat($beasiswa, $data['manfaat']);
            }

            $beasiswa->update($data);

            return $beasiswa->load([
                'kategoriRelasi',
                'daftarPersyaratan',
                'daftarManfaat',
            ]);
        });
    }

    private function getKategori(array $data): Kategori
    {
        if (isset($data['kategori_id'])) {
            return Kategori::findOrFail($data['kategori_id']);
        }

        return Kategori::where(
            'nama_kategori',
            $data['kategori']
        )->firstOrFail();
    }

    private function getDescriptions(array $items): array
    {
        return array_map(function ($item) {
            return is_array($item)
                ? $item['deskripsi']
                : $item;
        }, $items);
    }

    private function syncPersyaratan(
        Beasiswa $beasiswa,
        array $items
    ): void {
        $beasiswa->daftarPersyaratan()->delete();

        foreach ($this->getDescriptions($items) as $index => $deskripsi) {
            $beasiswa->daftarPersyaratan()->create([
                'deskripsi' => $deskripsi,
                'urutan' => $index + 1,
            ]);
        }
    }

    private function syncManfaat(
        Beasiswa $beasiswa,
        array $items
    ): void {
        $beasiswa->daftarManfaat()->delete();

        foreach ($this->getDescriptions($items) as $index => $deskripsi) {
            $beasiswa->daftarManfaat()->create([
                'deskripsi' => $deskripsi,
                'urutan' => $index + 1,
            ]);
        }
    }
}