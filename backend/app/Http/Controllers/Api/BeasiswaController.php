<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreBeasiswaRequest;
use App\Http\Requests\UpdateBeasiswaRequest;
use App\Http\Resources\BeasiswaResource;
use App\Models\Beasiswa;
use App\Services\BeasiswaService;
use Illuminate\Http\Request;

class BeasiswaController extends Controller
{
    public function __construct(
        private BeasiswaService $beasiswaService
    ) {}

    public function index(Request $request)
    {
        $query = Beasiswa::with([
            'kategoriRelasi',
            'daftarPersyaratan',
            'daftarManfaat',
        ]);

        if ($request->filled('kategori') && $request->kategori !== 'Semua') {
            $query->whereHas('kategoriRelasi', function ($q) use ($request) {
                $q->where('nama_kategori', $request->kategori);
            });
        }

        if ($request->filled('keyword')) {
            $keyword = $request->keyword;

            $query->where(function ($q) use ($keyword) {
                $q->where('nama', 'like', "%{$keyword}%")
                    ->orWhere('penyelenggara', 'like', "%{$keyword}%");
            });
        }

        $activeQuery = clone $query;

        $activeQuery->where(function ($q) {
            $q->whereNull('deadline')
                ->orWhereDate('deadline', '>=', now()->toDateString());
        });

        $beasiswa = $activeQuery
            ->latest()
            ->paginate($request->input('limit', 6));

        $inactive = (clone $query)
            ->whereNotNull('deadline')
            ->whereDate('deadline', '<', now()->toDateString())
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Data beasiswa berhasil ditampilkan',
            'data' => BeasiswaResource::collection($beasiswa)->resolve(),
            'current_page' => $beasiswa->currentPage(),
            'last_page' => $beasiswa->lastPage(),
            'per_page' => $beasiswa->perPage(),
            'total' => $beasiswa->total(),
            'inactive' => BeasiswaResource::collection($inactive)->resolve(),
        ]);
    }

    public function store(StoreBeasiswaRequest $request)
    {
        $beasiswa = $this->beasiswaService->store(
            $request->validated()
        );

        return response()->json([
            'success' => true,
            'message' => 'Beasiswa berhasil ditambahkan',
            'data' => BeasiswaResource::make($beasiswa)->resolve(),
        ], 201);
    }

    public function show(string $id)
    {
        $beasiswa = Beasiswa::with([
            'kategoriRelasi',
            'daftarPersyaratan',
            'daftarManfaat',
        ])->findOrFail($id);

        return response()->json([
            'success' => true,
            'message' => 'Detail beasiswa berhasil ditampilkan',
            'data' => BeasiswaResource::make($beasiswa)->resolve(),
        ]);
    }

    public function update(UpdateBeasiswaRequest $request, string $id)
    {
        $beasiswa = Beasiswa::findOrFail($id);

        $beasiswa = $this->beasiswaService->update(
            $beasiswa,
            $request->validated()
        );

        return response()->json([
            'success' => true,
            'message' => 'Beasiswa berhasil diperbarui',
            'data' => BeasiswaResource::make($beasiswa)->resolve(),
        ]);
    }

    public function destroy(string $id)
    {
        $beasiswa = Beasiswa::findOrFail($id);
        $beasiswa->delete();

        return response()->json([
            'success' => true,
            'message' => 'Beasiswa berhasil dihapus',
        ]);
    }
}