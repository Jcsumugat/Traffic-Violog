import { useState, useCallback } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";

// All statuses — used for displaying existing badge colors
const STATUS_CONFIG = {
    issued:    { label: "Issued",    bg: "#dbeafe", color: "#1d4ed8", dot: "#3b82f6", icon: "🎫" },
    delivered: { label: "Delivered", bg: "#e0e7ff", color: "#4338ca", dot: "#6366f1", icon: "📬" },
    paid:      { label: "Paid",      bg: "#dcfce7", color: "#15803d", dot: "#22c55e", icon: "✅" },
    overdue:   { label: "Overdue",   bg: "#fee2e2", color: "#dc2626", dot: "#ef4444", icon: "⚠️" },
    disputed:  { label: "Disputed",  bg: "#fef3c7", color: "#d97706", dot: "#f59e0b", icon: "⚖️" },
    dismissed: { label: "Dismissed", bg: "#f3f4f6", color: "#6b7280", dot: "#9ca3af", icon: "🚫" },
};

// Only these 4 appear in filter pills, filter dropdown, and status update modal
const MANAGEABLE_STATUSES = {
    paid:      STATUS_CONFIG.paid,
    overdue:   STATUS_CONFIG.overdue,
    delivered: STATUS_CONFIG.delivered,
    dismissed: STATUS_CONFIG.dismissed,
};

// ─── Sub-components ───────────────────────────────────────────────────────────
function StatusBadge({ status }) {
    const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.issued;
    return (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600, background: cfg.bg, color: cfg.color }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: cfg.dot, display: "inline-block" }} />
            {cfg.label}
        </span>
    );
}

function StatCard({ label, value, sub, color = "#1554a0", icon }) {
    return (
        <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", padding: "20px 24px", display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: `${color}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>
                {icon}
            </div>
            <div>
                <div style={{ fontSize: 22, fontWeight: 700, color: "#111827", lineHeight: 1.2 }}>{value}</div>
                <div style={{ fontSize: 13, color: "#6b7280", marginTop: 2 }}>{label}</div>
                {sub && <div style={{ fontSize: 12, color, marginTop: 2 }}>{sub}</div>}
            </div>
        </div>
    );
}

