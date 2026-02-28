import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function PNPDashboard({ totalViolations, violationsByType, dailyTrends, topOfficers }) {
    const [startDate, setStartDate] = useState(new Date(Date.now() - 30*24*60*60*1000).toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

    const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

    return (
        <>
            <Head title="PNP Dashboard" />
            
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 sm:p-6 lg:p-8">
                {/* Header */}
                <div className="mb-6 sm:mb-8">
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">PNP Dashboard</h1>
                    <p className="text-gray-600 text-sm sm:text-base">Traffic Violation Analytics & Monitoring</p>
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
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                            <input 
                                type="date" 
                                value={endDate} 
                                onChange={(e) => setEndDate(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>
                        <div className="sm:col-span-2 lg:col-span-2 flex items-end">
                            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200">
                                Apply Filter
                            </button>
                        </div>
                    </div>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
                    <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 border-l-4 border-blue-500">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm font-medium">Total Violations</p>
                                <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">{totalViolations}</p>
                            </div>
                            <div className="text-4xl text-blue-500 opacity-20">📋</div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 border-l-4 border-red-500">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm font-medium">Critical</p>
                                <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">
                                    {violationsByType.length > 0 ? Math.max(...violationsByType.map(v => v.count)) : 0}
                                </p>
                            </div>
                            <div className="text-4xl text-red-500 opacity-20">⚠️</div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 border-l-4 border-green-500">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm font-medium">Officers</p>
                                <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">{topOfficers.length}</p>
                            </div>
                            <div className="text-4xl text-green-500 opacity-20">👮</div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 border-l-4 border-purple-500">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm font-medium">Avg/Day</p>
                                <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">
                                    {Math.round(totalViolations / 30)}
                                </p>
                            </div>
                            <div className="text-4xl text-purple-500 opacity-20">📊</div>
                        </div>
                    </div>
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 mb-6 sm:mb-8">
                    {/* Daily Trends Chart */}
                    <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
                        <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">Daily Trends</h2>
                        <div className="w-full h-80 sm:h-96">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={dailyTrends} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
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
                                    />
                                    <Tooltip 
                                        contentStyle={{
                                            backgroundColor: '#fff',
                                            border: '1px solid #e5e7eb',
                                            borderRadius: '8px'
                                        }}
                                    />
                                    <Line 
                                        type="monotone" 
                                        dataKey="count" 
                                        stroke="#3b82f6" 
                                        strokeWidth={2}
                                        dot={{ fill: '#3b82f6', r: 4 }}
                                        activeDot={{ r: 6 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Violations by Type Chart */}
                    <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
                        <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">By Vehicle Type</h2>
                        <div className="w-full h-80 sm:h-96">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={violationsByType} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                    <XAxis 
                                        dataKey="vehicle_type" 
                                        stroke="#6b7280"
                                        style={{ fontSize: '12px' }}
                                        tick={{ angle: -45 }}
                                        height={80}
                                    />
                                    <YAxis 
                                        stroke="#6b7280"
                                        style={{ fontSize: '12px' }}
                                    />
                                    <Tooltip 
                                        contentStyle={{
                                            backgroundColor: '#fff',
                                            border: '1px solid #e5e7eb',
                                            borderRadius: '8px'
                                        }}
                                    />
                                    <Bar dataKey="count" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Top Officers Table */}
                <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
                    <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">Top Officers</h2>
                    
                    {/* Mobile view - Cards */}
                    <div className="grid grid-cols-1 sm:hidden gap-3">
                        {topOfficers.map((officer, idx) => (
                            <div key={idx} className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="font-semibold text-gray-900">{idx + 1}. {officer.name}</span>
                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                                        {officer.violations_count}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-600">Violations recorded</p>
                            </div>
                        ))}
                    </div>

                    {/* Desktop view - Table */}
                    <div className="hidden sm:block overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-200">
                                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-900">Rank</th>
                                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-900">Officer Name</th>
                                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-900">Violations</th>
                                </tr>
                            </thead>
                            <tbody>
                                {topOfficers.map((officer, idx) => (
                                    <tr key={idx} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                                        <td className="py-3 px-4">
                                            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold text-sm">
                                                {idx + 1}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 text-gray-900 font-medium">{officer.name}</td>
                                        <td className="py-3 px-4 text-right">
                                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                                                {officer.violations_count}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {topOfficers.length === 0 && (
                        <div className="text-center py-8">
                            <p className="text-gray-500">No officers yet</p>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}