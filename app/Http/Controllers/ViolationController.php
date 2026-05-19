<?php

namespace App\Http\Controllers;

use App\Models\Violation;
use App\Models\ViolationType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ViolationController extends Controller
{
    // -------------------------------------------------------------------------
    // LIST
    // -------------------------------------------------------------------------
    public function index(Request $request)
    {
        $query = Violation::with(['officer', 'violationType', 'eticket'])
            ->when(
                auth()->user()->role === 'officer',
                fn($q) => $q->where('officer_id', auth()->id())
            )
            ->when($request->search, fn($q) =>
            $q->where('violator_name', 'like', "%{$request->search}%")
                ->orWhere('vehicle_plate', 'like', "%{$request->search}%"))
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
            'violationTypes' => ViolationType::where('is_active', 1)->get(),
        ]);
    }

    // -------------------------------------------------------------------------
    // CREATE FORM
    // -------------------------------------------------------------------------
    public function create()
    {
        return inertia('Violations/Create', [
            'violationTypes' => ViolationType::where('is_active', 1)->get(),
        ]);
    }

    // -------------------------------------------------------------------------
    // STORE
    // -------------------------------------------------------------------------
    public function store(Request $request)
    {
        $validated = $request->validate([
            'violator_name'          => 'required|string|max:100',
            'violator_contact'       => 'nullable|string|max:100',
            'violator_sex'           => 'nullable|in:Male,Female',
            'violator_birthdate'     => 'nullable|date|before:today',
            'violator_age'           => 'nullable|integer|min:1|max:120',
            'violator_address'       => 'nullable|string|max:255',
            'vehicle_type'           => 'required|in:Car,Motorcycle,Van,Others',
            'vehicle_plate'          => 'nullable|string|max:20',
            'vehicle_license_number' => 'nullable|string|max:30',
            'violation_type_id'      => 'required|exists:violation_types,id',
            'violation_date'         => 'required|date|before_or_equal:today',
            'location'               => 'nullable|string|max:255',
            'latitude'               => 'nullable|numeric',
            'longitude'              => 'nullable|numeric',
            'description'            => 'nullable|string|max:1000',
            'photo_evidence'         => 'nullable|image|mimes:jpeg,png,jpg,webp|max:10240',
        ]);

        $photoPath = null;
        if ($request->hasFile('photo_evidence')) {
            $photoPath = $request->file('photo_evidence')->store('violations', 'public');
        }

        // Count prior offenses for this violator + violation type to set attempt_count
        $attemptCount = Violation::where('violator_name', $validated['violator_name'])
            ->where('violation_type_id', $validated['violation_type_id'])
            ->count() + 1;

        Violation::create([
            'officer_id'             => auth()->id(),
            'violator_name'          => $validated['violator_name'],
            'violator_contact'       => $validated['violator_contact'] ?? null,
            'violator_sex'           => $validated['violator_sex'] ?? null,
            'violator_birthdate'     => $validated['violator_birthdate'] ?? null,
            'violator_age'           => $validated['violator_age'] ?? null,
            'violator_address'       => $validated['violator_address'] ?? null,
            'vehicle_type'           => $validated['vehicle_type'],
            'vehicle_plate'          => strtoupper($validated['vehicle_plate'] ?? ''),
            'vehicle_license_number' => $validated['vehicle_license_number'] ?? null,
            'violation_type_id'      => $validated['violation_type_id'],
            'violation_date'         => $validated['violation_date'],
            'location'               => $validated['location'] ?? null,
            'latitude'               => $validated['latitude'] ?? null,
            'longitude'              => $validated['longitude'] ?? null,
            'description'            => $validated['description'] ?? null,
            'photo_evidence'         => $photoPath,
            'attempt_count'          => $attemptCount,
            'status'                 => 'recorded',
        ]);

        return redirect()->route('violations.index')
            ->with('success', 'Violation recorded successfully.');
    }

    // -------------------------------------------------------------------------
    // SHOW
    // -------------------------------------------------------------------------
    public function show(Violation $violation)
    {
        $user = auth()->user();

        $violation->load(['officer', 'violationType', 'eticket']);

        // All violations by this violator for the same type (oldest → newest)
        // Used for the offense history timeline
        $offenseHistory = Violation::with('officer')
            ->where('violator_name',     $violation->violator_name)
            ->where('violation_type_id', $violation->violation_type_id)
            ->orderBy('violation_date')
            ->orderBy('created_at')
            ->get(['id', 'officer_id', 'violation_date', 'location', 'status', 'attempt_count']);

        $canEdit           = $user->role === 'officer'   && $violation->status === 'recorded' && $violation->officer_id === $user->id;
        $canDelete         = $user->role === 'pnp_admin';
        $canSubmit         = $user->role === 'officer'   && $violation->status === 'recorded' && $violation->officer_id === $user->id;
        $canGenerateTicket =
            ($user->role === 'pnp_admin' && $violation->status === 'submitted') ||
            ($user->role === 'officer'
                && $violation->officer_id === $user->id
                && in_array($violation->status, ['recorded', 'submitted'])
                && !$violation->eticket);

        return inertia('Violations/Show', [
            'violation'         => $violation,
            'violationType'     => $violation->violationType,
            'offenseHistory'    => $offenseHistory,
            'canEdit'           => $canEdit,
            'canDelete'         => $canDelete,
            'canSubmit'         => $canSubmit,
            'canGenerateTicket' => $canGenerateTicket,
        ]);
    }

    // -------------------------------------------------------------------------
    // EDIT FORM
    // -------------------------------------------------------------------------
    public function edit(Violation $violation)
    {
        $user = auth()->user();

        if ($user->role !== 'officer' || $violation->officer_id !== $user->id || $violation->status !== 'recorded') {
            abort(403, 'You are not allowed to edit this violation.');
        }

        $offenseCount = Violation::where('violator_name',     $violation->violator_name)
            ->where('violation_type_id', $violation->violation_type_id)
            ->count();

        return inertia('Violations/Edit', [
            'violation'      => $violation,
            'violationTypes' => ViolationType::where('is_active', 1)->get(),
            'offenseCount'   => $offenseCount,
        ]);
    }

    // -------------------------------------------------------------------------
    // UPDATE
    // -------------------------------------------------------------------------
    public function update(Request $request, Violation $violation)
    {
        $user = auth()->user();

        if ($user->role !== 'officer' || $violation->officer_id !== $user->id || $violation->status !== 'recorded') {
            abort(403, 'You are not allowed to edit this violation.');
        }

        $validated = $request->validate([
            'violator_name'          => 'required|string|max:100',
            'violator_contact'       => 'nullable|string|max:100',
            'violator_sex'           => 'nullable|in:Male,Female',
            'violator_birthdate'     => 'nullable|date|before:today',
            'violator_age'           => 'nullable|integer|min:1|max:120',
            'violator_address'       => 'nullable|string|max:255',
            'vehicle_type'           => 'required|in:Car,Motorcycle,Van,Others',
            'vehicle_plate'          => 'nullable|string|max:20',
            'vehicle_license_number' => 'nullable|string|max:30',
            'violation_type_id'      => 'required|exists:violation_types,id',
            'violation_date'         => 'required|date|before_or_equal:today',
            'location'               => 'nullable|string|max:255',
            'latitude'               => 'nullable|numeric',
            'longitude'              => 'nullable|numeric',
            'description'            => 'nullable|string|max:1000',
            'photo_evidence'         => 'nullable|image|mimes:jpeg,png,jpg,webp|max:10240',
        ]);

        // Replace photo only if a new one was uploaded
        if ($request->hasFile('photo_evidence')) {
            if ($violation->photo_evidence && Storage::disk('public')->exists($violation->photo_evidence)) {
                Storage::disk('public')->delete($violation->photo_evidence);
            }
            $validated['photo_evidence'] = $request->file('photo_evidence')->store('violations', 'public');
        } else {
            unset($validated['photo_evidence']); // keep existing
        }

        // Recalculate attempt_count in case violator name or type changed
        $validated['attempt_count'] = Violation::where('violator_name',     $validated['violator_name'])
            ->where('violation_type_id', $validated['violation_type_id'])
            ->where('id', '!=', $violation->id)
            ->count() + 1;

        $validated['vehicle_plate'] = strtoupper($validated['vehicle_plate'] ?? '');

        $violation->update($validated);

        return redirect()->route('violations.show', $violation->id)
            ->with('success', 'Violation updated successfully.');
    }

    // -------------------------------------------------------------------------
    // DELETE
    // -------------------------------------------------------------------------
    public function destroy(Violation $violation)
    {
        if ($violation->photo_evidence && Storage::disk('public')->exists($violation->photo_evidence)) {
            Storage::disk('public')->delete($violation->photo_evidence);
        }

        $violation->delete();

        return redirect()->route('violations.index')
            ->with('success', 'Violation deleted successfully.');
    }

    // -------------------------------------------------------------------------
    // SUBMIT (officer submits to PNP Admin)
    // -------------------------------------------------------------------------
    public function submit(Violation $violation)
    {
        $user = auth()->user();

        if ($user->role !== 'officer' || $violation->officer_id !== $user->id || $violation->status !== 'recorded') {
            abort(403, 'Cannot submit this violation.');
        }

        $violation->update(['status' => 'submitted']);

        return back()->with('success', 'Violation submitted to PNP Admin.');
    }
    public function searchByPlate(Request $request)
{
    $q = trim($request->query('q', ''));
 
    if (strlen($q) < 2) {
        return response()->json([]);
    }
 
    $violations = Violation::with('violationType')
        ->where(function ($query) use ($q) {
            $query->where('vehicle_plate',  'LIKE', "%{$q}%")
                  ->orWhere('violator_name', 'LIKE', "%{$q}%");
        })
        ->orderBy('created_at', 'desc')
        ->get();
 
    // Group by violator_name + vehicle_plate so we don't show duplicates
    $grouped = $violations->groupBy(function ($v) {
        return strtoupper(trim($v->violator_name)) . '|' . strtoupper(trim($v->vehicle_plate));
    });
 
    $results = $grouped->map(function ($group) {
        $latest = $group->first(); // most recent violation for this combo
 
        // Count total offenses across ALL violation types for this violator
        $totalOffenses = Violation::where('violator_name', $latest->violator_name)->count();
 
        return [
            'violator_name'          => $latest->violator_name,
            'violator_contact'       => $latest->violator_contact,
            'violator_sex'           => $latest->violator_sex,
            'violator_address'       => $latest->violator_address,
            'violator_birthdate'     => $latest->violator_birthdate,
            'violator_age'           => $latest->violator_age,
            'vehicle_type'           => $latest->vehicle_type,
            'vehicle_plate'          => $latest->vehicle_plate,
            'vehicle_license_number' => $latest->vehicle_license_number,
            'offense_count'          => $totalOffenses,
            'last_offense_date'      => $latest->violation_date,
            'last_violation_type'    => $latest->violationType?->name,
        ];
    })->values()->take(8);
 
    return response()->json($results);
}
}