// Status modal — only lgu_admin, only 4 statuses
function UpdateStatusModal({ eticket, onClose, onSubmit }) {
    const [status, setStatus] = useState(eticket.status);
    const statuses = ["paid", "overdue", "delivered", "dismissed"];

    return (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
            onClick={onClose}>
            <div style={{ background: "#fff", borderRadius: 16, padding: 28, width: "100%", maxWidth: 420, boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}
                onClick={e => e.stopPropagation()}>
                <h3 style={{ margin: "0 0 6px", fontSize: 18, fontWeight: 700, color: "#111827" }}>Update Ticket Status</h3>
                <p style={{ margin: "0 0 20px", fontSize: 13, color: "#6b7280" }}>Ticket {eticket.ticket_number}</p>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 24 }}>
                    {statuses.map(s => {
                        const cfg = STATUS_CONFIG[s];
                        const active = status === s;
                        return (
                            <button key={s} onClick={() => setStatus(s)}
                                style={{ padding: "10px 14px", borderRadius: 8, border: active ? `2px solid ${cfg.dot}` : "2px solid #e5e7eb", background: active ? cfg.bg : "#fafafa", color: active ? cfg.color : "#6b7280", fontWeight: active ? 600 : 500, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, transition: "all .15s", fontFamily: "Inter, sans-serif" }}>
                                <span>{cfg.icon}</span>{cfg.label}
                            </button>
                        );
                    })}
                </div>

                <div style={{ display: "flex", gap: 10 }}>
                    <button onClick={onClose} style={{ flex: 1, padding: "10px 0", borderRadius: 8, border: "1px solid #e5e7eb", background: "#fff", color: "#374151", fontWeight: 600, fontSize: 14, cursor: "pointer", fontFamily: "Inter, sans-serif" }}>Cancel</button>
                    <button onClick={() => onSubmit(status)} style={{ flex: 1, padding: "10px 0", borderRadius: 8, border: "none", background: "#1d64c8", color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer", fontFamily: "Inter, sans-serif" }}>Save Status</button>
                </div>
            </div>
        </div>
    );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function ETicketsIndex({ etickets }) {
    const { auth } = usePage().props;
    const role = auth.user?.role;
    const canManage = role === "lgu_admin";

    const [search,       setSearch]       = useState(new URLSearchParams(window.location.search).get("search") || "");
    const [filterStatus, setFilterStatus] = useState(new URLSearchParams(window.location.search).get("status") || "");
    const [dateFrom,     setDateFrom]     = useState(new URLSearchParams(window.location.search).get("date_from") || "");
    const [dateTo,       setDateTo]       = useState(new URLSearchParams(window.location.search).get("date_to") || "");
    const [statusModal,  setStatusModal]  = useState(null);
    const [resendingId,  setResendingId]  = useState(null);
    const [flash,        setFlash]        = useState(null);

    const items        = etickets?.data || [];
    const total        = etickets?.total || 0;
    const paidCount    = items.filter(t => t.status === "paid").length;
    const overdueCount = items.filter(t => t.status === "overdue").length;
    const totalAmount  = items.reduce((s, t) => s + parseFloat(t.fine_amount || 0), 0);

    const applyFilters = useCallback((overrides = {}) => {
        const params = { search, status: filterStatus, date_from: dateFrom, date_to: dateTo, ...overrides };
        Object.keys(params).forEach(k => !params[k] && delete params[k]);
        router.get(route("etickets.index"), params, { preserveState: true, replace: true });
    }, [search, filterStatus, dateFrom, dateTo]);

    const handleStatusFilter = val => { setFilterStatus(val); applyFilters({ status: val }); };
    const clearFilters = () => {
        setSearch(""); setFilterStatus(""); setDateFrom(""); setDateTo("");
        router.get(route("etickets.index"), {}, { replace: true });
    };
    const hasFilters = search || filterStatus || dateFrom || dateTo;

    const submitStatusUpdate = newStatus => {
        router.post(route("etickets.updateStatus", statusModal.id), { status: newStatus }, {
            onSuccess: () => { setStatusModal(null); showFlash("success", "Status updated."); },
            onError:   () => showFlash("error", "Failed to update status."),
        });
    };

    const handleResend = ticket => {
        setResendingId(ticket.id);
        router.post(route("etickets.resend", ticket.id), {}, {
            onSuccess: () => { setResendingId(null); showFlash("success", "E-ticket resent."); },
            onError:   () => { setResendingId(null); showFlash("error", "Failed to resend."); },
        });
    };

    const showFlash = (type, msg) => { setFlash({ type, msg }); setTimeout(() => setFlash(null), 3500); };

    const fmt     = v => `₱${parseFloat(v || 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;
    const fmtDate = d => d ? new Date(d).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" }) : "—";
    const isOdue  = due => due && new Date(due) < new Date();

    return (
        <AuthenticatedLayout title="E-Tickets">
            <Head title="E-Tickets" />

            {/* Flash */}
            {flash && (
                <div style={{ position: "fixed", top: 24, right: 24, zIndex: 9999, padding: "12px 20px", borderRadius: 10, background: flash.type === "success" ? "#15803d" : "#dc2626", color: "#fff", fontWeight: 600, fontSize: 14, boxShadow: "0 8px 32px rgba(0,0,0,0.15)", display: "flex", alignItems: "center", gap: 8, animation: "slideIn .25s ease" }}>
                    {flash.type === "success" ? "✓" : "✕"} {flash.msg}
                </div>
            )}

            {/* Status Modal (lgu_admin only) */}
            {statusModal && canManage && (
                <UpdateStatusModal eticket={statusModal} onClose={() => setStatusModal(null)} onSubmit={submitStatusUpdate} />
            )}

            <div style={{ fontFamily: "Inter, sans-serif" }}>

                {/* Header */}
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
                    <div>
                        <h1 style={{ fontSize: 24, fontWeight: 700, color: "#111827", margin: 0 }}>E-Tickets</h1>
                        <p style={{ fontSize: 14, color: "#6b7280", margin: "4px 0 0" }}>
                            {role === "pnp_admin" ? "View all issued electronic tickets" : "Manage and track payment of electronic tickets"}
                        </p>
                    </div>
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 14px", borderRadius: 20, background: role === "pnp_admin" ? "#eff6ff" : "#f0fdf4", border: `1px solid ${role === "pnp_admin" ? "#bfdbfe" : "#bbf7d0"}`, fontSize: 12, fontWeight: 600, color: role === "pnp_admin" ? "#1d64c8" : "#15803d" }}>
                        {role === "pnp_admin" ? "👮 View Only" : "💼 Full Access"}
                    </div>
                </div>

                {/* Stat Cards */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 24 }}>
                    <StatCard label="Total E-Tickets"     value={total.toLocaleString()} icon="🎫" color="#1554a0" sub={`Page showing ${items.length}`} />
                    <StatCard label="Paid (this page)"    value={paidCount}               icon="✅" color="#15803d" sub="Cleared violations" />
                    <StatCard label="Overdue (this page)" value={overdueCount}            icon="⚠️" color="#dc2626" sub={overdueCount > 0 ? "Action required" : "None overdue"} />
                    <StatCard label="Fine Total (page)"   value={fmt(totalAmount)}         icon="💰" color="#d97706" sub="Combined fines" />
                </div>

                {/* Overdue alert */}
                {overdueCount > 0 && (
                    <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderLeft: "4px solid #dc2626", borderRadius: 10, padding: "12px 16px", marginBottom: 20, display: "flex", alignItems: "center", gap: 10, fontSize: 14, color: "#991b1b", fontWeight: 500 }}>
                        ⚠️ {overdueCount} ticket{overdueCount > 1 ? "s" : ""} on this page {overdueCount > 1 ? "are" : "is"} overdue.
                    </div>
                )}

                {/* Filter Bar */}
                <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: 20, marginBottom: 20, display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}>
                    {/* Search */}
                    <div style={{ flex: "1 1 240px" }}>
                        <label style={lbl}>Search</label>
                        <div style={{ position: "relative" }}>
                            <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#9ca3af", fontSize: 16 }}>🔍</span>
                            <input type="text" value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === "Enter" && applyFilters()}
                                placeholder="Ticket #, name, phone..." style={{ ...inp, paddingLeft: 34 }} />
                        </div>
                    </div>

                    {/* Status — only 4 manageable */}
                    <div style={{ flex: "0 1 180px" }}>
                        <label style={lbl}>Status</label>
                        <select value={filterStatus} onChange={e => handleStatusFilter(e.target.value)} style={sel}>
                            <option value="">All Statuses</option>
                            {Object.entries(MANAGEABLE_STATUSES).map(([val, cfg]) => (
                                <option key={val} value={val}>{cfg.icon} {cfg.label}</option>
                            ))}
                        </select>
                    </div>

                    {/* Date range */}
                    <div style={{ flex: "0 1 150px" }}>
                        <label style={lbl}>From</label>
                        <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={inp} />
                    </div>
                    <div style={{ flex: "0 1 150px" }}>
                        <label style={lbl}>To</label>
                        <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={inp} />
                    </div>

                    <div style={{ display: "flex", gap: 8 }}>
                        <button onClick={() => applyFilters()} style={btnBlue}>Search</button>
                        {hasFilters && <button onClick={clearFilters} style={btnGhost}>Clear</button>}
                    </div>
                </div>

                {/* Status Filter Pills — only 4 manageable */}
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
                    <button onClick={() => handleStatusFilter("")}
                        style={{ ...pill, borderColor: !filterStatus ? "#1d64c8" : "#e5e7eb", background: !filterStatus ? "#dbeafe" : "#fff", color: !filterStatus ? "#1d4ed8" : "#6b7280" }}>
                        All
                    </button>
                    {Object.entries(MANAGEABLE_STATUSES).map(([val, cfg]) => (
                        <button key={val} onClick={() => handleStatusFilter(val)}
                            style={{ ...pill, borderColor: filterStatus === val ? cfg.dot : "#e5e7eb", background: filterStatus === val ? cfg.bg : "#fff", color: filterStatus === val ? cfg.color : "#6b7280" }}>
                            {cfg.icon} {cfg.label}
                        </button>
                    ))}
                </div>

                {/* Table */}
                <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, overflow: "hidden" }}>
                    {items.length === 0 ? (
                        <div style={{ padding: "64px 24px", textAlign: "center" }}>
                            <div style={{ fontSize: 48, marginBottom: 12 }}>🎫</div>
                            <div style={{ fontSize: 18, fontWeight: 600, color: "#374151", marginBottom: 6 }}>No e-tickets found</div>
                            <div style={{ fontSize: 14, color: "#9ca3af" }}>{hasFilters ? "Try adjusting your filters." : "E-tickets appear once violations are ticketed."}</div>
                            {hasFilters && <button onClick={clearFilters} style={{ marginTop: 16, ...btnGhost }}>Clear Filters</button>}
                        </div>
                    ) : (
                        <div style={{ overflowX: "auto" }}>
                            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                                <thead>
                                    <tr style={{ borderBottom: "2px solid #f1f5f9" }}>
                                        {["Ticket #", "Violator", "Contact", "Fine Amount", "Due Date", "Status", "Sent Via", "Issued", "Actions"].map(h => (
                                            <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: ".6px", whiteSpace: "nowrap" }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.map((ticket, i) => {
                                        const overdue = isOdue(ticket.due_date);
                                        const rowBg = ticket.status === "overdue" ? "#fffbfb" : i % 2 === 1 ? "#fafafa" : "#fff";
                                        return (
                                            <tr key={ticket.id}
                                                style={{ borderBottom: i < items.length - 1 ? "1px solid #f1f5f9" : "none", background: rowBg, transition: "background .15s" }}
                                                onMouseEnter={e => e.currentTarget.style.background = "#f0f7ff"}
                                                onMouseLeave={e => e.currentTarget.style.background = rowBg}>

                                                {/* Ticket # */}
                                                <td style={{ padding: "14px 16px", whiteSpace: "nowrap" }}>
                                                    <Link href={route("etickets.show", ticket.id)} style={{ color: "#1d64c8", fontWeight: 700, textDecoration: "none", fontFamily: "monospace", fontSize: 13 }}>
                                                        {ticket.ticket_number || `#${ticket.id}`}
                                                    </Link>
                                                </td>

                                                {/* Violator */}
                                                <td style={{ padding: "14px 16px" }}>
                                                    <div style={{ fontWeight: 600, color: "#111827" }}>{ticket.violator_name || "—"}</div>
                                                    {ticket.violation?.violation_type?.name && (
                                                        <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 2 }}>{ticket.violation.violation_type.name}</div>
                                                    )}
                                                </td>

                                                {/* Contact */}
                                                <td style={{ padding: "14px 16px", color: "#374151", whiteSpace: "nowrap" }}>
                                                    {ticket.violator_phone || ticket.violator_email || ticket.violation?.violator_contact || "—"}
                                                </td>

                                                {/* Fine */}
                                                <td style={{ padding: "14px 16px", fontWeight: 700, color: ticket.status === "paid" ? "#15803d" : "#111827", whiteSpace: "nowrap" }}>
                                                    {fmt(ticket.fine_amount)}
                                                </td>

                                                {/* Due Date */}
                                                <td style={{ padding: "14px 16px", whiteSpace: "nowrap", color: overdue && ticket.status !== "paid" ? "#dc2626" : "#374151", fontWeight: overdue && ticket.status !== "paid" ? 600 : 400 }}>
                                                    {fmtDate(ticket.due_date)}
                                                    {overdue && ticket.status !== "paid" && <span style={{ display: "block", fontSize: 11, color: "#dc2626" }}>OVERDUE</span>}
                                                </td>

                                                {/* Status */}
                                                <td style={{ padding: "14px 16px", whiteSpace: "nowrap" }}>
                                                    <StatusBadge status={ticket.status} />
                                                </td>

                                                {/* Sent Via */}
                                                <td style={{ padding: "14px 16px", color: "#6b7280", fontSize: 13, textTransform: "capitalize" }}>
                                                    {ticket.sent_via || "—"}
                                                    {ticket.sent_date && <div style={{ fontSize: 11, color: "#9ca3af" }}>{fmtDate(ticket.sent_date)}</div>}
                                                </td>

                                                {/* Issued */}
                                                <td style={{ padding: "14px 16px", color: "#6b7280", fontSize: 13, whiteSpace: "nowrap" }}>
                                                    {fmtDate(ticket.created_at)}
                                                </td>

                                                {/* Actions */}
                                                <td style={{ padding: "14px 16px", whiteSpace: "nowrap" }}>
                                                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                                                        <Link href={route("etickets.show", ticket.id)}
                                                            style={{ padding: "5px 12px", borderRadius: 6, border: "1px solid #e5e7eb", background: "#fff", color: "#374151", fontSize: 12, fontWeight: 600, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 4 }}>
                                                            👁️ View
                                                        </Link>

                                                        {canManage && ticket.status !== "paid" && (
                                                            <button onClick={() => setStatusModal(ticket)}
                                                                style={{ padding: "5px 12px", borderRadius: 6, border: "1px solid #c7d2fe", background: "#eef2ff", color: "#4338ca", fontSize: 12, fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4 }}>
                                                                ✏️ Status
                                                            </button>
                                                        )}

                                                        {canManage && (
                                                            <button onClick={() => handleResend(ticket)} disabled={resendingId === ticket.id}
                                                                style={{ padding: "5px 12px", borderRadius: 6, border: "1px solid #d1fae5", background: resendingId === ticket.id ? "#f3f4f6" : "#ecfdf5", color: resendingId === ticket.id ? "#9ca3af" : "#065f46", fontSize: 12, fontWeight: 600, cursor: resendingId === ticket.id ? "not-allowed" : "pointer", display: "inline-flex", alignItems: "center", gap: 4 }}>
                                                                {resendingId === ticket.id ? "⏳ Sending..." : "📨 Resend"}
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {etickets?.links && etickets.links.length > 3 && (
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 20, flexWrap: "wrap", gap: 12 }}>
                        <div style={{ fontSize: 13, color: "#6b7280" }}>
                            Showing <strong style={{ color: "#111827" }}>{etickets.from}–{etickets.to}</strong> of <strong style={{ color: "#111827" }}>{etickets.total}</strong> e-tickets
                        </div>
                        <div style={{ display: "flex", gap: 4 }}>
                            {etickets.links.map((link, i) => (
                                <button key={i} disabled={!link.url || link.active} onClick={() => link.url && router.get(link.url)}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                    style={{ padding: "6px 12px", borderRadius: 6, border: "1px solid", borderColor: link.active ? "#1d64c8" : "#e5e7eb", background: link.active ? "#1d64c8" : "#fff", color: link.active ? "#fff" : !link.url ? "#d1d5db" : "#374151", fontSize: 13, fontWeight: link.active ? 700 : 500, cursor: link.url ? "pointer" : "default", minWidth: 36, textAlign: "center" }} />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
                @keyframes slideIn { from { opacity:0; transform:translateX(20px); } to { opacity:1; transform:translateX(0); } }
            `}</style>
        </AuthenticatedLayout>
    );
}

const lbl     = { display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".5px" };
const inp     = { width: "100%", padding: "9px 12px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 14, color: "#111827", outline: "none", boxSizing: "border-box", fontFamily: "Inter, sans-serif" };
const sel     = { ...inp, background: "#fff", cursor: "pointer" };
const btnBlue = { padding: "9px 18px", borderRadius: 8, border: "none", background: "#1d64c8", color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer", whiteSpace: "nowrap", fontFamily: "Inter, sans-serif" };
const btnGhost= { padding: "9px 14px", borderRadius: 8, border: "1px solid #e5e7eb", background: "#fff", color: "#6b7280", fontWeight: 600, fontSize: 14, cursor: "pointer", whiteSpace: "nowrap", fontFamily: "Inter, sans-serif" };
const pill    = { padding: "5px 14px", borderRadius: 20, border: "1.5px solid", fontWeight: 600, fontSize: 12, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4, fontFamily: "Inter, sans-serif" };