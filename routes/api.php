<?php

use App\Http\Controllers\Api\AdminProjectController;
use App\Http\Controllers\Api\AdminSkillController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PortfolioController;
use App\Http\Controllers\ContactController;
use Illuminate\Support\Facades\Route;

Route::prefix('portfolio')->name('portfolio.')->group(function () {
    Route::get('/profile', [PortfolioController::class, 'profile'])->name('profile');
    Route::get('/skills', [PortfolioController::class, 'skills'])->name('skills');
    Route::get('/projects', [PortfolioController::class, 'projects'])->name('projects.index');
    Route::get('/projects/{slug}', [PortfolioController::class, 'projectDetail'])->name('projects.show');
    Route::get('/experiences', [PortfolioController::class, 'experiences'])->name('experiences');
    Route::get('/certificates', [PortfolioController::class, 'certificates'])->name('certificates');
    Route::post('/messages', [PortfolioController::class, 'storeMessage'])->middleware('throttle:5,1');
});

Route::post('/contacts', [ContactController::class, 'store'])->middleware('throttle:5,1'); // maks 5 pesan/menit
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/admin/projects', [AdminProjectController::class, 'index']);
    Route::post('/admin/projects', [AdminProjectController::class, 'store']);
    Route::get('/admin/projects/{project}', [AdminProjectController::class, 'show']);
    Route::put('/admin/projects/{project}', [AdminProjectController::class, 'update']);
    Route::patch('/admin/projects/{project}', [AdminProjectController::class, 'update']);
    Route::delete('/admin/projects/{project}', [AdminProjectController::class, 'destroy']);

    Route::get('/admin/skills', [AdminSkillController::class, 'index']);
    Route::post('/admin/skills', [AdminSkillController::class, 'store']);
    Route::put('/admin/skills/{skill}', [AdminSkillController::class, 'update']);
    Route::patch('/admin/skills/{skill}', [AdminSkillController::class, 'update']);
    Route::delete('/admin/skills/{skill}', [AdminSkillController::class, 'destroy']);
});
