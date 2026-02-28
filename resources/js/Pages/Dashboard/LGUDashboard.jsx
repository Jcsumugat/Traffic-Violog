import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import {
    LineChart, Line, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, Legend
} from 'recharts';

const COLORS = ['#2e7ed6', '#0f766e', '#d97706', '#dc2626', '#7c3aed', '#db2777'];

export default function PNPDashboard({
    totalViolations = 0,
    violationsByType = [],
    dailyTrends = [],
    topOfficers = [],
    startDate = '',
    endDate = '',
}) {
    const [dateFrom, setDateFrom] = useState(startDate);
    const [dateTo,   setDateTo]   = useState(endDate);

    const handleFilter = () => {
        router.get('/dashboard', { start_date: dateFrom, end_date: dateTo }, { preserveState: true });
    };

    const stats = [
        { label: 'Total Violations', value: totalViolations, icon: '📋', color: '#2e7ed6', bg: '#eff6ff' },
        { label: 'Vehicle Types',    value: violationsByType.length, icon: '🚗', color: '#0f766e', bg: '#f0fdf9' },
        { label: 'Active Officers',  value: topOfficers.length,      icon: '👮', color: '#d97706', bg: '#fffbeb' },
        { label: 'Days Tracked',     value: dailyTrends.length,      icon: '📅', color: '#7c3aed', bg: '#f5f3ff' },
    ];

    return (
        <AuthenticatedLayout title="PNP Dashboard">
            <Head title="PNP Dashboard" />

            <div style={s.page}>

                {/* ── Header ── */}
                <div style={s.pageHeader}>
                    <div>
                        <h2 style={s.pageTitle}>Violation Analytics</h2>
                        <p style={s.pageSub}>Overview of all recorded traffic violations</p>
                    </div>

                    {/* Date filter */}
                    <div style={s.filterRow}>
                        <input
                            type="date"
                            value={dateFrom}
                            onChange={e => setDateFrom(e.target.value)}
                            style={s.dateInput}
                        />
                        <span style={s.filterSep}>to</span>
                        <input
                            type="date"
                            value={dateTo}
                            onChange={e => setDateTo(e.target.value)}
                            style={s.dateInput}
                        />
                        <button onClick={handleFilter} style={s.filterBtn}>
                            Filter
                        </button>
                    </div>
                </div>

                {/* ── Stat Cards ── */}
                <div style={s.statsGrid}>
                    {stats.map((stat, i) => (
                        <div key={i} style={s.statCard}>
                            <div style={{ ...s.statIcon, background: stat.bg, color: stat.color }}>
                                {stat.icon}
                            </div>
                            <div>
                                <div style={s.statValue}>{stat.value.toLocaleString()}</div>
                                <div style={s.statLabel}>{stat.label}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ── Charts Row ── */}
                <div style={s.chartsRow}>
                    {/* Daily Trend */}
                    <div style={{ ...s.card, flex: 2 }}>
                        <div style={s.cardHeader}>
                            <h3 style={s.cardTitle}>Daily Violations Trend</h3>
                            <span style={s.cardBadge}>{dailyTrends.length} days</span>
                        </div>
                        {dailyTrends.length > 0 ? (
                            <ResponsiveContainer width="100%" height={220}>
                                <LineChart data={dailyTrends} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9ca3af' }} tickLine={false} />
                                    <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '12px' }}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="count"
                                        stroke="#2e7ed6"
                                        strokeWidth={2.5}
                                        dot={{ fill: '#2e7ed6', r: 3 }}
                                        activeDot={{ r: 5 }}
                                        name="Violations"
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <EmptyState label="No trend data available" />
                        )}
                    </div>

                    {/* Vehicle Types Pie */}
                    <div style={{ ...s.card, flex: 1 }}>
                        <div style={s.cardHeader}>
                            <h3 style={s.cardTitle}>Vehicle Types</h3>
                        </div>
                        {violationsByType.length > 0 ? (
                            <>
                                <ResponsiveContainer width="100%" height={180}>
                                    <PieChart>
                                        <Pie
                                            data={violationsByType}
                                            dataKey="count"
                                            nameKey="vehicle_type"
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={70}
                                            innerRadius={40}
                                        >
                                            {violationsByType.map((_, i) => (
                                                <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div style={s.legend}>
                                    {violationsByType.map((item, i) => (
                                        <div key={i} style={s.legendItem}>
                                            <span style={{ ...s.legendDot, background: COLORS[i % COLORS.length] }} />
                                            <span style={s.legendLabel}>{item.vehicle_type}</span>
                                            <span style={s.legendCount}>{item.count}</span>
                                        </div>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <EmptyState label="No vehicle data available" />
                        )}
                    </div>
                </div>

                {/* ── Top Officers ── */}
                <div style={s.card}>
                    <div style={s.cardHeader}>
                        <h3 style={s.cardTitle}>Top Officers by Violations Recorded</h3>
                    </div>
                    {topOfficers.length > 0 ? (
                        <div style={s.table}>
                            <div style={s.tableHeader}>
                                <div style={s.thRank}>#</div>
                                <div style={s.thName}>Officer Name</div>
                                <div style={s.thCount}>Violations Recorded</div>
                            </div>
                            {topOfficers.map((officer, i) => (
                                <div key={i} style={{ ...s.tableRow, background: i % 2 === 0 ? '#ffffff' : '#f9fafb' }}>
                                    <div style={s.tdRank}>
                                        <span style={{
                                            ...s.rankBadge,
                                            background: i === 0 ? '#fef9c3' : i === 1 ? '#f3f4f6' : '#fff7ed',
                                            color: i === 0 ? '#854d0e' : i === 1 ? '#6b7280' : '#9a3412',
                                        }}>
                                            {i + 1}
                                        </span>
                                    </div>
                                    <div style={s.tdName}>{officer.name}</div>
                                    <div style={s.tdCount}>
                                        <div style={s.barWrap}>
                                            <div style={{
                                                ...s.bar,
                                                width: `${(officer.violations_count / (topOfficers[0]?.violations_count || 1)) * 100}%`,
                                            }} />
                                            <span style={s.barLabel}>{officer.violations_count}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <EmptyState label="No officer data available" />
                    )}
                </div>

            </div>
        </AuthenticatedLayout>
    );
}

function EmptyState({ label }) {
    return (
        <div style={s.empty}>
            <span style={s.emptyIcon}>📭</span>
            <span style={s.emptyLabel}>{label}</span>
        </div>
    );
}

const s = {
    page: { display: 'flex', flexDirection: 'column', gap: '20px' },
    pageHeader: {
        display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: '12px',
    },
    pageTitle: { fontSize: '20px', fontWeight: 700, color: '#111827', letterSpacing: '-0.3px' },
    pageSub:   { fontSize: '13px', color: '#6b7280', marginTop: '2px' },
    filterRow: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' },
    filterSep: { fontSize: '12px', color: '#9ca3af' },
    dateInput: {
        padding: '7px 10px', border: '1.5px solid #d1d5db', borderRadius: '7px',
        fontSize: '13px', color: '#374151', fontFamily: 'Inter, sans-serif',
        background: '#fff',
    },
    filterBtn: {
        padding: '7px 16px', background: '#1d64c8', border: 'none', borderRadius: '7px',
        color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
        fontFamily: 'Inter, sans-serif',
    },
    statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px' },
    statCard: {
        background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px',
        padding: '16px', display: 'flex', alignItems: 'center', gap: '14px',
        boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
    },
    statIcon: {
        width: '44px', height: '44px', borderRadius: '10px',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '20px', flexShrink: 0,
    },
    statValue: { fontSize: '22px', fontWeight: 700, color: '#111827', letterSpacing: '-0.5px' },
    statLabel: { fontSize: '12px', color: '#6b7280', marginTop: '1px' },
    chartsRow: { display: 'flex', gap: '16px', flexWrap: 'wrap' },
    card: {
        background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px',
        padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
    },
    cardHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' },
    cardTitle: { fontSize: '14px', fontWeight: 600, color: '#111827' },
    cardBadge: {
        fontSize: '11px', fontWeight: 600, color: '#2e7ed6',
        background: '#eff6ff', padding: '2px 8px', borderRadius: '20px',
    },
    legend: { display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '10px' },
    legendItem: { display: 'flex', alignItems: 'center', gap: '8px' },
    legendDot: { width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0 },
    legendLabel: { fontSize: '12px', color: '#374151', flex: 1 },
    legendCount: { fontSize: '12px', fontWeight: 600, color: '#111827' },
    table: { border: '1px solid #f3f4f6', borderRadius: '8px', overflow: 'hidden' },
    tableHeader: {
        display: 'grid', gridTemplateColumns: '48px 1fr 200px',
        background: '#f9fafb', borderBottom: '1px solid #f3f4f6',
        padding: '8px 14px',
    },
    tableRow: { display: 'grid', gridTemplateColumns: '48px 1fr 200px', padding: '10px 14px', alignItems: 'center' },
    thRank:  { fontSize: '11px', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase' },
    thName:  { fontSize: '11px', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase' },
    thCount: { fontSize: '11px', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase' },
    tdRank:  { display: 'flex' },
    tdName:  { fontSize: '13px', color: '#111827', fontWeight: 500 },
    tdCount: { display: 'flex', alignItems: 'center' },
    rankBadge: {
        width: '22px', height: '22px', borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '11px', fontWeight: 700,
    },
    barWrap: { display: 'flex', alignItems: 'center', gap: '8px', width: '100%' },
    bar: { height: '6px', borderRadius: '3px', background: '#2e7ed6', transition: 'width 0.3s ease', minWidth: '4px' },
    barLabel: { fontSize: '12px', fontWeight: 600, color: '#374151', flexShrink: 0 },
    empty: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', padding: '32px 0' },
    emptyIcon:  { fontSize: '28px' },
    emptyLabel: { fontSize: '13px', color: '#9ca3af' },
};