<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ViolationController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\ETicketController;
use App\Http\Controllers\OfficerController;
use App\Http\Controllers\ViolationTypeController;
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;

// ============================================================================
// GUEST ROUTES
// ============================================================================

Route::get('/', function () {
    return auth()->check() ? redirect('/dashboard') : redirect('/login');
});

Route::middleware('guest')->group(function () {
    // ── Admin Login
    Route::get('/login',         [AuthController::class, 'loginPage'])->name('login');
    Route::post('/login',        [AuthController::class, 'login']);

    // ── PNP Officer Login
    Route::get('/officer/login', [AuthController::class, 'officerLoginPage'])->name('login.officer');
    Route::post('/officer/login', [AuthController::class, 'login']);

    // ── LGU Treasurer Login
    Route::get('/lgu/login',     [AuthController::class, 'lguLoginPage'])->name('login.lgu');
    Route::post('/lgu/login',    [AuthController::class, 'login']);

    // ── PNP Registration
    Route::get('/register',      [AuthController::class, 'registerPage'])->name('register');
    Route::post('/register',     [AuthController::class, 'register']);

    // ── LGU Registration
    Route::get('/lgu/register',  [AuthController::class, 'lguRegisterPage'])->name('register.lgu');
    Route::post('/lgu/register', [AuthController::class, 'lguRegister']);
});

// ============================================================================
// AUTHENTICATED ROUTES
// ============================================================================

Route::middleware('auth')->group(function () {

    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

    // ========================================================================
    // DASHBOARD
    // ========================================================================

    Route::get('/dashboard',     [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/dashboard/pnp', [DashboardController::class, 'pnpDashboardPage'])->name('dashboard.pnp');
    Route::get('/dashboard/lgu', [DashboardController::class, 'lguDashboardPage'])->name('dashboard.lgu');

    // ========================================================================
    // VIOLATIONS
    // !! Specific action routes MUST come BEFORE Route::resource() !!
    // Route::resource registers {violation} wildcard which swallows
    // any POST to violations/{id}/anything if declared after it.
    // ========================================================================

    Route::post(
        '/violations/{violation}/submit',
        [ViolationController::class, 'submit']
    )->name('violations.submit');

    Route::post(
        '/violations/{violation}/generate-eticket',
        [ETicketController::class, 'generateFromViolation']
    )->name('etickets.generateFromViolation');

    Route::resource('violations', ViolationController::class);

    // ========================================================================
    // PAYMENTS
    // !! Static routes BEFORE resource !!
    // ========================================================================

    Route::get(
        '/payments/statistics',
        [PaymentController::class, 'getStatistics']
    )->name('payments.statistics');

    Route::resource('payments', PaymentController::class);

    Route::post(
        '/payments/{payment}/generate-receipt',
        [PaymentController::class, 'generateReceipt']
    )->name('payments.receipt');

    // ========================================================================
    // E-TICKETS
    // !! Static routes BEFORE resource !!
    // ========================================================================

    Route::get(
        '/etickets/statistics',
        [ETicketController::class, 'getStatistics']
    )->name('etickets.statistics');

    Route::post(
        '/etickets/check-overdue',
        [ETicketController::class, 'checkAndMarkOverdue']
    )->name('etickets.checkOverdue');

    Route::resource('etickets', ETicketController::class)->only(['index', 'show']);

    Route::post(
        '/etickets/{eticket}/update-status',
        [ETicketController::class, 'updateStatus']
    )->name('etickets.updateStatus');
    Route::post(
        '/etickets/{eticket}/resend',
        [ETicketController::class, 'resend']
    )->name('etickets.resend');

    // ========================================================================
    // OFFICERS
    // !! Static routes BEFORE resource !!
    // ========================================================================

    Route::get(
        '/officers/{officer}/statistics',
        [OfficerController::class, 'getStatistics']
    )->name('officers.statistics');
    Route::post(
        '/officers/{officer}/reset-password',
        [OfficerController::class, 'resetPassword']
    )->name('officers.resetPassword');
    Route::post(
        '/officers/{officer}/toggle-active',
        [OfficerController::class, 'toggleActive']
    )->name('officers.toggleActive');

    Route::resource('officers', OfficerController::class);

    // ========================================================================
    // VIOLATION TYPES
    // !! Static routes BEFORE resource !!
    // ========================================================================

    Route::get(
        '/violation-types/active',
        [ViolationTypeController::class, 'getActive']
    )->name('violation-types.getActive');
    Route::get(
        '/violation-types/statistics',
        [ViolationTypeController::class, 'getStatistics']
    )->name('violation-types.statistics');

    Route::resource('violation-types', ViolationTypeController::class);

    Route::post(
        '/violation-types/{violationType}/toggle-active',
        [ViolationTypeController::class, 'toggleActive']
    )->name('violation-types.toggleActive');

    // ========================================================================
    // PROFILE
    // ========================================================================

    Route::get('/profile',    [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile',  [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

// ============================================================================
// FALLBACK
// ============================================================================

Route::fallback(function () {
    return redirect('/login');
});
