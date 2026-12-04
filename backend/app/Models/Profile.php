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
        'ukt',
        'prestasi',
        'pengalaman_organisasi',
        'minat',
    ];

    protected $casts = [
        'semester' => 'integer',
        'ipk' => 'decimal:2',
         'ukt' => 'integer',
        'prestasi' => 'array',
        'pengalaman_organisasi' => 'array',
        'minat' => 'array',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}