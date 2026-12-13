<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Manfaat extends Model
{
    protected $table = 'manfaats';

    protected $fillable = [
        'beasiswa_id',
        'deskripsi',
        'urutan',
    ];

    public function beasiswa(): BelongsTo
    {
        return $this->belongsTo(Beasiswa::class, 'beasiswa_id');
    }
}