<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Beasiswa;
use Illuminate\Http\Request;

class BeasiswaController extends Controller
{
    // Menampilkan semua data beasiswa
    public function index()
    {
        $beasiswa = Beasiswa::latest()->get();

        return response()->json([
            'success' => true,
            'message' => 'Data beasiswa berhasil ditampilkan',
            'data' => $beasiswa
        ], 200);
    }

    // Menyimpan beasiswa baru
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama' => 'required|string|max:255',
            'penyelenggara' => 'required|string|max:255',
            'kategori' => 'required|in:Internal,Eksternal',
            'deskripsi' => 'required|string',
            'persyaratan' => 'required|array',
            'persyaratan.*' => 'required|string',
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

    // Menampilkan satu data beasiswa
    public function show(string $id)
    {
        $beasiswa = Beasiswa::findOrFail($id);

        return response()->json([
            'success' => true,
            'message' => 'Detail beasiswa berhasil ditampilkan',
            'data' => $beasiswa
        ], 200);
    }

    // Memperbarui data beasiswa
    public function update(Request $request, string $id)
    {
        $beasiswa = Beasiswa::findOrFail($id);

        $validated = $request->validate([
            'nama' => 'sometimes|required|string|max:255',
            'penyelenggara' => 'sometimes|required|string|max:255',
            'kategori' => 'sometimes|required|in:Internal,Eksternal',
            'deskripsi' => 'sometimes|required|string',
            'persyaratan' => 'sometimes|required|array',
            'persyaratan.*' => 'required|string',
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

    // Menghapus beasiswa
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