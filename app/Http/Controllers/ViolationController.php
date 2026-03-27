<?php

namespace App\Http\Controllers;

use App\Models\Violation;
use App\Models\ViolationType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ViolationController extends Controller
{
    // =========================================================================
    // INDEX — list violations (role-scoped)
    // =========================================================================

    public function index(Request $request)
    {
        $user = auth()->user();

        $query = Violation::with(['violationType', 'officer'])  // ← camelCase, capital T
            ->when(
                $user->role === 'officer',
                fn($q) => $q->where('officer_id', $user->id)
            )
            ->when(
                $request->search,
                fn($q) =>
                $q->where('violator_name', 'like', "%{$request->search}%")
                    ->orWhere('vehicle_plate', 'like', "%{$request->search}%")
            )
            ->when($request->status,    fn($q) => $q->where('status', $request->status))
            ->when($request->vehicle,   fn($q) => $q->where('vehicle_type', $request->vehicle))
            ->when($request->date_from, fn($q) => $q->whereDate('violation_date', '>=', $request->date_from))
            ->when($request->date_to,   fn($q) => $q->whereDate('violation_date', '<=', $request->date_to))
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return inertia('Violations/Index', [
            'violations'     => $query,
            'filters'        => $request->only(['search', 'status', 'vehicle', 'date_from', 'date_to']),
            'violationTypes' => ViolationType::where('is_active', true)->get(),
        ]);
    }

    // =========================================================================
    // CREATE — show form
    // =========================================================================

    public function create()
    {
        return inertia('Violations/Create', [
            'violationTypes' => ViolationType::where('is_active', true)->get(),
        ]);
    }

    // =========================================================================
    // STORE — save new violation
    // =========================================================================

    public function store(Request $request)
    {
        $validated = $request->validate([
            'violator_name'          => 'required|string|max:100',
            'violator_contact'       => 'nullable|string|max:100',
            'violator_sex'           => 'nullable|in:Male,Female',
            'violator_birthdate'     => 'nullable|date',
            'violator_age'           => 'nullable|integer|min:0|max:120',
            'violator_address'       => 'nullable|string|max:255',
            'vehicle_type'           => 'required|in:Car,Motorcycle,Van,Others',
            'vehicle_plate'          => 'nullable|string|max:20',
            'vehicle_license_number' => 'nullable|string|max:30',
            'violation_type_id'      => 'required|exists:violation_types,id',
            'violation_date'         => 'required|date',
            'location'               => 'nullable|string|max:255',
            'latitude'               => 'nullable|numeric',
            'longitude'              => 'nullable|numeric',
            'description'            => 'nullable|string',
            'photo_evidence'         => 'nullable|image|max:5120',
        ]);

        $photoPath = null;
        if ($request->hasFile('photo_evidence')) {
            $photoPath = $request->file('photo_evidence')
                ->store('violations', 'public');
        }

        // Calculate attempt count from prior violations with same plate
        $attemptCount = 1;
        if (! empty($validated['vehicle_plate'])) {
            $prior = Violation::where('vehicle_plate', $validated['vehicle_plate'])
                ->whereIn('status', ['submitted', 'ticketed', 'paid'])
                ->count();
            $attemptCount = $prior + 1;
        }

        Violation::create([
            'officer_id'             => auth()->id(),
            'violator_name'          => $validated['violator_name'],
            'violator_contact'       => $validated['violator_contact']       ?? null,
            'violator_sex'           => $validated['violator_sex']           ?? null,
            'violator_birthdate'     => $validated['violator_birthdate']     ?? null,
            'violator_age'           => $validated['violator_age']           ?? null,
            'violator_address'       => $validated['violator_address']       ?? null,
            'vehicle_type'           => $validated['vehicle_type'],
            'vehicle_plate'          => $validated['vehicle_plate']          ?? null,
            'vehicle_license_number' => $validated['vehicle_license_number'] ?? null,
            'violation_type_id'      => $validated['violation_type_id'],
            'violation_date'         => $validated['violation_date'],
            'location'               => $validated['location']               ?? null,
            'latitude'               => $validated['latitude']               ?? null,
            'longitude'              => $validated['longitude']              ?? null,
            'description'            => $validated['description']            ?? null,
            'photo_evidence'         => $photoPath,
            'attempt_count'          => $attemptCount,
            'status'                 => 'recorded',
        ]);

        return redirect()->route('violations.index')
            ->with('success', 'Violation recorded successfully.');
    }

    // =========================================================================
    // SHOW — full violation detail
    // =========================================================================

    public function show(Violation $violation)
    {
        $user = auth()->user();

        if ($user->role === 'officer' && $violation->officer_id !== $user->id) {
            abort(403, 'You can only view your own violations.');
        }

        $violation->load(['officer', 'violationType', 'eticket']);

        $offenseHistory = $violation->getOffenseHistory()->map(fn($v) => [
            'id'             => $v->id,
            'violation_date' => $v->violation_date?->toDateString(),
            'status'         => $v->status,
            'location'       => $v->location,
            'attempt_count'  => $v->attempt_count,
            'officer'        => $v->officer ? [
                'first_name' => $v->officer->first_name,
                'last_name'  => $v->officer->last_name,
            ] : null,
        ])->values()->toArray();

        return inertia('Violations/Show', [
            'violation'         => $violation,
            'violationType'     => $violation->violationType,
            'offenseHistory'    => $offenseHistory,
            'canEdit'           => $user->role === 'officer'   && $violation->status === 'recorded',
            'canDelete'         => $user->role === 'pnp_admin' || ($user->role === 'officer' && $violation->status === 'recorded'),
            'canSubmit'         => $user->role === 'officer'   && $violation->status === 'recorded',
            'canGenerateTicket' => $user->role === 'pnp_admin' && $violation->status === 'submitted',
        ]);
    }

    // =========================================================================
    // EDIT — show pre-filled form
    // =========================================================================

    public function edit(Violation $violation)
    {
        $user = auth()->user();

        if ($user->role !== 'officer' || $violation->officer_id !== $user->id) {
            abort(403);
        }

        if ($violation->status !== 'recorded') {
            return redirect()->route('violations.show', $violation)
                ->withErrors(['error' => 'Only recorded violations can be edited.']);
        }

        return inertia('Violations/Create', [
            'violation'      => $violation,
            'violationTypes' => ViolationType::where('is_active', true)->get(),
            'editing'        => true,
        ]);
    }

    // =========================================================================
    // UPDATE — save edits
    // =========================================================================

    public function update(Request $request, Violation $violation)
    {
        $user = auth()->user();

        if ($user->role !== 'officer' || $violation->officer_id !== $user->id) {
            abort(403);
        }

        if ($violation->status !== 'recorded') {
            abort(422, 'Only recorded violations can be edited.');
        }

        $validated = $request->validate([
            'violator_name'          => 'required|string|max:100',
            'violator_contact'       => 'nullable|string|max:100',
            'violator_sex'           => 'nullable|in:Male,Female',
            'violator_birthdate'     => 'nullable|date',
            'violator_age'           => 'nullable|integer|min:0|max:120',
            'violator_address'       => 'nullable|string|max:255',
            'vehicle_type'           => 'required|in:Car,Motorcycle,Van,Others',
            'vehicle_plate'          => 'nullable|string|max:20',
            'vehicle_license_number' => 'nullable|string|max:30',
            'violation_type_id'      => 'required|exists:violation_types,id',
            'violation_date'         => 'required|date',
            'location'               => 'nullable|string|max:255',
            'latitude'               => 'nullable|numeric',
            'longitude'              => 'nullable|numeric',
            'description'            => 'nullable|string',
            'photo_evidence'         => 'nullable|image|max:5120',
        ]);

        if ($request->hasFile('photo_evidence')) {
            if ($violation->photo_evidence) {
                Storage::disk('public')->delete($violation->photo_evidence);
            }
            $validated['photo_evidence'] = $request->file('photo_evidence')
                ->store('violations', 'public');
        } else {
            unset($validated['photo_evidence']);
        }

        $violation->update($validated);

        return redirect()->route('violations.show', $violation)
            ->with('success', 'Violation updated successfully.');
    }

    // =========================================================================
    // SUBMIT — officer submits to PNP Admin
    // =========================================================================

    public function submit(Violation $violation)
    {
        $user = auth()->user();

        if ($user->role !== 'officer' || $violation->officer_id !== $user->id) {
            abort(403, 'You can only submit your own violations.');
        }

        if ($violation->status !== 'recorded') {
            return back()->withErrors(['error' => 'Only recorded violations can be submitted.']);
        }

        $violation->update(['status' => 'submitted']);

        return back()->with('success', 'Violation submitted to PNP Admin for review.');
    }

    // =========================================================================
    // DESTROY — delete violation
    // =========================================================================

    public function destroy(Violation $violation)
    {
        $user = auth()->user();

        if ($user->role === 'officer') {
            if ($violation->officer_id !== $user->id || $violation->status !== 'recorded') {
                abort(403, 'Cannot delete this violation.');
            }
        } elseif ($user->role !== 'pnp_admin') {
            abort(403);
        }

        if ($violation->photo_evidence) {
            Storage::disk('public')->delete($violation->photo_evidence);
        }

        $violation->delete();

        return redirect()->route('violations.index')
            ->with('success', 'Violation deleted successfully.');
    }
}