import { Head, Link, router } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";

const formatMoney = (v) =>
    `₱${parseFloat(v || 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

const formatDate = (d) => {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("en-PH", {
        month: "short", day: "numeric", year: "numeric",
    });
};

const formatDateTime = (d) => {
    if (!d) return "—";
    return new Date(d).toLocaleString("en-PH", {
        month: "short", day: "numeric", year: "numeric",
        hour: "numeric", minute: "2-digit",
    });
};

const STATUS_COLORS = {
    issued:    { color: "#1d4ed8", bg: "#eff6ff" },
    delivered: { color: "#7c3aed", bg: "#f5f3ff" },
    overdue:   { color: "#dc2626", bg: "#fef2f2" },
    disputed:  { color: "#d97706", bg: "#fffbeb" },
    dismissed: { color: "#6b7280", bg: "#f9fafb" },
    paid:      { color: "#15803d", bg: "#f0fdf4" },
};

const labelStyle = {
    display: "block", fontSize: 11, fontWeight: 600,
    color: "#6b7280", marginBottom: 4,
    textTransform: "uppercase", letterSpacing: ".5px",
};

const valueStyle = {
    fontSize: 14, fontWeight: 600, color: "#111827",
};

function DetailRow({ label, value, mono = false, color }) {
    return (
        <div style={{
            display: "flex", justifyContent: "space-between",
            alignItems: "center", padding: "10px 0",
            borderBottom: "1px solid #f1f5f9",
        }}>
            <span style={{ fontSize: 13, color: "#6b7280", fontWeight: 500 }}>{label}</span>
            <span style={{
                fontSize: 13, fontWeight: 600,
                color: color || "#111827",
                fontFamily: mono ? "monospace" : "inherit",
            }}>
                {value}
            </span>
        </div>
    );
}

function SectionCard({ title, children }) {
    return (
        <div style={{
            background: "#fff", border: "1px solid #e5e7eb",
            borderRadius: 12, overflow: "hidden",
        }}>
            <div style={{
                fontSize: 13, fontWeight: 700, color: "#111827",
                padding: "14px 20px", borderBottom: "1px solid #f1f5f9",
                background: "#fafafa",
            }}>
                {title}
            </div>
            <div style={{ padding: "4px 20px 16px" }}>
                {children}
            </div>
        </div>
    );
}

export default function PaymentsShow({ payment, receipt_number }) {
    const eticket   = payment.eticket;
    const violation = eticket?.violation;
    const receiver  = payment.received_by;

    const ticketStatus = eticket?.status || "issued";
    const sc = STATUS_COLORS[ticketStatus] || STATUS_COLORS.issued;

    const handleDelete = () => {
        if (!confirm("Are you sure you want to delete this payment record? This action cannot be undone.")) return;
        router.delete(route("payments.destroy", payment.id));
    };

    return (
        <AuthenticatedLayout title="Payment Details">
            <Head title={`Payment — ${receipt_number}`} />

            <div style={{ fontFamily: "Inter, sans-serif" }}>

                {/* Header */}
                <div style={{
                    display: "flex", alignItems: "flex-start",
                    justifyContent: "space-between", marginBottom: 24,
                    flexWrap: "wrap", gap: 12,
                }}>
                    <div>
                        <h1 style={{ fontSize: 24, fontWeight: 700, color: "#111827", margin: 0 }}>
                            Payment Details
                        </h1>
                        <p style={{ fontSize: 14, color: "#6b7280", margin: "4px 0 0" }}>
                            Receipt No. <span style={{ fontFamily: "monospace", fontWeight: 600, color: "#374151" }}>{receipt_number}</span>
                        </p>
                    </div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <Link href={route("payments.index")} style={btnOutline}>
                            Back to Payments
                        </Link>
                        <Link
                            href={route("payments.receipt", payment.id)}
                            style={{ ...btnOutline, color: "#1d4ed8", borderColor: "#bfdbfe", background: "#eff6ff" }}
                        >
                            View Receipt
                        </Link>
                        <Link href={route("payments.edit", payment.id)} style={btnPrimary}>
                            Edit Payment
                        </Link>
                    </div>
                </div>

                <div style={{
                    display: "grid", gridTemplateColumns: "1fr 320px",
                    gap: 20, alignItems: "start",
                }}>

                    {/* Left column */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

                        {/* E-Ticket info */}
                        <SectionCard title="E-Ticket">
                            {eticket ? (
                                <div style={{ paddingTop: 12 }}>
                                    <div style={{
                                        display: "flex", justifyContent: "space-between",
                                        alignItems: "flex-start", marginBottom: 16,
                                        paddingBottom: 14, borderBottom: "1px solid #f1f5f9",
                                    }}>
                                        <div>
                                            <div style={{
                                                fontSize: 16, fontWeight: 700, color: "#111827",
                                                fontFamily: "monospace", marginBottom: 4,
                                            }}>
                                                {eticket.ticket_number}
                                            </div>
                                            {violation?.violation_type?.name && (
                                                <div style={{ fontSize: 13, color: "#6b7280" }}>
                                                    {violation.violation_type.name}
                                                </div>
                                            )}
                                        </div>
                                        <span style={{
                                            padding: "3px 12px", borderRadius: 20, fontSize: 12,
                                            fontWeight: 600, textTransform: "capitalize",
                                            background: sc.bg, color: sc.color,
                                        }}>
                                            {ticketStatus}
                                        </span>
                                    </div>

                                    <div style={{
                                        display: "grid",
                                        gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
                                        gap: "12px 20px",
                                    }}>
                                        {[
                                            { label: "Violator Name",   value: eticket.violator_name },
                                            eticket.violator_email && { label: "Email",          value: eticket.violator_email },
                                            eticket.violator_phone && { label: "Phone",          value: eticket.violator_phone },
                                            violation?.vehicle_plate && { label: "Plate No.",    value: violation.vehicle_plate, mono: true },
                                            violation?.vehicle_type  && { label: "Vehicle Type", value: violation.vehicle_type },
                                            { label: "Due Date",        value: formatDate(eticket.due_date) },
                                            { label: "Fine Amount",     value: formatMoney(eticket.fine_amount), color: "#15803d" },
                                        ].filter(Boolean).map(({ label, value, mono, color }) => (
                                            <div key={label}>
                                                <div style={labelStyle}>{label}</div>
                                                <div style={{
                                                    ...valueStyle,
                                                    color: color || "#111827",
                                                    fontFamily: mono ? "monospace" : "inherit",
                                                }}>
                                                    {value}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div style={{ marginTop: 14 }}>
                                        <Link
                                            href={route("etickets.show", eticket.id)}
                                            style={{
                                                fontSize: 12, color: "#1d4ed8", fontWeight: 600,
                                                textDecoration: "none",
                                            }}
                                        >
                                            View full e-ticket →
                                        </Link>
                                    </div>
                                </div>
                            ) : (
                                <p style={{ fontSize: 13, color: "#9ca3af", paddingTop: 12 }}>
                                    E-ticket data unavailable.
                                </p>
                            )}
                        </SectionCard>

                        {/* Payment details */}
                        <SectionCard title="Payment Information">
                            <DetailRow label="Amount Paid"     value={formatMoney(payment.amount_paid)} color="#15803d" />
                            <DetailRow label="Payment Method"  value="Cash (Walk-in)" />
                            <DetailRow label="Payment Date"    value={formatDate(payment.payment_date)} />
                            <DetailRow
                                label="OR / Reference No."
                                value={payment.reference_number || "—"}
                                mono={!!payment.reference_number}
                            />
                            <DetailRow
                                label="Received By"
                                value={receiver
                                    ? `${receiver.first_name} ${receiver.last_name}`
                                    : "—"
                                }
                            />
                            <DetailRow label="Recorded At" value={formatDateTime(payment.created_at)} />
                            {payment.notes && (
                                <div style={{ paddingTop: 12 }}>
                                    <div style={labelStyle}>Notes</div>
                                    <p style={{
                                        fontSize: 13, color: "#374151", lineHeight: 1.6,
                                        background: "#f9fafb", borderRadius: 8,
                                        padding: "10px 12px", margin: 0,
                                        border: "1px solid #f1f5f9",
                                    }}>
                                        {payment.notes}
                                    </p>
                                </div>
                            )}
                        </SectionCard>

                        {/* Danger zone */}
                        <div style={{
                            background: "#fff", border: "1px solid #fee2e2",
                            borderRadius: 12, padding: "16px 20px",
                            display: "flex", alignItems: "center",
                            justifyContent: "space-between", gap: 16,
                            flexWrap: "wrap",
                        }}>
                            <div>
                                <div style={{ fontSize: 13, fontWeight: 700, color: "#dc2626", marginBottom: 2 }}>
                                    Delete Payment Record
                                </div>
                                <div style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.5 }}>
                                    This will remove the payment and may revert the e-ticket status.
                                </div>
                            </div>
                            <button onClick={handleDelete} style={btnDanger}>
                                Delete Payment
                            </button>
                        </div>

                    </div>

                    {/* Right: Summary card */}
                    <div style={{ position: "sticky", top: 24 }}>
                        <div style={{
                            background: "#fff", border: "1px solid #e5e7eb",
                            borderRadius: 12, overflow: "hidden",
                            boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
                        }}>
                            {/* Header */}
                            <div style={{
                                background: "linear-gradient(135deg, #0a2d6e, #1554a0)",
                                padding: "18px 20px",
                            }}>
                                <div style={{
                                    fontSize: 11, fontWeight: 600,
                                    color: "rgba(255,255,255,0.6)",
                                    textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 4,
                                }}>
                                    Amount Paid
                                </div>
                                <div style={{ fontSize: 30, fontWeight: 700, color: "#fff" }}>
                                    {formatMoney(payment.amount_paid)}
                                </div>
                                <div style={{
                                    marginTop: 10, display: "inline-flex",
                                    alignItems: "center", gap: 6,
                                    background: "rgba(255,255,255,0.12)",
                                    borderRadius: 20, padding: "3px 10px",
                                }}>
                                    <span style={{
                                        width: 7, height: 7, borderRadius: "50%",
                                        background: "#4ade80", flexShrink: 0,
                                        display: "inline-block",
                                    }} />
                                    <span style={{
                                        fontSize: 12, fontWeight: 600, color: "#fff",
                                        textTransform: "capitalize",
                                    }}>
                                        Payment Recorded
                                    </span>
                                </div>
                            </div>

                            {/* Body */}
                            <div style={{ padding: "16px 20px" }}>
                                {[
                                    { label: "Method",      value: "Cash (Walk-in)" },
                                    { label: "Date",        value: formatDate(payment.payment_date) },
                                    { label: "OR Number",   value: payment.reference_number || "Not provided" },
                                    { label: "Receipt No.", value: receipt_number, mono: true },
                                ].map(({ label, value, mono }) => (
                                    <div key={label} style={{
                                        display: "flex", justifyContent: "space-between",
                                        alignItems: "center", padding: "9px 0",
                                        borderBottom: "1px solid #f1f5f9",
                                    }}>
                                        <span style={{
                                            fontSize: 12, color: "#6b7280",
                                            fontWeight: 600, textTransform: "uppercase", letterSpacing: ".5px",
                                        }}>
                                            {label}
                                        </span>
                                        <span style={{
                                            fontSize: 13, fontWeight: 600, color: "#111827",
                                            fontFamily: mono ? "monospace" : "inherit",
                                        }}>
                                            {value}
                                        </span>
                                    </div>
                                ))}

                                {eticket && (
                                    <div style={{ marginTop: 14 }}>
                                        <div style={{
                                            fontSize: 11, fontWeight: 600, color: "#6b7280",
                                            textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 8,
                                        }}>
                                            Fine Breakdown
                                        </div>
                                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                                            <span style={{ fontSize: 13, color: "#6b7280" }}>Original Fine</span>
                                            <span style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>
                                                {formatMoney(eticket.fine_amount)}
                                            </span>
                                        </div>
                                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                                            <span style={{ fontSize: 13, color: "#6b7280" }}>Amount Paid</span>
                                            <span style={{ fontSize: 13, fontWeight: 600, color: "#15803d" }}>
                                                {formatMoney(payment.amount_paid)}
                                            </span>
                                        </div>
                                        {(() => {
                                            const fine = parseFloat(eticket.fine_amount || 0);
                                            const paid = parseFloat(payment.amount_paid || 0);
                                            const diff = paid - fine;
                                            const isOver = diff > 0;
                                            const isExact = diff === 0;
                                            return (
                                                <div style={{
                                                    display: "flex", justifyContent: "space-between",
                                                    alignItems: "center", padding: "8px 12px",
                                                    borderRadius: 8, marginTop: 4,
                                                    background: isOver ? "#fef3c7" : isExact ? "#f0fdf4" : "#fef2f2",
                                                }}>
                                                    <span style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>
                                                        {isOver ? "Overpayment" : isExact ? "Fully Settled" : "Balance"}
                                                    </span>
                                                    <span style={{
                                                        fontSize: 13, fontWeight: 700,
                                                        color: isOver ? "#d97706" : isExact ? "#15803d" : "#dc2626",
                                                    }}>
                                                        {isOver
                                                            ? formatMoney(diff)
                                                            : isExact
                                                                ? "Settled"
                                                                : formatMoney(Math.abs(diff))
                                                        }
                                                    </span>
                                                </div>
                                            );
                                        })()}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
            `}</style>
        </AuthenticatedLayout>
    );
}

// ── Shared button styles ──────────────────────────────────────────────────────
const btnBase = {
    padding: "8px 16px", borderRadius: 8, fontSize: 13,
    fontWeight: 600, cursor: "pointer", display: "inline-flex",
    alignItems: "center", gap: 6, textDecoration: "none",
    fontFamily: "Inter, sans-serif", transition: "opacity 0.15s ease",
    border: "1px solid transparent",
};

const btnOutline = {
    ...btnBase,
    background: "#fff", border: "1px solid #e5e7eb", color: "#374151",
};

const btnPrimary = {
    ...btnBase,
    background: "#1d64c8", border: "none", color: "#fff",
};

const btnDanger = {
    ...btnBase,
    background: "#fff", border: "1px solid #fca5a5", color: "#dc2626",
};