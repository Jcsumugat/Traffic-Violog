import { Head, router } from '@inertiajs/react';
import { useEffect } from 'react';

// ─── Status label maps ────────────────────────────────────────────────────────
const VIOLATION_STATUS_LABEL = {
    recorded:  'Recorded',
    submitted: 'Submitted',
    ticketed:  'Ticketed',
    paid:      'Paid',
    contested: 'Contested',
    dismissed: 'Dismissed',
};

const ETICKET_STATUS_LABEL = {
    issued:    'Issued',
    delivered: 'Delivered',
    paid:      'Paid',
    overdue:   'Overdue',
    disputed:  'Disputed',
    dismissed: 'Dismissed',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatDate(raw) {
    if (!raw) return '—';
    const d = new Date(raw);
    if (isNaN(d)) return raw;
    return d.toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
}

function formatMoney(val) {
    return `₱${Number(val || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`;
}

// ─── Print Page ───────────────────────────────────────────────────────────────
export default function Print({
    violations     = { data: [] },
    filters        = {},
    violationTypes = [],
    stats          = {},
    byStatus       = {},
    byType         = [],
    topOffenders   = [],
    generatedAt    = null,
}) {
    const list         = violations.data || [];
    const printDate    = generatedAt
        ? new Date(generatedAt).toLocaleString('en-PH', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })
        : new Date().toLocaleString('en-PH', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });

    const hasFilters = filters.search || filters.status || filters.eticket_status
        || filters.violation_type_id || filters.date_from || filters.date_to;

    // Auto-trigger print dialog after render
    useEffect(() => {
        const t = setTimeout(() => window.print(), 400);
        return () => clearTimeout(t);
    }, []);

    const totalViolations = stats.total_violations || 1;

    const VIOLATION_STATUS_STYLE = {
        recorded:  { color: '#374151', border: '#d1d5db' },
        submitted: { color: '#1d64c8', border: '#93c5fd' },
        ticketed:  { color: '#d97706', border: '#fcd34d' },
        paid:      { color: '#15803d', border: '#86efac' },
        contested: { color: '#7c3aed', border: '#c4b5fd' },
        dismissed: { color: '#6b7280', border: '#e5e7eb' },
    };

    const ETICKET_STATUS_STYLE = {
        issued:    { color: '#374151', border: '#d1d5db' },
        delivered: { color: '#1d64c8', border: '#93c5fd' },
        paid:      { color: '#15803d', border: '#86efac' },
        overdue:   { color: '#dc2626', border: '#fca5a5' },
        disputed:  { color: '#7c3aed', border: '#c4b5fd' },
        dismissed: { color: '#6b7280', border: '#e5e7eb' },
    };

    return (
        <>
            <Head title="Print Report – Traffic Violations" />

            {/* ── Screen-only toolbar ── */}
            <div className="screen-toolbar">
                <div className="toolbar-inner">
                    <div className="toolbar-brand">
                        <span className="brand-dot" />
                        Traffic Violog · Print Preview
                    </div>
                    <div className="toolbar-actions">
                        <button className="btn-back" onClick={() => router.get('/reports')}>
                            ← Back to Reports
                        </button>
                        <button className="btn-print" onClick={() => window.print()}>
                            🖨️ Print / Save PDF
                        </button>
                    </div>
                </div>
            </div>

            {/* ── Print document ── */}
            <div className="print-doc">

                {/* Cover Header */}
                <header className="doc-header">
                    <div className="doc-header-left">
                        <div className="doc-title-block">
                            <p className="doc-agency">Republic of the Philippines · Traffic Enforcement Unit</p>
                            <h1 className="doc-title">Traffic Violations Report</h1>
                            <p className="doc-subtitle">
                                Official Record — {hasFilters ? 'Filtered View' : 'All Records'}
                            </p>
                        </div>
                    </div>
                    <div className="doc-header-right">
                        <div className="doc-meta-row"><span className="meta-label">Generated</span><span className="meta-value">{printDate}</span></div>
                        <div className="doc-meta-row"><span className="meta-label">Total Records</span><span className="meta-value">{violations.total ?? list.length}</span></div>
                        {violations.last_page > 1 && (
                            <div className="doc-meta-row">
                                <span className="meta-label">Page</span>
                                <span className="meta-value">{violations.current_page} of {violations.last_page}</span>
                            </div>
                        )}
                        <div className="doc-meta-row"><span className="meta-label">Prepared by</span><span className="meta-value">PNP Admin</span></div>
                    </div>
                </header>

                <div className="doc-rule" />

                {/* Active Filters */}
                {hasFilters && (
                    <div className="filter-notice">
                        <span className="filter-notice-label">Active Filters:</span>
                        {filters.search        && <span className="filter-chip">Search: "{filters.search}"</span>}
                        {filters.status        && <span className="filter-chip">Status: {VIOLATION_STATUS_LABEL[filters.status] || filters.status}</span>}
                        {filters.eticket_status && <span className="filter-chip">E-Ticket: {ETICKET_STATUS_LABEL[filters.eticket_status] || filters.eticket_status}</span>}
                        {filters.date_from     && <span className="filter-chip">From: {filters.date_from}</span>}
                        {filters.date_to       && <span className="filter-chip">To: {filters.date_to}</span>}
                    </div>
                )}

                {/* Summary Stats */}
                <section className="section">
                    <h2 className="section-title">Executive Summary</h2>
                    <div className="stats-grid">
                        <div className="stat-box">
                            <div className="stat-num">{(stats.total_violations ?? 0).toLocaleString()}</div>
                            <div className="stat-lbl">Total Violations</div>
                            <div className="stat-sub">{stats.pending_count ?? 0} pending action</div>
                        </div>
                        <div className="stat-box">
                            <div className="stat-num">{(stats.total_etickets ?? 0).toLocaleString()}</div>
                            <div className="stat-lbl">E-Tickets Issued</div>
                            <div className="stat-sub">{stats.paid_count ?? 0} paid</div>
                        </div>
                        <div className="stat-box stat-box--revenue">
                            <div className="stat-num">{formatMoney(stats.total_collected)}</div>
                            <div className="stat-lbl">Revenue Collected</div>
                            <div className="stat-sub">from payments recorded</div>
                        </div>
                        <div className="stat-box stat-box--overdue">
                            <div className="stat-num">{(stats.overdue_count ?? 0).toLocaleString()}</div>
                            <div className="stat-lbl">Overdue Tickets</div>
                            <div className="stat-sub">require follow-up</div>
                        </div>
                    </div>
                </section>

                {/* Breakdown: Status + Types */}
                <section className="section section--2col">
                    {/* Violations by Status */}
                    <div>
                        <h2 className="section-title">Violations by Status</h2>
                        <table className="breakdown-table">
                            <thead>
                                <tr>
                                    <th>Status</th>
                                    <th className="text-right">Count</th>
                                    <th className="text-right">Share</th>
                                </tr>
                            </thead>
                            <tbody>
                                {Object.entries(VIOLATION_STATUS_LABEL).map(([key, label]) => {
                                    const count = byStatus[key] || 0;
                                    const pct   = ((count / totalViolations) * 100).toFixed(1);
                                    const style = VIOLATION_STATUS_STYLE[key] || {};
                                    return (
                                        <tr key={key}>
                                            <td>
                                                <span className="status-pill" style={{ color: style.color, borderColor: style.border }}>
                                                    {label}
                                                </span>
                                            </td>
                                            <td className="text-right fw-bold">{count}</td>
                                            <td className="text-right text-muted">{pct}%</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Top Violation Types */}
                    <div>
                        <h2 className="section-title">Top Violation Types</h2>
                        <table className="breakdown-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Type</th>
                                    <th className="text-right">Count</th>
                                </tr>
                            </thead>
                            <tbody>
                                {byType.length === 0
                                    ? <tr><td colSpan={3} className="text-muted text-center">No data</td></tr>
                                    : byType.map((t, i) => (
                                        <tr key={t.id}>
                                            <td className="text-muted">{i + 1}</td>
                                            <td>{t.name}</td>
                                            <td className="text-right fw-bold">{t.violations_count || 0}</td>
                                        </tr>
                                    ))
                                }
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* Top Repeat Offenders */}
                {topOffenders.length > 0 && (
                    <section className="section">
                        <h2 className="section-title section-title--warning">⚠ Top Repeat Offenders</h2>
                        <table className="breakdown-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Violator Name</th>
                                    <th>Plate Number</th>
                                    <th className="text-right">Offenses</th>
                                    <th>Last Offense</th>
                                </tr>
                            </thead>
                            <tbody>
                                {topOffenders.map((o, i) => (
                                    <tr key={i} className={i === 0 ? 'row-highlight' : ''}>
                                        <td className="fw-bold">{i + 1}</td>
                                        <td className="fw-bold">{o.violator_name}</td>
                                        <td className="mono">{o.vehicle_plate || '—'}</td>
                                        <td className="text-right">
                                            <span className={`offense-badge ${o.offense_count >= 3 ? 'offense-badge--danger' : 'offense-badge--warn'}`}>
                                                {o.offense_count}
                                            </span>
                                        </td>
                                        <td>{formatDate(o.last_offense)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </section>
                )}

                {/* Violations Detail Table */}
                <section className="section">
                    <h2 className="section-title">Violation Records</h2>
                    {list.length === 0 ? (
                        <p className="text-muted">No records match the selected filters.</p>
                    ) : (
                        <table className="main-table">
                            <colgroup>
                                <col /><col /><col /><col /><col />
                                <col /><col /><col /><col /><col />
                            </colgroup>
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Date</th>
                                    <th>Violator</th>
                                    <th>Vehicle / Plate</th>
                                    <th>Violation</th>
                                    <th>Fine</th>
                                    <th>Officer</th>
                                    <th>Status</th>
                                    <th>E-Ticket</th>
                                    <th>Ticket Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {list.map((v, i) => {
                                    const vStyle = VIOLATION_STATUS_STYLE[v.status] || VIOLATION_STATUS_STYLE.recorded;
                                    const eStyle = v.eticket ? (ETICKET_STATUS_STYLE[v.eticket.status] || ETICKET_STATUS_STYLE.issued) : null;
                                    return (
                                        <tr key={v.id} className={i % 2 === 1 ? 'row-alt' : ''}>
                                            <td className="mono fw-bold">#{i+1}</td>
                                            <td className="nowrap">{formatDate(v.violation_date)}</td>
                                            <td>
                                                <div className="fw-bold">{v.violator_name}</div>
                                                {v.violator_contact && <div className="text-muted small">{v.violator_contact}</div>}
                                                {v.attempt_count > 1 && <div className="repeat-flag">Offense #{v.attempt_count}</div>}
                                            </td>
                                            <td>
                                                <div>{v.vehicle_type}</div>
                                                <div className="mono small">{v.vehicle_plate || '—'}</div>
                                            </td>
                                            <td>{v.violation_type?.name || '—'}</td>
                                            <td className="nowrap">{formatMoney(v.violation_type?.base_fine)}</td>
                                            <td className="nowrap">
                                                {v.officer ? `${v.officer.first_name} ${v.officer.last_name}` : '—'}
                                            </td>
                                            <td>
                                                <span className="status-pill" style={{ color: vStyle.color, borderColor: vStyle.border }}>
                                                    {VIOLATION_STATUS_LABEL[v.status] || v.status}
                                                </span>
                                            </td>
                                            <td className="mono small">{v.eticket?.ticket_number || '—'}</td>
                                            <td>
                                                {v.eticket && eStyle
                                                    ? <span className="status-pill" style={{ color: eStyle.color, borderColor: eStyle.border }}>
                                                        {ETICKET_STATUS_LABEL[v.eticket.status] || v.eticket.status}
                                                      </span>
                                                    : <span className="text-muted small">—</span>
                                                }
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </section>

                {/* Pagination note if multi-page */}
                {violations.last_page > 1 && (
                    <p className="page-note">
                        Showing page {violations.current_page} of {violations.last_page} —
                        records {violations.from} to {violations.to} of {violations.total} total.
                        Return to the Reports page and change filters or page to print other records.
                    </p>
                )}

                {/* Footer */}
                <footer className="doc-footer">
                    <div className="footer-left">
                        <strong>Traffic Violog</strong> · PNP–LGU Traffic Enforcement System
                    </div>
                    <div className="footer-center">
                        OFFICIAL DOCUMENT — FOR AUTHORIZED USE ONLY
                    </div>
                    <div className="footer-right">
                        Generated: {printDate}
                    </div>
                </footer>

            </div>

            {/* ── Styles ── */}
            <style>{`
                /* ── Reset ── */
                *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

                /* ── Screen toolbar (hidden on print) ── */
                .screen-toolbar {
                    position: fixed; top: 0; left: 0; right: 0; z-index: 100;
                    background: #1e293b; border-bottom: 1px solid #334155;
                    padding: 0 24px; height: 52px;
                    display: flex; align-items: center;
                }
                .toolbar-inner { width: 100%; display: flex; align-items: center; justify-content: space-between; }
                .toolbar-brand {
                    display: flex; align-items: center; gap: 8px;
                    font-family: 'Georgia', serif; font-size: 14px; color: #cbd5e1; letter-spacing: 0.02em;
                }
                .brand-dot { width: 8px; height: 8px; border-radius: 50%; background: #3b82f6; flex-shrink: 0; }
                .toolbar-actions { display: flex; gap: 8px; }
                .btn-back {
                    padding: 7px 14px; background: transparent; border: 1px solid #475569;
                    border-radius: 6px; color: #94a3b8; font-size: 13px; cursor: pointer;
                    font-family: 'Georgia', serif;
                }
                .btn-back:hover { background: #334155; color: #e2e8f0; }
                .btn-print {
                    padding: 7px 16px; background: #2563eb; border: none;
                    border-radius: 6px; color: #fff; font-size: 13px; font-weight: 600;
                    cursor: pointer; font-family: 'Georgia', serif;
                }
                .btn-print:hover { background: #1d4ed8; }

                /* ── Document wrapper ── */
                body {
                    background: #e2e8f0;
                    font-family: 'Georgia', 'Times New Roman', serif;
                    color: #111827;
                }
                .print-doc {
                    width: 210mm;
                    /* No min-height — let content determine height, no forced blank space */
                    margin: 40px auto 40px;
                    background: #ffffff;
                    padding: 12mm 14mm 12mm;
                    box-shadow: 0 4px 40px rgba(0,0,0,0.18);
                    border: 1px solid #d1d5db;
                }

                /* ── Header ── */
                .doc-header {
                    display: flex; align-items: flex-start;
                    justify-content: space-between; gap: 16px;
                    margin-bottom: 8px;
                }
                .doc-header-left { display: flex; align-items: center; gap: 12px; }
                .doc-seal {
                    width: 46px; height: 46px; border-radius: 50%;
                    border: 2px solid #1e3a5f;
                    display: flex; align-items: center; justify-content: center;
                    font-size: 20px; flex-shrink: 0; background: #f0f6ff;
                }
                .doc-agency { font-size: 8px; text-transform: uppercase; letter-spacing: 0.12em; color: #6b7280; margin-bottom: 3px; }
                .doc-title { font-family: 'Georgia', serif; font-size: 17px; font-weight: 700; color: #0f172a; letter-spacing: -0.2px; line-height: 1.2; margin-bottom: 2px; }
                .doc-subtitle { font-size: 10px; color: #6b7280; font-style: italic; }
                .doc-header-right { text-align: right; font-size: 10px; flex-shrink: 0; }
                .doc-meta-row { display: flex; gap: 8px; justify-content: flex-end; margin-bottom: 2px; }
                .meta-label { color: #6b7280; }
                .meta-value { color: #111827; font-weight: 600; }
                .doc-rule { border: none; border-top: 2px solid #1e3a5f; margin-bottom: 3px; }
                .doc-rule + * { border-top: 1px solid #e5e7eb; padding-top: 8px; }

                /* ── Filter notice ── */
                .filter-notice {
                    display: flex; flex-wrap: wrap; align-items: center; gap: 5px;
                    padding: 5px 8px; background: #f8fafc; border: 1px solid #e2e8f0;
                    border-radius: 4px; margin-bottom: 10px; font-size: 9.5px;
                }
                .filter-notice-label { font-weight: 700; color: #374151; }
                .filter-chip { background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; padding: 1px 7px; border-radius: 20px; font-size: 9.5px; }

                /* ── Sections ── */
                .section { margin-bottom: 12px; }
                .section--2col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
                .section-title {
                    font-family: 'Georgia', serif; font-size: 11px; font-weight: 700;
                    text-transform: uppercase; letter-spacing: 0.09em; color: #1e3a5f;
                    border-bottom: 1.5px solid #1e3a5f; padding-bottom: 3px; margin-bottom: 8px;
                }
                .section-title--warning { color: #b45309; border-color: #b45309; }

                /* ── Summary Stats ── */
                .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
                .stat-box { border: 1px solid #e5e7eb; border-radius: 5px; padding: 8px 10px; background: #f9fafb; }
                .stat-box--revenue { border-color: #bbf7d0; background: #f0fdf4; }
                .stat-box--overdue { border-color: #fecaca; background: #fef2f2; }
                .stat-num { font-size: 17px; font-weight: 700; color: #0f172a; font-family: 'Georgia', serif; line-height: 1; margin-bottom: 2px; }
                .stat-box--revenue .stat-num { color: #15803d; }
                .stat-box--overdue .stat-num { color: #dc2626; }
                .stat-lbl { font-size: 9px; font-weight: 700; color: #374151; margin-bottom: 1px; }
                .stat-sub { font-size: 8.5px; color: #9ca3af; }

                /* ── Breakdown tables ── */
                .breakdown-table { width: 100%; border-collapse: collapse; font-size: 9.5px; }
                .breakdown-table th {
                    font-size: 8px; text-transform: uppercase; letter-spacing: 0.07em;
                    color: #6b7280; font-weight: 700;
                    border-bottom: 1px solid #e5e7eb; padding: 4px 5px; background: #f9fafb;
                }
                .breakdown-table td { padding: 4px 5px; border-bottom: 1px solid #f3f4f6; color: #111827; vertical-align: middle; }
                .breakdown-table tr:last-child td { border-bottom: none; }

                /* ── Main violations table ──
                   Use table-layout: fixed + explicit col widths to prevent overlap */
                .main-table { width: 100%; border-collapse: collapse; font-size: 8px; table-layout: fixed; }
                .main-table colgroup col:nth-child(1)  { width: 5%; }   /* Ref # */
                .main-table colgroup col:nth-child(2)  { width: 9%; }   /* Date */
                .main-table colgroup col:nth-child(3)  { width: 14%; }  /* Violator */
                .main-table colgroup col:nth-child(4)  { width: 10%; }  /* Vehicle/Plate */
                .main-table colgroup col:nth-child(5)  { width: 12%; }  /* Violation */
                .main-table colgroup col:nth-child(6)  { width: 8%; }   /* Fine */
                .main-table colgroup col:nth-child(7)  { width: 12%; }  /* Officer */
                .main-table colgroup col:nth-child(8)  { width: 9%; }   /* Status */
                .main-table colgroup col:nth-child(9)  { width: 12%; }  /* E-Ticket # */
                .main-table colgroup col:nth-child(10) { width: 9%; }   /* Ticket Status */
                .main-table th {
                    font-size: 7px; text-transform: uppercase; letter-spacing: 0.06em;
                    color: #6b7280; font-weight: 700; background: #f1f5f9;
                    border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0;
                    padding: 5px 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
                }
                .main-table td {
                    padding: 4px 4px; border-bottom: 1px solid #f3f4f6;
                    vertical-align: top; line-height: 1.3;
                    overflow: hidden; word-break: break-word;
                }
                .row-alt td { background: #f9fafb; }
                .row-highlight td { background: #fef9c3; }

                /* ── Shared helpers ── */
                .fw-bold     { font-weight: 700; }
                .text-right  { text-align: right; }
                .text-center { text-align: center; }
                .text-muted  { color: #9ca3af; }
                .nowrap      { white-space: nowrap; }
                .small       { font-size: 7.5px; }
                .mono        { font-family: 'Courier New', monospace; letter-spacing: 0.3px; }

                /* ── Status pill ── */
                .status-pill {
                    display: inline-block; border: 1px solid currentColor; border-radius: 20px;
                    padding: 1px 5px; font-size: 7.5px; font-weight: 700; white-space: nowrap;
                }

                /* ── Offense badge ── */
                .offense-badge { display: inline-block; border-radius: 20px; padding: 1px 6px; font-size: 9px; font-weight: 700; }
                .offense-badge--danger { background: #fef2f2; color: #dc2626; }
                .offense-badge--warn   { background: #fffbeb; color: #d97706; }

                /* ── Repeat flag ── */
                .repeat-flag { font-size: 7px; font-weight: 700; color: #dc2626; background: #fef2f2; border-radius: 10px; padding: 1px 4px; display: inline-block; margin-top: 1px; }

                /* ── Pagination note ── */
                .page-note { font-size: 9px; color: #6b7280; font-style: italic; border-top: 1px solid #e5e7eb; padding-top: 6px; margin-top: 4px; }

                /* ── Footer ── */
                .doc-footer {
                    display: flex; justify-content: space-between; align-items: flex-end;
                    border-top: 2px solid #1e3a5f; padding-top: 6px; margin-top: 14px;
                    font-size: 8px; color: #374151;
                }
                .footer-center { text-align: center; font-weight: 700; letter-spacing: 0.06em; color: #6b7280; }
                .footer-right  { text-align: right; color: #9ca3af; }

                /* ── Print media ── */
                @media print {
                    .screen-toolbar { display: none !important; }
                    body { background: #fff !important; }
                    .print-doc {
                        width: 100% !important; margin: 0 !important;
                        padding: 2mm 8mm !important;
                        box-shadow: none !important; border: none !important;
                    }
                    /* Allow sections to break across pages naturally — no forced page gaps */
                    .section { break-inside: auto; }
                    .section--2col { display: grid !important; grid-template-columns: 1fr 1fr !important; }
                    .stats-grid    { display: grid !important; grid-template-columns: repeat(4,1fr) !important; }
                    /* Only prevent individual rows from breaking mid-row */
                    tr { break-inside: avoid; }
                    * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                    @page { size: A4 portrait; margin: 0; }
                }
            `}</style>
        </>
    );
}