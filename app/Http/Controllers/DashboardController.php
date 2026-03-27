<?php

namespace App\Http\Controllers;

use App\Models\Violation;
use App\Models\ETicket;
use App\Models\Payment;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index()
    {
        $officer = auth()->user();

        if ($officer->role === 'pnp_admin') {
            return $this->pnpDashboard();
        } elseif ($officer->role === 'lgu_admin') {
            return $this->lguDashboard();
        } else {
            return $this->officerDashboard();
        }
    }

    // PNP Admin Dashboard
    private function pnpDashboard()
    {
        $startDate = request('start_date', now()->subMonth());
        $endDate   = request('end_date', now());

        $totalViolations = Violation::whereBetween('violation_date', [$startDate, $endDate])->count();

        $violationsByType = Violation::whereBetween('violation_date', [$startDate, $endDate])
            ->selectRaw('vehicle_type, COUNT(*) as count')
            ->groupBy('vehicle_type')
            ->get()
            ->map(fn($item) => [
                'vehicle_type' => ucfirst($item->vehicle_type),
                'count'        => $item->count,
            ]);

        $dailyTrends = Violation::whereBetween('violation_date', [$startDate, $endDate])
            ->selectRaw('DATE(violation_date) as date, COUNT(*) as count')
            ->groupByRaw('DATE(violation_date)')
            ->orderBy('date')
            ->get()
            ->map(fn($item) => [
                'date'  => $item->date,
                'count' => $item->count,
            ]);

        $topOfficers = \App\Models\Officer::withCount(['violations' => function ($q) use ($startDate, $endDate) {
            $q->whereBetween('violation_date', [$startDate, $endDate]);
        }])
            ->where('role', 'officer')
            ->orderByDesc('violations_count')
            ->take(5)
            ->get()
            ->map(fn($officer) => [
                'name'             => "{$officer->first_name} {$officer->last_name}",
                'violations_count' => $officer->violations_count,
            ]);

        return inertia('Dashboard/PNPDashboard', [
            'totalViolations' => $totalViolations,
            'violationsByType' => $violationsByType,
            'dailyTrends'     => $dailyTrends,
            'topOfficers'     => $topOfficers,
        ]);
    }

    // LGU Admin Dashboard
    private function lguDashboard()
    {
        $startDate = request('start_date', now()->subMonth());
        $endDate   = request('end_date', now());

        $totalCollected = Payment::whereBetween('payment_date', [$startDate, $endDate])
            ->sum('amount_paid');

        $paymentStatus = ETicket::whereBetween('created_at', [$startDate, $endDate])
            ->selectRaw('status, COUNT(*) as count, SUM(fine_amount) as total_amount')
            ->groupBy('status')
            ->get()
            ->map(fn($item) => [
                'status'       => $item->status,
                'count'        => $item->count,
                'total_amount' => $item->total_amount,
            ]);

        $overdueTickets = ETicket::where('status', '!=', 'paid')
            ->where('due_date', '<', now())
            ->count();

        $dailyPayments = Payment::whereBetween('payment_date', [$startDate, $endDate])
            ->selectRaw('DATE(payment_date) as date, SUM(amount_paid) as amount')
            ->groupByRaw('DATE(payment_date)')
            ->orderBy('date')
            ->get()
            ->map(fn($item) => [
                'date'   => $item->date,
                'amount' => $item->amount,
            ]);

        return inertia('Dashboard/LGUDashboard', [
            'totalCollected' => $totalCollected,
            'paymentStatus'  => $paymentStatus,
            'overdueTickets' => $overdueTickets,
            'dailyPayments'  => $dailyPayments,
        ]);
    }

    // Officer Dashboard
    private function officerDashboard()
    {
        $officer      = auth()->user();
        $myViolations = $officer->violations()->count();

        return inertia('Dashboard/AdminDashboard', [  // matches AdminDashboard.jsx
            'myViolations' => $myViolations,
        ]);
    }

    // Public routes (called directly from web.php if needed)
    public function pnpDashboardPage()
    {
        return $this->pnpDashboard();
    }

    public function lguDashboardPage()
    {
        return $this->lguDashboard();
    }
}
