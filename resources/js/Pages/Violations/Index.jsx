import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState, useRef, useEffect } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

const STATUS_CONFIG = {
    recorded:  { label: 'Recorded',  color: '#374151', bg: '#f3f4f6' },
    submitted: { label: 'Submitted', color: '#1d64c8', bg: '#eff6ff' },
    ticketed:  { label: 'Ticketed',  color: '#d97706', bg: '#fffbeb' },
    paid:      { label: 'Paid',      color: '#15803d', bg: '#f0fdf4' },
    contested: { label: 'Contested', color: '#7c3aed', bg: '#f5f3ff' },
    dismissed: { label: 'Dismissed', color: '#6b7280', bg: '#f9fafb' },
};

const VEHICLE_ICONS = {
    Car: '🚗', Motorcycle: '🏍️', Van: '🚐', Others: '🚛',
};

// ─── Actions Dropdown ─────────────────────────────────────────────────────────
function ActionsDropdown({ violation: v, role, onDelete, onSubmit }) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        if (!open) return;
        const handler = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [open]);

    const canEdit   = role === 'officer'   && v.status === 'recorded';
    const canSubmit = role === 'officer'   && v.status === 'recorded';
    const canTicket = role === 'pnp_admin' && v.status === 'submitted';
    const canDelete = role === 'pnp_admin' || (role === 'officer' && v.status === 'recorded');

    return (
        <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }} ref={ref}>
            <button
                onClick={() => setOpen((o) => !o)}
                style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 5,
                    padding: '6px 12px',
                    borderRadius: 7,
                    border: '1px solid #e5e7eb',
                    background: open ? '#f3f4f6' : '#fff',
                    color: '#374151',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: 'Inter, sans-serif',
                    transition: 'background 0.12s ease',
                    whiteSpace: 'nowrap',
                }}
            >
                Actions
                <svg
                    width="12" height="12"
                    viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2.5"
                    style={{
                        transform: open ? 'rotate(180deg)' : 'rotate(0)',
                        transition: 'transform 0.15s ease',
                    }}
                >
                    <polyline points="6 9 12 15 18 9" />
                </svg>
            </button>

            {open && (
                <div
                    style={{
                        position: 'fixed',
                        zIndex: 9999,
                        background: '#fff',
                        border: '1px solid #e5e7eb',
                        borderRadius: 10,
                        boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                        minWidth: 168,
                        overflow: 'hidden',
                        animation: 'fadeDown 0.15s ease',
                    }}
                    ref={(el) => {
                        if (!el || !ref.current) return;
                        const trigger = ref.current.querySelector('button');
                        const rect = trigger.getBoundingClientRect();
                        const spaceBelow = window.innerHeight - rect.bottom;
                        const dropH = el.offsetHeight || 160;
                        if (spaceBelow < dropH) {
                            el.style.top = `${rect.top - dropH - 4}px`;
                        } else {
                            el.style.top = `${rect.bottom + 4}px`;
                        }
                        el.style.left = `${rect.right - el.offsetWidth}px`;
                    }}
                >
                    {/* View */}
                    <Link
                        href={`/violations/${v.id}`}
                        onClick={() => setOpen(false)}
                        style={itemStyle()}
                        onMouseEnter={(e) => e.currentTarget.style.background = '#f9fafb'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                        </svg>
                        View Details
                    </Link>

                    {/* Edit */}
                    {canEdit && (
                        <>
                            <div style={divider} />
                            <Link
                                href={`/violations/${v.id}/edit`}
                                onClick={() => setOpen(false)}
                                style={itemStyle()}
                                onMouseEnter={(e) => e.currentTarget.style.background = '#f9fafb'}
                                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4338ca" strokeWidth="2">
                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                </svg>
                                <span style={{ color: '#4338ca' }}>Edit</span>
                            </Link>
                        </>
                    )}

                    {/* Submit */}
                    {canSubmit && (
                        <>
                            <div style={divider} />
                            <button
                                onClick={() => { setOpen(false); onSubmit(v); }}
                                style={{ ...itemStyle(), border: 'none', width: '100%', cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}
                                onMouseEnter={(e) => e.currentTarget.style.background = '#f9fafb'}
                                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1d64c8" strokeWidth="2">
                                    <line x1="22" y1="2" x2="11" y2="13" />
                                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                                </svg>
                                <span style={{ color: '#1d64c8' }}>Submit</span>
                            </button>
                        </>
                    )}

                    {/* Issue Ticket (pnp_admin only) */}
                    {canTicket && (
                        <>
                            <div style={divider} />
                            <button
                                onClick={() => { setOpen(false); router.post(`/violations/${v.id}/generate-eticket`); }}
                                style={{ ...itemStyle(), border: 'none', width: '100%', cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}
                                onMouseEnter={(e) => e.currentTarget.style.background = '#fffbeb'}
                                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2">
                                    <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v2z" />
                                    <line x1="9" y1="9" x2="9.01" y2="9" />
                                    <line x1="15" y1="9" x2="15.01" y2="9" />
                                    <line x1="9" y1="15" x2="9.01" y2="15" />
                                    <line x1="15" y1="15" x2="15.01" y2="15" />
                                </svg>
                                <span style={{ color: '#d97706' }}>Issue Ticket</span>
                            </button>
                        </>
                    )}

                    {/* Delete */}
                    {canDelete && (
                        <>
                            <div style={divider} />
                            <button
                                onClick={() => { setOpen(false); onDelete(v.id); }}
                                style={{ ...itemStyle(), border: 'none', width: '100%', cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}
                                onMouseEnter={(e) => e.currentTarget.style.background = '#fef2f2'}
                                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2">
                                    <polyline points="3 6 5 6 21 6" />
                                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                    <path d="M10 11v6" /><path d="M14 11v6" />
                                    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                                </svg>
                                <span style={{ color: '#dc2626' }}>Delete</span>
                            </button>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

const itemStyle = () => ({
    display: 'flex',
    alignItems: 'center',
    gap: 9,
    padding: '9px 14px',
    fontSize: 13,
    fontWeight: 500,
    color: '#374151',
    textDecoration: 'none',
    background: 'transparent',
    transition: 'background 0.1s ease',
});

const divider = { height: 1, background: '#f3f4f6' };

// ─── Main Component ───────────────────────────────────────────────────────────
export default function Index({
    violations     = { data: [], links: [], meta: {} },
    filters        = {},
    violationTypes = [],
}) {
    const { auth } = usePage().props;
    const role = auth?.user?.role;

    const [search,        setSearch]        = useState(filters.search    || '');
    const [status,        setStatus]        = useState(filters.status    || '');
    const [vehicle,       setVehicle]       = useState(filters.vehicle   || '');
    const [dateFrom,      setDateFrom]      = useState(filters.date_from || '');
    const [dateTo,        setDateTo]        = useState(filters.date_to   || '');
    const [confirmDel,    setConfirmDel]    = useState(null);
    const [violatorModal, setViolatorModal] = useState(null);

    const applyFilters = () => {
        router.get('/violations', {
            search, status, vehicle,
            date_from: dateFrom, date_to: dateTo,
        }, { preserveState: true, replace: true });
    };

    const clearFilters = () => {
        setSearch(''); setStatus(''); setVehicle('');
        setDateFrom(''); setDateTo('');
        router.get('/violations', {}, { preserveState: false });
    };

    const handleDelete = (id) => {
        router.delete(`/violations/${id}`, {
            onSuccess: () => setConfirmDel(null),
        });
    };

    // Opens the violator info modal instead of directly submitting
    const handleOpenViolatorModal = (violation) => {
        setViolatorModal(violation);
    };

    const handleSubmitToAdmin = (id) => {
        router.post(`/violations/${id}/submit`, {}, {
            preserveScroll: true,
            onSuccess: () => setViolatorModal(null),
        });
    };

    const handleIssueTicket = (id) => {
        router.post(`/violations/${id}/generate-eticket`, {}, {
            preserveScroll: true,
            onSuccess: () => setViolatorModal(null),
        });
    };

    const hasFilters = search || status || vehicle || dateFrom || dateTo;
    const list = violations.data || [];

    return (
        <AuthenticatedLayout title="Violations">
            <Head title="Violations" />

            <div style={s.page}>

                {/* ── Header ── */}
                <div style={s.pageHeader}>
                    <div>
                        <h2 style={s.pageTitle}>
                            {role === 'officer' ? 'My Violations' : 'All Violations'}
                        </h2>
                        <p style={s.pageSub}>
                            {violations.meta?.total ?? list.length} record{(violations.meta?.total ?? list.length) !== 1 ? 's' : ''} found
                        </p>
                    </div>
                    {role === 'officer' && (
                        <Link href="/violations/create" style={s.createBtn}>
                            + Record Violation
                        </Link>
                    )}
                </div>

                {/* ── Filters ── */}
                <div style={s.filterCard}>
                    <div style={s.filterGrid}>
                        <div style={s.filterField}>
                            <label style={s.filterLabel}>Search</label>
                            <div style={s.searchWrap}>
                                <span style={s.searchIcon}>🔍</span>
                                <input
                                    type="text" value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && applyFilters()}
                                    placeholder="Name, plate, ticket..."
                                    style={s.searchInput}
                                />
                            </div>
                        </div>

                        <div style={s.filterField}>
                            <label style={s.filterLabel}>Status</label>
                            <select value={status} onChange={e => setStatus(e.target.value)} style={s.select}>
                                <option value="">All statuses</option>
                                {Object.entries(STATUS_CONFIG).map(([val, cfg]) => (
                                    <option key={val} value={val}>{cfg.label}</option>
                                ))}
                            </select>
                        </div>

                        <div style={s.filterField}>
                            <label style={s.filterLabel}>Vehicle Type</label>
                            <select value={vehicle} onChange={e => setVehicle(e.target.value)} style={s.select}>
                                <option value="">All vehicles</option>
                                {['Car', 'Motorcycle', 'Van', 'Others'].map(v => (
                                    <option key={v} value={v}>{VEHICLE_ICONS[v]} {v}</option>
                                ))}
                            </select>
                        </div>

                        <div style={s.filterField}>
                            <label style={s.filterLabel}>Date From</label>
                            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={s.dateInput} />
                        </div>
                        <div style={s.filterField}>
                            <label style={s.filterLabel}>Date To</label>
                            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={s.dateInput} />
                        </div>
                    </div>

                    <div style={s.filterActions}>
                        <button onClick={applyFilters} style={s.applyBtn}>Apply Filters</button>
                        {hasFilters && (
                            <button onClick={clearFilters} style={s.clearBtn}>✕ Clear</button>
                        )}
                    </div>
                </div>

                {/* ── Table ── */}
                <div style={s.tableCard}>
                    {list.length === 0 ? (
                        <EmptyState hasFilters={hasFilters} onClear={clearFilters} role={role} />
                    ) : (
                        <>
                            <div style={s.tableWrap}>
                                <table style={s.table}>
                                    <thead>
                                        <tr style={s.thead}>
                                            <th style={s.th}>Ticket / Date</th>
                                            <th style={s.th}>Violator</th>
                                            <th style={s.th}>Vehicle</th>
                                            <th style={s.th}>Violation</th>
                                            {role !== 'officer' && <th style={s.th}>Officer</th>}
                                            <th style={s.th}>Status</th>
                                            <th style={{ ...s.th, textAlign: 'center' }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {list.map((v, i) => {
                                            const sc = STATUS_CONFIG[v.status] || STATUS_CONFIG.recorded;
                                            return (
                                                <tr
                                                    key={v.id}
                                                    style={{
                                                        ...s.tr,
                                                        background: i % 2 === 0 ? '#ffffff' : '#fafafa',
                                                    }}
                                                    onMouseEnter={(e) => e.currentTarget.style.background = '#f0f7ff'}
                                                    onMouseLeave={(e) => e.currentTarget.style.background = i % 2 === 0 ? '#ffffff' : '#fafafa'}
                                                >
                                                    <td style={s.td}>
                                                        <div style={s.ticketNum}>#{v.id}</div>
                                                        <div style={s.tdSub}>{v.violation_date}</div>
                                                    </td>

                                                    <td style={s.td}>
                                                        <div style={s.tdMain}>{v.violator_name}</div>
                                                        {v.violator_contact && (
                                                            <div style={s.tdSub}>{v.violator_contact}</div>
                                                        )}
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
                                                        <div style={s.tdFine}>
                                                            ₱{Number(v.violation_type?.base_fine || 0).toLocaleString()}
                                                        </div>
                                                    </td>

                                                    {role !== 'officer' && (
                                                        <td style={s.td}>
                                                            <div style={s.tdMain}>
                                                                {v.officer ? `${v.officer.first_name} ${v.officer.last_name}` : '—'}
                                                            </div>
                                                        </td>
                                                    )}

                                                    <td style={s.td}>
                                                        <span style={{
                                                            ...s.statusBadge,
                                                            background: sc.bg,
                                                            color: sc.color,
                                                        }}>
                                                            {sc.label}
                                                        </span>
                                                    </td>

                                                    <td style={{ ...s.td, textAlign: 'center' }}>
                                                        <ActionsDropdown
                                                            violation={v}
                                                            role={role}
                                                            onDelete={setConfirmDel}
                                                            onSubmit={handleOpenViolatorModal}
                                                        />
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {violations.links && violations.links.length > 3 && (
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '16px 20px',
                                    flexWrap: 'wrap',
                                    gap: 12,
                                }}>
                                    <div style={{ fontSize: 13, color: '#6b7280' }}>
                                        Showing{' '}
                                        <strong style={{ color: '#111827' }}>
                                            {violations.meta?.from}–{violations.meta?.to}
                                        </strong>{' '}
                                        of{' '}
                                        <strong style={{ color: '#111827' }}>
                                            {violations.meta?.total}
                                        </strong>{' '}
                                        violations
                                    </div>
                                    <div style={{ display: 'flex', gap: 4 }}>
                                        {violations.links.map((link, i) => (
                                            <button
                                                key={i}
                                                disabled={!link.url || link.active}
                                                onClick={() => link.url && router.get(link.url)}
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                                style={{
                                                    padding: '6px 12px',
                                                    borderRadius: 6,
                                                    border: '1px solid',
                                                    borderColor: link.active ? '#1d64c8' : '#e5e7eb',
                                                    background: link.active ? '#1d64c8' : '#fff',
                                                    color: link.active ? '#fff' : !link.url ? '#d1d5db' : '#374151',
                                                    fontSize: 13,
                                                    fontWeight: link.active ? 700 : 500,
                                                    cursor: link.url ? 'pointer' : 'default',
                                                    minWidth: 36,
                                                    textAlign: 'center',
                                                    fontFamily: 'Inter, sans-serif',
                                                }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* ── Violator Info Modal (officer submit flow) ── */}
            {violatorModal && (
                <div style={s.modalOverlay} onClick={() => setViolatorModal(null)}>
                    <div
                        style={{
                            background: '#fff',
                            borderRadius: 14,
                            maxWidth: 480,
                            width: '100%',
                            overflow: 'hidden',
                            boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
                            animation: 'fadeIn 0.18s ease',
                        }}
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div style={{
                            padding: '18px 24px',
                            borderBottom: '1px solid #f1f5f9',
                            background: '#fafafa',
                            display: 'flex', alignItems: 'center',
                            justifyContent: 'space-between',
                        }}>
                            <div>
                                <h3 style={{ fontSize: 16, fontWeight: 700, color: '#111827', margin: 0 }}>
                                    Violation #{violatorModal.id}
                                </h3>
                                <p style={{ fontSize: 12, color: '#6b7280', marginTop: 3, marginBottom: 0 }}>
                                    Review details before taking action
                                </p>
                            </div>
                            <button
                                onClick={() => setViolatorModal(null)}
                                style={{
                                    background: 'none', border: 'none',
                                    fontSize: 18, color: '#9ca3af',
                                    cursor: 'pointer', lineHeight: 1, padding: 4,
                                }}
                            >✕</button>
                        </div>

                        {/* Info Rows */}
                        <div style={{ padding: '8px 24px 4px' }}>
                            {[
                                { label: 'Violator',  value: violatorModal.violator_name },
                                { label: 'Contact',   value: violatorModal.violator_contact || '—' },
                                { label: 'Sex',       value: violatorModal.violator_sex || '—' },
                                { label: 'Address',   value: violatorModal.violator_address || '—' },
                                {
                                    label: 'Vehicle',
                                    value: `${VEHICLE_ICONS[violatorModal.vehicle_type] || ''} ${violatorModal.vehicle_type} — ${violatorModal.vehicle_plate || 'No plate'}`,
                                },
                                { label: 'Violation', value: violatorModal.violation_type?.name || '—' },
                                {
                                    label: 'Fine',
                                    value: `₱${Number(violatorModal.violation_type?.base_fine || 0).toLocaleString()}`,
                                    highlight: true,
                                },
                                { label: 'Date',     value: violatorModal.violation_date },
                                { label: 'Location', value: violatorModal.location || '—' },
                            ].map(({ label, value, highlight }) => (
                                <div key={label} style={{
                                    display: 'flex',
                                    padding: '9px 0',
                                    borderBottom: '1px solid #f3f4f6',
                                    alignItems: 'flex-start',
                                }}>
                                    <span style={{
                                        width: 80, fontSize: 11, fontWeight: 600,
                                        color: '#9ca3af', textTransform: 'uppercase',
                                        letterSpacing: '.4px', flexShrink: 0, paddingTop: 1,
                                    }}>
                                        {label}
                                    </span>
                                    <span style={{
                                        fontSize: 13,
                                        color: highlight ? '#15803d' : '#111827',
                                        fontWeight: highlight ? 700 : 500,
                                        flex: 1,
                                        wordBreak: 'break-word',
                                    }}>
                                        {value}
                                    </span>
                                </div>
                            ))}
                        </div>

                        {/* Action Buttons */}
                        <div style={{
                            padding: '16px 24px',
                            borderTop: '1px solid #f1f5f9',
                            display: 'flex', gap: 10, flexWrap: 'wrap',
                        }}>
                            <button
                                onClick={() => setViolatorModal(null)}
                                style={{
                                    padding: '9px 16px', borderRadius: 8,
                                    border: '1px solid #e5e7eb', background: '#fff',
                                    color: '#374151', fontSize: 13, fontWeight: 600,
                                    cursor: 'pointer', fontFamily: 'Inter, sans-serif',
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => handleSubmitToAdmin(violatorModal.id)}
                                style={{
                                    flex: 1, padding: '9px 16px', borderRadius: 8,
                                    border: 'none', background: '#1d64c8',
                                    color: '#fff', fontSize: 13, fontWeight: 600,
                                    cursor: 'pointer', fontFamily: 'Inter, sans-serif',
                                    display: 'inline-flex', alignItems: 'center',
                                    justifyContent: 'center', gap: 6,
                                }}
                            >
                                📤 Submit to Admin
                            </button>
                            <button
                                onClick={() => handleIssueTicket(violatorModal.id)}
                                style={{
                                    flex: 1, padding: '9px 16px', borderRadius: 8,
                                    border: 'none', background: '#d97706',
                                    color: '#fff', fontSize: 13, fontWeight: 600,
                                    cursor: 'pointer', fontFamily: 'Inter, sans-serif',
                                    display: 'inline-flex', alignItems: 'center',
                                    justifyContent: 'center', gap: 6,
                                }}
                            >
                                🎫 Issue E-Ticket
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Delete Confirm Modal ── */}
            {confirmDel && (
                <div
                    style={s.modalOverlay}
                    onClick={() => setConfirmDel(null)}
                >
                    <div style={s.modal} onClick={(e) => e.stopPropagation()}>
                        <h3 style={s.modalTitle}>Delete Violation?</h3>
                        <p style={s.modalText}>
                            This action cannot be undone. The violation record will be permanently deleted.
                        </p>
                        <div style={s.modalBtns}>
                            <button onClick={() => setConfirmDel(null)} style={s.modalCancel}>
                                Cancel
                            </button>
                            <button onClick={() => handleDelete(confirmDel)} style={s.modalConfirm}>
                                Yes, Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                input:focus, select:focus {
                    outline: none !important;
                    border-color: #2e7ed6 !important;
                    box-shadow: 0 0 0 3px rgba(46,126,214,0.12) !important;
                }
                @keyframes fadeDown {
                    from { opacity: 0; transform: translateY(-6px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(-8px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </AuthenticatedLayout>
    );
}

// ─── Empty State ──────────────────────────────────────────────────────────────
function EmptyState({ hasFilters, onClear, role }) {
    return (
        <div style={s.empty}>
            <span style={s.emptyIcon}>📋</span>
            <h3 style={s.emptyTitle}>
                {hasFilters ? 'No results found' : 'No violations recorded yet'}
            </h3>
            <p style={s.emptySub}>
                {hasFilters
                    ? 'Try adjusting your search or filter criteria.'
                    : role === 'officer'
                        ? 'Start by recording a new violation.'
                        : 'Violations recorded by officers will appear here.'}
            </p>
            {hasFilters && (
                <button onClick={onClear} style={s.emptyClearBtn}>Clear Filters</button>
            )}
            {!hasFilters && role === 'officer' && (
                <Link href="/violations/create" style={s.emptyCreateBtn}>
                    + Record First Violation
                </Link>
            )}
        </div>
    );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = {
    page:       { display: 'flex', flexDirection: 'column', gap: '24px' },
    pageHeader: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', paddingBottom: '4px' },
    pageTitle:  { fontSize: '22px', fontWeight: 700, color: '#111827', letterSpacing: '-0.3px', margin: 0 },
    pageSub:    { fontSize: '13px', color: '#6b7280', marginTop: '4px' },
    createBtn: {
        display: 'inline-flex', alignItems: 'center', gap: '6px',
        padding: '9px 18px', background: '#1d64c8', border: 'none',
        borderRadius: '8px', color: '#ffffff', fontSize: '13.5px',
        fontWeight: 600, textDecoration: 'none', cursor: 'pointer',
        fontFamily: 'Inter, sans-serif',
    },

    filterCard: {
        background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '12px',
        padding: '20px 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
    },
    filterGrid:    { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '14px', marginBottom: '16px' },
    filterField:   { display: 'flex', flexDirection: 'column', gap: '6px' },
    filterLabel:   { fontSize: '11.5px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em' },
    filterActions: { display: 'flex', alignItems: 'center', gap: '8px' },
    searchWrap:    { position: 'relative' },
    searchIcon:    { position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', fontSize: '13px', pointerEvents: 'none' },
    searchInput: {
        width: '100%', padding: '8px 10px 8px 30px', border: '1.5px solid #d1d5db',
        borderRadius: '7px', fontSize: '13px', color: '#111827',
        fontFamily: 'Inter, sans-serif', background: '#fff',
    },
    select: {
        width: '100%', padding: '8px 10px', border: '1.5px solid #d1d5db',
        borderRadius: '7px', fontSize: '13px', color: '#111827',
        fontFamily: 'Inter, sans-serif', background: '#fff', cursor: 'pointer',
    },
    dateInput: {
        width: '100%', padding: '8px 10px', border: '1.5px solid #d1d5db',
        borderRadius: '7px', fontSize: '13px', color: '#111827',
        fontFamily: 'Inter, sans-serif', background: '#fff',
    },
    applyBtn: {
        padding: '8px 18px', background: '#1d64c8', border: 'none',
        borderRadius: '7px', color: '#fff', fontSize: '13px', fontWeight: 600,
        cursor: 'pointer', fontFamily: 'Inter, sans-serif',
    },
    clearBtn: {
        padding: '8px 14px', background: '#f3f4f6', border: '1px solid #e5e7eb',
        borderRadius: '7px', color: '#6b7280', fontSize: '13px', fontWeight: 500,
        cursor: 'pointer', fontFamily: 'Inter, sans-serif',
    },

    tableCard: {
        background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '12px',
        overflow: 'visible', boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
    },
    tableWrap: { overflowX: 'auto', borderRadius: '12px' },
    table:  { width: '100%', borderCollapse: 'collapse', minWidth: '700px' },
    thead:  { background: '#f9fafb', borderBottom: '2px solid #f1f5f9' },
    th: {
        padding: '13px 18px', textAlign: 'left',
        fontSize: '11px', fontWeight: 700, color: '#6b7280',
        textTransform: 'uppercase', letterSpacing: '0.07em', whiteSpace: 'nowrap',
    },
    tr:  { borderBottom: '1px solid #f3f4f6', transition: 'background 0.1s ease' },
    td:  { padding: '14px 18px', verticalAlign: 'middle' },

    ticketNum:   { fontSize: '13px', fontWeight: 700, color: '#1d64c8' },
    tdMain:      { fontSize: '13px', fontWeight: 500, color: '#111827' },
    tdSub:       { fontSize: '11.5px', color: '#9ca3af', marginTop: '2px' },
    tdFine:      { fontSize: '12px', color: '#15803d', fontWeight: 600, marginTop: '2px' },
    vehicleCell: { display: 'flex', alignItems: 'center', gap: '8px' },
    plateNum:    { fontSize: '11.5px', fontFamily: 'monospace', fontWeight: 700, color: '#374151', letterSpacing: '1px' },
    statusBadge: { display: 'inline-block', padding: '3px 10px', borderRadius: '20px', fontSize: '11.5px', fontWeight: 600 },

    empty:      { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', padding: '64px 24px', textAlign: 'center' },
    emptyIcon:  { fontSize: '44px' },
    emptyTitle: { fontSize: '16px', fontWeight: 700, color: '#111827', margin: 0 },
    emptySub:   { fontSize: '13.5px', color: '#6b7280', maxWidth: '340px', lineHeight: 1.6, margin: 0 },
    emptyClearBtn: {
        padding: '8px 18px', background: '#f3f4f6', border: '1.5px solid #e5e7eb',
        borderRadius: '8px', color: '#374151', fontSize: '13px', fontWeight: 600,
        cursor: 'pointer', fontFamily: 'Inter, sans-serif',
    },
    emptyCreateBtn: {
        display: 'inline-flex', alignItems: 'center',
        padding: '9px 20px', background: '#1d64c8', borderRadius: '8px',
        color: '#ffffff', fontSize: '13.5px', fontWeight: 600,
        textDecoration: 'none', marginTop: '4px',
    },

    modalOverlay: {
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 999, padding: '16px',
    },
    modal: {
        background: '#ffffff', borderRadius: '14px', padding: '32px',
        maxWidth: '400px', width: '100%',
        boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
        animation: 'fadeIn 0.18s ease',
    },
    modalTitle:   { fontSize: '18px', fontWeight: 700, color: '#111827', marginBottom: '10px', marginTop: 0 },
    modalText:    { fontSize: '13.5px', color: '#6b7280', lineHeight: 1.6, marginBottom: '28px', marginTop: 0 },
    modalBtns:    { display: 'flex', gap: '10px' },
    modalCancel: {
        flex: 1, padding: '10px', background: '#fff', border: '1px solid #e5e7eb',
        borderRadius: '8px', color: '#374151', fontSize: '14px', fontWeight: 600,
        cursor: 'pointer', fontFamily: 'Inter, sans-serif',
    },
    modalConfirm: {
        flex: 1, padding: '10px', background: '#dc2626', border: 'none',
        borderRadius: '8px', color: '#ffffff', fontSize: '14px', fontWeight: 700,
        cursor: 'pointer', fontFamily: 'Inter, sans-serif',
    },
};