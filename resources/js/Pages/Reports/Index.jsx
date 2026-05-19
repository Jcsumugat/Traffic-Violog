import { Head, Link, router } from '@inertiajs/react';
import { useState, useEffect, useRef, useCallback } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

// ─── Status Configs ───────────────────────────────────────────────────────────
const VIOLATION_STATUS = {
    recorded:  { label: 'Recorded',  color: '#374151', bg: '#f3f4f6' },
    submitted: { label: 'Submitted', color: '#1d64c8', bg: '#eff6ff' },
    ticketed:  { label: 'Ticketed',  color: '#d97706', bg: '#fffbeb' },
    paid:      { label: 'Paid',      color: '#15803d', bg: '#f0fdf4' },
    contested: { label: 'Contested', color: '#7c3aed', bg: '#f5f3ff' },
    dismissed: { label: 'Dismissed', color: '#6b7280', bg: '#f9fafb' },
};

const ETICKET_STATUS = {
    issued:    { label: 'Issued',    color: '#374151', bg: '#f3f4f6' },
    delivered: { label: 'Delivered', color: '#1d64c8', bg: '#eff6ff' },
    paid:      { label: 'Paid',      color: '#15803d', bg: '#f0fdf4' },
    overdue:   { label: 'Overdue',   color: '#dc2626', bg: '#fef2f2' },
    disputed:  { label: 'Disputed',  color: '#7c3aed', bg: '#f5f3ff' },
    dismissed: { label: 'Dismissed', color: '#6b7280', bg: '#f9fafb' },
};

const VEHICLE_ICONS = {
    Car: '🚗', Motorcycle: '🏍️', Van: '🚐', Others: '🚛',
};

// ─── Debounce hook ────────────────────────────────────────────────────────────
function useDebounce(value, delay) {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const t = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(t);
    }, [value, delay]);
    return debounced;
}

