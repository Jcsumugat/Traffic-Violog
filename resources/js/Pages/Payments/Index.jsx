import { useState, useCallback } from "react";
import { Head, Link, router } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const formatMoney = v =>
    `₱${parseFloat(v || 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

const formatDate = d =>
    d ? new Date(d).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" }) : "—";

// ─── Constants ────────────────────────────────────────────────────────────────
const METHOD_CONFIG = {
    cash:          { label: "Cash",          icon: "💵", bg: "#dcfce7", color: "#166534" },
    check:         { label: "Check",         icon: "📝", bg: "#dbeafe", color: "#1d4ed8" },
    online:        { label: "Online",        icon: "💻", bg: "#ede9fe", color: "#5b21b6" },
    bank_transfer: { label: "Bank Transfer", icon: "🏦", bg: "#fef3c7", color: "#92400e" },
};

const TICKET_STATUS_CONFIG = {
    issued:    { label: "Issued",    bg: "#dbeafe", color: "#1d4ed8" },
    delivered: { label: "Delivered", bg: "#f3f4f6", color: "#374151" },
    paid:      { label: "Paid",      bg: "#dcfce7", color: "#166534" },
    overdue:   { label: "Overdue",   bg: "#fef2f2", color: "#dc2626" },
    disputed:  { label: "Disputed",  bg: "#ede9fe", color: "#5b21b6" },
    dismissed: { label: "Dismissed", bg: "#f3f4f6", color: "#6b7280" },
};

// ─── Sub-components ───────────────────────────────────────────────────────────
function StatCard({ label, value, icon, color = "#15803d", sub }) {
    return (
        <div style={{
            background: "#fff", borderRadius: 12, border: "1px solid #d1fae5",
            padding: "20px 24px", display: "flex", alignItems: "center", gap: 16,
        }}>
            <div style={{
                width: 48, height: 48, borderRadius: 12, background: `${color}18`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 22, flexShrink: 0,
            }}>{icon}</div>
            <div>
                <div style={{ fontSize: 22, fontWeight: 700, color: "#111827", lineHeight: 1.2 }}>{value}</div>
                <div style={{ fontSize: 13, color: "#6b7280", marginTop: 2 }}>{label}</div>
                {sub && <div style={{ fontSize: 12, color, marginTop: 2 }}>{sub}</div>}
            </div>
        </div>
    );
}

function MethodBadge({ method }) {
    const cfg = METHOD_CONFIG[method] || { label: method, icon: "💳", bg: "#f3f4f6", color: "#374151" };
    return (
        <span style={{
            display: "inline-flex", alignItems: "center", gap: 5,
            padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600,
            background: cfg.bg, color: cfg.color,
        }}>
            {cfg.icon} {cfg.label}
        </span>
    );
}

function TicketStatusBadge({ status }) {
    const cfg = TICKET_STATUS_CONFIG[status] || TICKET_STATUS_CONFIG.issued;
    return (
        <span style={{
            display: "inline-flex", alignItems: "center", gap: 5,
            padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600,
            background: cfg.bg, color: cfg.color,
        }}>{cfg.label}</span>
    );
}

function DeleteModal({ payment, onClose, onConfirm }) {
    return (
        <div style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)",
            zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
        }} onClick={onClose}>
            <div style={{
                background: "#fff", borderRadius: 16, padding: 28,
                width: "100%", maxWidth: 400, boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
            }} onClick={e => e.stopPropagation()}>
                <div style={{ fontSize: 40, textAlign: "center", marginBottom: 12 }}>🗑️</div>
                <h3 style={{ margin: "0 0 8px", fontSize: 18, fontWeight: 700, color: "#111827", textAlign: "center" }}>
                    Delete Payment?
                </h3>
                <p style={{ margin: "0 0 6px", fontSize: 14, color: "#6b7280", textAlign: "center", lineHeight: 1.6 }}>
                    Payment of <strong style={{ color: "#111827" }}>{formatMoney(payment.amount_paid)}</strong> for ticket{" "}
                    <strong style={{ color: "#111827" }}>{payment.eticket?.ticket_number || "—"}</strong> will be permanently deleted.
                </p>
                <p style={{ margin: "0 0 24px", fontSize: 13, color: "#dc2626", textAlign: "center" }}>
                    This will revert the e-ticket status to overdue.
                </p>
                <div style={{ display: "flex", gap: 10 }}>
                    <button onClick={onClose} style={{
                        flex: 1, padding: "10px 0", borderRadius: 8,
                        border: "1px solid #e5e7eb", background: "#fff",
                        color: "#374151", fontWeight: 600, fontSize: 14, cursor: "pointer",
                    }}>Cancel</button>
                    <button onClick={onConfirm} style={{
                        flex: 1, padding: "10px 0", borderRadius: 8, border: "none",
                        background: "#dc2626", color: "#fff",
                        fontWeight: 600, fontSize: 14, cursor: "pointer",
                    }}>Delete</button>
                </div>
            </div>
        </div>
    );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function PaymentsIndex({ payments, filters = {} }) {
    const items = payments?.data || [];
    const total = payments?.total || 0;

    const [search,         setSearch]         = useState(filters.search         || "");
    const [filterMethod,   setFilterMethod]   = useState(filters.payment_method || "");
    const [filterDateFrom, setFilterDateFrom] = useState(filters.date_from      || "");
    const [filterDateTo,   setFilterDateTo]   = useState(filters.date_to        || "");
    const [deletePayment,  setDeletePayment]  = useState(null);
    const [flash,          setFlash]          = useState(null);

    const totalAmount  = items.reduce((s, p) => s + parseFloat(p.amount_paid || 0), 0);
    const cashCount    = items.filter(p => p.payment_method === "cash").length;
    const digitalCount = items.filter(p => ["online", "bank_transfer"].includes(p.payment_method)).length;

    const showFlash = (type, msg) => {
        setFlash({ type, msg });
        setTimeout(() => setFlash(null), 3500);
    };

    const applyFilters = useCallback((overrides = {}) => {
        const params = {
            search, payment_method: filterMethod,
            date_from: filterDateFrom, date_to: filterDateTo,
            ...overrides,
        };
        Object.keys(params).forEach(k => !params[k] && delete params[k]);
        router.get(route("payments.index"), params, { preserveState: true, replace: true });
    }, [search, filterMethod, filterDateFrom, filterDateTo]);

    const clearFilters = () => {
        setSearch(""); setFilterMethod(""); setFilterDateFrom(""); setFilterDateTo("");
        router.get(route("payments.index"), {}, { replace: true });
    };

    const hasFilters = search || filterMethod || filterDateFrom || filterDateTo;

    const handleDelete = () => {
        router.delete(route("payments.destroy", deletePayment.id), {
            onSuccess: () => { setDeletePayment(null); showFlash("success", "Payment deleted."); router.reload({ preserveScroll: true }); },
            onError:   () => { setDeletePayment(null); showFlash("error", "Failed to delete payment."); },
        });
    };

    return (
        <AuthenticatedLayout title="Payments">
            <Head title="Payments" />

            {flash && (
                <div style={{
                    position: "fixed", top: 24, right: 24, zIndex: 9999,
                    padding: "12px 20px", borderRadius: 10,
                    background: flash.type === "success" ? "#15803d" : "#dc2626",
                    color: "#fff", fontWeight: 600, fontSize: 14,
                    boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
                    display: "flex", alignItems: "center", gap: 8,
                    animation: "slideIn .25s ease",
                }}>
                    {flash.type === "success" ? "✓" : "✕"} {flash.msg}
                </div>
            )}

            {deletePayment && (
                <DeleteModal
                    payment={deletePayment}
                    onClose={() => setDeletePayment(null)}
                    onConfirm={handleDelete}
                />
            )}

            <div style={{ padding: 24, fontFamily: "Inter, sans-serif" }}>

                {/* Header */}
                <div style={{
                    display: "flex", alignItems: "flex-start", justifyContent: "space-between",
                    marginBottom: 24, flexWrap: "wrap", gap: 12,
                }}>
                    <div>
                        <h1 style={{ fontSize: 24, fontWeight: 700, color: "#111827", margin: 0 }}>Payments</h1>
                        <p style={{ fontSize: 14, color: "#6b7280", margin: "4px 0 0" }}>
                            Track and record violation fine payments
                        </p>
                    </div>
                    <Link
                        href={route("payments.create")}
                        style={{
                            display: "inline-flex", alignItems: "center", gap: 6,
                            padding: "10px 18px", borderRadius: 8,
                            background: "linear-gradient(135deg, #14532d, #15803d)",
                            color: "#fff", fontWeight: 600, fontSize: 14, textDecoration: "none",
                        }}
                    >+ Record Payment</Link>
                </div>

                {/* Stat Cards */}
                <div style={{
                    display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                    gap: 16, marginBottom: 24,
                }}>
                    <StatCard label="Total Payments"   value={total}                    icon="🧾" color="#15803d" sub={`Showing ${items.length} on page`} />
                    <StatCard label="Total Collected"  value={formatMoney(totalAmount)} icon="💰" color="#166534" sub="This page" />
                    <StatCard label="Cash Payments"    value={cashCount}                icon="💵" color="#15803d" sub="This page" />
                    <StatCard label="Digital Payments" value={digitalCount}             icon="💻" color="#0f766e" sub="Online + bank transfer" />
                </div>

                {/* Filter Bar */}
                <div style={{
                    background: "#fff", border: "1px solid #d1fae5", borderRadius: 12,
                    padding: 20, marginBottom: 16,
                    display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-end",
                }}>
                    <div style={{ flex: "1 1 220px" }}>
                        <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".5px" }}>Search</label>
                        <div style={{ position: "relative" }}>
                            <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#9ca3af" }}>🔍</span>
                            <input
                                type="text" value={search}
                                onChange={e => setSearch(e.target.value)}
                                onKeyDown={e => e.key === "Enter" && applyFilters()}
                                placeholder="Violator name or ticket no..."
                                style={{
                                    width: "100%", paddingLeft: 32, paddingRight: 12,
                                    paddingTop: 9, paddingBottom: 9,
                                    borderRadius: 8, border: "1px solid #d1d5db",
                                    fontSize: 14, color: "#111827", outline: "none", boxSizing: "border-box",
                                }}
                            />
                        </div>
                    </div>

                    <div style={{ flex: "0 1 170px" }}>
                        <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".5px" }}>Method</label>
                        <select
                            value={filterMethod}
                            onChange={e => { setFilterMethod(e.target.value); applyFilters({ payment_method: e.target.value }); }}
                            style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 14, color: "#111827", background: "#fff", outline: "none" }}
                        >
                            <option value="">All Methods</option>
                            <option value="cash">💵 Cash</option>
                            <option value="check">📝 Check</option>
                            <option value="online">💻 Online</option>
                            <option value="bank_transfer">🏦 Bank Transfer</option>
                        </select>
                    </div>

                    <div style={{ flex: "0 1 155px" }}>
                        <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".5px" }}>Date From</label>
                        <input type="date" value={filterDateFrom} onChange={e => setFilterDateFrom(e.target.value)}
                            style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 14, color: "#111827", outline: "none", boxSizing: "border-box" }} />
                    </div>

                    <div style={{ flex: "0 1 155px" }}>
                        <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".5px" }}>Date To</label>
                        <input type="date" value={filterDateTo} onChange={e => setFilterDateTo(e.target.value)}
                            style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 14, color: "#111827", outline: "none", boxSizing: "border-box" }} />
                    </div>

                    <div style={{ display: "flex", gap: 8 }}>
                        <button onClick={() => applyFilters()} style={{
                            padding: "9px 18px", borderRadius: 8, border: "none",
                            background: "#15803d", color: "#fff",
                            fontWeight: 600, fontSize: 14, cursor: "pointer", whiteSpace: "nowrap",
                        }}>Search</button>
                        {hasFilters && (
                            <button onClick={clearFilters} style={{
                                padding: "9px 14px", borderRadius: 8, border: "1px solid #e5e7eb", background: "#fff",
                                color: "#6b7280", fontWeight: 600, fontSize: 14, cursor: "pointer", whiteSpace: "nowrap",
                            }}>Clear</button>
                        )}
                    </div>
                </div>

                {/* Table */}
                <div style={{ background: "#fff", border: "1px solid #d1fae5", borderRadius: 12, overflow: "hidden" }}>
                    {items.length === 0 ? (
                        <div style={{ padding: "64px 24px", textAlign: "center" }}>
                            <div style={{ fontSize: 48, marginBottom: 12 }}>🧾</div>
                            <div style={{ fontSize: 18, fontWeight: 600, color: "#374151", marginBottom: 6 }}>No payments found</div>
                            <div style={{ fontSize: 14, color: "#9ca3af", marginBottom: 16 }}>
                                {hasFilters ? "Try adjusting your filters." : "No payments have been recorded yet."}
                            </div>
                            {!hasFilters ? (
                                <Link href={route("payments.create")} style={{
                                    display: "inline-flex", alignItems: "center", gap: 6,
                                    padding: "9px 20px", borderRadius: 8,
                                    background: "#15803d", color: "#fff",
                                    fontWeight: 600, fontSize: 14, textDecoration: "none",
                                }}>+ Record First Payment</Link>
                            ) : (
                                <button onClick={clearFilters} style={{
                                    padding: "9px 20px", borderRadius: 8, border: "1px solid #e5e7eb", background: "#fff",
                                    color: "#374151", fontWeight: 600, fontSize: 14, cursor: "pointer",
                                }}>Clear Filters</button>
                            )}
                        </div>
                    ) : (
                        <div style={{ overflowX: "auto" }}>
                            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                                <thead>
                                    <tr style={{ borderBottom: "2px solid #d1fae5", background: "#f0fdf4" }}>
                                        {["Ticket No.", "Violator", "Fine Amount", "Amount Paid", "Method", "Date Paid", "Ticket Status", "Received By", "Actions"].map(h => (
                                            <th key={h} style={{
                                                padding: "12px 16px", textAlign: "left",
                                                fontSize: 11, fontWeight: 700, color: "#166534",
                                                textTransform: "uppercase", letterSpacing: ".6px", whiteSpace: "nowrap",
                                            }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.map((payment, i) => {
                                        const isPartial = parseFloat(payment.amount_paid) < parseFloat(payment.eticket?.fine_amount || 0);
                                        return (
                                            <tr key={payment.id}
                                                style={{ borderBottom: i < items.length - 1 ? "1px solid #f0fdf4" : "none", background: i % 2 === 0 ? "#fff" : "#fafffe" }}
                                                onMouseEnter={e => e.currentTarget.style.background = "#ecfdf5"}
                                                onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? "#fff" : "#fafffe"}
                                            >
                                                <td style={{ padding: "14px 16px", whiteSpace: "nowrap" }}>
                                                    <span style={{
                                                        fontFamily: "monospace", fontSize: 12, fontWeight: 700,
                                                        color: "#15803d", background: "#dcfce7", padding: "3px 8px", borderRadius: 6,
                                                    }}>{payment.eticket?.ticket_number || "—"}</span>
                                                </td>

                                                <td style={{ padding: "14px 16px" }}>
                                                    <div style={{ fontWeight: 600, color: "#111827" }}>
                                                        {payment.eticket?.violator_name || "—"}
                                                    </div>
                                                    {payment.eticket?.violation?.vehicle_plate && (
                                                        <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 2, fontFamily: "monospace" }}>
                                                            {payment.eticket.violation.vehicle_plate}
                                                        </div>
                                                    )}
                                                </td>

                                                <td style={{ padding: "14px 16px", whiteSpace: "nowrap", color: "#6b7280", fontSize: 13 }}>
                                                    {formatMoney(payment.eticket?.fine_amount)}
                                                </td>

                                                <td style={{ padding: "14px 16px", whiteSpace: "nowrap" }}>
                                                    <div style={{ fontSize: 14, fontWeight: 700, color: "#15803d" }}>
                                                        {formatMoney(payment.amount_paid)}
                                                    </div>
                                                    {isPartial && <div style={{ fontSize: 11, color: "#d97706", marginTop: 1 }}>Partial</div>}
                                                </td>

                                                <td style={{ padding: "14px 16px", whiteSpace: "nowrap" }}>
                                                    <MethodBadge method={payment.payment_method} />
                                                </td>

                                                <td style={{ padding: "14px 16px", whiteSpace: "nowrap", color: "#374151" }}>
                                                    {formatDate(payment.payment_date)}
                                                </td>

                                                <td style={{ padding: "14px 16px", whiteSpace: "nowrap" }}>
                                                    <TicketStatusBadge status={payment.eticket?.status} />
                                                </td>

                                                <td style={{ padding: "14px 16px" }}>
                                                    <div style={{ fontSize: 13, color: "#374151" }}>
                                                        {payment.receivedBy
                                                            ? `${payment.receivedBy.first_name} ${payment.receivedBy.last_name}`
                                                            : "—"}
                                                    </div>
                                                </td>

                                                <td style={{ padding: "14px 16px", whiteSpace: "nowrap" }}>
                                                    <div style={{ display: "flex", gap: 6 }}>
                                                        <Link href={route("payments.show", payment.id)} style={{
                                                            padding: "5px 10px", borderRadius: 6,
                                                            border: "1px solid #d1fae5", background: "#f0fdf4",
                                                            color: "#15803d", fontSize: 12, fontWeight: 600,
                                                            textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 4,
                                                        }}>👁️ View</Link>

                                                        <Link href={route("payments.receipt", payment.id)} style={{
                                                            padding: "5px 10px", borderRadius: 6,
                                                            border: "1px solid #bbf7d0", background: "#dcfce7",
                                                            color: "#166534", fontSize: 12, fontWeight: 600,
                                                            textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 4,
                                                        }}>🖨️ Receipt</Link>

                                                        <button onClick={() => setDeletePayment(payment)} style={{
                                                            padding: "5px 10px", borderRadius: 6,
                                                            border: "1px solid #fecaca", background: "#fef2f2",
                                                            color: "#dc2626", fontSize: 12, fontWeight: 600, cursor: "pointer",
                                                        }}>🗑️</button>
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
                {payments?.links && payments.links.length > 3 && (
                    <div style={{
                        display: "flex", justifyContent: "space-between",
                        alignItems: "center", marginTop: 20, flexWrap: "wrap", gap: 12,
                    }}>
                        <div style={{ fontSize: 13, color: "#6b7280" }}>
                            Showing <strong style={{ color: "#111827" }}>{payments.from}–{payments.to}</strong>{" "}
                            of <strong style={{ color: "#111827" }}>{payments.total}</strong> payments
                        </div>
                        <div style={{ display: "flex", gap: 4 }}>
                            {payments.links.map((link, i) => (
                                <button key={i} disabled={!link.url || link.active}
                                    onClick={() => link.url && router.get(link.url)}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                    style={{
                                        padding: "6px 12px", borderRadius: 6, border: "1px solid",
                                        borderColor: link.active ? "#15803d" : "#e5e7eb",
                                        background: link.active ? "#15803d" : "#fff",
                                        color: link.active ? "#fff" : !link.url ? "#d1d5db" : "#374151",
                                        fontSize: 13, fontWeight: link.active ? 700 : 500,
                                        cursor: link.url ? "pointer" : "default",
                                        minWidth: 36, textAlign: "center",
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
                @keyframes slideIn {
                    from { opacity: 0; transform: translateX(20px); }
                    to   { opacity: 1; transform: translateX(0); }
                }
            `}</style>
        </AuthenticatedLayout>
    );
}