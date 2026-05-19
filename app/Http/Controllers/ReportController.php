<?php

namespace App\Http\Controllers;

use App\Models\Eticket;
use App\Models\Payment;
use App\Models\Violation;
use App\Models\ViolationType;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    // ── Shared data builder ───────────────────────────────────────────────────
    private function sharedData(): array
    {
        return [
            'stats' => [
                'total_violations' => Violation::count(),
                'total_etickets'   => Eticket::count(),
                'total_collected'  => (float) (Payment::sum('amount_paid') ?? 0),
                'overdue_count'    => Eticket::where('status', 'overdue')->count(),
                'pending_count'    => Eticket::whereIn('status', ['issued', 'delivered'])->count(),
                'paid_count'       => Eticket::where('status', 'paid')->count(),
            ],

            'byStatus' => Violation::selectRaw('status, COUNT(*) as total')
                ->groupBy('status')
                ->pluck('total', 'status')
                ->toArray(),

            'byType' => ViolationType::withCount('violations')
                ->orderByDesc('violations_count')
                ->limit(6)
                ->get(['id', 'name', 'code', 'base_fine', 'violations_count']),

            'topOffenders' => Violation::selectRaw(
                    'violator_name,
                     COUNT(*) as offense_count,
                     MAX(violation_date) as last_offense,
                     MAX(vehicle_plate) as vehicle_plate'
                )
                ->groupBy('violator_name')
                ->orderByDesc('offense_count')
                ->limit(5)
                ->get(),

            'violationTypes' => ViolationType::where('is_active', 1)->get(['id', 'name', 'code']),
        ];
    }

    // ── Filterable query builder ──────────────────────────────────────────────
    private function filteredQuery(Request $request)
    {
        return Violation::with(['violationType', 'officer', 'eticket'])
            ->when($request->search, fn($q) =>
                $q->where('violator_name', 'like', "%{$request->search}%")
                  ->orWhere('vehicle_plate', 'like', "%{$request->search}%"))
            ->when($request->status,
                fn($q) => $q->where('status', $request->status))
            ->when($request->violation_type_id,
                fn($q) => $q->where('violation_type_id', $request->violation_type_id))
            ->when($request->eticket_status,
                fn($q) => $q->whereHas('eticket',
                    fn($eq) => $eq->where('status', $request->eticket_status)))
            ->when($request->date_from,
                fn($q) => $q->whereDate('violation_date', '>=', $request->date_from))
            ->when($request->date_to,
                fn($q) => $q->whereDate('violation_date', '<=', $request->date_to))
            ->latest();
    }

    // ── Reports index ─────────────────────────────────────────────────────────
    public function index(Request $request)
    {
        if (auth()->user()->role !== 'pnp_admin') {
            abort(403, 'Access denied.');
        }

        $perPage = in_array((int) $request->per_page, [10, 25, 50, 100])
            ? (int) $request->per_page
            : 10;

        $violations = $this->filteredQuery($request)
            ->paginate($perPage, ['*'], 'page')
            ->withQueryString();

        return inertia('Reports/Index', array_merge($this->sharedData(), [
            'violations' => $violations,
            'filters'    => $request->only([
                'search', 'status', 'violation_type_id',
                'eticket_status', 'date_from', 'date_to', 'per_page',
            ]),
        ]));
    }

    // ── Print view ────────────────────────────────────────────────────────────
    public function print(Request $request)
    {
        if (auth()->user()->role !== 'pnp_admin') {
            abort(403, 'Access denied.');
        }

        // Print fetches ALL matching records (no pagination cap) up to 500
        // to avoid memory issues; increase if needed
        $violations = $this->filteredQuery($request)
            ->paginate(500, ['*'], 'page')
            ->withQueryString();

        return inertia('Reports/Print', array_merge($this->sharedData(), [
            'violations'  => $violations,
            'filters'     => $request->only([
                'search', 'status', 'violation_type_id',
                'eticket_status', 'date_from', 'date_to',
            ]),
            'generatedAt' => now()->toISOString(),
        ]));
    }
}