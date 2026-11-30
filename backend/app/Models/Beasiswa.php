<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Beasiswa extends Model
{
    protected $table = 'beasiswas';

    protected $fillable = [
        'nama',
        'penyelenggara',
        'kategori',
        'deskripsi',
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
        'deadline' => 'date:Y-m-d',
    ];
}