<?php

namespace App\Http\Controllers;

use App\Models\Officer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    // =========================================================================
    // LOGIN PAGES
    // =========================================================================

    // PNP Admin login page → /login
    public function loginPage()
    {
        return inertia('Auth/Login');
    }

    // PNP Officer login page → /officer/login
    public function officerLoginPage()
    {
        return inertia('Auth/PNPLogin');
    }

    // LGU Treasurer login page → /lgu/login
    public function lguLoginPage()
    {
        return inertia('Auth/LGULogin');
    }

    // LGU Treasurer register page → /lgu/register
    public function lguRegisterPage()
    {
        return inertia('Auth/LGURegister');
    }

    // =========================================================================
    // HANDLE LOGIN (shared by all 3 login pages)
    // =========================================================================

    public function login(Request $request)
    {
        $validated = $request->validate([
            'username' => 'required|string',
            'password' => 'required|string',
        ]);

        $officer = Officer::where('username', $validated['username'])->first();

        if (!$officer || !Hash::check($validated['password'], $officer->password)) {
            return back()->withErrors(['username' => 'Invalid username or password.']);
        }

        if (!$officer->is_active) {
            return back()->withErrors(['username' => 'Your account is inactive. Contact your administrator.']);
        }

        Auth::guard('web')->login($officer, $request->boolean('remember'));

        $officer->update(['last_login' => now()]);

        $request->session()->regenerate();

        return redirect()->intended('/dashboard');
    }

    // =========================================================================
    // LOGOUT
    // =========================================================================

    public function logout(Request $request)
    {
        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/login');
    }

    // =========================================================================
    // REGISTER PAGE
    // =========================================================================

    public function registerPage()
    {
        return inertia('Auth/Register');
    }

    // =========================================================================
    // HANDLE REGISTRATION
    // =========================================================================

    // PNP Officer Register only → POST /register
    public function register(Request $request)
    {
        $validated = $request->validate([
            // Role is locked to officer only — pnp_admin must be created by superadmin
            'role'               => 'required|in:officer',
            'first_name'         => 'required|string|max:100',
            'last_name'          => 'required|string|max:100',
            'sex'                => 'required|in:Male,Female',
            'birthdate'          => 'nullable|date|before:today',
            'phone'              => 'nullable|string|max:20',
            'address'            => 'nullable|string|max:255',
            'badge_number'       => 'nullable|string|max:50|unique:officers',

            // Step 2 — Account Credentials
            'email'              => 'required|email|unique:officers',
            'username'           => 'required|string|min:4|max:50|unique:officers',
            'password'           => 'required|string|min:6|confirmed',
        ], [
            'role.in'            => 'Invalid role. Only PNP Officers may self-register.',
            'username.unique'    => 'That username is already taken.',
            'email.unique'       => 'That email is already registered.',
            'badge_number.unique'=> 'That badge number is already registered.',
            'password.confirmed' => 'Passwords do not match.',
            'birthdate.before'   => 'Birthdate must be a past date.',
        ]);

        $officer = Officer::create([
            'role'         => 'officer',
            'first_name'   => $validated['first_name'],
            'last_name'    => $validated['last_name'],
            'sex'          => $validated['sex'],
            'birthdate'    => $validated['birthdate']    ?? null,
            'phone'        => $validated['phone']        ?? null,
            'address'      => $validated['address']      ?? null,
            'badge_number' => $validated['badge_number'] ?? null,
            'email'        => $validated['email'],
            'username'     => $validated['username'],
            'password'     => Hash::make($validated['password']),
            'is_active'    => true,
        ]);

        Auth::guard('web')->login($officer);

        $request->session()->regenerate();

        return redirect('/dashboard');
    }

    // LGU Register (lgu_admin only) → POST /lgu/register
    public function lguRegister(Request $request)
    {
        $validated = $request->validate([
            'first_name'         => 'required|string|max:100',
            'last_name'          => 'required|string|max:100',
            'sex'                => 'required|in:Male,Female',
            'birthdate'          => 'nullable|date|before:today',
            'phone'              => 'nullable|string|max:20',
            'address'            => 'nullable|string|max:255',
            'email'              => 'required|email|unique:officers',
            'username'           => 'required|string|min:4|max:50|unique:officers',
            'password'           => 'required|string|min:6|confirmed',
        ], [
            'username.unique'    => 'That username is already taken.',
            'email.unique'       => 'That email is already registered.',
            'password.confirmed' => 'Passwords do not match.',
            'birthdate.before'   => 'Birthdate must be a past date.',
        ]);

        $officer = Officer::create([
            'role'         => 'lgu_admin',
            'first_name'   => $validated['first_name'],
            'last_name'    => $validated['last_name'],
            'sex'          => $validated['sex'],
            'birthdate'    => $validated['birthdate'] ?? null,
            'phone'        => $validated['phone']     ?? null,
            'address'      => $validated['address']   ?? null,
            'email'        => $validated['email'],
            'username'     => $validated['username'],
            'password'     => Hash::make($validated['password']),
            'is_active'    => true,
        ]);

        Auth::guard('web')->login($officer);

        $request->session()->regenerate();

        return redirect('/dashboard');
    }
}