<?php

use App\Http\Controllers\DashboardController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Home');
});

Route::post('/questions', [\App\Http\Controllers\QuestionController::class, 'store'])->name('questions.store');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/apply', function () {
        return Inertia::render('ApplicationPortal');
    })->name('apply');
    Route::post('/applications', [ApplicationController::class, 'store'])->name('applications.store');
});

Route::middleware(['auth', 'admin'])->prefix('admin')->group(function () {
    Route::get('/', [AdminController::class, 'dashboard'])->name('admin.dashboard');
    Route::get('/applicants', [AdminController::class, 'applicants'])->name('admin.applicants');
    Route::get('/questions', [AdminController::class, 'questions'])->name('admin.questions');
    Route::post('/questions/update', [AdminController::class, 'updateQuestion'])->name('admin.questions.update');
    Route::get('/interviews', [AdminController::class, 'interviews'])->name('admin.interviews');
    Route::post('/interviews/update-status', [AdminController::class, 'updateInterviewStatus'])->name('admin.interviews.update-status');
    Route::get('/analytics', [AdminController::class, 'analytics'])->name('admin.analytics');
});

require __DIR__.'/auth.php';
