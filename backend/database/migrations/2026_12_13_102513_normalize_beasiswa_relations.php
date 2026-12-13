<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Tabel kategori
        Schema::create('kategoris', function (Blueprint $table) {
            $table->id();
            $table->string('nama_kategori')->unique();
            $table->timestamps();
        });

        // 2. Tabel persyaratan
        Schema::create('persyaratans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('beasiswa_id')
                ->constrained('beasiswas')
                ->cascadeOnDelete();
            $table->text('deskripsi');
            $table->unsignedInteger('urutan')->default(0);
            $table->timestamps();
        });

        // 3. Tabel manfaat
        Schema::create('manfaats', function (Blueprint $table) {
            $table->id();
            $table->foreignId('beasiswa_id')
                ->constrained('beasiswas')
                ->cascadeOnDelete();
            $table->text('deskripsi');
            $table->unsignedInteger('urutan')->default(0);
            $table->timestamps();
        });

        // 4. Tambahkan foreign key kategori pada beasiswas
        Schema::table('beasiswas', function (Blueprint $table) {
            $table->foreignId('kategori_id')
                ->nullable()
                ->constrained('kategoris')
                ->nullOnDelete();
        });

        // Mengubah JSON lama menjadi array PHP
        $decodeList = function ($value): array {
            if (is_array($value)) {
                return $value;
            }

            $decoded = json_decode($value ?? '[]', true);

            return is_array($decoded) ? $decoded : [];
        };

        // 5. Memindahkan kategori dan data relasi lama
        DB::table('beasiswas')
            ->orderBy('id')
            ->chunk(100, function ($beasiswas) use ($decodeList) {
                foreach ($beasiswas as $beasiswa) {
                    // Simpan kategori jika belum tersedia
                    DB::table('kategoris')->insertOrIgnore([
                        'nama_kategori' => $beasiswa->kategori,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);

                    // Ambil ID kategori
                    $kategori = DB::table('kategoris')
                        ->where('nama_kategori', $beasiswa->kategori)
                        ->first();

                    // Hubungkan beasiswa dengan kategori
                    DB::table('beasiswas')
                        ->where('id', $beasiswa->id)
                        ->update([
                            'kategori_id' => $kategori->id,
                        ]);

                    // Pindahkan persyaratan
                    $persyaratan = $decodeList($beasiswa->persyaratan);

                    foreach ($persyaratan as $index => $deskripsi) {
                        if (!is_string($deskripsi) || trim($deskripsi) === '') {
                            continue;
                        }

                        DB::table('persyaratans')->insert([
                            'beasiswa_id' => $beasiswa->id,
                            'deskripsi' => $deskripsi,
                            'urutan' => $index,
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);
                    }

                    // Pindahkan manfaat
                    $manfaat = $decodeList($beasiswa->manfaat);

                    foreach ($manfaat as $index => $deskripsi) {
                        if (!is_string($deskripsi) || trim($deskripsi) === '') {
                            continue;
                        }

                        DB::table('manfaats')->insert([
                            'beasiswa_id' => $beasiswa->id,
                            'deskripsi' => $deskripsi,
                            'urutan' => $index,
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);
                    }
                }
            });
    }

    public function down(): void
    {
        Schema::table('beasiswas', function (Blueprint $table) {
            $table->dropConstrainedForeignId('kategori_id');
        });

        Schema::dropIfExists('manfaats');
        Schema::dropIfExists('persyaratans');
        Schema::dropIfExists('kategoris');
    }
};
