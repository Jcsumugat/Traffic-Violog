import { Head, Link, useForm } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";

const formatMoney = (v) =>
    `₱${parseFloat(v || 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

const formatDate = (d) => {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("en-PH", {
        month: "short", day: "numeric", year: "numeric",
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
    display: "block", fontSize: 12, fontWeight: 600,
    color: "#374151", marginBottom: 6,
    textTransform: "uppercase", letterSpacing: ".5px",
};

export default function PaymentsEdit({ payment }) {
    const eticket   = payment.eticket;
    const violation = eticket?.violation;

    const { data, setData, patch, processing, errors } = useForm({
        amount_paid:      payment.amount_paid      || "",
        payment_method:   payment.payment_method   || "cash",
        payment_date:     payment.payment_date
            ? payment.payment_date.split("T")[0]
            : new Date().toISOString().split("T")[0],
        reference_number: payment.reference_number || "",
        notes:            payment.notes            || "",
    });

    const fineAmount   = parseFloat(eticket?.fine_amount || 0);
    const amountPaying = parseFloat(data.amount_paid || 0);
    const isOverpaying = eticket && amountPaying > fineAmount;
    const isFullyPaid  = eticket && amountPaying >= fineAmount;
    const remaining    = Math.max(0, fineAmount - amountPaying);

    const handleSubmit = (e) => {
        e.preventDefault();
        patch(route("payments.update", payment.id));
    };

    const inputStyle = (hasError) => ({
        width: "100%", padding: "10px 14px",
        border: `1.5px solid ${hasError ? "#dc2626" : "#d1d5db"}`,
        borderRadius: 8, fontSize: 14, color: "#111827",
        background: "#fff", outline: "none",
        fontFamily: "Inter, sans-serif", transition: "all 0.15s ease",
        boxSizing: "border-box",
    });

    const ticketStatus = eticket?.status || "issued";
    const sc = STATUS_COLORS[ticketStatus] || STATUS_COLORS.issued;
    const isEticketOverdue = eticket?.due_date && new Date(eticket.due_date) < new Date();

    return (
        <AuthenticatedLayout title="Edit Payment">
            <Head title="Edit Payment" />

            <div style={{ fontFamily: "Inter, sans-serif" }}>

                {/* Header */}
                <div style={{
                    display: "flex", alignItems: "flex-start",
                    justifyContent: "space-between", marginBottom: 24,
                    flexWrap: "wrap", gap: 12,
                }}>
                    <div>
                        <h1 style={{ fontSize: 24, fontWeight: 700, color: "#111827", margin: 0 }}>
                            Edit Payment
                        </h1>
                        <p style={{ fontSize: 14, color: "#6b7280", margin: "4px 0 0" }}>
                            Updating payment for{" "}
                            <span style={{ fontFamily: "monospace", fontWeight: 600, color: "#374151" }}>
                                {eticket?.ticket_number || `#${payment.id}`}
                            </span>
                        </p>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                        <Link href={route("payments.show", payment.id)} style={btnOutline}>
                            Cancel
                        </Link>
                    </div>
                </div>

                {/* Edit notice */}
                <div style={{
                    background: "#fffbeb", border: "1px solid #fde68a",
                    borderRadius: 10, padding: "12px 16px",
                    fontSize: 13, color: "#92400e", marginBottom: 20,
                    lineHeight: 1.5,
                }}>
                    You are editing an existing payment record. Changes to the amount may affect the e-ticket's paid status.
                </div>

                <div style={{
                    display: "grid", gridTemplateColumns: "1fr 320px",
                    gap: 20, alignItems: "start",
                }}>

                    {/* Left: Form */}
                    <form onSubmit={handleSubmit}>
                        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

                            {/* E-Ticket (read-only) */}
                            <div style={{
                                background: "#fff", border: "1px solid #e5e7eb",
                                borderRadius: 12, padding: 20,
                            }}>
                                <div style={{
                                    fontSize: 13, fontWeight: 700, color: "#111827",
                                    marginBottom: 16, paddingBottom: 12, borderBottom: "1px solid #f1f5f9",
                                }}>
                                    E-Ticket (read-only)
                                </div>

                                {eticket ? (
                                    <div style={{
                                        background: "#f0f9ff", border: "1px solid #bae6fd",
                                        borderRadius: 10, padding: "14px 16px",
                                    }}>
                                        <div style={{
                                            display: "flex", justifyContent: "space-between",
                                            alignItems: "flex-start", marginBottom: 12,
                                        }}>
                                            <div>
                                                <div style={{
                                                    fontSize: 15, fontWeight: 700,
                                                    color: "#111827", fontFamily: "monospace",
                                                }}>
                                                    {eticket.ticket_number}
                                                </div>
                                                {violation?.violation_type?.name && (
                                                    <div style={{ fontSize: 12, color: "#0369a1", marginTop: 2 }}>
                                                        {violation.violation_type.name}
                                                    </div>
                                                )}
                                            </div>
                                            <span style={{
                                                padding: "3px 10px", borderRadius: 20,
                                                fontSize: 11, fontWeight: 600,
                                                textTransform: "capitalize",
                                                background: sc.bg, color: sc.color,
                                            }}>
                                                {ticketStatus}
                                            </span>
                                        </div>

                                        <div style={{
                                            display: "grid",
                                            gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
                                            gap: "8px 16px",
                                        }}>
                                            {[
                                                { label: "Violator",    value: eticket.violator_name },
                                                eticket.violator_phone && { label: "Phone", value: eticket.violator_phone },
                                                violation?.vehicle_plate && {
                                                    label: "Plate No.", value: violation.vehicle_plate, mono: true,
                                                },
                                                {
                                                    label: "Due Date", value: formatDate(eticket.due_date),
                                                    danger: isEticketOverdue,
                                                },
                                                {
                                                    label: "Fine Amount", value: formatMoney(eticket.fine_amount),
                                                    green: true,
                                                },
                                            ].filter(Boolean).map(({ label, value, mono, danger, green }) => (
                                                <div key={label}>
                                                    <div style={{
                                                        fontSize: 10, color: "#6b7280", fontWeight: 600,
                                                        textTransform: "uppercase", letterSpacing: ".5px",
                                                    }}>
                                                        {label}
                                                    </div>
                                                    <div style={{
                                                        fontSize: 13, fontWeight: 600, marginTop: 2,
                                                        color: danger ? "#dc2626" : green ? "#15803d" : "#111827",
                                                        fontFamily: mono ? "monospace" : "inherit",
                                                    }}>
                                                        {danger && "⚠ "}{value}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ) : (
                                    <p style={{ fontSize: 13, color: "#9ca3af" }}>
                                        E-ticket data unavailable.
                                    </p>
                                )}
                            </div>

                            {/* Payment Method (read-only — cash only) */}
                            <div style={{
                                background: "#f0fdf4", border: "1px solid #bbf7d0",
                                borderRadius: 12, padding: "14px 20px",
                                display: "flex", alignItems: "center", gap: 14,
                            }}>
                                <div>
                                    <div style={{ fontSize: 13, fontWeight: 700, color: "#15803d" }}>
                                        Cash Payment Only
                                    </div>
                                    <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>
                                        Payment method is fixed to walk-in cash for this office.
                                    </div>
                                </div>
                            </div>

                            {/* Amount & Date */}
                            <div style={{
                                background: "#fff", border: "1px solid #e5e7eb",
                                borderRadius: 12, padding: 20,
                            }}>
                                <div style={{
                                    fontSize: 13, fontWeight: 700, color: "#111827",
                                    marginBottom: 16, paddingBottom: 12, borderBottom: "1px solid #f1f5f9",
                                }}>
                                    Payment Details
                                </div>
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                                    <div>
                                        <label style={labelStyle}>Amount Paid (₱)</label>
                                        <input
                                            type="text"
                                            value={formatMoney(data.amount_paid)}
                                            readOnly
                                            style={{
                                                ...inputStyle(false),
                                                background: "#f9fafb",
                                                color: "#6b7280",
                                                cursor: "not-allowed",
                                                borderColor: "#e5e7eb",
                                            }}
                                        />
                                        <p style={{ fontSize: 11.5, color: "#9ca3af", marginTop: 4 }}>
                                            Amount cannot be changed after recording.
                                        </p>
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Payment Date</label>
                                        <input
                                            type="date"
                                            value={data.payment_date}
                                            onChange={e => setData("payment_date", e.target.value)}
                                            style={inputStyle(!!errors.payment_date)}
                                            required
                                        />
                                        {errors.payment_date && (
                                            <p style={{ fontSize: 11.5, color: "#dc2626", marginTop: 4 }}>
                                                {errors.payment_date}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Reference & Notes */}
                            <div style={{
                                background: "#fff", border: "1px solid #e5e7eb",
                                borderRadius: 12, padding: 20,
                            }}>
                                <div style={{
                                    fontSize: 13, fontWeight: 700, color: "#111827",
                                    marginBottom: 16, paddingBottom: 12, borderBottom: "1px solid #f1f5f9",
                                }}>
                                    Additional Info
                                </div>
                                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                                    <div>
                                        <label style={labelStyle}>
                                            Official Receipt Number{" "}
                                            <span style={{ fontWeight: 400, color: "#9ca3af", textTransform: "none" }}>
                                                (optional)
                                            </span>
                                        </label>
                                        <input
                                            type="text"
                                            value={data.reference_number}
                                            onChange={e => setData("reference_number", e.target.value)}
                                            placeholder="e.g. OR-2026-001234"
                                            style={inputStyle(false)}
                                        />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>
                                            Notes{" "}
                                            <span style={{ fontWeight: 400, color: "#9ca3af", textTransform: "none" }}>
                                                (optional)
                                            </span>
                                        </label>
                                        <textarea
                                            value={data.notes}
                                            onChange={e => setData("notes", e.target.value)}
                                            placeholder="Any additional notes about this payment..."
                                            rows={3}
                                            style={{ ...inputStyle(false), resize: "vertical", minHeight: 80 }}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Submit */}
                            <div style={{
                                display: "flex", gap: 10,
                                justifyContent: "flex-end", paddingBottom: 24,
                            }}>
                                <Link href={route("payments.show", payment.id)} style={{
                                    padding: "10px 20px", borderRadius: 8,
                                    border: "1px solid #e5e7eb", background: "#fff",
                                    color: "#374151", fontSize: 14, fontWeight: 600,
                                    textDecoration: "none", display: "inline-flex",
                                    alignItems: "center", fontFamily: "Inter, sans-serif",
                                }}>
                                    Cancel
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    style={{
                                        padding: "10px 24px", borderRadius: 8, border: "none",
                                        background: processing ? "#93c5fd" : "#1d64c8",
                                        color: "#fff", fontSize: 14, fontWeight: 700,
                                        cursor: processing ? "not-allowed" : "pointer",
                                        display: "inline-flex", alignItems: "center", gap: 8,
                                        fontFamily: "Inter, sans-serif",
                                        transition: "background 0.15s ease",
                                    }}
                                >
                                    {processing ? (
                                        <>
                                            <span style={{
                                                display: "inline-block", width: 13, height: 13,
                                                border: "2px solid rgba(255,255,255,0.3)",
                                                borderTopColor: "#fff", borderRadius: "50%",
                                                animation: "spin 0.7s linear infinite",
                                            }} />
                                            Saving...
                                        </>
                                    ) : "Save Changes"}
                                </button>
                            </div>

                        </div>
                    </form>

                    {/* Right: Live summary */}
                    <div style={{ position: "sticky", top: 24 }}>
                        <div style={{
                            background: "#fff", border: "1px solid #e5e7eb",
                            borderRadius: 12, overflow: "hidden",
                            boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
                        }}>
                            <div style={{
                                background: "linear-gradient(135deg, #0a2d6e, #1554a0)",
                                padding: "16px 20px",
                            }}>
                                <div style={{
                                    fontSize: 11, fontWeight: 600,
                                    color: "rgba(255,255,255,0.6)",
                                    textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 4,
                                }}>
                                    Payment Preview
                                </div>
                                <div style={{ fontSize: 28, fontWeight: 700, color: "#fff" }}>
                                    {amountPaying > 0 ? formatMoney(amountPaying) : "₱0.00"}
                                </div>
                            </div>

                            <div style={{ padding: "16px 20px" }}>
                                {[
                                    { label: "Method", value: "Cash (Walk-in)" },
                                    { label: "Date",   value: data.payment_date ? formatDate(data.payment_date) : "—" },
                                    { label: "OR #",   value: data.reference_number || "Not provided" },
                                ].map(({ label, value }) => (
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
                                        <span style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>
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
                                                {formatMoney(fineAmount)}
                                            </span>
                                        </div>
                                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                                            <span style={{ fontSize: 13, color: "#6b7280" }}>Amount Paying</span>
                                            <span style={{ fontSize: 13, fontWeight: 600, color: "#15803d" }}>
                                                {formatMoney(amountPaying)}
                                            </span>
                                        </div>
                                        {amountPaying > 0 && (
                                            <div style={{
                                                display: "flex", justifyContent: "space-between",
                                                alignItems: "center", padding: "8px 12px",
                                                borderRadius: 8, marginTop: 4,
                                                background: isOverpaying ? "#fef3c7" : isFullyPaid ? "#f0fdf4" : "#f9fafb",
                                            }}>
                                                <span style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>
                                                    {isOverpaying ? "Overpayment" : isFullyPaid ? "Fully Paid" : "Remaining"}
                                                </span>
                                                <span style={{
                                                    fontSize: 13, fontWeight: 700,
                                                    color: isOverpaying ? "#d97706" : isFullyPaid ? "#15803d" : "#dc2626",
                                                }}>
                                                    {isOverpaying
                                                        ? formatMoney(amountPaying - fineAmount)
                                                        : formatMoney(remaining)
                                                    }
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                )}

                                <div style={{
                                    marginTop: 16, padding: "10px 12px",
                                    background: "#f8fafc", borderRadius: 8,
                                    border: "1px solid #e2e8f0",
                                    fontSize: 12, color: "#6b7280", lineHeight: 1.6,
                                }}>
                                    The e-ticket status will be updated automatically based on the new amount when you save.
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
                input:focus, textarea:focus {
                    outline: none !important;
                    border-color: #2e7ed6 !important;
                    box-shadow: 0 0 0 3px rgba(46,126,214,0.12) !important;
                }
                @keyframes spin { to { transform: rotate(360deg); } }
            `}</style>
        </AuthenticatedLayout>
    );
}

// ── Shared button styles ──────────────────────────────────────────────────────
const btnBase = {
    padding: "8px 16px", borderRadius: 8, fontSize: 13,
    fontWeight: 600, cursor: "pointer", display: "inline-flex",
    alignItems: "center", gap: 6, textDecoration: "none",
    fontFamily: "Inter, sans-serif", border: "1px solid transparent",
};

const btnOutline = {
    ...btnBase,
    background: "#fff", border: "1px solid #e5e7eb", color: "#374151",
};