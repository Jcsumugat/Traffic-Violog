import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        username: '',
        password: '',
        remember: false,
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loginAttempts, setLoginAttempts] = useState(0);

    const submit = (e) => {
        e.preventDefault();
        setLoginAttempts(loginAttempts + 1);
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <>
            <Head title="Log in" />

            <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-700 flex items-center justify-center p-4 sm:p-6 lg:p-8">
                {/* Background Decoration */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
                    <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
                    <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
                </div>

                {/* Login Container */}
                <div className="w-full max-w-md relative z-10">
                    {/* Logo & Header */}
                    <div className="text-center mb-8 sm:mb-10">
                        <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-white rounded-full shadow-lg mb-4">
                            <span className="text-3xl sm:text-4xl">🚗</span>
                        </div>
                        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-2">Traffic Violog</h1>
                        <p className="text-blue-100 text-sm sm:text-base">Violation Management System</p>
                    </div>

                    {/* Login Card */}
                    <div className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8 lg:p-10">
                        {/* Status Message */}
                        {status && (
                            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                                <p className="text-green-700 text-sm font-medium">{status}</p>
                            </div>
                        )}

                        {/* Error Message */}
                        {loginAttempts > 2 && (
                            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                                <p className="text-red-700 text-sm font-medium">
                                    ⚠️ Multiple login attempts failed. Please check your credentials.
                                </p>
                            </div>
                        )}

                        {/* Form */}
                        <form onSubmit={submit} className="space-y-5 sm:space-y-6">
                            {/* Username Field */}
                            <div>
                                <label htmlFor="username" className="block text-sm font-semibold text-gray-900 mb-2">
                                    Username
                                </label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">👤</span>
                                    <input
                                        id="username"
                                        type="text"
                                        name="username"
                                        value={data.username}
                                        autoComplete="username"
                                        autoFocus
                                        onChange={(e) => setData('username', e.target.value)}
                                        placeholder="officer1"
                                        className={`w-full pl-10 pr-4 py-2.5 sm:py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 placeholder-gray-500 ${
                                            errors.username ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-gray-400'
                                        }`}
                                    />
                                </div>
                                {errors.username && (
                                    <p className="mt-2 text-red-600 text-sm font-medium flex items-center gap-1">
                                        <span>✕</span> {errors.username}
                                    </p>
                                )}
                            </div>

                            {/* Password Field */}
                            <div>
                                <label htmlFor="password" className="block text-sm font-semibold text-gray-900 mb-2">
                                    Password
                                </label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">🔒</span>
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        value={data.password}
                                        autoComplete="current-password"
                                        onChange={(e) => setData('password', e.target.value)}
                                        placeholder="••••••••"
                                        className={`w-full pl-10 pr-12 py-2.5 sm:py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 placeholder-gray-500 ${
                                            errors.password ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-gray-400'
                                        }`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                    >
                                        {showPassword ? '👁️' : '👁️‍🗨️'}
                                    </button>
                                </div>
                                {errors.password && (
                                    <p className="mt-2 text-red-600 text-sm font-medium flex items-center gap-1">
                                        <span>✕</span> {errors.password}
                                    </p>
                                )}
                            </div>

                            {/* Remember Me */}
                            <div className="flex items-center">
                                <input
                                    id="remember"
                                    type="checkbox"
                                    name="remember"
                                    checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                    className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                />
                                <label htmlFor="remember" className="ml-2 text-sm text-gray-600 cursor-pointer hover:text-gray-800 transition-colors">
                                    Remember me
                                </label>
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-semibold py-2.5 sm:py-3 px-4 rounded-lg transition-all duration-200 transform hover:scale-105 disabled:hover:scale-100 disabled:cursor-not-allowed shadow-lg hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-blue-300 flex items-center justify-center gap-2"
                            >
                                {processing ? (
                                    <>
                                        <span className="animate-spin">⏳</span>
                                        Logging in...
                                    </>
                                ) : (
                                    <>
                                        <span>🔓</span>
                                        Sign In
                                    </>
                                )}
                            </button>
                        </form>

                        {/* Divider */}
                        <div className="relative my-6 sm:my-8">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-300"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-3 bg-white text-gray-600 font-medium">Demo Accounts</span>
                            </div>
                        </div>

                        {/* Demo Credentials */}
                        <div className="space-y-3">
                            {/* Officer Account */}
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 sm:p-4 cursor-pointer hover:bg-blue-100 transition-colors"
                                onClick={() => {
                                    setData({ ...data, username: 'officer1', password: 'password' });
                                    setShowPassword(false);
                                }}>
                                <p className="text-xs font-semibold text-blue-900 mb-1">Officer Demo</p>
                                <p className="text-xs text-blue-700">
                                    <span className="font-mono">officer1</span> / <span className="font-mono">password</span>
                                </p>
                            </div>

                            {/* PNP Admin Account */}
                            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 sm:p-4 cursor-pointer hover:bg-amber-100 transition-colors"
                                onClick={() => {
                                    setData({ ...data, username: 'admin_pnp', password: 'password' });
                                    setShowPassword(false);
                                }}>
                                <p className="text-xs font-semibold text-amber-900 mb-1">PNP Admin Demo</p>
                                <p className="text-xs text-amber-700">
                                    <span className="font-mono">admin_pnp</span> / <span className="font-mono">password</span>
                                </p>
                            </div>

                            {/* LGU Admin Account */}
                            <div className="bg-green-50 border border-green-200 rounded-lg p-3 sm:p-4 cursor-pointer hover:bg-green-100 transition-colors"
                                onClick={() => {
                                    setData({ ...data, username: 'admin_lgu', password: 'password' });
                                    setShowPassword(false);
                                }}>
                                <p className="text-xs font-semibold text-green-900 mb-1">LGU Admin Demo</p>
                                <p className="text-xs text-green-700">
                                    <span className="font-mono">admin_lgu</span> / <span className="font-mono">password</span>
                                </p>
                            </div>
                        </div>

                        {/* Footer Info */}
                        <div className="mt-6 sm:mt-8 pt-6 sm:pt-8 border-t border-gray-200">
                            <p className="text-center text-xs sm:text-sm text-gray-600 mb-3">
                                Development Version - Click any demo account above to auto-fill
                            </p>
                            <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                                <div className="text-center p-2 bg-gray-50 rounded">
                                    <p className="font-semibold">Database</p>
                                    <p>traffic_violog</p>
                                </div>
                                <div className="text-center p-2 bg-gray-50 rounded">
                                    <p className="font-semibold">Server</p>
                                    <p>localhost:8000</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Copyright */}
                    <p className="text-center text-blue-100 text-xs sm:text-sm mt-6">
                        © 2025 Traffic Violog System - UA TLMC Capstone Project
                    </p>
                </div>

                {/* Mobile Optimization Styles */}
                <style>{`
                    @keyframes blob {
                        0%, 100% { transform: translate(0, 0) scale(1); }
                        33% { transform: translate(30px, -50px) scale(1.1); }
                        66% { transform: translate(-20px, 20px) scale(0.9); }
                    }
                    .animate-blob {
                        animation: blob 7s infinite;
                    }
                    .animation-delay-2000 {
                        animation-delay: 2s;
                    }
                    .animation-delay-4000 {
                        animation-delay: 4s;
                    }
                    @media (max-width: 640px) {
                        .animate-blob {
                            width: 150px !important;
                            height: 150px !important;
                        }
                    }
                `}</style>
            </div>
        </>
    );
}