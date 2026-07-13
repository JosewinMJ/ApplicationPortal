<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ApplicationController;
use App\Http\Controllers\QuestionController;

Route::post('/submit', [ApplicationController::class, 'store']);
Route::post('/submit-question', [QuestionController::class, 'store']);
