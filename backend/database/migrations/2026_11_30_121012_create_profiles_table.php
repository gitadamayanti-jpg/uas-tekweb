<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('profiles', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')
                ->unique()
                ->constrained()
                ->cascadeOnDelete();

            $table->string('nim')->unique();
            $table->string('fakultas');
            $table->string('program_studi');
            $table->integer('semester');
            $table->decimal('ipk', 3, 2)->nullable();

            $table->json('prestasi')->nullable();
            $table->json('pengalaman_organisasi')->nullable();
            $table->json('minat')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('profiles');
    }
};