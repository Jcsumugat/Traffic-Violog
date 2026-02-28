<?php

namespace App\Http\Controllers;

use App\Models\Officer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class OfficerController extends Controller
{
    public function __construct()
    {
        $this->middleware('auth');
        $this->middleware(function ($request, $next) {
            // Only admins can manage officers
            if (!in_array(auth()->user()->role, ['pnp_admin', 'lgu_admin'])) {
                abort(403, 'Only admins can manage officers');
            }
            return $next($request);
        });
    }

    /**
     * Display list of officers
     */
    public function index(Request $request)
    {
        $officers = Officer::when($request->role, function($q) use ($request) {
            $q->where('role', $request->role);
        })
        ->when($request->department, function($q) use ($request) {
            $q->where('department', $request->department);
        })
        ->when($request->search, function($q) use ($request) {
            $q->search($request->search);
        })
        ->when($request->status, function($q) use ($request) {
            if ($request->status === 'active') {
                $q->active();
            } elseif ($request->status === 'inactive') {
                $q->where('is_active', false);
            }
        })
        ->orderBy('first_name')
        ->paginate(20);

        return inertia('Officers/Index', [
            'officers' => $officers,
            'filters' => [
                'role' => $request->role,
                'department' => $request->department,
                'search' => $request->search,
                'status' => $request->status,
            ]
        ]);
    }

    /**
     * Show form to create officer
     */
    public function create()
    {
        return inertia('Officers/Create', [
            'roles' => ['officer', 'pnp_admin', 'lgu_admin'],
            'departments' => ['Traffic Division', 'Finance', 'Administration', 'Other']
        ]);
    }

    /**
     * Store new officer
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'username' => 'required|string|unique:officers',
            'email' => 'required|email|unique:officers',
            'password' => 'required|string|min:6|confirmed',
            'first_name' => 'required|string|max:100',
            'last_name' => 'required|string|max:100',
            'sex' => 'nullable|in:Male,Female,Other',
            'address' => 'nullable|string|max:255',
            'birthdate' => 'nullable|date',
            'badge_number' => 'nullable|string|unique:officers',
            'rank' => 'nullable|string|max:100',
            'department' => 'nullable|string|max:100',
            'role' => 'required|in:officer,pnp_admin,lgu_admin',
            'phone' => 'nullable|string|max:20',
        ]);

        Officer::create([
            'username' => $validated['username'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'first_name' => $validated['first_name'],
            'last_name' => $validated['last_name'],
            'sex' => $validated['sex'] ?? null,
            'address' => $validated['address'] ?? null,
            'birthdate' => $validated['birthdate'] ?? null,
            'badge_number' => $validated['badge_number'] ?? null,
            'rank' => $validated['rank'] ?? null,
            'department' => $validated['department'] ?? null,
            'role' => $validated['role'],
            'phone' => $validated['phone'] ?? null,
            'is_active' => true,
        ]);

        return redirect('/officers')->with('success', 'Officer created successfully');
    }

    /**
     * Show officer details
     */
    public function show(Officer $officer)
    {
        return inertia('Officers/Show', [
            'officer' => $officer,
            'statistics' => $officer->getStatistics()
        ]);
    }

    /**
     * Show form to edit officer
     */
    public function edit(Officer $officer)
    {
        return inertia('Officers/Edit', [
            'officer' => $officer,
            'roles' => ['officer', 'pnp_admin', 'lgu_admin'],
            'departments' => ['Traffic Division', 'Finance', 'Administration', 'Other']
        ]);
    }

    /**
     * Update officer
     */
    public function update(Request $request, Officer $officer)
    {
        $validated = $request->validate([
            'email' => 'required|email|unique:officers,email,' . $officer->id,
            'first_name' => 'required|string|max:100',
            'last_name' => 'required|string|max:100',
            'sex' => 'nullable|in:Male,Female,Other',
            'address' => 'nullable|string|max:255',
            'birthdate' => 'nullable|date',
            'badge_number' => 'nullable|string|unique:officers,badge_number,' . $officer->id,
            'rank' => 'nullable|string|max:100',
            'department' => 'nullable|string|max:100',
            'role' => 'required|in:officer,pnp_admin,lgu_admin',
            'phone' => 'nullable|string|max:20',
            'is_active' => 'required|boolean',
        ]);

        $officer->update($validated);

        return redirect('/officers')->with('success', 'Officer updated successfully');
    }

    /**
     * Deactivate officer
     */
    public function destroy(Officer $officer)
    {
        // Prevent deletion of currently logged in user
        if ($officer->id === auth()->id()) {
            return back()->withErrors(['error' => 'Cannot delete your own account']);
        }

        $officer->setActive(false);

        return redirect('/officers')->with('success', 'Officer deactivated successfully');
    }

    /**
     * Reset officer password
     */
    public function resetPassword(Request $request, Officer $officer)
    {
        $validated = $request->validate([
            'new_password' => 'required|string|min:6|confirmed',
        ]);

        $officer->update([
            'password' => Hash::make($validated['new_password'])
        ]);

        return back()->with('success', 'Password reset successfully');
    }

    /**
     * Activate/Deactivate officer
     */
    public function toggleActive(Officer $officer)
    {
        // Prevent deactivating yourself
        if ($officer->id === auth()->id()) {
            return back()->withErrors(['error' => 'Cannot deactivate your own account']);
        }

        $officer->setActive(!$officer->is_active);

        $status = $officer->is_active ? 'activated' : 'deactivated';

        return back()->with('success', "Officer {$status} successfully");
    }

    /**
     * Get officer statistics API endpoint
     */
    public function getStatistics(Officer $officer)
    {
        return response()->json($officer->getStatistics());
    }
}