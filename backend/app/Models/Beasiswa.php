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
}