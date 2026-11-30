<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('beasiswas', function (Blueprint $table) {
            $table->id();
            $table->string('nama');
            $table->string('penyelenggara');
            $table->enum('kategori', ['Internal', 'Eksternal']);
            $table->text('deskripsi');
            $table->json('persyaratan');
            $table->json('manfaat');
            $table->json('dokumen');
            $table->date('deadline')->nullable();
            $table->string('link_pendaftaran')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('beasiswas');
    }
};