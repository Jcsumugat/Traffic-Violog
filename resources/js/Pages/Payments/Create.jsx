import { useState, useEffect, useRef } from 'react';
import { Link, useForm, usePage } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

// ─── Helpers ─────────────────────────────────────────────────────────────────
const fmt  = (n) => '₱' + Number(n || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

const STATUS_COLORS = {
    ticketed: { bg: '#fef3c7', color: '#b45309', label: 'Ticketed'  },
    overdue:  { bg: '#fee2e2', color: '#dc2626', label: 'Overdue'   },
    paid:     { bg: '#dcfce7', color: '#15803d', label: 'Paid'      },
};

const PAYMENT_METHODS = [
    { value: 'cash',         label: '💵 Cash',          desc: 'Physical cash payment'       },
    { value: 'gcash',        label: '📱 GCash',         desc: 'GCash mobile wallet'          },
    { value: 'maya',         label: '💳 Maya',          desc: 'Maya (PayMaya) wallet'        },
    { value: 'bank_transfer',label: '🏦 Bank Transfer', desc: 'Direct bank transfer'         },
    { value: 'check',        label: '📄 Check',         desc: 'Personal or manager\'s check' },
];

// ─── Main Component ───────────────────────────────────────────────────────────
export default function Create({ etickets = [], selectedEticket = null }) {
    const { errors } = usePage().props;

    // ── Search state ──
    const [searchQuery,    setSearchQuery]    = useState('');
    const [searchFocused,  setSearchFocused]  = useState(false);
    const [chosenTicket,   setChosenTicket]   = useState(selectedEticket || null);
    const searchRef = useRef(null);

    // ── Form ──
    const { data, setData, post, processing, reset } = useForm({
        eticket_id:      selectedEticket?.id || '',
        amount_paid:     selectedEticket ? String(selectedEticket.fine_amount) : '',
        payment_method:  'cash',
        reference_number:'',
        notes:           '',
    });

    // If arriving with a pre-selected ticket, set it
    useEffect(() => {
        if (selectedEticket) {
            setChosenTicket(selectedEticket);
        }
    }, [selectedEticket]);

    // ── Filtered search results ──
    const filteredTickets = etickets.filter(t => {
        if (!searchQuery.trim()) return false;
        const q = searchQuery.toLowerCase();
        return (
            t.ticket_number?.toLowerCase().includes(q) ||
            t.violation?.violator_name?.toLowerCase().includes(q) ||
            t.violation?.plate_number?.toLowerCase().includes(q)
        );
    }).slice(0, 6);

    const selectTicket = (ticket) => {
        setChosenTicket(ticket);
        setData(prev => ({
            ...prev,
            eticket_id:  ticket.id,
            amount_paid: String(ticket.fine_amount),
        }));
        setSearchQuery('');
        setSearchFocused(false);
    };

    const clearTicket = () => {
        setChosenTicket(null);
        setData(prev => ({ ...prev, eticket_id: '', amount_paid: '' }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/payments');
    };

    // Fine breakdown
    const fineAmount   = chosenTicket ? Number(chosenTicket.fine_amount)  : 0;
    const amountPaid   = Number(data.amount_paid) || 0;
    const balance      = fineAmount - amountPaid;
    const isPartial    = amountPaid > 0 && amountPaid < fineAmount;
    const isOverpaid   = amountPaid > fineAmount;
    const isExact      = amountPaid === fineAmount && amountPaid > 0;

    // Needs reference number for non-cash
    const needsRef = ['gcash', 'maya', 'bank_transfer', 'check'].includes(data.payment_method);

    return (
        <AuthenticatedLayout title="Record Payment">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

                .pc-root { max-width: 860px; margin: 0 auto; }

                /* ── Breadcrumb ── */
                .pc-breadcrumb {
                    display: flex; align-items: center; gap: 6px;
                    font-size: 13px; color: #6b7280; margin-bottom: 20px;
                }
                .pc-breadcrumb a { color: #15803d; text-decoration: none; font-weight: 500; }
                .pc-breadcrumb a:hover { text-decoration: underline; }

                /* ── Section card ── */
                .pc-card {
                    background: #ffffff;
                    border: 1px solid #e5e7eb;
                    border-radius: 12px;
                    overflow: visible;
                    margin-bottom: 16px;
                }
                .pc-card-header {
                    display: flex; align-items: center; gap: 10px;
                    padding: 16px 20px;
                    border-bottom: 1px solid #f3f4f6;
                }
                .pc-card-icon {
                    width: 34px; height: 34px; border-radius: 8px;
                    display: flex; align-items: center; justify-content: center;
                    font-size: 16px; flex-shrink: 0;
                }
                .pc-card-body { padding: 20px; }

                /* ── Search box ── */
                .pc-search-wrap { position: relative; }
                .pc-search-input {
                    width: 100%;
                    padding: 10px 14px 10px 40px;
                    border: 1.5px solid #d1fae5;
                    border-radius: 8px;
                    font-size: 14px;
                    font-family: 'Inter', sans-serif;
                    color: #111827;
                    background: #f0fdf4;
                    outline: none;
                    transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
                }
                .pc-search-input:focus {
                    border-color: #15803d;
                    background: #ffffff;
                    box-shadow: 0 0 0 3px rgba(21,128,61,0.1);
                }
                .pc-search-icon {
                    position: absolute; left: 12px; top: 50%;
                    transform: translateY(-50%);
                    color: #6b7280; pointer-events: none;
                }
                .pc-search-results {
                    position: absolute; top: calc(100% + 4px); left: 0; right: 0;
                    background: #ffffff;
                    border: 1px solid #e5e7eb;
                    border-radius: 10px;
                    box-shadow: 0 8px 24px rgba(0,0,0,0.1);
                    z-index: 50; overflow: hidden;
                    animation: pcDropIn 0.12s ease;
                }
                .pc-search-result-item {
                    display: flex; align-items: center; gap: 12px;
                    padding: 11px 14px;
                    cursor: pointer;
                    transition: background 0.1s;
                    border-bottom: 1px solid #f9fafb;
                }
                .pc-search-result-item:last-child { border-bottom: none; }
                .pc-search-result-item:hover { background: #f0fdf4; }

                /* ── Selected ticket preview ── */
                .pc-ticket-preview {
                    background: #f0fdf4;
                    border: 1.5px solid #bbf7d0;
                    border-radius: 10px;
                    padding: 16px;
                    position: relative;
                }
                .pc-ticket-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 10px 20px;
                    margin-top: 12px;
                }
                @media (max-width: 520px) {
                    .pc-ticket-grid { grid-template-columns: 1fr; }
                }
                .pc-ticket-field label {
                    display: block; font-size: 10.5px; font-weight: 600;
                    color: #6b7280; letter-spacing: 0.05em; text-transform: uppercase;
                    margin-bottom: 2px;
                }
                .pc-ticket-field span {
                    font-size: 13.5px; font-weight: 500; color: #111827;
                }

                /* ── Form fields ── */
                .pc-label {
                    display: block; font-size: 13px; font-weight: 600;
                    color: #374151; margin-bottom: 6px;
                }
                .pc-label .req { color: #dc2626; margin-left: 2px; }
                .pc-input {
                    width: 100%;
                    padding: 10px 14px;
                    border: 1.5px solid #e5e7eb;
                    border-radius: 8px;
                    font-size: 14px;
                    font-family: 'Inter', sans-serif;
                    color: #111827;
                    background: #ffffff;
                    outline: none;
                    transition: border-color 0.15s, box-shadow 0.15s;
                }
                .pc-input:focus {
                    border-color: #15803d;
                    box-shadow: 0 0 0 3px rgba(21,128,61,0.1);
                }
                .pc-input.error { border-color: #dc2626; }
                .pc-input:focus.error { box-shadow: 0 0 0 3px rgba(220,38,38,0.1); }
                .pc-error { font-size: 12px; color: #dc2626; margin-top: 4px; }

                /* Amount input with ₱ prefix */
                .pc-amount-wrap { position: relative; }
                .pc-amount-prefix {
                    position: absolute; left: 12px; top: 50%;
                    transform: translateY(-50%);
                    font-size: 14px; font-weight: 600; color: #374151;
                    pointer-events: none;
                }
                .pc-amount-input {
                    padding-left: 28px !important;
                }

                /* ── Payment method pills ── */
                .pc-method-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 8px;
                }
                @media (max-width: 520px) {
                    .pc-method-grid { grid-template-columns: 1fr 1fr; }
                }
                .pc-method-pill {
                    display: flex; flex-direction: column;
                    align-items: center; justify-content: center;
                    gap: 3px;
                    padding: 10px 8px;
                    border: 1.5px solid #e5e7eb;
                    border-radius: 9px;
                    cursor: pointer;
                    background: #ffffff;
                    transition: all 0.15s;
                    text-align: center;
                    user-select: none;
                }
                .pc-method-pill:hover { border-color: #bbf7d0; background: #f0fdf4; }
                .pc-method-pill.selected {
                    border-color: #15803d;
                    background: #f0fdf4;
                    box-shadow: 0 0 0 3px rgba(21,128,61,0.1);
                }
                .pc-method-pill .pm-label {
                    font-size: 12.5px; font-weight: 600; color: #374151;
                }
                .pc-method-pill.selected .pm-label { color: #14532d; }

                /* ── Balance indicator ── */
                .pc-balance {
                    display: flex; align-items: center; justify-content: space-between;
                    padding: 12px 16px;
                    border-radius: 8px;
                    margin-top: 10px;
                    font-size: 13px; font-weight: 500;
                }

                /* ── Submit bar ── */
                .pc-submit-bar {
                    display: flex; align-items: center; justify-content: flex-end;
                    gap: 10px;
                    padding: 16px 20px;
                    background: #f9fafb;
                    border-top: 1px solid #f3f4f6;
                    border-radius: 0 0 12px 12px;
                }

                /* ── Buttons ── */
                .pc-btn {
                    display: inline-flex; align-items: center; gap: 6px;
                    padding: 9px 18px;
                    border-radius: 8px;
                    font-size: 13.5px; font-weight: 600;
                    font-family: 'Inter', sans-serif;
                    cursor: pointer; border: none;
                    transition: all 0.15s; text-decoration: none;
                }
                .pc-btn-ghost {
                    background: #ffffff; color: #374151;
                    border: 1.5px solid #e5e7eb;
                }
                .pc-btn-ghost:hover { background: #f9fafb; border-color: #d1d5db; }
                .pc-btn-green {
                    background: linear-gradient(135deg, #15803d, #16a34a);
                    color: #ffffff;
                    box-shadow: 0 1px 4px rgba(21,128,61,0.3);
                }
                .pc-btn-green:hover { background: linear-gradient(135deg, #14532d, #15803d); box-shadow: 0 2px 8px rgba(21,128,61,0.4); }
                .pc-btn-green:disabled { opacity: 0.6; cursor: not-allowed; }

                /* ── Textarea ── */
                .pc-textarea {
                    width: 100%; resize: vertical; min-height: 72px;
                    padding: 10px 14px;
                    border: 1.5px solid #e5e7eb;
                    border-radius: 8px;
                    font-size: 14px;
                    font-family: 'Inter', sans-serif;
                    color: #111827;
                    background: #ffffff;
                    outline: none;
                    transition: border-color 0.15s, box-shadow 0.15s;
                }
                .pc-textarea:focus {
                    border-color: #15803d;
                    box-shadow: 0 0 0 3px rgba(21,128,61,0.1);
                }

                /* ── Status badge ── */
                .pc-badge {
                    display: inline-block;
                    padding: 2px 8px; border-radius: 20px;
                    font-size: 11px; font-weight: 600; letter-spacing: 0.02em;
                }

                /* ── Empty/hint states ── */
                .pc-hint {
                    display: flex; flex-direction: column;
                    align-items: center; justify-content: center;
                    gap: 8px; padding: 28px 20px;
                    color: #9ca3af; text-align: center;
                }
                .pc-hint svg { opacity: 0.4; }
                .pc-hint p { font-size: 13px; }

                /* ── Field row (2-col) ── */
                .pc-field-row {
                    display: grid; grid-template-columns: 1fr 1fr;
                    gap: 16px; margin-bottom: 16px;
                }
                @media (max-width: 520px) {
                    .pc-field-row { grid-template-columns: 1fr; }
                }
                .pc-field { margin-bottom: 16px; }
                .pc-field:last-child { margin-bottom: 0; }

                @keyframes pcDropIn {
                    from { opacity: 0; transform: translateY(-4px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
            `}</style>

            <div className="pc-root">

                {/* Breadcrumb */}
                <div className="pc-breadcrumb">
                    <Link href="/payments">Payments</Link>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>
                    <span>Record Payment</span>
                </div>

                <form onSubmit={handleSubmit}>

                    {/* ══ STEP 1: Find E-Ticket ═══════════════════════════════ */}
                    <div className="pc-card">
                        <div className="pc-card-header">
                            <div className="pc-card-icon" style={{ background: '#f0fdf4' }}>
                                🎫
                            </div>
                            <div>
                                <div style={{ fontSize: '14px', fontWeight: 700, color: '#111827' }}>
                                    Step 1 — Select E-Ticket
                                </div>
                                <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '1px' }}>
                                    Search by ticket number, violator name, or plate number
                                </div>
                            </div>
                            {chosenTicket && (
                                <span style={{ marginLeft: 'auto', fontSize: '11px', fontWeight: 600, color: '#15803d', background: '#dcfce7', padding: '2px 8px', borderRadius: '20px' }}>
                                    ✓ Selected
                                </span>
                            )}
                        </div>
                        <div className="pc-card-body">
                            {!chosenTicket ? (
                                <>
                                    {/* Search input */}
                                    <div className="pc-search-wrap">
                                        <span className="pc-search-icon">
                                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                                        </span>
                                        <input
                                            ref={searchRef}
                                            className="pc-search-input"
                                            type="text"
                                            placeholder="Search ticket no., violator name, or plate..."
                                            value={searchQuery}
                                            onChange={e => setSearchQuery(e.target.value)}
                                            onFocus={() => setSearchFocused(true)}
                                            onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
                                            autoComplete="off"
                                        />

                                        {/* Results dropdown */}
                                        {searchFocused && searchQuery.trim() && (
                                            <div className="pc-search-results">
                                                {filteredTickets.length === 0 ? (
                                                    <div style={{ padding: '14px', textAlign: 'center', fontSize: '13px', color: '#9ca3af' }}>
                                                        No tickets found matching "{searchQuery}"
                                                    </div>
                                                ) : filteredTickets.map(ticket => {
                                                    const s = STATUS_COLORS[ticket.status] || STATUS_COLORS.ticketed;
                                                    return (
                                                        <div
                                                            key={ticket.id}
                                                            className="pc-search-result-item"
                                                            onMouseDown={() => selectTicket(ticket)}
                                                        >
                                                            <div style={{
                                                                width: '36px', height: '36px', borderRadius: '8px',
                                                                background: '#f0fdf4', border: '1px solid #bbf7d0',
                                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                fontSize: '16px', flexShrink: 0,
                                                            }}>
                                                                🎫
                                                            </div>
                                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                                    <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#111827', fontFamily: 'monospace' }}>
                                                                        {ticket.ticket_number}
                                                                    </span>
                                                                    <span className="pc-badge" style={{ background: s.bg, color: s.color }}>
                                                                        {s.label}
                                                                    </span>
                                                                </div>
                                                                <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                                    {ticket.violation?.violator_name} · {ticket.violation?.plate_number}
                                                                </div>
                                                            </div>
                                                            <div style={{ fontSize: '13px', fontWeight: 700, color: '#15803d', flexShrink: 0 }}>
                                                                {fmt(ticket.fine_amount)}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>

                                    {/* Hint when empty */}
                                    {!searchQuery && (
                                        <div className="pc-hint" style={{ marginTop: '8px' }}>
                                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#15803d" strokeWidth="1.5"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v2z"/></svg>
                                            <p>Search for a ticketed or overdue e-ticket to process payment</p>
                                        </div>
                                    )}

                                    {errors.eticket_id && (
                                        <p className="pc-error" style={{ marginTop: '8px' }}>{errors.eticket_id}</p>
                                    )}
                                </>
                            ) : (
                                /* ── Selected ticket preview ── */
                                <div className="pc-ticket-preview">
                                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <span style={{ fontSize: '16px', fontWeight: 800, color: '#14532d', fontFamily: 'monospace', letterSpacing: '0.5px' }}>
                                                    {chosenTicket.ticket_number}
                                                </span>
                                                {(() => {
                                                    const s = STATUS_COLORS[chosenTicket.status] || STATUS_COLORS.ticketed;
                                                    return (
                                                        <span className="pc-badge" style={{ background: s.bg, color: s.color }}>
                                                            {s.label}
                                                        </span>
                                                    );
                                                })()}
                                            </div>
                                            <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '3px' }}>
                                                Issued {fmtDate(chosenTicket.issued_at)}
                                                {chosenTicket.due_date && ` · Due ${fmtDate(chosenTicket.due_date)}`}
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={clearTicket}
                                            style={{
                                                background: '#fee2e2', border: 'none', color: '#dc2626',
                                                borderRadius: '6px', padding: '4px 10px',
                                                fontSize: '12px', fontWeight: 600, cursor: 'pointer',
                                                fontFamily: 'Inter, sans-serif', flexShrink: 0,
                                            }}
                                        >
                                            Change
                                        </button>
                                    </div>

                                    <div className="pc-ticket-grid">
                                        <div className="pc-ticket-field">
                                            <label>Violator</label>
                                            <span>{chosenTicket.violation?.violator_name || '—'}</span>
                                        </div>
                                        <div className="pc-ticket-field">
                                            <label>Plate Number</label>
                                            <span style={{ fontFamily: 'monospace', fontWeight: 700, letterSpacing: '1px' }}>
                                                {chosenTicket.violation?.plate_number || '—'}
                                            </span>
                                        </div>
                                        <div className="pc-ticket-field">
                                            <label>Violation</label>
                                            <span>{chosenTicket.violation?.violation_type?.name || '—'}</span>
                                        </div>
                                        <div className="pc-ticket-field">
                                            <label>Fine Amount</label>
                                            <span style={{ fontSize: '15px', fontWeight: 800, color: '#14532d' }}>
                                                {fmt(chosenTicket.fine_amount)}
                                            </span>
                                        </div>
                                        {chosenTicket.violation?.offense_number && (
                                            <div className="pc-ticket-field">
                                                <label>Offense</label>
                                                <span>
                                                    {chosenTicket.violation.offense_number === 1 ? '1st'
                                                    : chosenTicket.violation.offense_number === 2 ? '2nd'
                                                    : chosenTicket.violation.offense_number === 3 ? '3rd'
                                                    : `${chosenTicket.violation.offense_number}th`} offense
                                                </span>
                                            </div>
                                        )}
                                        {chosenTicket.violation?.officer?.full_name && (
                                            <div className="pc-ticket-field">
                                                <label>Issued By</label>
                                                <span>{chosenTicket.violation.officer.full_name}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* ══ STEP 2: Payment Details (only shown when ticket selected) ══ */}
                    {chosenTicket && (
                        <>
                            <div className="pc-card">
                                <div className="pc-card-header">
                                    <div className="pc-card-icon" style={{ background: '#f0fdf4' }}>
                                        💳
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '14px', fontWeight: 700, color: '#111827' }}>
                                            Step 2 — Payment Details
                                        </div>
                                        <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '1px' }}>
                                            Enter the amount received and payment method
                                        </div>
                                    </div>
                                </div>
                                <div className="pc-card-body">

                                    {/* Amount + Method row */}
                                    <div className="pc-field-row">
                                        {/* Amount Paid */}
                                        <div>
                                            <label className="pc-label">
                                                Amount Paid <span className="req">*</span>
                                            </label>
                                            <div className="pc-amount-wrap">
                                                <span className="pc-amount-prefix">₱</span>
                                                <input
                                                    type="number"
                                                    className={`pc-input pc-amount-input${errors.amount_paid ? ' error' : ''}`}
                                                    value={data.amount_paid}
                                                    onChange={e => setData('amount_paid', e.target.value)}
                                                    placeholder="0.00"
                                                    min="0.01"
                                                    step="0.01"
                                                />
                                            </div>
                                            {errors.amount_paid && <p className="pc-error">{errors.amount_paid}</p>}

                                            {/* Balance indicator */}
                                            {data.amount_paid && (
                                                <div
                                                    className="pc-balance"
                                                    style={{
                                                        background: isOverpaid ? '#fef3c7' : isPartial ? '#fff7ed' : '#dcfce7',
                                                        color:      isOverpaid ? '#b45309' : isPartial ? '#c2410c' : '#15803d',
                                                    }}
                                                >
                                                    <span>
                                                        {isExact    ? '✓ Full payment'
                                                        : isPartial ? `⚠ Partial — ${fmt(balance)} remaining`
                                                        : isOverpaid ? `⚠ Overpayment by ${fmt(Math.abs(balance))}`
                                                        : 'Enter amount'}
                                                    </span>
                                                    <span style={{ fontWeight: 700 }}>
                                                        Fine: {fmt(fineAmount)}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Date (auto today, but editable) */}
                                        <div>
                                            <label className="pc-label">
                                                Date Paid <span className="req">*</span>
                                            </label>
                                            <input
                                                type="date"
                                                className={`pc-input${errors.paid_at ? ' error' : ''}`}
                                                value={data.paid_at || new Date().toISOString().split('T')[0]}
                                                onChange={e => setData('paid_at', e.target.value)}
                                                max={new Date().toISOString().split('T')[0]}
                                            />
                                            {errors.paid_at && <p className="pc-error">{errors.paid_at}</p>}
                                        </div>
                                    </div>

                                    {/* Payment method pills */}
                                    <div className="pc-field">
                                        <label className="pc-label">
                                            Payment Method <span className="req">*</span>
                                        </label>
                                        <div className="pc-method-grid">
                                            {PAYMENT_METHODS.map(m => (
                                                <div
                                                    key={m.value}
                                                    className={`pc-method-pill${data.payment_method === m.value ? ' selected' : ''}`}
                                                    onClick={() => setData('payment_method', m.value)}
                                                >
                                                    <span style={{ fontSize: '18px', lineHeight: 1 }}>{m.label.split(' ')[0]}</span>
                                                    <span className="pm-label">{m.label.split(' ').slice(1).join(' ')}</span>
                                                </div>
                                            ))}
                                        </div>
                                        {errors.payment_method && <p className="pc-error" style={{ marginTop: '6px' }}>{errors.payment_method}</p>}
                                    </div>

                                    {/* Reference number — shown for non-cash */}
                                    {needsRef && (
                                        <div className="pc-field">
                                            <label className="pc-label">
                                                Reference Number
                                                {needsRef && <span className="req"> *</span>}
                                            </label>
                                            <input
                                                type="text"
                                                className={`pc-input${errors.reference_number ? ' error' : ''}`}
                                                value={data.reference_number}
                                                onChange={e => setData('reference_number', e.target.value)}
                                                placeholder={
                                                    data.payment_method === 'gcash'         ? 'GCash reference no. (e.g. 1234567890)'
                                                    : data.payment_method === 'maya'        ? 'Maya reference no.'
                                                    : data.payment_method === 'bank_transfer'? 'Bank transaction ref.'
                                                    : 'Check number'
                                                }
                                            />
                                            {errors.reference_number && <p className="pc-error">{errors.reference_number}</p>}
                                        </div>
                                    )}

                                    {/* Notes */}
                                    <div className="pc-field">
                                        <label className="pc-label">Notes <span style={{ fontWeight: 400, color: '#9ca3af' }}>(optional)</span></label>
                                        <textarea
                                            className="pc-textarea"
                                            value={data.notes}
                                            onChange={e => setData('notes', e.target.value)}
                                            placeholder="Any additional remarks about this payment..."
                                        />
                                    </div>

                                </div>

                                {/* Submit bar */}
                                <div className="pc-submit-bar">
                                    <Link href="/payments" className="pc-btn pc-btn-ghost">
                                        Cancel
                                    </Link>
                                    <button
                                        type="submit"
                                        className="pc-btn pc-btn-green"
                                        disabled={processing || !data.eticket_id || !data.amount_paid || !data.payment_method}
                                    >
                                        {processing ? (
                                            <>
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ animation: 'spin 0.8s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                                                Processing...
                                            </>
                                        ) : (
                                            <>
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                                                Record Payment
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </>
                    )}

                    {/* ── No ticket selected — disabled submit area ── */}
                    {!chosenTicket && (
                        <div style={{
                            display: 'flex', justifyContent: 'flex-end', gap: '10px',
                            padding: '16px 0',
                        }}>
                            <Link href="/payments" className="pc-btn pc-btn-ghost">
                                Cancel
                            </Link>
                            <button
                                type="button"
                                className="pc-btn pc-btn-green"
                                disabled
                                style={{ opacity: 0.45, cursor: 'not-allowed' }}
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                                Record Payment
                            </button>
                        </div>
                    )}

                </form>
            </div>

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to   { transform: rotate(360deg); }
                }
            `}</style>
        </AuthenticatedLayout>
    );
}