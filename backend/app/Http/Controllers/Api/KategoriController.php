<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Kategori;
use Illuminate\Http\JsonResponse;

class KategoriController extends Controller
{
    public function index(): JsonResponse
    {
        $kategoris = Kategori::query()
            ->orderBy('nama_kategori')
            ->get(['id', 'nama_kategori'])
            ->map(function ($kategori) {
                return [
                    'id' => $kategori->id,
                    'nama' => $kategori->nama_kategori,
                ];
            });

        return response()->json([
            'data' => $kategoris,
        ]);
    }
}