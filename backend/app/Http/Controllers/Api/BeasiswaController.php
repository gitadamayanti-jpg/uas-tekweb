<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Beasiswa;
use Illuminate\Http\Request;

class BeasiswaController extends Controller
{


public function index(Request $request)
{
    $query = Beasiswa::query();

    // Filter kategori
    if ($request->filled('kategori') && $request->kategori !== 'Semua') {
        $query->where('kategori', $request->kategori);
    }

    // Filter pencarian
    if ($request->filled('keyword')) {
        $keyword = $request->keyword;

        $query->where(function ($q) use ($keyword) {
            $q->where('nama', 'like', "%{$keyword}%")
              ->orWhere('penyelenggara', 'like', "%{$keyword}%");
        });
    }

    // Beasiswa yang masih aktif
    $activeQuery = clone $query;

    $activeQuery->where(function ($q) {
        $q->whereNull('deadline')
          ->orWhereDate('deadline', '>=', now()->toDateString());
    });

    // Pagination khusus beasiswa aktif
    $beasiswa = $activeQuery
        ->latest()
        ->paginate($request->input('limit', 6));

    // Semua beasiswa yang sudah tidak aktif
    $inactive = (clone $query)
        ->whereNotNull('deadline')
        ->whereDate('deadline', '<', now()->toDateString())
        ->latest()
        ->get();

    return response()->json([
        'success' => true,
        'message' => 'Data beasiswa berhasil ditampilkan',
        'data' => $beasiswa->items(),
        'current_page' => $beasiswa->currentPage(),
        'last_page' => $beasiswa->lastPage(),
        'per_page' => $beasiswa->perPage(),
        'total' => $beasiswa->total(),
        'inactive' => $inactive,
    ], 200);
}


    // Pagination 6 data per halaman

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama' => 'required|string|max:255',
            'penyelenggara' => 'required|string|max:255',
            'kategori' => 'required|in:Internal,Eksternal',
            'deskripsi' => 'required|string',
            'tanggal_mulai' => 'nullable|date',

            'persyaratan' => 'required|array',
            'persyaratan.*' => 'required|string',

            'kriteria' => 'nullable|array',
            'kriteria.ipk_minimal' => 'nullable|numeric|min:0|max:4',
            'kriteria.ipk_maksimal' => 'nullable|numeric|min:0|max:4',
            'kriteria.semester_minimal' => 'nullable|integer|min:1|max:14',
            'kriteria.semester_maksimal' => 'nullable|integer|min:1|max:14',
            'kriteria.ukt_maksimal' => 'nullable|numeric|min:0|max:100000000',
            'kriteria.fakultas' => 'nullable|array',
            'kriteria.fakultas.*' => 'string|max:255',
            'kriteria.program_studi' => 'nullable|array',
            'kriteria.program_studi.*' => 'string|max:255',
            'kriteria.harus_memiliki_prestasi' => 'nullable|boolean',
            'kriteria.harus_memiliki_pengalaman_organisasi' => 'nullable|boolean',

            'manfaat' => 'required|array',
            'manfaat.*' => 'required|string',

            'dokumen' => 'required|array',
            'dokumen.*' => 'required|string',

