<?php

namespace App\Http\Controllers;

use App\Models\ETicket;
use App\Models\Violation;
use App\Models\Payment;
use App\Services\ETicketService;
use Illuminate\Http\Request;

class ETicketController extends Controller
{
    protected ETicketService $eTicketService;

    // ── FIX: inject the service via constructor ───────────────────────────────
    public function __construct(ETicketService $eTicketService)
    {
        $this->eTicketService = $eTicketService;
    }

    // -------------------------------------------------------------------------
    // LIST
    // -------------------------------------------------------------------------
    public function index(Request $request)
    {
        $etickets = ETicket::with(['violation', 'payments'])
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->when($request->search, fn($q) =>
                $q->where('ticket_number', 'LIKE', "%{$request->search}%")
                  ->orWhere('violator_name', 'LIKE', "%{$request->search}%")
                  ->orWhere('violator_phone', 'LIKE', "%{$request->search}%"))
            ->when($request->date_from, fn($q) => $q->whereDate('created_at', '>=', $request->date_from))
            ->when($request->date_to,   fn($q) => $q->whereDate('created_at', '<=', $request->date_to))
            ->orderByDesc('created_at')
            ->paginate(20);

        return inertia('ETickets/Index', [
            'etickets' => $etickets,
            'statuses' => ['ticketed', 'paid', 'overdue'],
        ]);
    }

    // -------------------------------------------------------------------------
    // SHOW
    // -------------------------------------------------------------------------
public function show(ETicket $eticket)
{
    $eticket->load([
        'violation.officer',
        'violation.violationType',
    ]);

    return inertia('ETickets/Show', [
        'eticket' => $eticket,
    ]);
}

    // -------------------------------------------------------------------------
    // GENERATE FROM VIOLATION  ← the broken one, now fixed
    // -------------------------------------------------------------------------
    public function generateFromViolation(Violation $violation)
    {
        // Role guard: only PNP Admin
        if (auth()->user()->role !== 'pnp_admin') {
            abort(403, 'Only PNP Admins can issue e-tickets.');
        }

        // Status guard: violation must be submitted
        if ($violation->status !== 'submitted') {
            return back()->withErrors(['error' => 'Only submitted violations can be issued an e-ticket.']);
        }

        // Duplicate guard: already has a ticket
        if ($violation->eticket) {
            return back()->withErrors(['error' => 'An e-ticket has already been issued for this violation.']);
        }

        try {
            $eticket = $this->eTicketService->generateTicket($violation);

            return back()->with('success', "E-ticket {$eticket->ticket_number} issued successfully.");

        } catch (\Exception $e) {
            return back()->withErrors(['error' => 'Failed to generate e-ticket: ' . $e->getMessage()]);
        }
    }

    // -------------------------------------------------------------------------
    // UPDATE STATUS
    // -------------------------------------------------------------------------
    public function updateStatus(Request $request, ETicket $eticket)
    {
        if (! in_array(auth()->user()->role, ['pnp_admin', 'lgu_admin'])) {
            abort(403, 'Unauthorized access');
        }

        $validated = $request->validate([
            'status' => 'required|in:ticketed,paid,overdue',
        ]);

        $eticket->update($validated);

        return back()->with('success', 'E-ticket status updated.');
    }

    // -------------------------------------------------------------------------
    // RESEND
    // -------------------------------------------------------------------------
    public function resend(Request $request, ETicket $eticket)
    {
        if (! in_array(auth()->user()->role, ['pnp_admin', 'lgu_admin'])) {
            abort(403, 'Unauthorized access');
        }

        // TODO: wire up email/SMS notification
        $eticket->update(['sent_date' => now()]);

        return back()->with('success', 'E-ticket sent successfully.');
    }

    // -------------------------------------------------------------------------
    // CHECK & MARK OVERDUE  (cron target)
    // -------------------------------------------------------------------------
    public function checkAndMarkOverdue()
    {
        if (auth()->check() && ! in_array(auth()->user()->role, ['pnp_admin', 'lgu_admin'])) {
            abort(403, 'Unauthorized access');
        }

        $overdueCount = ETicket::whereNotIn('status', ['paid'])
            ->whereDate('due_date', '<', now()->toDateString())
            ->update(['status' => 'overdue']);

        return response()->json([
            'message' => "{$overdueCount} e-ticket(s) marked as overdue.",
            'count'   => $overdueCount,
        ]);
    }

    // -------------------------------------------------------------------------
    // STATISTICS  (dashboard)
    // -------------------------------------------------------------------------
    public function getStatistics(Request $request)
    {
        $startDate = $request->date_from ?? now()->subMonth();
        $endDate   = $request->date_to   ?? now();

        $statusBreakdown = ETicket::whereBetween('created_at', [$startDate, $endDate])
            ->selectRaw('status, COUNT(*) as count, SUM(fine_amount) as total_amount')
            ->groupBy('status')
            ->get();

        $totalIssued      = ETicket::whereBetween('created_at', [$startDate, $endDate])->count();
        $totalCollectable = ETicket::whereBetween('created_at', [$startDate, $endDate])->sum('fine_amount');
        $totalCollected   = Payment::whereBetween('payment_date', [$startDate, $endDate])->sum('amount_paid');

        return response()->json([
            'total_issued'      => $totalIssued,
            'total_collectable' => $totalCollectable,
            'total_collected'   => $totalCollected,
            'collection_rate'   => $totalCollectable > 0
                ? round(($totalCollected / $totalCollectable) * 100, 2)
                : 0,
            'status_breakdown'  => $statusBreakdown,
        ]);
    }
}