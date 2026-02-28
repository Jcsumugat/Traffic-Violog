<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ViolationController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\ETicketController;
use App\Http\Controllers\OfficerController;
use App\Http\Controllers\ViolationTypeController;
use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// ============================================================================
// GUEST ROUTES (No authentication required)
// ============================================================================

Route::get('/', function () {
    return auth()->check() ? redirect('/dashboard') : redirect('/login');
});

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'loginPage'])->name('login');
    Route::post('/login', [AuthController::class, 'login']);
    
    Route::get('/register', [AuthController::class, 'registerPage'])->name('register');
    Route::post('/register', [AuthController::class, 'register']);
});

// ============================================================================
// AUTHENTICATED ROUTES
// ============================================================================

Route::middleware('auth')->group(function () {
    
    // Logout
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

    // ========================================================================
    // DASHBOARD ROUTES
    // ========================================================================
    
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/dashboard/pnp', [DashboardController::class, 'pnpDashboard'])->name('dashboard.pnp');
    Route::get('/dashboard/lgu', [DashboardController::class, 'lguDashboard'])->name('dashboard.lgu');

    // ========================================================================
    // VIOLATION ROUTES
    // ========================================================================
    
    Route::resource('violations', ViolationController::class);

    // ========================================================================
    // PAYMENT ROUTES (LGU Admin only)
    // ========================================================================
    
    Route::resource('payments', PaymentController::class);
    Route::post('/payments/{payment}/generate-receipt', [PaymentController::class, 'generateReceipt'])->name('payments.receipt');
    Route::get('/payments/statistics/data', [PaymentController::class, 'getStatistics'])->name('payments.statistics');

    // ========================================================================
    // E-TICKET ROUTES (Admin only)
    // ========================================================================
    
    Route::resource('etickets', ETicketController::class)->only(['index', 'show']);
    Route::post('/etickets/{eticket}/update-status', [ETicketController::class, 'updateStatus'])->name('etickets.updateStatus');
    Route::post('/etickets/{eticket}/resend', [ETicketController::class, 'resend'])->name('etickets.resend');
    Route::post('/violations/{violation}/generate-eticket', [ETicketController::class, 'generateFromViolation'])->name('etickets.generateFromViolation');
    Route::get('/etickets/statistics/data', [ETicketController::class, 'getStatistics'])->name('etickets.statistics');
    Route::post('/etickets/check-overdue', [ETicketController::class, 'checkAndMarkOverdue'])->name('etickets.checkOverdue');

    // ========================================================================
    // OFFICER ROUTES (Admin only)
    // ========================================================================
    
    Route::resource('officers', OfficerController::class);
    Route::post('/officers/{officer}/reset-password', [OfficerController::class, 'resetPassword'])->name('officers.resetPassword');
    Route::post('/officers/{officer}/toggle-active', [OfficerController::class, 'toggleActive'])->name('officers.toggleActive');
    Route::get('/officers/{officer}/statistics', [OfficerController::class, 'getStatistics'])->name('officers.statistics');

    // ========================================================================
    // VIOLATION TYPE ROUTES (PNP Admin only)
    // ========================================================================
    
    Route::resource('violation-types', ViolationTypeController::class);
    Route::post('/violation-types/{violationType}/toggle-active', [ViolationTypeController::class, 'toggleActive'])->name('violation-types.toggleActive');
    Route::get('/violation-types/active/list', [ViolationTypeController::class, 'getActive'])->name('violation-types.getActive');
    Route::get('/violation-types/statistics/data', [ViolationTypeController::class, 'getStatistics'])->name('violation-types.statistics');

    // ========================================================================
    // PROFILE ROUTES
    // ========================================================================
    
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

// ============================================================================
// FALLBACK ROUTE
// ============================================================================

Route::fallback(function () {
    return response()->view('errors.404', [], 404);
});