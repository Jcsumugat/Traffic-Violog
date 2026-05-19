<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Models\ETicket;
use Illuminate\Http\Request;

class PaymentController extends Controller
{

    /**
     * Display list of payments
     */
    public function index(Request $request)
    {
        if (auth()->user()->role !== 'lgu_admin') {
            abort(403, 'Unauthorized access');
        }

        $payments = Payment::with(['eticket.violation', 'receivedBy'])
            ->when($request->status, function ($q) use ($request) {
                if ($request->status === 'paid') {
                    $q->whereHas('eticket', function ($subQ) {
                        $subQ->where('status', 'paid');
                    });
                }
            })
            ->when($request->payment_method, function ($q) use ($request) {
                $q->where('payment_method', $request->payment_method);
            })
            ->when($request->date_from, function ($q) use ($request) {
                $q->whereDate('payment_date', '>=', $request->date_from);
            })
            ->when($request->date_to, function ($q) use ($request) {
                $q->whereDate('payment_date', '<=', $request->date_to);
            })
            ->when($request->search, function ($q) use ($request) {
                $q->whereHas('eticket', function ($subQ) use ($request) {
                    $subQ->where('violator_name', 'LIKE', "%{$request->search}%")
                        ->orWhere('ticket_number', 'LIKE', "%{$request->search}%");
                });
            })
            ->orderBy('payment_date', 'desc')
            ->paginate(20);

        return inertia('Payments/Index', [
            'payments' => $payments,
            'filters'  => [
                'status'         => $request->status,
                'payment_method' => $request->payment_method,
                'date_from'      => $request->date_from,
                'date_to'        => $request->date_to,
                'search'         => $request->search,
            ],
        ]);
    }

    /**
     * Show form to create payment record
     */
    public function create(Request $request)
    {
        if (auth()->user()->role !== 'lgu_admin') {
            abort(403, 'Unauthorized access');
        }

        $eticketId = $request->query('eticket_id');
        $eticket   = null;

        if ($eticketId) {
            $eticket = ETicket::with('violation.violationType')
                ->where('id', $eticketId)
                ->where('status', '!=', 'paid')
                ->firstOrFail();
        }

        return inertia('Payments/Create', [
            'eticket'         => $eticket,
            'payment_methods' => ['cash'],
            'receipt'         => null,
        ]);
    }

    /**
     * Store new payment record
     */
    public function store(Request $request)
    {
        if (auth()->user()->role !== 'lgu_admin') {
            abort(403, 'Unauthorized access');
        }

        $validated = $request->validate([
            'eticket_id'       => 'required|exists:etickets,id',
            'amount_paid'      => 'required|numeric|min:0.01',
            'payment_method'   => 'required|in:cash',
            'payment_date'     => 'required|date',
            'reference_number' => 'nullable|string|max:100',
            'notes'            => 'nullable|string|max:500',
        ]);

        // Eager-load violation and its type so receipt fields are fully populated
        $eticket = ETicket::with('violation.violationType')
            ->findOrFail($validated['eticket_id']);

        if ($eticket->status === 'paid') {
            return back()->withErrors(['eticket_id' => 'This ticket is already paid']);
        }

        $payment = Payment::create([
            'eticket_id'       => $validated['eticket_id'],
            'amount_paid'      => $validated['amount_paid'],
            'payment_method'   => $validated['payment_method'],
            'payment_date'     => $validated['payment_date'],
            'received_by'      => auth()->id(),
            'reference_number' => $validated['reference_number'],
            'notes'            => $validated['notes'],
        ]);

        if ($validated['amount_paid'] >= $eticket->fine_amount) {
            $eticket->update([
                'status'    => 'paid',
                'paid_date' => $validated['payment_date'],
            ]);

            if ($eticket->violation) {
                $eticket->violation->updateStatus('paid');
            }
        }

        return inertia('Payments/Create', [
            'eticket'         => null,
            'payment_methods' => ['cash'],
            'receipt'         => [
                'or_number'      => $payment->reference_number,
                'amount_paid'    => $payment->amount_paid,
                'payment_date'   => $payment->payment_date,
                'payment_method' => 'Cash (Walk-in)',
                'ticket_number'  => $eticket->ticket_number,
                'violator_name'  => $eticket->violator_name,
                'violation_name' => $eticket->violation?->violationType?->name,
                'vehicle_plate'  => $eticket->violation?->vehicle_plate,
                'fine_amount'    => $eticket->fine_amount,
                'violation_date' => $eticket->violation?->violation_date,
            ],
        ]);
    }

