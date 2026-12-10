<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Profile extends Model
{
    protected $fillable = [
        'user_id',
        'nim',
        'fakultas',
        'program_studi',
        'semester',
        'ipk',
        'prestasi',
        'pengalaman_organisasi',
        'minat',
        'nominal_ukt',
        'provinsi',
        'kabupaten_kota',
    ];

    protected $casts = [
        'semester' => 'integer',
        'ipk' => 'decimal:2',
        'nominal_ukt' => 'decimal:2',
        'prestasi' => 'array',
        'pengalaman_organisasi' => 'array',
        'minat' => 'array',
    ];
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}