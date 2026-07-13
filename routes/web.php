<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ApplicationController;
use App\Http\Controllers\AdminController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;


Route::get('/', function () {
    return view('home');
})->name('home');

Route::post('/questions', [\App\Http\Controllers\QuestionController::class, 'store'])->name('questions.store');

Route::middleware(['auth', 'throttle:10,1'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/apply', function () {
        return view('apply');
    })->name('apply');
    Route::post('/applications', [ApplicationController::class, 'store'])->name('applications.store');
    Route::post('/user-profile', [\App\Http\Controllers\UserProfileController::class, 'update'])->name('user-profile.update');
    Route::post('/documents/upload', [DashboardController::class, 'uploadDocument'])->name('documents.upload');
    Route::post('/admin-queries/respond', [DashboardController::class, 'respondToQuery'])->name('queries.respond');
    Route::post('/applications/withdraw', [ApplicationController::class, 'withdraw'])->name('applications.withdraw');
});

// Auth specific throttles
// Handled in auth.php

Route::middleware(['admin'])->prefix('admin')->group(function () {
    Route::get('/', [AdminController::class, 'dashboard'])->name('admin.dashboard');
    Route::get('/applicants', [AdminController::class, 'applicants'])->name('admin.applicants');
    Route::get('/questions', [AdminController::class, 'questions'])->name('admin.questions');
    Route::post('/questions/update', [AdminController::class, 'updateQuestion'])->name('admin.questions.update');
    Route::get('/interviews', [AdminController::class, 'interviews'])->name('admin.interviews');
    Route::post('/interviews/update-status', [AdminController::class, 'updateInterviewStatus'])->name('admin.interviews.update-status');
    Route::get('/analytics', [AdminController::class, 'analytics'])->name('admin.analytics');
    Route::post('/applications/update-status', [AdminController::class, 'updateStatus'])->name('admin.applications.update-status');
    Route::post('/applications/save-notes', [AdminController::class, 'saveNotes'])->name('admin.applications.save-notes');
    Route::post('/doc-requests', [AdminController::class, 'storeDocRequest'])->name('admin.doc-requests.store');
    Route::post('/doc-requests/update-status', [AdminController::class, 'updateDocStatus'])->name('admin.doc-requests.update-status');
    Route::post('/admin-queries', [AdminController::class, 'storeAdminQuery'])->name('admin.queries.store');
    Route::post('/interviews/store', [AdminController::class, 'storeInterview'])->name('admin.interviews.store');
    Route::get('/export/applicants', [AdminController::class, 'exportApplicants'])->name('admin.export.applicants');
    Route::get('/export/applicant/{id}', [AdminController::class, 'exportApplicantPdf'])->name('admin.export.applicant');
    // Admin user management (only accessible to admins; creation restricted in controller to super-admin)
    Route::get('/users', [AdminController::class, 'users'])->name('admin.users');
    Route::get('/users/create', [AdminController::class, 'createUser'])->name('admin.users.create');
    Route::post('/users', [AdminController::class, 'storeUser'])->name('admin.users.store');
    Route::get('/users/{id}/edit', [AdminController::class, 'editUser'])->name('admin.users.edit');
    Route::post('/users/{id}/update', [AdminController::class, 'updateUser'])->name('admin.users.update');
    Route::post('/users/{id}/delete', [AdminController::class, 'deleteUser'])->name('admin.users.delete');
});

require __DIR__.'/auth.php';
