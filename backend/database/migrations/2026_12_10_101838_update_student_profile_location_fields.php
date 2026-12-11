<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Hapus golongan_ukt jika masih tersedia.
        if (Schema::hasColumn('profiles', 'golongan_ukt')) {
            Schema::table('profiles', function (Blueprint $table) {
                $table->dropColumn('golongan_ukt');
            });
        }

        // Sesuaikan nama kolom UKT tanpa menghilangkan datanya.
        if (
            Schema::hasColumn('profiles', 'ukt') &&
            !Schema::hasColumn('profiles', 'nominal_ukt')
        ) {
            Schema::table('profiles', function (Blueprint $table) {
                $table->renameColumn('ukt', 'nominal_ukt');
            });
        }

        // Pastikan nominal_ukt tersedia.
        if (!Schema::hasColumn('profiles', 'nominal_ukt')) {
            Schema::table('profiles', function (Blueprint $table) {
                $table->decimal('nominal_ukt', 12, 2)->nullable();
            });
        }

        // Tambahkan kolom lokasi hanya jika belum tersedia.
        if (!Schema::hasColumn('profiles', 'provinsi')) {
            Schema::table('profiles', function (Blueprint $table) {
                $table->string('provinsi')->nullable();
            });
        }

        if (!Schema::hasColumn('profiles', 'kabupaten_kota')) {
            Schema::table('profiles', function (Blueprint $table) {
                $table->string('kabupaten_kota')->nullable();
            });
        }
    }

    public function down(): void
    {
        // Tidak menghapus nominal_ukt agar data UKT tetap aman.
        Schema::table('profiles', function (Blueprint $table) {
            $columns = [];

            if (Schema::hasColumn('profiles', 'provinsi')) {
                $columns[] = 'provinsi';
            }

            if (Schema::hasColumn('profiles', 'kabupaten_kota')) {
                $columns[] = 'kabupaten_kota';
            }

            if (!empty($columns)) {
                $table->dropColumn($columns);
            }
        });
    }
};