    /**
     * Show payment details
     * Loads violationType so the receipt modal on this page has all data.
     * Passes receipt_number so the frontend can display it.
     */
    public function show(Payment $payment)
    {
        if (auth()->user()->role !== 'lgu_admin') {
            abort(403, 'Unauthorized access');
        }

        $payment->load(['eticket.violation.violationType', 'receivedBy']);

        $receiptNumber = 'RCP-' . date('Y') . '-' . str_pad($payment->id, 6, '0', STR_PAD_LEFT);

        return inertia('Payments/Show', [
            'payment'        => $payment,
            'receipt_number' => $receiptNumber,
        ]);
    }

    /**
     * Show form to edit payment
     */
    public function edit(Payment $payment)
    {
        if (auth()->user()->role !== 'lgu_admin') {
            abort(403, 'Unauthorized access');
        }

        return inertia('Payments/Edit', [
            'payment'         => $payment,
            'payment_methods' => ['cash', 'check', 'online', 'bank_transfer'],
        ]);
    }

    /**
     * Update payment record
     */
    public function update(Request $request, Payment $payment)
    {
        if (auth()->user()->role !== 'lgu_admin') {
            abort(403, 'Unauthorized access');
        }

        $validated = $request->validate([
            'amount_paid'      => 'required|numeric|min:0.01',
            'payment_method'   => 'required|in:cash,check,online,bank_transfer',
            'payment_date'     => 'required|date',
            'reference_number' => 'nullable|string|max:100',
            'notes'            => 'nullable|string|max:500',
        ]);

        $payment->update($validated);

        return redirect('/payments')->with('success', 'Payment updated successfully');
    }

    /**
     * Delete payment record
     */
    public function destroy(Payment $payment)
    {
        if (auth()->user()->role !== 'lgu_admin') {
            abort(403, 'Unauthorized access');
        }

        $eticket = $payment->eticket;

        if ($eticket->payments()->count() === 1) {
            $eticket->update(['status' => 'overdue']);
        }

        $payment->delete();

        return redirect('/payments')->with('success', 'Payment deleted successfully');
    }

    /**
     * generateReceipt is no longer needed as a separate page —
     * the receipt modal is now embedded in PaymentsShow.
     * Kept here for backwards compatibility if the route is still registered.
     */
    public function generateReceipt(Payment $payment)
    {
        if (auth()->user()->role !== 'lgu_admin') {
            abort(403, 'Unauthorized access');
        }

        // Redirect to the show page which now has the receipt modal built in
        return redirect()->route('payments.show', $payment->id);
    }

    /**
     * Get payment statistics for dashboard
     */
    public function getStatistics(Request $request)
    {
        $startDate = $request->date_from ?? now()->subMonth();
        $endDate   = $request->date_to   ?? now();

        $totalCollected = Payment::whereBetween('payment_date', [$startDate, $endDate])
            ->sum('amount_paid');

        $paymentsByMethod = Payment::whereBetween('payment_date', [$startDate, $endDate])
            ->selectRaw('payment_method, COUNT(*) as count, SUM(amount_paid) as total')
            ->groupBy('payment_method')
            ->get();

        $dailyPayments = Payment::whereBetween('payment_date', [$startDate, $endDate])
            ->selectRaw('DATE(payment_date) as date, COUNT(*) as count, SUM(amount_paid) as amount')
            ->groupByRaw('DATE(payment_date)')
            ->orderBy('date')
            ->get();

        return response()->json([
            'total_collected' => $totalCollected,
            'by_method'       => $paymentsByMethod,
            'daily_trends'    => $dailyPayments,
        ]);
    }

    /**
     * Render the print-optimized receipt page.
     */
    public function receipt(Payment $payment)
    {
        if (auth()->user()->role !== 'lgu_admin') {
            abort(403, 'Unauthorized access');
        }

        $payment->load(['eticket.violation.violationType', 'receivedBy']);

        $receiptNumber = 'RCP-' . date('Y') . '-' . str_pad($payment->id, 6, '0', STR_PAD_LEFT);

        return inertia('Payments/Receipt', [
            'payment'        => $payment,
            'receipt_number' => $receiptNumber,
        ]);
    }
}
