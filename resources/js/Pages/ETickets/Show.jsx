import { Head, Link, router, usePage } from "@inertiajs/react";
import { useState } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";

// All statuses — used for badge display
const STATUS_CONFIG = {
    issued:    { label: "Issued",    bg: "#dbeafe", color: "#1d4ed8", dot: "#3b82f6", icon: "🎫" },
    delivered: { label: "Delivered", bg: "#e0e7ff", color: "#4338ca", dot: "#6366f1", icon: "📬" },
    paid:      { label: "Paid",      bg: "#dcfce7", color: "#15803d", dot: "#22c55e", icon: "✅" },
    overdue:   { label: "Overdue",   bg: "#fee2e2", color: "#dc2626", dot: "#ef4444", icon: "⚠️" },
    disputed:  { label: "Disputed",  bg: "#fef3c7", color: "#d97706", dot: "#f59e0b", icon: "⚖️" },
    dismissed: { label: "Dismissed", bg: "#f3f4f6", color: "#6b7280", dot: "#9ca3af", icon: "🚫" },
};

// Only these 4 appear in the update modal
const MANAGEABLE_STATUSES = ["paid", "overdue", "delivered", "dismissed"];

const fmt         = v => `₱${parseFloat(v || 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;
const fmtDate     = d => d ? new Date(d).toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" }) : "—";
const fmtDateTime = d => d ? new Date(d).toLocaleString("en-PH", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";

const ordinal = n => {
    const s = ["th", "st", "nd", "rd"], v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

function StatusBadge({ status }) {
    const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.issued;
    return (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 12px", borderRadius: 20, fontSize: 13, fontWeight: 600, background: cfg.bg, color: cfg.color }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: cfg.dot, display: "inline-block" }} />
            {cfg.icon} {cfg.label}
        </span>
    );
}

function DRow({ label, value, mono = false }) {
    if (value === null || value === undefined || value === "") return null;
    return (
        <div style={{ padding: "11px 16px", display: "flex", borderBottom: "1px solid #f1f5f9" }}>
            <div style={{ width: 160, flexShrink: 0, fontSize: 12, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: ".5px", paddingTop: 1 }}>
                {label}
            </div>
            <div style={{ fontSize: 14, fontWeight: 500, color: "#111827", fontFamily: mono ? "monospace" : "inherit", flex: 1 }}>
                {value}
            </div>
        </div>
    );
}

// Only 4 statuses in the modal
function UpdateStatusModal({ eticket, onClose, onSubmit }) {
    const [status, setStatus] = useState(eticket.status);

    return (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
            onClick={onClose}>
            <div style={{ background: "#fff", borderRadius: 16, padding: 28, width: "100%", maxWidth: 420, boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}
                onClick={e => e.stopPropagation()}>
                <h3 style={{ margin: "0 0 4px", fontSize: 18, fontWeight: 700, color: "#111827" }}>Update Status</h3>
                <p style={{ margin: "0 0 20px", fontSize: 13, color: "#6b7280", fontFamily: "monospace" }}>{eticket.ticket_number}</p>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 24 }}>
                    {MANAGEABLE_STATUSES.map(s => {
                        const cfg = STATUS_CONFIG[s];
                        const active = status === s;
                        return (
                            <button key={s} onClick={() => setStatus(s)}
                                style={{ padding: "10px 14px", borderRadius: 8, border: active ? `2px solid ${cfg.dot}` : "2px solid #e5e7eb", background: active ? cfg.bg : "#fafafa", color: active ? cfg.color : "#6b7280", fontWeight: active ? 600 : 500, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, transition: "all .15s", fontFamily: "Inter, sans-serif" }}>
                                {cfg.icon} {cfg.label}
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
export default function Show({ eticket }) {
    const { auth } = usePage().props;
    const role = auth.user?.role;
    const canManage = role === "lgu_admin";

    const [statusModal, setStatusModal] = useState(false);
    const [flash,       setFlash]       = useState(null);

    const violation = eticket.violation;
    const isOverdue = eticket.status !== "paid" && eticket.due_date && new Date(eticket.due_date) < new Date();

    const contact = eticket.violator_phone
        || eticket.violator_email
        || violation?.violator_contact
        || "—";

    const showFlash = (type, msg) => { setFlash({ type, msg }); setTimeout(() => setFlash(null), 3500); };

    const submitStatusUpdate = newStatus => {
        router.post(route("etickets.updateStatus", eticket.id), { status: newStatus }, {
            onSuccess: () => { setStatusModal(false); showFlash("success", "Status updated successfully."); },
            onError:   () => showFlash("error", "Failed to update status."),
        });
    };

    const handleResend = () => {
        router.post(route("etickets.resend", eticket.id), {}, {
            onSuccess: () => showFlash("success", "E-ticket resent."),
            onError:   () => showFlash("error", "Failed to resend."),
        });
    };

    return (
        <AuthenticatedLayout title="E-Ticket Details">
            <Head title={`E-Ticket — ${eticket.ticket_number}`} />

            {/* Flash */}
            {flash && (
                <div style={{ position: "fixed", top: 24, right: 24, zIndex: 9999, padding: "12px 20px", borderRadius: 10, background: flash.type === "success" ? "#15803d" : "#dc2626", color: "#fff", fontWeight: 600, fontSize: 14, boxShadow: "0 8px 32px rgba(0,0,0,0.15)", display: "flex", alignItems: "center", gap: 8 }}>
                    {flash.type === "success" ? "✓" : "✕"} {flash.msg}
                </div>
            )}

            {/* Status Modal */}
            {statusModal && canManage && (
                <UpdateStatusModal eticket={eticket} onClose={() => setStatusModal(false)} onSubmit={submitStatusUpdate} />
            )}

            <div style={{ maxWidth: 820, margin: "0 auto", fontFamily: "Inter, sans-serif" }}>

                {/* Breadcrumb */}
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "#6b7280", marginBottom: 16 }}>
                    <Link href={route("etickets.index")} style={{ color: "#1d64c8", fontWeight: 500, textDecoration: "none" }}>E-Tickets</Link>
                    <span style={{ color: "#d1d5db" }}>›</span>
                    <span style={{ color: "#111827", fontWeight: 600, fontFamily: "monospace" }}>{eticket.ticket_number}</span>
                </div>

                {/* Page Header */}
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
                    <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                            <h2 style={{ fontSize: 22, fontWeight: 800, color: "#111827", letterSpacing: "-0.3px", margin: 0, fontFamily: "monospace" }}>
                                {eticket.ticket_number}
                            </h2>
                            <StatusBadge status={eticket.status} />
                            {isOverdue && (
                                <span style={{ fontSize: 12, fontWeight: 700, color: "#dc2626", background: "#fef2f2", padding: "2px 8px", borderRadius: 20, border: "1px solid #fecaca" }}>
                                    OVERDUE
                                </span>
                            )}
                        </div>
                        <div style={{ fontSize: 13, color: "#6b7280", marginTop: 6 }}>
                            Issued {fmtDate(eticket.created_at)} · Due {fmtDate(eticket.due_date)}
                        </div>
                    </div>

                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        {canManage && eticket.status !== "paid" && (
                            <button onClick={() => setStatusModal(true)} style={s.btnBlue}>✏️ Update Status</button>
                        )}
                        {canManage && (
                            <button onClick={handleResend} style={s.btnGhost}>📨 Resend</button>
                        )}
                        {violation && (
                            <Link href={route("violations.show", violation.id)} style={s.btnGhost}>🔗 View Violation</Link>
                        )}
                        <Link href={route("etickets.index")} style={s.btnGhost}>← Back</Link>
                    </div>
                </div>

                {/* Fine Banner */}
                <div style={{ background: "linear-gradient(135deg, #0a2d6e, #1554a0)", borderRadius: 14, padding: "20px 28px", marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
                    <div>
                        <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", textTransform: "uppercase", letterSpacing: ".8px", marginBottom: 4 }}>Fine Amount</div>
                        <div style={{ fontSize: 34, fontWeight: 800, color: "#fff", letterSpacing: "-1px" }}>{fmt(eticket.fine_amount)}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", marginBottom: 4 }}>
                            {eticket.status === "paid" ? "Payment Status" : "Due Date"}
                        </div>
                        {eticket.status === "paid" ? (
                            <div style={{ fontSize: 20, fontWeight: 700, color: "#86efac" }}>✅ Paid</div>
                        ) : (
                            <>
                                <div style={{ fontSize: 18, fontWeight: 700, color: isOverdue ? "#fca5a5" : "#fff" }}>
                                    {fmtDate(eticket.due_date)}
                                </div>
                                {isOverdue && <div style={{ fontSize: 12, color: "#fca5a5", marginTop: 2 }}>⚠️ Payment Overdue</div>}
                            </>
                        )}
                    </div>
                </div>

                {/* Two-column layout */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, alignItems: "start" }}>

                    {/* LEFT */}
                    <div>
                        {/* Violator Info */}
                        <div style={s.card}>
                            <div style={s.cardHead}><span style={s.cardIcon}>👤</span><h3 style={s.cardTitle}>Violator Information</h3></div>
                            <div>
                                <DRow label="Full Name" value={eticket.violator_name} />
                                <DRow label="Contact"   value={contact} />
                                {violation && (
                                    <>
                                        <DRow label="Sex"       value={violation.violator_sex} />
                                        <DRow label="Birthdate" value={fmtDate(violation.violator_birthdate)} />
                                        <DRow label="Age"       value={violation.violator_age ? `${violation.violator_age} years old` : null} />
                                        <DRow label="Address"   value={violation.violator_address} />
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Ticket Details */}
                        <div style={s.card}>
                            <div style={s.cardHead}><span style={s.cardIcon}>🎫</span><h3 style={s.cardTitle}>Ticket Details</h3></div>
                            <div>
                                <DRow label="Ticket #"   value={eticket.ticket_number} mono />
                                <DRow label="Status"     value={<StatusBadge status={eticket.status} />} />
                                <DRow label="Fine"       value={<span style={{ fontWeight: 800, color: "#dc2626" }}>{fmt(eticket.fine_amount)}</span>} />
                                <DRow label="Due Date"   value={
                                    <span style={{ color: isOverdue ? "#dc2626" : "inherit", fontWeight: isOverdue ? 600 : 400 }}>
                                        {fmtDate(eticket.due_date)}
                                        {isOverdue && <span style={{ marginLeft: 6, fontSize: 11, background: "#fef2f2", color: "#dc2626", padding: "1px 6px", borderRadius: 10, fontWeight: 700 }}>OVERDUE</span>}
                                    </span>
                                } />
                                <DRow label="Sent Via"   value={eticket.sent_via} />
                                <DRow label="Sent Date"  value={fmtDateTime(eticket.sent_date)} />
                                <DRow label="Issued"     value={fmtDateTime(eticket.created_at)} />
                                {eticket.payment_reference && <DRow label="Reference #" value={eticket.payment_reference} mono />}
                            </div>
                        </div>
                    </div>

                    {/* RIGHT */}
                    <div>
                        {/* Violation Details */}
                        {violation && (
                            <div style={s.card}>
                                <div style={s.cardHead}><span style={s.cardIcon}>📋</span><h3 style={s.cardTitle}>Violation Details</h3></div>
                                <div>
                                    <DRow label="Type"        value={violation.violation_type?.name} />
                                    <DRow label="Date"        value={fmtDate(violation.violation_date)} />
                                    <DRow label="Vehicle"     value={violation.vehicle_type} />
                                    <DRow label="Plate No."   value={violation.vehicle_plate} mono />
                                    <DRow label="License No." value={violation.vehicle_license_number} mono />
                                    {violation.location && <DRow label="Location" value={violation.location} />}
                                    <DRow label="Offense #"   value={ordinal(violation.attempt_count || 1) + " offense"} />
                                    <DRow label="Officer"     value={violation.officer ? `${violation.officer.first_name} ${violation.officer.last_name}` : null} />
                                </div>
                                <div style={{ padding: "10px 16px" }}>
                                    <Link href={route("violations.show", violation.id)} style={{ fontSize: 13, color: "#1d64c8", textDecoration: "none", fontWeight: 500 }}>
                                        View full violation record ↗
                                    </Link>
                                </div>
                            </div>
                        )}

                        {/* Status Guide — shows all 6 for context, highlights current */}
                        <div style={s.card}>
                            <div style={s.cardHead}><span style={s.cardIcon}>ℹ️</span><h3 style={s.cardTitle}>Status Guide</h3></div>
                            <div style={{ padding: "14px 16px" }}>
                                {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                                    <div key={key} style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 0", borderBottom: "1px solid #f9fafb" }}>
                                        <span style={{ width: 7, height: 7, borderRadius: "50%", background: cfg.dot, flexShrink: 0 }} />
                                        <span style={{ fontSize: 13, fontWeight: eticket.status === key ? 700 : 400, color: eticket.status === key ? cfg.color : "#374151" }}>
                                            {cfg.icon} {cfg.label}
                                        </span>
                                        {eticket.status === key && (
                                            <span style={{ marginLeft: "auto", fontSize: 10, fontWeight: 700, color: cfg.color, background: cfg.bg, padding: "1px 8px", borderRadius: 20 }}>CURRENT</span>
                                        )}
                                    </div>
                                ))}
                                {canManage && eticket.status !== "paid" && (
                                    <button onClick={() => setStatusModal(true)} style={{ ...s.btnBlue, width: "100%", justifyContent: "center", marginTop: 14 }}>
                                        ✏️ Update Status
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
                @media (max-width: 768px) { .et-grid { grid-template-columns: 1fr !important; } }
            `}</style>
        </AuthenticatedLayout>
    );
}

const s = {
    card:     { background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.04)", marginBottom: 16 },
    cardHead: { display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", borderBottom: "1px solid #f3f4f6", background: "#fafafa" },
    cardIcon: { fontSize: 16 },
    cardTitle:{ fontSize: 13.5, fontWeight: 700, color: "#111827" },
    btnBlue:  { display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 16px", background: "#1d64c8", border: "none", borderRadius: 8, color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "Inter, sans-serif" },
    btnGhost: { display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 16px", background: "#fff", border: "1.5px solid #e5e7eb", borderRadius: 8, color: "#374151", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "Inter, sans-serif", textDecoration: "none" },
};