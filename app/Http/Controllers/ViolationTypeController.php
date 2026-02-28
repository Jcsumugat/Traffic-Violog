<?php

namespace App\Http\Controllers;

use App\Models\ViolationType;
use Illuminate\Http\Request;

class ViolationTypeController extends Controller
{
    public function __construct()
    {
        $this->middleware('auth');
        $this->middleware(function ($request, $next) {
            // Only PNP Admin can manage violation types
            if (auth()->user()->role !== 'pnp_admin') {
                abort(403, 'Only PNP Admins can manage violation types');
            }
            return $next($request);
        });
    }

    /**
     * Display list of violation types
     */
    public function index(Request $request)
    {
        $violationTypes = ViolationType::when($request->search, function($q) use ($request) {
            $q->where('name', 'LIKE', "%{$request->search}%")
              ->orWhere('code', 'LIKE', "%{$request->search}%");
        })
        ->when($request->status, function($q) use ($request) {
            if ($request->status === 'active') {
                $q->where('is_active', true);
            } elseif ($request->status === 'inactive') {
                $q->where('is_active', false);
            }
        })
        ->orderBy('code')
        ->paginate(20);

        return inertia('ViolationTypes/Index', [
            'violationTypes' => $violationTypes,
            'filters' => [
                'search' => $request->search,
                'status' => $request->status,
            ]
        ]);
    }

    /**
     * Show form to create violation type
     */
    public function create()
    {
        return inertia('ViolationTypes/Create');
    }

    /**
     * Store new violation type
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'code' => 'required|string|unique:violation_types|max:10',
            'name' => 'required|string|unique:violation_types|max:100',
            'description' => 'nullable|string|max:500',
            'base_fine' => 'required|numeric|min:0',
            'repeat_offense_multiplier' => 'nullable|numeric|min:1|max:3',
        ]);

        ViolationType::create([
            'code' => strtoupper($validated['code']),
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'base_fine' => $validated['base_fine'],
            'repeat_offense_multiplier' => $validated['repeat_offense_multiplier'] ?? 1.0,
            'is_active' => true,
        ]);

        return redirect('/violation-types')->with('success', 'Violation type created successfully');
    }

    /**
     * Show violation type details
     */
    public function show(ViolationType $violationType)
    {
        return inertia('ViolationTypes/Show', [
            'violationType' => $violationType,
            'violation_count' => $violationType->violations()->count(),
        ]);
    }

    /**
     * Show form to edit violation type
     */
    public function edit(ViolationType $violationType)
    {
        return inertia('ViolationTypes/Edit', [
            'violationType' => $violationType
        ]);
    }

    /**
     * Update violation type
     */
    public function update(Request $request, ViolationType $violationType)
    {
        $validated = $request->validate([
            'code' => 'required|string|unique:violation_types,code,' . $violationType->id . '|max:10',
            'name' => 'required|string|unique:violation_types,name,' . $violationType->id . '|max:100',
            'description' => 'nullable|string|max:500',
            'base_fine' => 'required|numeric|min:0',
            'repeat_offense_multiplier' => 'nullable|numeric|min:1|max:3',
            'is_active' => 'required|boolean',
        ]);

        $violationType->update([
            'code' => strtoupper($validated['code']),
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'base_fine' => $validated['base_fine'],
            'repeat_offense_multiplier' => $validated['repeat_offense_multiplier'] ?? 1.0,
            'is_active' => $validated['is_active'],
        ]);

        return redirect('/violation-types')->with('success', 'Violation type updated successfully');
    }

    /**
     * Delete violation type
     */
    public function destroy(ViolationType $violationType)
    {
        // Check if this type has violations
        if ($violationType->violations()->count() > 0) {
            return back()->withErrors(['error' => 'Cannot delete violation type with existing violations']);
        }

        $violationType->delete();

        return redirect('/violation-types')->with('success', 'Violation type deleted successfully');
    }

    /**
     * Toggle active status
     */
    public function toggleActive(ViolationType $violationType)
    {
        $violationType->update(['is_active' => !$violationType->is_active]);

        $status = $violationType->is_active ? 'activated' : 'deactivated';

        return back()->with('success', "Violation type {$status} successfully");
    }

    /**
     * Get all active violation types (for officer form)
     */
    public function getActive()
    {
        return response()->json(
            ViolationType::where('is_active', true)
                ->orderBy('code')
                ->get()
        );
    }

    /**
     * Get statistics by violation type
     */
    public function getStatistics()
    {
        $stats = ViolationType::with('violations')
            ->selectRaw('violation_types.*, COUNT(violations.id) as violation_count')
            ->leftJoin('violations', 'violations.violation_type_id', '=', 'violation_types.id')
            ->groupBy('violation_types.id')
            ->orderByDesc('violation_count')
            ->get();

        return response()->json($stats);
    }
}