// ─── Pagination Component ─────────────────────────────────────────────────────
// Inertia flattened paginator shape (no separate meta/links objects):
//   violations.data          → rows
//   violations.current_page  → number
//   violations.last_page     → number
//   violations.from          → number
//   violations.to            → number
//   violations.total         → number
//   violations.path          → base URL string
//   violations.links         → [{url, label, active}, ...] page-button array
function Pagination({ paginator, onNavigate, onPerPageChange, perPage }) {
    // paginator is the full violations object (flattened shape)
    if (!paginator || !paginator.last_page) return null;

    const current_page = paginator.current_page ?? 1;
    const last_page    = paginator.last_page    ?? 1;
    const from         = paginator.from         ?? 0;
    const to           = paginator.to           ?? 0;
    const total        = paginator.total        ?? 0;

    // links is the page-button array [{url, label, active}, ...]
    // prev/next are the entries where label contains 'Previous' / 'Next'
    const linkArr = Array.isArray(paginator.links) ? paginator.links : [];
    const prevUrl = linkArr.find(l => l.label?.includes('Previous'))?.url ?? null;
    const nextUrl = linkArr.find(l => l.label?.includes('Next'))?.url     ?? null;

    const getPageNumbers = () => {
        const pages = [];
        const delta = 2;
        const left  = Math.max(1, current_page - delta);
        const right = Math.min(last_page, current_page + delta);
        if (left > 1) { pages.push(1); if (left > 2) pages.push('...'); }
        for (let i = left; i <= right; i++) pages.push(i);
        if (right < last_page) { if (right < last_page - 1) pages.push('...'); pages.push(last_page); }
        return pages;
    };

    const goToPage = (page) => {
        if (page < 1 || page > last_page || page === current_page) return;
        const base = paginator.path || window.location.pathname;
        const params = new URLSearchParams(window.location.search);
        params.set('page', page);
        onNavigate(`${base}?${params.toString()}`);
    };

    return (
        <div style={s.pagination}>
            {/* Left: record count + per-page selector */}
            <div style={s.paginationLeft}>
                <span style={s.paginationInfo}>
                    Showing <strong style={{ color: '#111827' }}>{from}–{to}</strong>
                    {' '}of <strong style={{ color: '#111827' }}>{total.toLocaleString()}</strong> records
                </span>
                <select
                    value={perPage}
                    onChange={(e) => onPerPageChange(Number(e.target.value))}
                    style={s.perPageSelect}
                    title="Rows per page"
                >
                    {[10, 25, 50, 100].map(n => (
                        <option key={n} value={n}>{n} / page</option>
                    ))}
                </select>
            </div>

            {/* Right: page controls — only shown when there is more than 1 page */}
            {last_page > 1 && (
                <div style={s.paginationRight}>
                    <div style={s.paginationControls}>
                        {/* First */}
                        <button
                            style={{ ...s.pageBtn, ...(current_page === 1 ? s.pageBtnDisabled : {}) }}
                            disabled={current_page === 1}
                            onClick={() => goToPage(1)}
                            title="First page"
                        >«</button>

                        {/* Previous */}
                        <button
                            style={{ ...s.pageBtn, ...(!prevUrl ? s.pageBtnDisabled : {}) }}
                            disabled={!prevUrl}
                            onClick={() => prevUrl && onNavigate(prevUrl)}
                            title="Previous page"
                        >‹</button>

                        {/* Page number buttons */}
                        {getPageNumbers().map((page, i) =>
                            page === '...'
                                ? <span key={`e${i}`} style={s.pageEllipsis}>…</span>
                                : (
                                    <button
                                        key={page}
                                        style={{ ...s.pageBtn, ...(page === current_page ? s.pageBtnActive : {}) }}
                                        onClick={() => goToPage(page)}
                                    >
                                        {page}
                                    </button>
                                )
                        )}

                        {/* Next */}
                        <button
                            style={{ ...s.pageBtn, ...(!nextUrl ? s.pageBtnDisabled : {}) }}
                            disabled={!nextUrl}
                            onClick={() => nextUrl && onNavigate(nextUrl)}
                            title="Next page"
                        >›</button>

                        {/* Last */}
                        <button
                            style={{ ...s.pageBtn, ...(current_page === last_page ? s.pageBtnDisabled : {}) }}
                            disabled={current_page === last_page}
                            onClick={() => goToPage(last_page)}
                            title="Last page"
                        >»</button>
                    </div>

                    {/* Jump to page */}
                    <div style={s.jumpWrap}>
                        <span style={{ fontSize: 12, color: '#9ca3af' }}>Go to</span>
                        <input
                            type="number"
                            min={1}
                            max={last_page}
                            defaultValue={current_page}
                            key={current_page}
                            style={s.jumpInput}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    const val = parseInt(e.target.value, 10);
                                    if (val >= 1 && val <= last_page) goToPage(val);
                                }
                            }}
                        />
                        <span style={{ fontSize: 12, color: '#9ca3af' }}>/ {last_page}</span>
                    </div>
                </div>
            )}
        </div>
    );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function Index({
    violations     = { data: [], links: {}, meta: {} },
    filters        = {},
    violationTypes = [],
    stats          = {},
    byStatus       = {},
    byType         = [],
    topOffenders   = [],
}) {
    const [search,        setSearch]        = useState(filters.search            || '');
    const [status,        setStatus]        = useState(filters.status            || '');
    const [eticketStatus, setEticketStatus] = useState(filters.eticket_status   || '');
    const [typeId,        setTypeId]        = useState(filters.violation_type_id || '');
    const [dateFrom,      setDateFrom]      = useState(filters.date_from         || '');
    const [dateTo,        setDateTo]        = useState(filters.date_to           || '');

    const [perPage, setPerPage] = useState(Number(filters.per_page) || 10);

    const debouncedSearch = useDebounce(search, 400);
    const isFirstRun = useRef(true);

    const applyFilters = useCallback((overrides = {}) => {
        router.get('/reports', {
            search:            'search'            in overrides ? overrides.search            : debouncedSearch,
            status:            'status'            in overrides ? overrides.status            : status,
            eticket_status:    'eticket_status'    in overrides ? overrides.eticket_status    : eticketStatus,
            violation_type_id: 'violation_type_id' in overrides ? overrides.violation_type_id : typeId,
            date_from:         'date_from'         in overrides ? overrides.date_from         : dateFrom,
            date_to:           'date_to'           in overrides ? overrides.date_to           : dateTo,
            per_page:          'per_page'          in overrides ? overrides.per_page          : perPage,
        }, { preserveState: true, replace: true });
    }, [debouncedSearch, status, eticketStatus, typeId, dateFrom, dateTo, perPage]);

    const handlePerPageChange = (val) => {
        setPerPage(val);
        applyFilters({ per_page: val });
    };

    useEffect(() => {
        if (isFirstRun.current) { isFirstRun.current = false; return; }
        applyFilters({ search: debouncedSearch });
    }, [debouncedSearch]); // eslint-disable-line

    const handleStatus        = (v) => { setStatus(v);        applyFilters({ status: v }); };
    const handleEticketStatus = (v) => { setEticketStatus(v); applyFilters({ eticket_status: v }); };
    const handleTypeId        = (v) => { setTypeId(v);        applyFilters({ violation_type_id: v }); };
    const handleDateFrom      = (v) => { setDateFrom(v);      applyFilters({ date_from: v }); };
    const handleDateTo        = (v) => { setDateTo(v);        applyFilters({ date_to: v }); };

    const clearFilters = () => {
        setSearch(''); setStatus(''); setEticketStatus('');
        setTypeId(''); setDateFrom(''); setDateTo(''); setPerPage(10);
        router.get('/reports', {}, { preserveState: false });
    };

    const handlePaginationNavigate = (url) => {
        router.get(url, {}, { preserveState: true, replace: true });
    };

    const handlePrint = () => {
        const params = new URLSearchParams();
        if (search)        params.set('search',            search);
        if (status)        params.set('status',            status);
        if (eticketStatus) params.set('eticket_status',    eticketStatus);
        if (typeId)        params.set('violation_type_id', typeId);
        if (dateFrom)      params.set('date_from',         dateFrom);
        if (dateTo)        params.set('date_to',           dateTo);
        const qs = params.toString();
        window.open(`/reports/print${qs ? '?' + qs : ''}`, '_blank');
    };

    const hasFilters = search || status || eticketStatus || typeId || dateFrom || dateTo;
    const list = violations.data || [];
    const maxTypeCount    = byType.length ? Math.max(...byType.map(t => t.violations_count || 0), 1) : 1;
    const totalViolations = stats.total_violations || 1;

    const printDate = new Date().toLocaleDateString('en-PH', {
        year: 'numeric', month: 'long', day: 'numeric',
        hour: '2-digit', minute: '2-digit',
    });

    return (
        <AuthenticatedLayout title="Reports">
            <Head title="Reports" />

            {/* Print-only header */}
            <div className="print-header">
                <h1 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Traffic Violations Report</h1>
                <p style={{ fontSize: 12, color: '#6b7280', margin: '4px 0 0' }}>
                    Printed on {printDate}{hasFilters && ' · Filtered view'}
                </p>
            </div>

            <div style={s.page} className="print-main">

                {/* Page Header */}
                <div style={s.pageHeader} className="no-print">
                    <div>
                        <h2 style={s.pageTitle}>Reports</h2>
                        <p style={s.pageSub}>Overview of all violations, e-tickets, and violator records</p>
                    </div>
                    <button onClick={handlePrint} style={s.printBtn}>🖨️ Print Report</button>
                </div>

                {/* Stats Cards */}
                <div style={s.statsGrid}>
                    {[
                        { label: 'Total Violations', value: (stats.total_violations ?? 0).toLocaleString(), icon: '📋', color: '#1d64c8', bg: '#eff6ff', sub: `${stats.pending_count ?? 0} pending action` },
                        { label: 'E-Tickets Issued',  value: (stats.total_etickets  ?? 0).toLocaleString(), icon: '🎫', color: '#d97706', bg: '#fffbeb', sub: `${stats.paid_count ?? 0} paid` },
                        { label: 'Revenue Collected', value: `₱${Number(stats.total_collected ?? 0).toLocaleString()}`, icon: '💰', color: '#15803d', bg: '#f0fdf4', sub: 'from payments recorded' },
                        { label: 'Overdue Tickets',   value: (stats.overdue_count   ?? 0).toLocaleString(), icon: '⚠️', color: '#dc2626', bg: '#fef2f2', sub: 'require follow-up' },
                    ].map((card, i) => (
                        <div key={i} style={s.statCard}>
                            <div style={{ ...s.statIcon, background: card.bg, color: card.color }}>{card.icon}</div>
                            <div style={s.statBody}>
                                <div style={{ ...s.statValue, color: card.color }}>{card.value}</div>
                                <div style={s.statLabel}>{card.label}</div>
                                <div style={s.statSub}>{card.sub}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Breakdown Row */}
                <div style={s.breakdownRow}>
                    <div style={s.breakdownCard}>
                        <h3 style={s.breakdownTitle}>Violations by Status</h3>
                        <div style={s.statusList}>
                            {Object.entries(VIOLATION_STATUS).map(([key, cfg]) => {
                                const count = byStatus[key] || 0;
                                const pct   = Math.min(100, (count / totalViolations) * 100);
                                return (
                                    <div key={key} style={s.statusRow}>
                                        <span style={{ ...s.statusBadge, background: cfg.bg, color: cfg.color }}>{cfg.label}</span>
                                        <div style={s.statusBar}>
                                            <div style={{ ...s.statusBarFill, width: `${pct}%`, background: cfg.color, opacity: 0.35 }} />
                                        </div>
                                        <span style={s.statusCount}>{count}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div style={s.breakdownCard}>
                        <h3 style={s.breakdownTitle}>Top Violation Types</h3>
                        <div style={s.typeList}>
                            {byType.length === 0
                                ? <p style={{ fontSize: 13, color: '#9ca3af', textAlign: 'center', padding: '20px 0' }}>No data available</p>
                                : byType.map((t, i) => (
                                    <div key={t.id} style={s.typeRow}>
                                        <span style={s.typeRank}>#{i + 1}</span>
                                        <div style={s.typeInfo}>
                                            <div style={s.typeName}>{t.name}</div>
                                            <div style={s.typeBar}>
                                                <div style={{ ...s.typeBarFill, width: `${Math.min(100, ((t.violations_count || 0) / maxTypeCount) * 100)}%` }} />
                                            </div>
                                        </div>
                                        <span style={s.typeCount}>{t.violations_count || 0}</span>
                                    </div>
                                ))
                            }
                        </div>
                    </div>
                </div>

                {/* Top Repeat Offenders */}
                {topOffenders.length > 0 && (
                    <div style={s.offendersCard}>
                        <h3 style={s.breakdownTitle}>⚠️ Top Repeat Offenders</h3>
                        <div style={s.offendersList}>
                            {topOffenders.map((o, i) => (
                                <div key={i} style={s.offenderRow}>
                                    <div style={{ ...s.offenderRank, background: i === 0 ? '#fef2f2' : '#f9fafb', color: i === 0 ? '#dc2626' : '#6b7280' }}>#{i + 1}</div>
                                    <div style={s.offenderInfo}>
                                        <div style={s.offenderName}>{o.violator_name}</div>
                                        {o.vehicle_plate && <div style={s.offenderPlate}>{o.vehicle_plate}</div>}
                                    </div>
                                    <div style={s.offenderMeta}>
                                        <span style={{ ...s.offenseBadge, background: o.offense_count >= 3 ? '#fef2f2' : '#fffbeb', color: o.offense_count >= 3 ? '#dc2626' : '#d97706' }}>
                                            {o.offense_count} offense{o.offense_count !== 1 ? 's' : ''}
                                        </span>
                                        <div style={s.offenderDate}>Last: {o.last_offense}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Filters */}
                <div style={s.filterCard} className="no-print">
                    <div style={s.filterGrid}>
                        <div style={s.filterField}>
                            <label style={s.filterLabel}>
                                Search {search && <span style={s.filterDot} />}
                            </label>
                            <div style={s.searchWrap}>
                                <span style={s.searchIcon}>🔍</span>
                                <input
                                    type="text" value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Violator name, plate..."
                                    style={s.searchInput}
                                />
                                {search && (
                                    <button onClick={() => { setSearch(''); applyFilters({ search: '' }); }} style={s.inputClear}>×</button>
                                )}
                            </div>
                        </div>

                        <div style={s.filterField}>
                            <label style={s.filterLabel}>Violation Status {status && <span style={s.filterDot} />}</label>
                            <select value={status} onChange={(e) => handleStatus(e.target.value)} style={s.select}>
                                <option value="">All statuses</option>
                                {Object.entries(VIOLATION_STATUS).map(([val, cfg]) => <option key={val} value={val}>{cfg.label}</option>)}
                            </select>
                        </div>

                        <div style={s.filterField}>
                            <label style={s.filterLabel}>E-Ticket Status {eticketStatus && <span style={s.filterDot} />}</label>
                            <select value={eticketStatus} onChange={(e) => handleEticketStatus(e.target.value)} style={s.select}>
                                <option value="">All e-ticket statuses</option>
                                {Object.entries(ETICKET_STATUS).map(([val, cfg]) => <option key={val} value={val}>{cfg.label}</option>)}
                            </select>
                        </div>

                        <div style={s.filterField}>
                            <label style={s.filterLabel}>Violation Type {typeId && <span style={s.filterDot} />}</label>
                            <select value={typeId} onChange={(e) => handleTypeId(e.target.value)} style={s.select}>
                                <option value="">All types</option>
                                {violationTypes.map((vt) => <option key={vt.id} value={vt.id}>{vt.name}</option>)}
                            </select>
                        </div>

                        <div style={s.filterField}>
                            <label style={s.filterLabel}>Date From {dateFrom && <span style={s.filterDot} />}</label>
                            <input type="date" value={dateFrom} onChange={(e) => handleDateFrom(e.target.value)} style={s.dateInput} />
                        </div>

                        <div style={s.filterField}>
                            <label style={s.filterLabel}>Date To {dateTo && <span style={s.filterDot} />}</label>
                            <input type="date" value={dateTo} onChange={(e) => handleDateTo(e.target.value)} style={s.dateInput} />
                        </div>
                    </div>

                    <div style={s.filterActions}>
                        {hasFilters && <button onClick={clearFilters} style={s.clearBtn}>✕ Clear all filters</button>}
                        <span style={{ marginLeft: 'auto', fontSize: 13, color: '#6b7280' }}>
                            {(violations.total ?? list.length).toLocaleString()} record{(violations.total ?? list.length) !== 1 ? 's' : ''}
                        </span>
                    </div>
                </div>

                {/* Print filter summary */}
                {hasFilters && (
                    <div className="print-only print-filters">
                        <strong>Filters:</strong>{' '}
                        {search        && <span>Search: "{search}" </span>}
                        {status        && <span>Status: {VIOLATION_STATUS[status]?.label} </span>}
                        {eticketStatus && <span>E-Ticket: {ETICKET_STATUS[eticketStatus]?.label} </span>}
                        {dateFrom      && <span>From: {dateFrom} </span>}
                        {dateTo        && <span>To: {dateTo}</span>}
                    </div>
                )}

                {/* Violations Table */}
                <div style={s.tableCard}>
                    {list.length === 0 ? (
                        <div style={s.empty}>
                            <span style={s.emptyIcon}>📊</span>
                            <h3 style={s.emptyTitle}>{hasFilters ? 'No results found' : 'No violations recorded yet'}</h3>
                            <p style={s.emptySub}>
                                {hasFilters ? 'Try adjusting your filters.' : 'Violations recorded by officers will appear here.'}
                            </p>
                            {hasFilters && <button onClick={clearFilters} style={s.emptyClearBtn}>Clear Filters</button>}
                        </div>
                    ) : (
                        <>
                            <div style={s.tableWrap}>
                                <table style={s.table}>
                                    <thead>
                                        <tr style={s.thead}>
                                            <th style={s.th}># / Date</th>
                                            <th style={s.th}>Violator</th>
                                            <th style={s.th}>Vehicle</th>
                                            <th style={s.th}>Violation</th>
                                            <th style={s.th}>Officer</th>
                                            <th style={s.th}>V. Status</th>
                                            <th style={s.th}>E-Ticket</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {list.map((v, i) => {
                                            const vsc = VIOLATION_STATUS[v.status] || VIOLATION_STATUS.recorded;
                                            const esc = v.eticket ? (ETICKET_STATUS[v.eticket.status] || ETICKET_STATUS.issued) : null;
                                            return (
                                                <tr
                                                    key={v.id}
                                                    style={{ ...s.tr, background: i % 2 === 0 ? '#ffffff' : '#fafafa' }}
                                                    onMouseEnter={(e) => (e.currentTarget.style.background = '#f0f7ff')}
                                                    onMouseLeave={(e) => (e.currentTarget.style.background = i % 2 === 0 ? '#ffffff' : '#fafafa')}
                                                >
                                                    <td style={s.td}>
                                                        <Link href={`/violations/${v.id}`} style={s.ticketNum}>#{v.id}</Link>
                                                        <div style={s.tdSub}>{v.violation_date}</div>
                                                    </td>
                                                    <td style={s.td}>
                                                        <div style={s.tdMain}>{v.violator_name}</div>
                                                        {v.violator_contact && <div style={s.tdSub}>{v.violator_contact}</div>}
                                                        {v.attempt_count > 1 && <span style={s.repeatBadge}>🔄 Offense #{v.attempt_count}</span>}
                                                    </td>
                                                    <td style={s.td}>
                                                        <div style={s.vehicleCell}>
                                                            <span>{VEHICLE_ICONS[v.vehicle_type] || '🚗'}</span>
                                                            <div>
                                                                <div style={s.tdMain}>{v.vehicle_type}</div>
                                                                <div style={s.plateNum}>{v.vehicle_plate || '—'}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td style={s.td}>
                                                        <div style={s.tdMain}>{v.violation_type?.name || '—'}</div>
                                                        <div style={s.tdFine}>₱{Number(v.violation_type?.base_fine || 0).toLocaleString()}</div>
                                                    </td>
                                                    <td style={s.td}>
                                                        <div style={s.tdMain}>
                                                            {v.officer ? `${v.officer.first_name} ${v.officer.last_name}` : '—'}
                                                        </div>
                                                    </td>
                                                    <td style={s.td}>
                                                        <span style={{ ...s.statusBadge, background: vsc.bg, color: vsc.color }}>{vsc.label}</span>
                                                    </td>
                                                    <td style={s.td}>
                                                        {v.eticket && esc ? (
                                                            <div>
                                                                <div style={s.eticketNum}>{v.eticket.ticket_number}</div>
                                                                <span style={{ ...s.statusBadge, background: esc.bg, color: esc.color, marginTop: 4, display: 'inline-block' }}>{esc.label}</span>
                                                            </div>
                                                        ) : (
                                                            <span style={s.noTicket}>No ticket</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination — screen only */}
                            <div className="no-print">
                                <Pagination
                                    paginator={violations}
                                    onNavigate={handlePaginationNavigate}
                                    onPerPageChange={handlePerPageChange}
                                    perPage={perPage}
                                />
                            </div>

                            {/* Print pagination note */}
                            {violations.last_page > 1 && (
                                <div className="print-only" style={{ fontSize: 11, color: '#6b7280', padding: '6px 20px' }}>
                                    Page {violations.current_page} of {violations.last_page} · Showing {violations.from}–{violations.to} of {violations.total} records
                                </div>
                            )}
                        </>
                    )}
                </div>

            </div>

            <style>{`
                input:focus, select:focus {
                    outline: none !important;
                    border-color: #2e7ed6 !important;
                    box-shadow: 0 0 0 3px rgba(46,126,214,0.12) !important;
                }

                /* Pagination hover */
                button[title="First page"]:not(:disabled):hover,
                button[title="Previous page"]:not(:disabled):hover,
                button[title="Next page"]:not(:disabled):hover,
                button[title="Last page"]:not(:disabled):hover {
                    background: #f0f7ff !important;
                    border-color: #93c5fd !important;
                    color: #1d64c8 !important;
                }

                /* ─── Print styles ─── */
                .print-header { display: none; }
                .print-only   { display: none; }

                @media print {
                    .no-print { display: none !important; }
                    .print-only   { display: block !important; }
                    .print-header {
                        display: block !important;
                        margin-bottom: 12px;
                        padding-bottom: 8px;
                        border-bottom: 1px solid #e5e7eb;
                    }

                    html, body {
                        margin: 0 !important; padding: 0 !important;
                        width: 100% !important; background: #fff !important;
                    }

                    body > div,
                    body > div > div,
                    body > div > div > div {
                        display: block !important;
                        width: 100% !important; max-width: 100% !important;
                        margin: 0 !important; padding: 0 !important;
                        min-width: 0 !important; flex: none !important;
                        float: none !important; position: static !important;
                    }

                    nav, aside, [class*="sidebar"], [class*="Sidebar"],
                    [class*="nav-"], [class*="Nav"] {
                        display: none !important;
                        width: 0 !important; min-width: 0 !important;
                        padding: 0 !important; margin: 0 !important;
                        overflow: hidden !important;
                    }

                    main, [role="main"],
                    [class*="content"], [class*="Content"] {
                        display: block !important;
                        margin: 0 !important; padding: 0 !important;
                        width: 100% !important; max-width: 100% !important;
                    }

                    .print-main {
                        padding: 0 !important;
                        margin: 0 !important;
                        display: flex !important;
                        flex-direction: column !important;
                        gap: 12px !important;
                    }

                    table { width: 100% !important; min-width: unset !important; border-collapse: collapse !important; font-size: 9.5px !important; }
                    th, td { padding: 5px 7px !important; border-bottom: 1px solid #e5e7eb !important; font-size: 9.5px !important; }
                    thead { background: #f3f4f6 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                    tr { break-inside: avoid; }
                    a { color: #111827 !important; text-decoration: none !important; }

                    .print-main > div:nth-child(2) { display: grid !important; grid-template-columns: repeat(4, 1fr) !important; }

                    .print-filters {
                        font-size: 10px; color: #374151;
                        padding: 5px 8px; background: #f9fafb;
                        border: 1px solid #e5e7eb; border-radius: 4px;
                    }

                    @page { size: A4 landscape; margin: 10mm; }
                }
            `}</style>
        </AuthenticatedLayout>
    );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = {
    page:       { display: 'flex', flexDirection: 'column', gap: '24px' },
    pageHeader: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', paddingBottom: '4px' },
    pageTitle:  { fontSize: '22px', fontWeight: 700, color: '#111827', letterSpacing: '-0.3px', margin: 0 },
    pageSub:    { fontSize: '13px', color: '#6b7280', marginTop: '4px' },

    printBtn: {
        display: 'flex', alignItems: 'center', gap: '6px',
        padding: '8px 16px', background: '#ffffff',
        border: '1.5px solid #e5e7eb', borderRadius: '8px',
        color: '#374151', fontSize: '13px', fontWeight: 600,
        cursor: 'pointer', fontFamily: 'Inter, sans-serif',
        boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    },

    statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' },
    statCard:  { background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.04)', display: 'flex', alignItems: 'flex-start', gap: '14px' },
    statIcon:  { width: '44px', height: '44px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', flexShrink: 0 },
    statBody:  { flex: 1 },
    statValue: { fontSize: '26px', fontWeight: 700, lineHeight: 1, letterSpacing: '-0.5px' },
    statLabel: { fontSize: '13px', color: '#374151', fontWeight: 500, marginTop: '4px' },
    statSub:   { fontSize: '11.5px', color: '#9ca3af', marginTop: '3px' },

    breakdownRow:  { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' },
    breakdownCard: { background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' },
    breakdownTitle: { fontSize: '14px', fontWeight: 600, color: '#111827', marginBottom: '16px', marginTop: 0 },

    statusList:    { display: 'flex', flexDirection: 'column', gap: '10px' },
    statusRow:     { display: 'flex', alignItems: 'center', gap: '10px' },
    statusBadge:   { display: 'inline-block', padding: '3px 10px', borderRadius: '20px', fontSize: '11.5px', fontWeight: 600, whiteSpace: 'nowrap', width: '90px', textAlign: 'center', flexShrink: 0 },
    statusBar:     { flex: 1, height: '8px', background: '#f3f4f6', borderRadius: '4px', overflow: 'hidden' },
    statusBarFill: { height: '100%', borderRadius: '4px', transition: 'width 0.4s ease' },
    statusCount:   { fontSize: '13px', fontWeight: 700, color: '#111827', minWidth: '28px', textAlign: 'right' },

    typeList:    { display: 'flex', flexDirection: 'column', gap: '12px' },
    typeRow:     { display: 'flex', alignItems: 'center', gap: '10px' },
    typeRank:    { fontSize: '12px', fontWeight: 700, color: '#9ca3af', width: '24px', flexShrink: 0 },
    typeInfo:    { flex: 1 },
    typeName:    { fontSize: '13px', fontWeight: 500, color: '#111827', marginBottom: '4px' },
    typeBar:     { height: '6px', background: '#f3f4f6', borderRadius: '3px', overflow: 'hidden' },
    typeBarFill: { height: '100%', background: '#1d64c8', borderRadius: '3px', transition: 'width 0.4s ease' },
    typeCount:   { fontSize: '13px', fontWeight: 700, color: '#1d64c8', minWidth: '28px', textAlign: 'right' },

    offendersCard: { background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' },
    offendersList: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '10px' },
    offenderRow:   { display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '8px', border: '1px solid #f3f4f6', background: '#fafafa' },
    offenderRank:  { width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700, flexShrink: 0 },
    offenderInfo:  { flex: 1, overflow: 'hidden' },
    offenderName:  { fontSize: '13px', fontWeight: 600, color: '#111827', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
    offenderPlate: { fontSize: '11px', fontFamily: 'monospace', fontWeight: 700, color: '#6b7280', letterSpacing: '0.5px' },
    offenderMeta:  { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' },
    offenseBadge:  { padding: '2px 8px', borderRadius: '20px', fontSize: '11px', fontWeight: 700, whiteSpace: 'nowrap' },
    offenderDate:  { fontSize: '10.5px', color: '#9ca3af' },

    filterCard:    { background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' },
    filterGrid:    { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '14px', marginBottom: '16px' },
    filterField:   { display: 'flex', flexDirection: 'column', gap: '6px' },
    filterLabel:   { fontSize: '11.5px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: '5px' },
    filterDot:     { display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: '#1d64c8', flexShrink: 0 },
    filterActions: { display: 'flex', alignItems: 'center', gap: '8px' },

    searchWrap:  { position: 'relative' },
    searchIcon:  { position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', fontSize: '13px', pointerEvents: 'none' },
    inputClear:  { position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: '#9ca3af', lineHeight: 1, padding: '0 2px' },
    searchInput: { width: '100%', padding: '8px 28px 8px 30px', border: '1.5px solid #d1d5db', borderRadius: '7px', fontSize: '13px', color: '#111827', fontFamily: 'Inter, sans-serif', background: '#fff', boxSizing: 'border-box' },
    select:      { width: '100%', padding: '8px 10px', border: '1.5px solid #d1d5db', borderRadius: '7px', fontSize: '13px', color: '#111827', fontFamily: 'Inter, sans-serif', background: '#fff', cursor: 'pointer' },
    dateInput:   { width: '100%', padding: '8px 10px', border: '1.5px solid #d1d5db', borderRadius: '7px', fontSize: '13px', color: '#111827', fontFamily: 'Inter, sans-serif', background: '#fff' },
    clearBtn:    { padding: '8px 14px', background: '#f3f4f6', border: '1px solid #e5e7eb', borderRadius: '7px', color: '#6b7280', fontSize: '13px', fontWeight: 500, cursor: 'pointer', fontFamily: 'Inter, sans-serif' },

    tableCard: { background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '12px', overflow: 'visible', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' },
    tableWrap: { overflowX: 'auto', borderRadius: '12px 12px 0 0' },
    table:     { width: '100%', borderCollapse: 'collapse', minWidth: '860px' },
    thead:     { background: '#f9fafb', borderBottom: '2px solid #f1f5f9' },
    th:        { padding: '13px 18px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.07em', whiteSpace: 'nowrap' },
    tr:        { borderBottom: '1px solid #f3f4f6', transition: 'background 0.1s ease' },
    td:        { padding: '14px 18px', verticalAlign: 'middle' },

    ticketNum:   { fontSize: '13px', fontWeight: 700, color: '#1d64c8', textDecoration: 'none' },
    eticketNum:  { fontSize: '11px', fontWeight: 600, color: '#1d64c8', fontFamily: 'monospace', letterSpacing: '0.3px' },
    tdMain:      { fontSize: '13px', fontWeight: 500, color: '#111827' },
    tdSub:       { fontSize: '11.5px', color: '#9ca3af', marginTop: '2px' },
    tdFine:      { fontSize: '12px', color: '#15803d', fontWeight: 600, marginTop: '2px' },
    vehicleCell: { display: 'flex', alignItems: 'center', gap: '8px' },
    plateNum:    { fontSize: '11.5px', fontFamily: 'monospace', fontWeight: 700, color: '#374151', letterSpacing: '1px' },
    repeatBadge: { display: 'inline-block', marginTop: '3px', padding: '2px 7px', borderRadius: '20px', fontSize: '10.5px', fontWeight: 600, background: '#fef2f2', color: '#dc2626' },
    noTicket:    { fontSize: '12px', color: '#d1d5db', fontStyle: 'italic' },

    // ── Pagination ──
    pagination:         { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '12px', padding: '14px 20px', borderTop: '1px solid #f3f4f6' },
    paginationLeft:     { display: 'flex', alignItems: 'center', gap: '10px' },
    paginationRight:    { display: 'flex', alignItems: 'center', gap: '10px', marginLeft: 'auto', flexWrap: 'wrap' },
    paginationInfo:     { fontSize: 13, color: '#6b7280', whiteSpace: 'nowrap' },
    paginationControls: { display: 'flex', gap: '4px', alignItems: 'center' },
    perPageSelect:      { padding: '5px 8px', border: '1.5px solid #e5e7eb', borderRadius: '7px', fontSize: '12px', color: '#374151', fontFamily: 'Inter, sans-serif', background: '#fff', cursor: 'pointer' },
    pageBtn:            { minWidth: '34px', height: '34px', padding: '0 8px', borderRadius: '7px', border: '1px solid #e5e7eb', background: '#fff', color: '#374151', fontSize: '13px', fontWeight: 500, cursor: 'pointer', fontFamily: 'Inter, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.12s ease', lineHeight: 1 },
    pageBtnActive:      { background: '#1d64c8', borderColor: '#1d64c8', color: '#fff', fontWeight: 700, boxShadow: '0 1px 4px rgba(29,100,200,0.25)' },
    pageBtnDisabled:    { color: '#d1d5db', cursor: 'default', background: '#fafafa' },
    pageEllipsis:       { fontSize: 13, color: '#9ca3af', padding: '0 4px', userSelect: 'none' },
    jumpWrap:           { display: 'flex', alignItems: 'center', gap: '6px', borderLeft: '1px solid #e5e7eb', paddingLeft: '10px' },
    jumpInput:          { width: '48px', height: '34px', textAlign: 'center', border: '1.5px solid #d1d5db', borderRadius: '7px', fontSize: '13px', color: '#111827', fontFamily: 'Inter, sans-serif', background: '#fff' },

    // ── Empty ──
    empty:         { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', padding: '64px 24px', textAlign: 'center' },
    emptyIcon:     { fontSize: '44px' },
    emptyTitle:    { fontSize: '16px', fontWeight: 700, color: '#111827', margin: 0 },
    emptySub:      { fontSize: '13.5px', color: '#6b7280', maxWidth: '340px', lineHeight: 1.6, margin: 0 },
    emptyClearBtn: { padding: '8px 18px', background: '#f3f4f6', border: '1.5px solid #e5e7eb', borderRadius: '8px', color: '#374151', fontSize: '13px', fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter, sans-serif' },
};