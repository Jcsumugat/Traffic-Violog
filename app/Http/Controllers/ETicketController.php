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

    /**
     * Inject the ETicketService via constructor.
     */
    public function __construct(ETicketService $eTicketService)
    {
        $this->eTicketService = $eTicketService;
    }

    /**
     * Display list of e-tickets
     */
    public function index(Request $request)
    {
        $etickets = ETicket::with(['violation.violationType', 'violation.officer', 'payments'])
            ->when($request->status, function ($q) use ($request) {
                $q->where('status', $request->status);
            })
            ->when($request->search, function ($q) use ($request) {
                $q->where('ticket_number', 'LIKE', "%{$request->search}%")
                    ->orWhere('violator_name', 'LIKE', "%{$request->search}%")
                    ->orWhere('violator_phone', 'LIKE', "%{$request->search}%");
            })
            ->when($request->date_from, function ($q) use ($request) {
                $q->whereDate('created_at', '>=', $request->date_from);
            })
            ->when($request->date_to, function ($q) use ($request) {
                $q->whereDate('created_at', '<=', $request->date_to);
            })
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return inertia('ETickets/Index', [
            'etickets' => $etickets,
            'statuses' => ['issued', 'delivered', 'paid', 'overdue', 'disputed', 'dismissed'],
        ]);
    }

    /**
     * Show e-ticket details
     */
    public function show(ETicket $eticket)
    {
        return inertia('ETickets/Show', [
           'eticket' => $eticket->load(['violation.violationType', 'violation.officer', 'payments']),
        ]);
    }

    /**
     * Update e-ticket status
     */
    public function updateStatus(Request $request, ETicket $eticket)
    {
        if (!in_array(auth()->user()->role, ['pnp_admin', 'lgu_admin'])) {
            abort(403, 'Unauthorized access');
        }

        $validated = $request->validate([
            'status' => 'required|in:issued,delivered,paid,overdue,disputed,dismissed',
        ]);

        $eticket->update($validated);

        return back()->with('success', 'E-ticket status updated');
    }

    /**
     * Send (or resend) e-ticket notice to violator
     */
    public function resend(Request $request, ETicket $eticket)
    {
        if (!in_array(auth()->user()->role, ['pnp_admin', 'lgu_admin'])) {
            abort(403, 'Unauthorized access');
        }

        $validated = $request->validate([
            'sent_via' => 'required|in:email,sms,manual',
        ]);

        try {
            // Send the mail (logs to storage/logs when MAIL_MAILER=log)
            if ($validated['sent_via'] === 'email' && $eticket->violator_email) {
                \Mail::to($eticket->violator_email)
                    ->send(new \App\Mail\ETicketNotification($eticket));
            }

            $eticket->update([
                'sent_via'  => $validated['sent_via'],
                'sent_date' => now(),
                'status'    => $eticket->status === 'issued' ? 'delivered' : $eticket->status,
            ]);

            return back()->with('success', 'Notice sent successfully.');
        } catch (\Exception $e) {
            \Log::error('Notice send failed: ' . $e->getMessage());
            return back()->withErrors(['error' => 'Failed to send notice: ' . $e->getMessage()]);
        }
    }

    /**
     * Generate e-ticket from a violation (called from violations list)
     */
public function generateFromViolation(Violation $violation)
{
    \Log::info('generateFromViolation called', [
        'violation_id' => $violation->id,
        'status'       => $violation->status,
        'user_role'    => auth()->user()->role,
        'user_id'      => auth()->user()->id,
    ]);

    $user    = auth()->user();
    $isAdmin = $user->role === 'pnp_admin';
    $isOwner = $user->role === 'officer' && $violation->officer_id === $user->id;

    if (!$isAdmin && !$isOwner) {
        \Log::warning('Unauthorized attempt', ['user_id' => $user->id]);
        abort(403);
    }

    $violation->load('eticket');
    \Log::info('eticket check', ['has_eticket' => !!$violation->eticket]);

    if ($violation->eticket) {
        return back()->withErrors(['error' => 'E-ticket already exists.']);
    }

    $allowedStatuses = $isAdmin ? ['submitted'] : ['recorded', 'submitted'];
    if (!in_array($violation->status, $allowedStatuses)) {
        return back()->withErrors(['error' => 'Cannot generate ticket. Status is: ' . $violation->status]);
    }

    try {
        $eticket = $this->eTicketService->generateTicket($violation);
        \Log::info('ETicket created', ['eticket_id' => $eticket->id]);
        return back()->with('success', 'E-ticket generated successfully.');
    } catch (\Exception $e) {
        \Log::error('ETicket failed: ' . $e->getMessage());
        return back()->withErrors(['error' => $e->getMessage()]);
    }
}

    /**
     * Get e-ticket statistics for the dashboard
     */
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
            'collection_rate'   => $totalCollectable > 0 ? ($totalCollected / $totalCollectable) * 100 : 0,
            'status_breakdown'  => $statusBreakdown,
        ]);
    }

    /**
     * Mark overdue tickets (called by cron job or admin)
     */
    public function checkAndMarkOverdue()
    {
        if (auth()->user() && !in_array(auth()->user()->role, ['pnp_admin', 'lgu_admin'])) {
            abort(403, 'Unauthorized access');
        }

        $overdueCount = ETicket::where('status', '!=', 'paid')
            ->whereDate('due_date', '<', now())
            ->update(['status' => 'overdue']);

        return response()->json([
            'message' => "{$overdueCount} e-tickets marked as overdue",
            'count'   => $overdueCount,
        ]);
    }
    public function search(Request $request)
    {
        $q = $request->query('q', '');

        $etickets = ETicket::with(['violation.violationType'])
            ->where('status', '!=', 'paid')
            ->where('status', '!=', 'dismissed')
            ->where(function ($query) use ($q) {
                $query->where('ticket_number', 'LIKE', "%{$q}%")
                    ->orWhere('violator_name', 'LIKE', "%{$q}%")
                    ->orWhere('violator_phone', 'LIKE', "%{$q}%");
            })
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get();

        return response()->json($etickets);
    }
}
