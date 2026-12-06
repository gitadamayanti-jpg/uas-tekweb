<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Beasiswa;
use Illuminate\Http\Request;

class BeasiswaController extends Controller
{
    public function index()
    {
        $beasiswa = Beasiswa::latest()->get();

        return response()->json([
            'success' => true,
            'message' => 'Data beasiswa berhasil ditampilkan',
            'data' => $beasiswa
        ], 200);
    }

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