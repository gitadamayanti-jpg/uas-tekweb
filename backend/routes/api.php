<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\BeasiswaController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\EligibilityController;
use App\Http\Controllers\Api\RecommendationController;

// Beasiswa: bisa dilihat semua pengguna
Route::get('/beasiswa', [BeasiswaController::class, 'index']);
Route::get('/beasiswa/{beasiswa}', [BeasiswaController::class, 'show']);

// Registrasi dan login
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Akses khusus pengguna yang sudah login
Route::middleware('auth:sanctum')->group(function () {

    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    Route::post('/logout', [AuthController::class, 'logout']);

    // CRUD beasiswa khusus Admin
    Route::middleware('role:admin')->group(function () {
        Route::post('/beasiswa', [BeasiswaController::class, 'store']);
        Route::put('/beasiswa/{beasiswa}', [BeasiswaController::class, 'update']);
        Route::delete('/beasiswa/{beasiswa}', [BeasiswaController::class, 'destroy']);
    });

    // student-only features
    Route::middleware('role:mahasiswa')->group(function () {
    Route::apiResource('profiles', ProfileController::class);

    Route::get('/eligibility', [EligibilityController::class, 'index']);

    Route::get('/recommendation', [RecommendationController::class, 'index']);
    
});
});