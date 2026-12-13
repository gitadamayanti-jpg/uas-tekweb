<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateBeasiswaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            // Informasi beasiswa
            'nama' => 'sometimes|required|string|max:255',
            'penyelenggara' => 'sometimes|required|string|max:255',
            'kategori_id' => 'sometimes|required|exists:kategoris,id',
            'deskripsi' => 'sometimes|required|string',
            'tanggal_mulai' => 'sometimes|nullable|date',

            // Persyaratan
            'persyaratan' => 'sometimes|required|array|min:1',
            'persyaratan.*.deskripsi' => 'required|string',

            // Kriteria format lama (kompatibilitas)
            'kriteria' => 'sometimes|nullable|array',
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

            // Manfaat
            'manfaat' => 'sometimes|required|array|min:1',
            'manfaat.*.deskripsi' => 'required|string',

            // Dokumen
            'dokumen' => 'sometimes|required|array',
            'dokumen.*' => 'required|string',

            // Pendaftaran
            'deadline' => 'nullable|date',
            'link_pendaftaran' => 'nullable|url|max:255',
        ];
    }
}