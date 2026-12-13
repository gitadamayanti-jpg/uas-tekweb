<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Beasiswa extends Model
{
    protected $table = 'beasiswas';

    protected $fillable = [
        'nama',
        'penyelenggara',
        'kategori',
        'kategori_id',
        'deskripsi',
        'tanggal_mulai',
        'persyaratan',
        'kriteria',
        'manfaat',
        'dokumen',
        'deadline',
        'link_pendaftaran',
    ];

    protected $casts = [
        'persyaratan' => 'array',
        'kriteria' => 'array',
        'manfaat' => 'array',
        'dokumen' => 'array',
        'tanggal_mulai' => 'date:Y-m-d',
        'deadline' => 'date:Y-m-d',
    ];

    public function kategoriRelasi(): BelongsTo
    {
        return $this->belongsTo(Kategori::class, 'kategori_id');
    }

    public function daftarPersyaratan(): HasMany
    {
        return $this->hasMany(Persyaratan::class, 'beasiswa_id')
            ->orderBy('urutan');
    }

    public function daftarManfaat(): HasMany
    {
        return $this->hasMany(Manfaat::class, 'beasiswa_id')
            ->orderBy('urutan');
    }
}