import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import {
    AreaChart, Area, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer,
} from 'recharts';

const COLORS = ['#15803d', '#d97706', '#dc2626', '#1d64c8', '#7c3aed', '#db2777'];

const STATUS_CONFIG = {
    issued:    { label: 'Issued',    color: '#1d4ed8', bg: '#dbeafe' },
    delivered: { label: 'Delivered', color: '#4338ca', bg: '#e0e7ff' },
    paid:      { label: 'Paid',      color: '#15803d', bg: '#dcfce7' },
    overdue:   { label: 'Overdue',   color: '#dc2626', bg: '#fee2e2' },
    disputed:  { label: 'Disputed',  color: '#d97706', bg: '#fef3c7' },
    dismissed: { label: 'Dismissed', color: '#6b7280', bg: '#f3f4f6' },
};

function EmptyState({ label }) {
    return (
        <div style={s.empty}>
            <span style={s.emptyIcon}>📭</span>
            <span style={s.emptyLabel}>{label}</span>
        </div>
    );
}

export default function LGUDashboard({
    totalCollected  = 0,
    paymentStatus   = [],
    overdueTickets  = 0,
    dailyPayments   = [],
    startDate       = '',
    endDate         = '',
}) {
    const [dateFrom, setDateFrom] = useState(startDate);
    const [dateTo,   setDateTo]   = useState(endDate);

    const handleFilter = () => {
        router.get('/dashboard', { start_date: dateFrom, end_date: dateTo }, { preserveState: true });
    };

    const totalFines      = paymentStatus.reduce((s, p) => s + parseFloat(p.total_amount || 0), 0);
    const paidAmount      = paymentStatus.find(p => p.status === 'paid')?.total_amount || 0;
    const collectionRate  = totalFines > 0 ? ((paidAmount / totalFines) * 100).toFixed(1) : 0;

    const formatMoney = v =>
        `₱${parseFloat(v || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`;

    const stats = [
        { label: 'Total Collected',  value: formatMoney(totalCollected), icon: '💰', color: '#15803d', bg: '#dcfce7' },
        { label: 'Total Fines',      value: formatMoney(totalFines),     icon: '📋', color: '#1d64c8', bg: '#dbeafe' },
        { label: 'Collection Rate',  value: `${collectionRate}%`,        icon: '📈', color: '#d97706', bg: '#fef3c7' },
        { label: 'Overdue Tickets',  value: overdueTickets,              icon: '⚠️', color: '#dc2626', bg: '#fee2e2' },
    ];

    const maxPayment = Math.max(...paymentStatus.map(p => p.count), 1);

    return (
        <AuthenticatedLayout title="LGU Dashboard">
            <Head title="LGU Treasurer Dashboard" />

            <div style={s.page}>

                {/* ── Overdue Alert ── */}
                {overdueTickets > 0 && (
                    <div style={s.alert}>
                        ⚠️ <strong>{overdueTickets} overdue ticket{overdueTickets > 1 ? 's' : ''}</strong> require immediate attention.
                    </div>
                )}

                {/* ── Header ── */}
                <div style={s.pageHeader}>
                    <div>
                        <h2 style={s.pageTitle}>Revenue & Collections</h2>
                        <p style={s.pageSub}>Track fine collection and payment status</p>
                    </div>
                    <div style={s.filterRow}>
                        <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={s.dateInput} />
                        <span style={s.filterSep}>to</span>
                        <input type="date" value={dateTo}   onChange={e => setDateTo(e.target.value)}   style={s.dateInput} />
                        <button onClick={handleFilter} style={s.filterBtn}>Filter</button>
                    </div>
                </div>

                {/* ── Stat Cards ── */}
                <div style={s.statsGrid}>
                    {stats.map((stat, i) => (
                        <div key={i} style={s.statCard}>
                            <div style={{ ...s.statIcon, background: stat.bg, color: stat.color }}>{stat.icon}</div>
                            <div>
                                <div style={s.statValue}>{stat.value}</div>
                                <div style={s.statLabel}>{stat.label}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ── Charts Row ── */}
                <div style={s.chartsRow}>
                    {/* Daily Revenue Area Chart */}
                    <div style={{ ...s.card, flex: 2 }}>
                        <div style={s.cardHeader}>
                            <h3 style={s.cardTitle}>Daily Revenue</h3>
                            <span style={s.cardBadge}>{dailyPayments.length} days</span>
                        </div>
                        {dailyPayments.length > 0 ? (
                            <ResponsiveContainer width="100%" height={220}>
                                <AreaChart data={dailyPayments} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                                    <defs>
                                        <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%"  stopColor="#15803d" stopOpacity={0.2} />
                                            <stop offset="95%" stopColor="#15803d" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9ca3af' }} tickLine={false} />
                                    <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} tickLine={false} axisLine={false}
                                        tickFormatter={v => `₱${(v/1000).toFixed(0)}k`} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '12px' }}
                                        formatter={v => [formatMoney(v), 'Collected']}
                                    />
                                    <Area type="monotone" dataKey="amount" stroke="#15803d" strokeWidth={2.5}
                                        fill="url(#revenueGrad)" dot={{ fill: '#15803d', r: 3 }} name="Revenue" />
                                </AreaChart>
                            </ResponsiveContainer>
                        ) : (
                            <EmptyState label="No revenue data available" />
                        )}
                    </div>

                    {/* Ticket Status Pie */}
                    <div style={{ ...s.card, flex: 1 }}>
                        <div style={s.cardHeader}>
                            <h3 style={s.cardTitle}>Ticket Status</h3>
                        </div>
                        {paymentStatus.length > 0 ? (
                            <>
                                <ResponsiveContainer width="100%" height={160}>
                                    <PieChart>
                                        <Pie data={paymentStatus} dataKey="count" nameKey="status"
                                            cx="50%" cy="50%" outerRadius={65} innerRadius={38}>
                                            {paymentStatus.map((item, i) => (
                                                <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                                            formatter={(v, n) => [v, STATUS_CONFIG[n]?.label || n]} />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div style={s.legend}>
                                    {paymentStatus.map((item, i) => {
                                        const cfg = STATUS_CONFIG[item.status] || { label: item.status, color: '#6b7280', bg: '#f3f4f6' };
                                        return (
                                            <div key={i} style={s.legendItem}>
                                                <span style={{ ...s.legendDot, background: COLORS[i % COLORS.length] }} />
                                                <span style={s.legendLabel}>{cfg.label}</span>
                                                <span style={s.legendCount}>{item.count}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </>
                        ) : (
                            <EmptyState label="No ticket data available" />
                        )}
                    </div>
                </div>

                {/* ── Payment Status Summary Table ── */}
                <div style={s.card}>
                    <div style={s.cardHeader}>
                        <h3 style={s.cardTitle}>Payment Status Summary</h3>
                    </div>
                    {paymentStatus.length > 0 ? (
                        <div style={s.table}>
                            <div style={s.tableHeader}>
                                <div style={s.th}>Status</div>
                                <div style={s.th}>Count</div>
                                <div style={s.th}>Total Amount</div>
                                <div style={s.th}>Share</div>
                            </div>
                            {paymentStatus.map((item, i) => {
                                const cfg   = STATUS_CONFIG[item.status] || { label: item.status, color: '#6b7280', bg: '#f3f4f6' };
                                const share = Math.round((item.count / Math.max(paymentStatus.reduce((s, p) => s + p.count, 0), 1)) * 100);
                                return (
                                    <div key={i} style={{ ...s.tableRow, background: i % 2 === 0 ? '#fff' : '#f9fafb' }}>
                                        <div>
                                            <span style={{
                                                display: 'inline-flex', alignItems: 'center', gap: 5,
                                                padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                                                background: cfg.bg, color: cfg.color,
                                            }}>
                                                {cfg.label}
                                            </span>
                                        </div>
                                        <div style={s.td}>{item.count}</div>
                                        <div style={{ ...s.td, fontWeight: 600, color: '#15803d' }}>{formatMoney(item.total_amount)}</div>
                                        <div style={{ ...s.td }}>
                                            <div style={s.barWrap}>
                                                <div style={{ ...s.bar, width: `${share}%` }} />
                                                <span style={s.barLabel}>{share}%</span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <EmptyState label="No payment data available" />
                    )}
                </div>

            </div>
        </AuthenticatedLayout>
    );
}

const s = {
    page:       { display: 'flex', flexDirection: 'column', gap: '20px' },
    alert: {
        background: '#fef2f2', border: '1px solid #fecaca', borderLeft: '4px solid #dc2626',
        borderRadius: '10px', padding: '12px 16px', fontSize: '14px', color: '#991b1b', fontWeight: 500,
    },
    pageHeader: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' },
    pageTitle:  { fontSize: '20px', fontWeight: 700, color: '#111827', letterSpacing: '-0.3px' },
    pageSub:    { fontSize: '13px', color: '#6b7280', marginTop: '2px' },
    filterRow:  { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' },
    filterSep:  { fontSize: '12px', color: '#9ca3af' },
    dateInput:  { padding: '7px 10px', border: '1.5px solid #d1d5db', borderRadius: '7px', fontSize: '13px', color: '#374151', background: '#fff' },
    filterBtn:  { padding: '7px 16px', background: '#1d64c8', border: 'none', borderRadius: '7px', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' },
    statsGrid:  { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px' },
    statCard:   { background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' },
    statIcon:   { width: '44px', height: '44px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', flexShrink: 0 },
    statValue:  { fontSize: '20px', fontWeight: 700, color: '#111827', letterSpacing: '-0.5px' },
    statLabel:  { fontSize: '12px', color: '#6b7280', marginTop: '1px' },
    chartsRow:  { display: 'flex', gap: '16px', flexWrap: 'wrap' },
    card:       { background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' },
    cardHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' },
    cardTitle:  { fontSize: '14px', fontWeight: 600, color: '#111827' },
    cardBadge:  { fontSize: '11px', fontWeight: 600, color: '#15803d', background: '#dcfce7', padding: '2px 8px', borderRadius: '20px' },
    legend:     { display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '10px' },
    legendItem: { display: 'flex', alignItems: 'center', gap: '8px' },
    legendDot:  { width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0 },
    legendLabel:{ fontSize: '12px', color: '#374151', flex: 1 },
    legendCount:{ fontSize: '12px', fontWeight: 600, color: '#111827' },
    table:      { border: '1px solid #f3f4f6', borderRadius: '8px', overflow: 'hidden' },
    tableHeader:{ display: 'grid', gridTemplateColumns: '1fr 80px 160px 160px', background: '#f9fafb', borderBottom: '1px solid #f3f4f6', padding: '8px 14px' },
    tableRow:   { display: 'grid', gridTemplateColumns: '1fr 80px 160px 160px', padding: '10px 14px', alignItems: 'center' },
    th:         { fontSize: '11px', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase' },
    td:         { fontSize: '13px', color: '#111827' },
    barWrap:    { display: 'flex', alignItems: 'center', gap: '8px', width: '100%' },
    bar:        { height: '6px', borderRadius: '3px', background: '#15803d', transition: 'width 0.3s ease', minWidth: '4px' },
    barLabel:   { fontSize: '12px', fontWeight: 600, color: '#374151', flexShrink: 0 },
    empty:      { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', padding: '32px 0' },
    emptyIcon:  { fontSize: '28px' },
    emptyLabel: { fontSize: '13px', color: '#9ca3af' },
};