
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('profiles', function (Blueprint $table) {
            $table->dropColumn('golongan_ukt');
            $table->string('provinsi')->nullable();
            $table->string('kabupaten_kota')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('profiles', function (Blueprint $table) {
            $table->string('golongan_ukt')->nullable();
            $table->dropColumn(['provinsi', 'kabupaten_kota']);
        });
    }
};