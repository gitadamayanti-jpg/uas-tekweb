<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BeasiswaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nama' => $this->nama,
            'penyelenggara' => $this->penyelenggara,
            'deskripsi' => $this->deskripsi,
            'tanggal_mulai' => $this->tanggal_mulai,

            'kategori' => $this->kategoriRelasi
                ? [
                    'id' => $this->kategoriRelasi->id,
                    'nama' => $this->kategoriRelasi->nama_kategori,
                ]
                : null,

            'persyaratan' => $this->daftarPersyaratan
                ->map(function ($item) {
                    return [
                        'id' => $item->id,
                        'deskripsi' => $item->deskripsi,
                    ];
                })
                ->values(),

            'manfaat' => $this->daftarManfaat
                ->map(function ($item) {
                    return [
                        'id' => $item->id,
                        'deskripsi' => $item->deskripsi,
                    ];
                })
                ->values(),

            'kriteria' => $this->kriteria,
            'dokumen' => $this->dokumen,
            'deadline' => $this->deadline,
            'link_pendaftaran' => $this->link_pendaftaran,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}