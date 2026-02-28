<?php

namespace App\Http\Controllers;

use App\Models\Violation;
use App\Models\ViolationType;
use App\Services\ETicketService;
use Illuminate\Http\Request;

class ViolationController extends Controller
{
    protected $eTicketService;

    public function __construct(ETicketService $eTicketService)
    {
        $this->eTicketService = $eTicketService;
        $this->middleware('auth');
    }

    // Show list of violations
    public function index(Request $request)
    {
        $violations = Violation::with(['officer', 'violationType', 'eticket'])
            ->when($request->status, function($q) use ($request) {
                $q->where('status', $request->status);
            })
            ->when($request->vehicle_type, function($q) use ($request) {
                $q->where('vehicle_type', $request->vehicle_type);
            })
            ->orderBy('violation_date', 'desc')
            ->paginate(20);

        return inertia('Violations/Index', [
            'violations' => $violations
        ]);
    }

    // Show violation form
    public function create()
    {
        $violationTypes = ViolationType::where('is_active', true)->get();

        return inertia('Violations/Create', [
            'violationTypes' => $violationTypes
        ]);
    }

    // Store violation
    public function store(Request $request)
    {
        $validated = $request->validate([
            'vehicle_plate' => 'required|string|max:20',
            'vehicle_type' => 'required|in:motorcycle,car,truck,bus,van,other',
            'violation_type_id' => 'required|exists:violation_types,id',
            'violator_name' => 'required|string|max:100',
            'violator_contact' => 'required|string|max:20',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'description' => 'nullable|string|max:500',
            'photo_evidence' => 'nullable|image|mimes:jpeg,png|max:10240'
        ]);

        // Store photo if uploaded
        $photoPath = null;
        if ($request->hasFile('photo_evidence')) {
            $photoPath = $request->file('photo_evidence')->store('violations', 'public');
        }

        // Create violation
        $violation = Violation::create([
            'officer_id' => auth()->id(),
            'vehicle_plate' => strtoupper($validated['vehicle_plate']),
            'vehicle_type' => $validated['vehicle_type'],
            'violation_type_id' => $validated['violation_type_id'],
            'violator_name' => $validated['violator_name'],
            'violator_contact' => $validated['violator_contact'],
            'latitude' => $validated['latitude'],
            'longitude' => $validated['longitude'],
            'description' => $validated['description'],
            'photo_evidence' => $photoPath,
            'violation_date' => now(),
            'status' => 'recorded'
        ]);

        // Auto-generate E-Ticket
        $this->eTicketService->generateTicket($violation);

        return redirect('/violations')->with('success', 'Violation recorded successfully');
    }

    // Show single violation
    public function show(Violation $violation)
    {
        return inertia('Violations/Show', [
            'violation' => $violation->load(['officer', 'violationType', 'eticket'])
        ]);
    }

    // Update violation
    public function update(Request $request, Violation $violation)
    {
        $validated = $request->validate([
            'status' => 'required|in:recorded,ticketed,paid,contested,dismissed'
        ]);

        $violation->update($validated);

        return back()->with('success', 'Violation updated');
    }

    // Delete violation
    public function destroy(Violation $violation)
    {
        $violation->delete();

        return redirect('/violations')->with('success', 'Violation deleted');
    }
}