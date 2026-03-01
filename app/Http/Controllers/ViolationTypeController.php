<?php

namespace App\Http\Controllers;

use App\Models\ViolationType;
use Illuminate\Http\Request;

class ViolationTypeController extends Controller
{
    public function index(Request $request)
    {
        $query = ViolationType::query();

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'LIKE', "%{$search}%")
                  ->orWhere('code', 'LIKE', "%{$search}%");
            });
        }

        if ($request->filled('status')) {
            $query->where('is_active', $request->status === 'active');
        }

        $violationTypes = $query->orderBy('code')->paginate(20)->withQueryString();

        return inertia('ViolationTypes/Index', [
            'violationTypes' => $violationTypes,
            'filters'        => $request->only(['search', 'status']),
        ]);
    }

    public function create()
    {
        return inertia('ViolationTypes/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'code'                      => 'required|string|max:10|unique:violation_types,code',
            'name'                      => 'required|string|max:100|unique:violation_types,name',
            'description'               => 'nullable|string|max:500',
            'base_fine'                 => 'required|numeric|min:0',
            'repeat_offense_multiplier' => 'nullable|numeric|min:1|max:3',
        ]);

        ViolationType::create([
            'code'                      => strtoupper($validated['code']),
            'name'                      => $validated['name'],
            'description'               => $validated['description'] ?? null,
            'base_fine'                 => $validated['base_fine'],
            'repeat_offense_multiplier' => $validated['repeat_offense_multiplier'] ?? 1.0,
            'is_active'                 => true,
        ]);

        return redirect()->route('violation-types.index')
            ->with('success', 'Violation type created successfully');
    }

    public function show(ViolationType $violation_type)
    {
        return inertia('ViolationTypes/Show', [
            'violationType'   => $violation_type,
            'violation_count' => $violation_type->violations()->count(),
        ]);
    }

    public function edit(ViolationType $violation_type)
    {
        return inertia('ViolationTypes/Edit', [
            'violationType' => $violation_type,
        ]);
    }

    public function update(Request $request, ViolationType $violation_type)
    {
        $validated = $request->validate([
            'code'                      => 'required|string|max:10|unique:violation_types,code,' . $violation_type->id,
            'name'                      => 'required|string|max:100|unique:violation_types,name,' . $violation_type->id,
            'description'               => 'nullable|string|max:500',
            'base_fine'                 => 'required|numeric|min:0',
            'repeat_offense_multiplier' => 'nullable|numeric|min:1|max:3',
            'is_active'                 => 'required|boolean',
        ]);

        $violation_type->update([
            'code'                      => strtoupper($validated['code']),
            'name'                      => $validated['name'],
            'description'               => $validated['description'] ?? null,
            'base_fine'                 => $validated['base_fine'],
            'repeat_offense_multiplier' => $validated['repeat_offense_multiplier'] ?? 1.0,
            'is_active'                 => $validated['is_active'],
        ]);

        return redirect()->route('violation-types.index')
            ->with('success', 'Violation type updated successfully');
    }

    public function destroy(ViolationType $violation_type)
    {
        if ($violation_type->violations()->count() > 0) {
            return back()->withErrors(['error' => 'Cannot delete a violation type that has existing violations. Deactivate it instead.']);
        }

        $violation_type->delete();

        return redirect()->route('violation-types.index')
            ->with('success', 'Violation type deleted successfully');
    }

    public function toggleActive(ViolationType $violation_type)
    {
        $violation_type->update(['is_active' => !$violation_type->is_active]);

        $status = $violation_type->is_active ? 'activated' : 'deactivated';

        return back()->with('success', "Violation type {$status} successfully");
    }

    public function getActive()
    {
        $types = ViolationType::where('is_active', true)
            ->orderBy('code')
            ->get(['id', 'code', 'name', 'base_fine', 'repeat_offense_multiplier']);

        return response()->json($types);
    }

    public function getStatistics()
    {
        $stats = ViolationType::leftJoin('violations', 'violations.violation_type_id', '=', 'violation_types.id')
            ->selectRaw('violation_types.*, COUNT(violations.id) as violation_count')
            ->groupBy('violation_types.id')
            ->orderByDesc('violation_count')
            ->get();

        return response()->json($stats);
    }
}