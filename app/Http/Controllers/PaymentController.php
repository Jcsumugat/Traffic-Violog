<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Models\ETicket;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    public function __construct()
    {
        $this->middleware('auth');
    }

    /**
     * Display list of payments
     */
    public function index(Request $request)
    {
        // Authorization: Only LGU Admin can view all payments
        if (auth()->user()->role !== 'lgu_admin') {
            abort(403, 'Unauthorized access');
        }

        $payments = Payment::with(['eticket.violation', 'receivedBy'])
            ->when($request->status, function($q) use ($request) {
                if ($request->status === 'paid') {
                    $q->whereHas('eticket', function($subQ) {
                        $subQ->where('status', 'paid');
                    });
                }
            })
            ->when($request->payment_method, function($q) use ($request) {
                $q->where('payment_method', $request->payment_method);
            })
            ->when($request->date_from, function($q) use ($request) {
                $q->whereDate('payment_date', '>=', $request->date_from);
            })
            ->when($request->date_to, function($q) use ($request) {
                $q->whereDate('payment_date', '<=', $request->date_to);
            })
            ->when($request->search, function($q) use ($request) {
                $q->whereHas('eticket', function($subQ) use ($request) {
                    $subQ->where('violator_name', 'LIKE', "%{$request->search}%")
                         ->orWhere('ticket_number', 'LIKE', "%{$request->search}%");
                });
            })
            ->orderBy('payment_date', 'desc')
            ->paginate(20);

        return inertia('Payments/Index', [
            'payments' => $payments,
            'filters' => [
                'status' => $request->status,
                'payment_method' => $request->payment_method,
                'date_from' => $request->date_from,
                'date_to' => $request->date_to,
                'search' => $request->search,
            ]
        ]);
    }

    /**
     * Show form to create payment record
     */
    public function create(Request $request)
    {
        // Authorization: Only LGU Admin can record payments
        if (auth()->user()->role !== 'lgu_admin') {
            abort(403, 'Unauthorized access');
        }

        // Get unpaid e-tickets for selection
        $eticketId = $request->query('eticket_id');
        $eticket = null;

        if ($eticketId) {
            $eticket = ETicket::with('violation')
                ->where('id', $eticketId)
                ->where('status', '!=', 'paid')
                ->firstOrFail();
        }

        return inertia('Payments/Create', [
            'eticket' => $eticket,
            'payment_methods' => ['cash', 'check', 'online', 'bank_transfer']
        ]);
    }

    /**
     * Store new payment record
     */
    public function store(Request $request)
    {
        // Authorization: Only LGU Admin can record payments
        if (auth()->user()->role !== 'lgu_admin') {
            abort(403, 'Unauthorized access');
        }

        $validated = $request->validate([
            'eticket_id' => 'required|exists:etickets,id',
            'amount_paid' => 'required|numeric|min:0.01',
            'payment_method' => 'required|in:cash,check,online,bank_transfer',
            'payment_date' => 'required|date',
            'reference_number' => 'nullable|string|max:100',
            'notes' => 'nullable|string|max:500',
        ]);

        // Get e-ticket and verify it exists and is not already fully paid
        $eticket = ETicket::findOrFail($validated['eticket_id']);

        if ($eticket->status === 'paid') {
            return back()->withErrors(['eticket_id' => 'This ticket is already paid']);
        }

        // Create payment record
        $payment = Payment::create([
            'eticket_id' => $validated['eticket_id'],
            'amount_paid' => $validated['amount_paid'],
            'payment_method' => $validated['payment_method'],
            'payment_date' => $validated['payment_date'],
            'received_by' => auth()->id(),
            'reference_number' => $validated['reference_number'],
            'notes' => $validated['notes'],
        ]);

        // Update e-ticket status if fully paid
        if ($validated['amount_paid'] >= $eticket->fine_amount) {
            $eticket->update([
                'status' => 'paid',
                'paid_date' => $validated['payment_date']
            ]);
            
            // Also update violation status to paid
            if ($eticket->violation) {
                $eticket->violation->updateStatus('paid');
            }
        }

        return redirect('/payments')->with('success', 'Payment recorded successfully');
    }

    /**
     * Show payment details
     */
    public function show(Payment $payment)
    {
        // Authorization: Only LGU Admin can view payments
        if (auth()->user()->role !== 'lgu_admin') {
            abort(403, 'Unauthorized access');
        }

        return inertia('Payments/Show', [
            'payment' => $payment->load(['eticket.violation', 'receivedBy'])
        ]);
    }

    /**
     * Show form to edit payment
     */
    public function edit(Payment $payment)
    {
        // Authorization: Only LGU Admin can edit payments
        if (auth()->user()->role !== 'lgu_admin') {
            abort(403, 'Unauthorized access');
        }

        return inertia('Payments/Edit', [
            'payment' => $payment,
            'payment_methods' => ['cash', 'check', 'online', 'bank_transfer']
        ]);
    }

    /**
     * Update payment record
     */
    public function update(Request $request, Payment $payment)
    {
        // Authorization: Only LGU Admin can update payments
        if (auth()->user()->role !== 'lgu_admin') {
            abort(403, 'Unauthorized access');
        }

        $validated = $request->validate([
            'amount_paid' => 'required|numeric|min:0.01',
            'payment_method' => 'required|in:cash,check,online,bank_transfer',
            'payment_date' => 'required|date',
            'reference_number' => 'nullable|string|max:100',
            'notes' => 'nullable|string|max:500',
        ]);

        $payment->update($validated);

        return redirect('/payments')->with('success', 'Payment updated successfully');
    }

    /**
     * Delete payment record
     */
    public function destroy(Payment $payment)
    {
        // Authorization: Only LGU Admin can delete payments
        if (auth()->user()->role !== 'lgu_admin') {
            abort(403, 'Unauthorized access');
        }

        $eticket = $payment->eticket;

        // Reset e-ticket status if this was the only payment
        if ($eticket->payments()->count() === 1) {
            $eticket->update(['status' => 'overdue']);
        }

        $payment->delete();

        return redirect('/payments')->with('success', 'Payment deleted successfully');
    }

    /**
     * Generate payment receipt (PDF)
     */
    public function generateReceipt(Payment $payment)
    {
        // Authorization: Only LGU Admin can generate receipts
        if (auth()->user()->role !== 'lgu_admin') {
            abort(403, 'Unauthorized access');
        }

        $payment->load(['eticket.violation', 'receivedBy']);

        $receiptNumber = 'RCP-' . date('Y') . '-' . str_pad($payment->id, 6, '0', STR_PAD_LEFT);

        return inertia('Payments/Receipt', [
            'payment' => $payment,
            'receipt_number' => $receiptNumber,
            'issued_date' => now()->format('Y-m-d'),
        ]);
    }

    /**
     * Get payment statistics for dashboard
     */
    public function getStatistics(Request $request)
    {
        $startDate = $request->date_from ?? now()->subMonth();
        $endDate = $request->date_to ?? now();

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
            'by_method' => $paymentsByMethod,
            'daily_trends' => $dailyPayments,
        ]);
    }
}