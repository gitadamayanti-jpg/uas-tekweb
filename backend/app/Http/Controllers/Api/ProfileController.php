<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Profile;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProfileController extends Controller
{
    // Menampilkan profil milik mahasiswa yang login
    public function index(Request $request)
    {
        $profiles = Profile::with('user')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Data profil berhasil ditampilkan',
            'data' => $profiles
        ], 200);
    }

    // Membuat profil mahasiswa
    public function store(Request $request)
    {
        $userId = $request->user()->id;

        if (Profile::where('user_id', $userId)->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Kamu sudah memiliki profil'
            ], 409);
        }

        $validated = $request->validate([
            'nim' => 'required|string|max:30|unique:profiles,nim',
            'fakultas' => 'required|string|max:255',
            'program_studi' => 'required|string|max:255',
            'semester' => 'required|integer|min:1|max:14',
            'ipk' => 'nullable|numeric|min:0|max:4',
            'ukt' => 'nullable|integer|min:0|max:100000000',
            'prestasi' => 'nullable|array',
            'prestasi.*' => 'string',
            'pengalaman_organisasi' => 'nullable|array',
            'pengalaman_organisasi.*' => 'string',
            'minat' => 'nullable|array',
            'minat.*' => 'string',
        ]);

        $profile = Profile::create([
            ...$validated,
            'user_id' => $userId,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Profil mahasiswa berhasil ditambahkan',
            'data' => $profile
        ], 201);
    }

    // Menampilkan detail profil milik sendiri
    public function show(Request $request, string $id)
    {
        $profile = Profile::with('user')
            ->where('user_id', $request->user()->id)
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'message' => 'Detail profil berhasil ditampilkan',
            'data' => $profile
        ], 200);
    }

    // Memperbarui profil milik sendiri
    public function update(Request $request, string $id)
    {
        $profile = Profile::where('user_id', $request->user()->id)
            ->findOrFail($id);

        $validated = $request->validate([
            'nim' => [
                'sometimes',
                'required',
                'string',
                'max:30',
                Rule::unique('profiles', 'nim')->ignore($profile->id),
            ],
            'fakultas' => 'sometimes|required|string|max:255',
            'program_studi' => 'sometimes|required|string|max:255',
            'semester' => 'sometimes|required|integer|min:1|max:14',
            'ipk' => 'nullable|numeric|min:0|max:4',
            'ukt' => 'sometimes|nullable|integer|min:0|max:100000000',
            'prestasi' => 'nullable|array',
            'prestasi.*' => 'string',
            'pengalaman_organisasi' => 'nullable|array',
            'pengalaman_organisasi.*' => 'string',
            'minat' => 'nullable|array',
            'minat.*' => 'string',
        ]);

        $profile->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Profil mahasiswa berhasil diperbarui',
            'data' => $profile
        ], 200);
    }

    // Menghapus profil milik sendiri
    public function destroy(Request $request, string $id)
    {
        $profile = Profile::where('user_id', $request->user()->id)
            ->findOrFail($id);

        $profile->delete();

        return response()->json([
            'success' => true,
            'message' => 'Profil mahasiswa berhasil dihapus'
        ], 200);
    }
}