            'deadline' => 'nullable|date',
            'link_pendaftaran' => 'nullable|url|max:255',
        ]);

        $beasiswa = Beasiswa::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Beasiswa berhasil ditambahkan',
            'data' => $beasiswa
        ], 201);
    }

    public function show(string $id)
    {
        $beasiswa = Beasiswa::findOrFail($id);

        return response()->json([
            'success' => true,
            'message' => 'Detail beasiswa berhasil ditampilkan',
            'data' => $beasiswa
        ], 200);
    }

    public function update(Request $request, string $id)
    {
        $beasiswa = Beasiswa::findOrFail($id);

        $validated = $request->validate([
            'nama' => 'sometimes|required|string|max:255',
            'penyelenggara' => 'sometimes|required|string|max:255',
            'kategori' => 'sometimes|required|in:Internal,Eksternal',
            'deskripsi' => 'sometimes|required|string',
            'tanggal_mulai' => 'sometimes|nullable|date',

            'persyaratan' => 'sometimes|required|array',
            'persyaratan.*' => 'required|string',

            'kriteria' => 'sometimes|nullable|array',

            // Format kriteria (kompatibilitas)
            'kriteria.ipk_minimal' => 'nullable|numeric|min:0|max:4',
            'kriteria.ipk_maksimal' => 'nullable|numeric|min:0|max:4',
            'kriteria.semester_minimal' => 'nullable|integer|min:1|max:14',
            'kriteria.semester_maksimal' => 'nullable|integer|min:1|max:14',
            'kriteria.ukt_maksimal' => 'nullable|numeric|min:0|max:100000000',
            'kriteria.fakultas' => 'nullable|array',
            'kriteria.program_studi' => 'nullable|array',
            'kriteria.harus_memiliki_prestasi' => 'nullable|boolean',
            'kriteria.harus_memiliki_pengalaman_organisasi' => 'nullable|boolean',

            // Kriteria wajib
            'kriteria.wajib' => 'nullable|array',
            'kriteria.wajib.ipk_minimal' => 'nullable|numeric|min:0|max:4',
            'kriteria.wajib.ipk_maksimal' => 'nullable|numeric|min:0|max:4',
            'kriteria.wajib.semester_minimal' => 'nullable|integer|min:1|max:14',
            'kriteria.wajib.semester_maksimal' => 'nullable|integer|min:1|max:14',
            'kriteria.wajib.ukt_maksimal' => 'nullable|numeric|min:0|max:100000000',

            'kriteria.wajib.fakultas' => 'nullable|array',
            'kriteria.wajib.fakultas.*' => 'string|max:255',
            'kriteria.wajib.program_studi' => 'nullable|array',
            'kriteria.wajib.program_studi.*' => 'string|max:255',
            'kriteria.wajib.provinsi' => 'nullable|array',
            'kriteria.wajib.provinsi.*' => 'string|max:255',
            'kriteria.wajib.kabupaten_kota' => 'nullable|array',
            'kriteria.wajib.kabupaten_kota.*' => 'string|max:255',

            'kriteria.wajib.harus_memiliki_prestasi' => 'nullable|boolean',
            'kriteria.wajib.harus_memiliki_pengalaman_organisasi' => 'nullable|boolean',

            // Jalur alternatif
            'kriteria.alternatif' => 'nullable|array',
            'kriteria.alternatif.*.nama' => 'nullable|string|max:255',
            'kriteria.alternatif.*.wajib' => 'nullable|array',

            'kriteria.alternatif.*.wajib.ipk_minimal' => 'nullable|numeric|min:0|max:4',
            'kriteria.alternatif.*.wajib.ipk_maksimal' => 'nullable|numeric|min:0|max:4',
            'kriteria.alternatif.*.wajib.semester_minimal' => 'nullable|integer|min:1|max:14',
            'kriteria.alternatif.*.wajib.semester_maksimal' => 'nullable|integer|min:1|max:14',
            'kriteria.alternatif.*.wajib.ukt_maksimal' => 'nullable|numeric|min:0|max:100000000',

            'kriteria.alternatif.*.wajib.fakultas' => 'nullable|array',
            'kriteria.alternatif.*.wajib.fakultas.*' => 'string|max:255',
            'kriteria.alternatif.*.wajib.program_studi' => 'nullable|array',
            'kriteria.alternatif.*.wajib.program_studi.*' => 'string|max:255',
            'kriteria.alternatif.*.wajib.provinsi' => 'nullable|array',
            'kriteria.alternatif.*.wajib.provinsi.*' => 'string|max:255',
            'kriteria.alternatif.*.wajib.kabupaten_kota' => 'nullable|array',
            'kriteria.alternatif.*.wajib.kabupaten_kota.*' => 'string|max:255',

            'kriteria.alternatif.*.wajib.harus_memiliki_prestasi' => 'nullable|boolean',
            'kriteria.alternatif.*.wajib.harus_memiliki_pengalaman_organisasi' => 'nullable|boolean',

            'kriteria.alternatif.*.verifikasi_manual' => 'nullable|array',
            'kriteria.alternatif.*.verifikasi_manual.*' => 'string|max:1000',

            // Verifikasi manual umum
            'kriteria.verifikasi_manual' => 'nullable|array',
            'kriteria.verifikasi_manual.*' => 'string|max:1000',

            'manfaat' => 'sometimes|required|array',
            'manfaat.*' => 'required|string',

            'dokumen' => 'sometimes|required|array',
            'dokumen.*' => 'required|string',

            'deadline' => 'nullable|date',
            'link_pendaftaran' => 'nullable|url|max:255',
        ]);

        $beasiswa->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Beasiswa berhasil diperbarui',
            'data' => $beasiswa
        ], 200);
    }

    public function destroy(string $id)
    {
        $beasiswa = Beasiswa::findOrFail($id);

        $beasiswa->delete();

        return response()->json([
            'success' => true,
            'message' => 'Beasiswa berhasil dihapus'
        ], 200);
    }
}
