<?php

namespace App\Http\Controllers;

use App\Models\Officer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    // Show login page
    public function loginPage()
    {
        return inertia('Auth/Login');
    }

    // Handle login
    public function login(Request $request)
    {
        $validated = $request->validate([
            'username' => 'required|string',
            'password' => 'required|string'
        ]);

        $officer = Officer::where('username', $validated['username'])->first();

        if (!$officer || !Hash::check($validated['password'], $officer->password)) {
            return back()->withErrors(['username' => 'Invalid credentials']);
        }

        if (!$officer->is_active) {
            return back()->withErrors(['username' => 'Account is inactive']);
        }

        Auth::guard('web')->login($officer);
        
        $officer->update(['last_login' => now()]);

        return redirect()->intended('/dashboard');
    }

    // Handle logout
    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/login');
    }

    // Show register page
    public function registerPage()
    {
        return inertia('Auth/Register');
    }

    // Handle registration (for admins only)
    public function register(Request $request)
    {
        $validated = $request->validate([
            'username' => 'required|string|unique:officers',
            'email' => 'required|email|unique:officers',
            'password' => 'required|string|min:6|confirmed',
            'first_name' => 'required|string',
            'last_name' => 'required|string',
        ]);

        $officer = Officer::create([
            'username' => $validated['username'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'first_name' => $validated['first_name'],
            'last_name' => $validated['last_name'],
            'role' => 'officer'
        ]);

        Auth::guard('web')->login($officer);

        return redirect('/dashboard');
    }
}