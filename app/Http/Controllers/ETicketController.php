<?php

namespace App\Http\Controllers;

use App\Models\ETicket;
use App\Models\Violation;
use App\Models\Payment;
use App\Services\ETicketService;
use Illuminate\Http\Request;

class ETicketController extends Controller
{
    protected $eTicketService;

    public function __construct(ETicketService $eTicketService)
    {
        $this->eTicketService = $eTicketService;
        $this->middleware('auth');
    }

    /**
     * Display list of e-tickets
     */
    public function index(Request $request)
    {
        $etickets = ETicket::with(['violation', 'payments'])
            ->when($request->status, function($q) use ($request) {
                $q->where('status', $request->status);
            })
            ->when($request->search, function($q) use ($request) {
                $q->where('ticket_number', 'LIKE', "%{$request->search}%")
                  ->orWhere('violator_name', 'LIKE', "%{$request->search}%")
                  ->orWhere('violator_phone', 'LIKE', "%{$request->search}%");
            })
            ->when($request->date_from, function($q) use ($request) {
                $q->whereDate('created_at', '>=', $request->date_from);
            })
            ->when($request->date_to, function($q) use ($request) {
                $q->whereDate('created_at', '<=', $request->date_to);
            })
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return inertia('ETickets/Index', [
            'etickets' => $etickets,
            'statuses' => ['issued', 'delivered', 'paid', 'overdue', 'disputed', 'dismissed']
        ]);
    }

    /**
     * Show e-ticket details
     */
    public function show(ETicket $eticket)
    {
        return inertia('ETickets/Show', [
            'eticket' => $eticket->load(['violation', 'payments'])
        ]);
    }

    /**
     * Update e-ticket status
     */
    public function updateStatus(Request $request, ETicket $eticket)
    {
        // Only PNP Admin or LGU Admin can update status
        if (!in_array(auth()->user()->role, ['pnp_admin', 'lgu_admin'])) {
            abort(403, 'Unauthorized access');
        }

        $validated = $request->validate([
            'status' => 'required|in:issued,delivered,paid,overdue,disputed,dismissed'
        ]);

        $eticket->update($validated);

        return back()->with('success', 'E-ticket status updated');
    }

    /**
     * Resend e-ticket notification
     */
    public function resend(Request $request, ETicket $eticket)
    {
        // Only PNP Admin or LGU Admin can resend
        if (!in_array(auth()->user()->role, ['pnp_admin', 'lgu_admin'])) {
            abort(403, 'Unauthorized access');
        }

        try {
            // TODO: Implement email/SMS sending
            // For now, just update the sent date
            $eticket->update(['sent_date' => now()]);

            return back()->with('success', 'E-ticket sent successfully');
        } catch (\Exception $e) {
            return back()->withErrors(['error' => 'Failed to send e-ticket: ' . $e->getMessage()]);
        }
    }

    /**
     * Generate e-ticket from violation
     */
    public function generateFromViolation(Violation $violation)
    {
        // Check if e-ticket already exists
        if ($violation->eticket) {
            return back()->withErrors(['error' => 'E-ticket already exists for this violation']);
        }

        try {
            $eticket = $this->eTicketService->generateTicket($violation);

            return back()->with('success', 'E-ticket generated successfully');
        } catch (\Exception $e) {
            return back()->withErrors(['error' => 'Failed to generate e-ticket: ' . $e->getMessage()]);
        }
    }

    /**
     * Get e-ticket statistics for dashboard
     */
    public function getStatistics(Request $request)
    {
        $startDate = $request->date_from ?? now()->subMonth();
        $endDate = $request->date_to ?? now();

        $statusBreakdown = ETicket::whereBetween('created_at', [$startDate, $endDate])
            ->selectRaw('status, COUNT(*) as count, SUM(fine_amount) as total_amount')
            ->groupBy('status')
            ->get();

        $totalIssued = ETicket::whereBetween('created_at', [$startDate, $endDate])->count();
        $totalCollectable = ETicket::whereBetween('created_at', [$startDate, $endDate])->sum('fine_amount');
        $totalCollected = Payment::whereBetween('payment_date', [$startDate, $endDate])->sum('amount_paid');

        return response()->json([
            'total_issued' => $totalIssued,
            'total_collectable' => $totalCollectable,
            'total_collected' => $totalCollected,
            'collection_rate' => $totalCollectable > 0 ? ($totalCollected / $totalCollectable) * 100 : 0,
            'status_breakdown' => $statusBreakdown,
        ]);
    }

    /**
     * Mark overdue tickets (can be called by cron job)
     */
    public function checkAndMarkOverdue()
    {
        // Only PNP Admin or system cron job
        if (auth()->user() && !in_array(auth()->user()->role, ['pnp_admin', 'lgu_admin'])) {
            abort(403, 'Unauthorized access');
        }

        $overdueCount = ETicket::where('status', '!=', 'paid')
            ->where('due_date', '<', now()->date)
            ->update(['status' => 'overdue']);

        return response()->json([
            'message' => "{$overdueCount} e-tickets marked as overdue",
            'count' => $overdueCount
        ]);
    }
}