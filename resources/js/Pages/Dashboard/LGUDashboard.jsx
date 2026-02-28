import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

export default function LGUDashboard({ totalCollected, paymentStatus, overdueTickets, dailyPayments }) {
    const [startDate, setStartDate] = useState(new Date(Date.now() - 30*24*60*60*1000).toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

    const COLORS = ['#10b981', '#ef4444', '#f59e0b', '#6b7280'];

    const paidCount = paymentStatus.find(p => p.status === 'paid')?.count || 0;
    const pendingCount = paymentStatus.find(p => p.status === 'delivered')?.count || 0;
    const totalTickets = paidCount + pendingCount + overdueTickets;
    const collectionRate = totalTickets > 0 ? ((paidCount / totalTickets) * 100).toFixed(1) : 0;

    return (
        <>
            <Head title="LGU Dashboard" />
            
            <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-slate-100 p-4 sm:p-6 lg:p-8">
                {/* Header */}
                <div className="mb-6 sm:mb-8">
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">LGU Dashboard</h1>
                    <p className="text-gray-600 text-sm sm:text-base">Fine Collection & Revenue Tracking</p>
                </div>

                {/* Date Filter */}
                <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 mb-6 sm:mb-8">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                            <input 
                                type="date" 
                                value={startDate} 
                                onChange={(e) => setStartDate(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                            <input 
                                type="date" 
                                value={endDate} 
                                onChange={(e) => setEndDate(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                            />
                        </div>
                        <div className="sm:col-span-2 lg:col-span-2 flex items-end">
                            <button className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200">
                                Apply Filter
                            </button>
                        </div>
                    </div>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
                    <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 border-l-4 border-green-500">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm font-medium">Total Collected</p>
                                <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">₱{Number(totalCollected).toLocaleString('en-PH', {minimumFractionDigits: 2})}</p>
                            </div>
                            <div className="text-4xl text-green-500 opacity-20">💰</div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 border-l-4 border-blue-500">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm font-medium">Paid Tickets</p>
                                <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">{paidCount}</p>
                            </div>
                            <div className="text-4xl text-blue-500 opacity-20">✅</div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 border-l-4 border-amber-500">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm font-medium">Pending</p>
                                <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">{pendingCount}</p>
                            </div>
                            <div className="text-4xl text-amber-500 opacity-20">⏳</div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 border-l-4 border-red-500">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm font-medium">Overdue</p>
                                <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">{overdueTickets}</p>
                            </div>
                            <div className="text-4xl text-red-500 opacity-20">⚠️</div>
                        </div>
                    </div>
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 mb-6 sm:mb-8">
                    {/* Daily Payments Chart */}
                    <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
                        <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">Daily Payments</h2>
                        <div className="w-full h-80 sm:h-96">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={dailyPayments} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                    <XAxis 
                                        dataKey="date" 
                                        stroke="#6b7280"
                                        style={{ fontSize: '12px' }}
                                        tick={{ angle: -45 }}
                                        height={80}
                                    />
                                    <YAxis 
                                        stroke="#6b7280"
                                        style={{ fontSize: '12px' }}
                                        tickFormatter={(value) => `₱${value/1000}k`}
                                    />
                                    <Tooltip 
                                        formatter={(value) => `₱${Number(value).toLocaleString('en-PH', {minimumFractionDigits: 2})}`}
                                        contentStyle={{
                                            backgroundColor: '#fff',
                                            border: '1px solid #e5e7eb',
                                            borderRadius: '8px'
                                        }}
                                    />
                                    <Line 
                                        type="monotone" 
                                        dataKey="amount" 
                                        stroke="#10b981" 
                                        strokeWidth={2}
                                        dot={{ fill: '#10b981', r: 4 }}
                                        activeDot={{ r: 6 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Payment Status Chart */}
                    <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
                        <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">Payment Status</h2>
                        <div className="w-full h-80 sm:h-96">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={paymentStatus}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ status, count }) => `${status} (${count})`}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="count"
                                    >
                                        {paymentStatus.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip 
                                        formatter={(value) => `${value} tickets`}
                                        contentStyle={{
                                            backgroundColor: '#fff',
                                            border: '1px solid #e5e7eb',
                                            borderRadius: '8px'
                                        }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Collection Rate & Status Table */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
                    {/* Collection Rate Card */}
                    <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
                        <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-6">Collection Rate</h2>
                        <div className="text-center">
                            <div className="relative w-40 h-40 mx-auto mb-4">
                                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                                    <circle cx="50" cy="50" r="45" fill="none" stroke="#e5e7eb" strokeWidth="8" />
                                    <circle 
                                        cx="50" 
                                        cy="50" 
                                        r="45" 
                                        fill="none" 
                                        stroke="#10b981" 
                                        strokeWidth="8"
                                        strokeDasharray={`${(collectionRate / 100) * 283} 283`}
                                        strokeLinecap="round"
                                    />
                                </svg>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div>
                                        <p className="text-4xl font-bold text-gray-900">{collectionRate}%</p>
                                        <p className="text-sm text-gray-600">Collected</p>
                                    </div>
                                </div>
                            </div>
                            <p className="text-gray-600 text-sm mt-4">
                                {paidCount} of {totalTickets} tickets paid
                            </p>
                        </div>
                    </div>

                    {/* Payment Status Breakdown */}
                    <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
                        <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-6">Status Breakdown</h2>
                        <div className="space-y-4">
                            {paymentStatus.map((status, idx) => (
                                <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <div 
                                            className="w-4 h-4 rounded-full"
                                            style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                                        />
                                        <div>
                                            <p className="font-semibold text-gray-900 capitalize">{status.status}</p>
                                            <p className="text-sm text-gray-600">{status.count} tickets</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-gray-900">₱{Number(status.total_amount || 0).toLocaleString('en-PH', {minimumFractionDigits: 2})}</p>
                                        <p className="text-sm text-gray-600">{((status.count / totalTickets) * 100).toFixed(1)}%</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}