import { useState, useCallback, useRef, useEffect } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";

const STATUS_CONFIG = {
    issued: {
        label: "Issued",
        bg: "#dbeafe",
        color: "#1d4ed8",
        dot: "#3b82f6",
        icon: "🎫",
    },
    delivered: {
        label: "Delivered",
        bg: "#e0e7ff",
        color: "#4338ca",
        dot: "#6366f1",
        icon: "📬",
    },
    paid: {
        label: "Paid",
        bg: "#dcfce7",
        color: "#15803d",
        dot: "#22c55e",
        icon: "✅",
    },
    overdue: {
        label: "Overdue",
        bg: "#fee2e2",
        color: "#dc2626",
        dot: "#ef4444",
        icon: "⚠️",
    },
    disputed: {
        label: "Disputed",
        bg: "#fef3c7",
        color: "#d97706",
        dot: "#f59e0b",
        icon: "⚖️",
    },
    dismissed: {
        label: "Dismissed",
        bg: "#f3f4f6",
        color: "#6b7280",
        dot: "#9ca3af",
        icon: "🚫",
    },
};

function StatusBadge({ status }) {
    const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.issued;
    return (
        <span
            style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                padding: "3px 10px",
                borderRadius: 20,
                fontSize: 12,
                fontWeight: 600,
                background: cfg.bg,
                color: cfg.color,
            }}
        >
            <span
                style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: cfg.dot,
                    display: "inline-block",
                }}
            />
            {cfg.label}
        </span>
    );
}

function StatCard({ label, value, sub, color = "#1554a0", icon }) {
    return (
        <div
            style={{
                background: "#fff",
                borderRadius: 12,
                border: "1px solid #e5e7eb",
                padding: "20px 24px",
                display: "flex",
                alignItems: "center",
                gap: 16,
            }}
        >
            <div
                style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    background: `${color}18`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 22,
                    flexShrink: 0,
                }}
            >
                {icon}
            </div>
            <div>
                <div
                    style={{
                        fontSize: 22,
                        fontWeight: 700,
                        color: "#111827",
                        lineHeight: 1.2,
                    }}
                >
                    {value}
                </div>
                <div style={{ fontSize: 13, color: "#6b7280", marginTop: 2 }}>
                    {label}
                </div>
                {sub && (
                    <div style={{ fontSize: 12, color: color, marginTop: 2 }}>
                        {sub}
                    </div>
                )}
            </div>
        </div>
    );
}

// ─── Update Status Modal ──────────────────────────────────────────────────────
function UpdateStatusModal({ eticket, onClose, onSubmit }) {
    const [status, setStatus] = useState(eticket.status);
    const statuses = [
        "issued",
        "delivered",
        "paid",
        "overdue",
        "disputed",
        "dismissed",
    ];

    return (
        <div
            style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0,0,0,0.45)",
                zIndex: 2000,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 16,
            }}
            onClick={onClose}
        >
            <div
                style={{
                    background: "#fff",
                    borderRadius: 16,
                    padding: 28,
                    width: "100%",
                    maxWidth: 420,
                    boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
                }}
                onClick={(e) => e.stopPropagation()}
            >
                <h3
                    style={{
                        margin: "0 0 6px",
                        fontSize: 18,
                        fontWeight: 700,
                        color: "#111827",
                    }}
                >
                    Update Ticket Status
                </h3>
                <p
                    style={{
                        margin: "0 0 20px",
                        fontSize: 13,
                        color: "#6b7280",
                    }}
                >
                    Ticket #{eticket.ticket_number}
                </p>
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: 10,
                        marginBottom: 24,
                    }}
                >
                    {statuses.map((s) => {
                        const cfg = STATUS_CONFIG[s];
                        const active = status === s;
                        return (
                            <button
                                key={s}
                                onClick={() => setStatus(s)}
                                style={{
                                    padding: "10px 14px",
                                    borderRadius: 8,
                                    border: active
                                        ? `2px solid ${cfg.dot}`
                                        : "2px solid #e5e7eb",
                                    background: active ? cfg.bg : "#fafafa",
                                    color: active ? cfg.color : "#6b7280",
                                    fontWeight: active ? 600 : 500,
                                    fontSize: 13,
                                    cursor: "pointer",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 6,
                                    transition: "all .15s",
                                    fontFamily: "Inter, sans-serif",
                                }}
                            >
                                <span>{cfg.icon}</span> {cfg.label}
                            </button>
                        );
                    })}
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                    <button
                        onClick={onClose}
                        style={{
                            flex: 1,
                            padding: "10px 0",
                            borderRadius: 8,
                            border: "1px solid #e5e7eb",
                            background: "#fff",
                            color: "#374151",
                            fontWeight: 600,
                            fontSize: 14,
                            cursor: "pointer",
                            fontFamily: "Inter, sans-serif",
                        }}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => onSubmit(status)}
                        style={{
                            flex: 1,
                            padding: "10px 0",
                            borderRadius: 8,
                            border: "none",
                            background: "#1d64c8",
                            color: "#fff",
                            fontWeight: 600,
                            fontSize: 14,
                            cursor: "pointer",
                            fontFamily: "Inter, sans-serif",
                        }}
                    >
                        Save Status
                    </button>
                </div>
            </div>
        </div>
    );
}

// ─── Send Notice Modal ────────────────────────────────────────────────────────
function SendNoticeModal({ ticket, onClose, onSubmit, sending }) {
    const [sentVia, setSentVia] = useState(
        ticket.violator_email
            ? "email"
            : ticket.violator_phone
              ? "sms"
              : "manual",
    );

    const hasSent = !!ticket.sent_date;

    const formatDate = (d) =>
        d
            ? new Date(d).toLocaleDateString("en-PH", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
              })
            : "—";

    const formatMoney = (v) =>
        `₱${parseFloat(v || 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

    const dueDateFormatted = formatDate(ticket.due_date);

    const sendOptions = [
        {
            val: "email",
            icon: "✉️",
            label: "Email",
            disabled: !ticket.violator_email,
        },
        {
            val: "sms",
            icon: "📱",
            label: "SMS",
            disabled: !ticket.violator_phone,
        },
        { val: "manual", icon: "📄", label: "Manual", disabled: false },
    ];

    const recipientDisplay = () => {
        if (sentVia === "email")
            return (
                ticket.violator_email || (
                    <span style={{ color: "#dc2626" }}>No email on file</span>
                )
            );
        if (sentVia === "sms")
            return (
                ticket.violator_phone || (
                    <span style={{ color: "#dc2626" }}>No phone on file</span>
                )
            );
        return (
            <span style={{ fontStyle: "italic", color: "#6b7280" }}>
                Manual delivery
            </span>
        );
    };

    return (
        <div
            style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0,0,0,0.55)",
                zIndex: 2000,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 16,
            }}
            onClick={() => !sending && onClose()}
        >
            <div
                style={{
                    background: "#fff",
                    borderRadius: 16,
                    width: "100%",
                    maxWidth: 560,
                    boxShadow: "0 24px 64px rgba(0,0,0,0.25)",
                    animation: "fadeIn 0.18s ease",
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                    maxHeight: "90vh",
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div
                    style={{
                        padding: "18px 24px",
                        borderBottom: "1px solid #e5e7eb",
                        background: "#f9fafb",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        flexShrink: 0,
                    }}
                >
                    <div>
                        <h3
                            style={{
                                margin: 0,
                                fontSize: 16,
                                fontWeight: 700,
                                color: "#111827",
                            }}
                        >
                            {hasSent
                                ? "📨 Resend Violation Notice"
                                : "📬 Send Violation Notice"}
                        </h3>
                        <p
                            style={{
                                margin: "3px 0 0",
                                fontSize: 12,
                                color: "#6b7280",
                            }}
                        >
                            Preview what the violator will receive
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        disabled={sending}
                        style={{
                            background: "none",
                            border: "none",
                            fontSize: 20,
                            color: "#9ca3af",
                            cursor: sending ? "not-allowed" : "pointer",
                            lineHeight: 1,
                            padding: 4,
                        }}
                    >
                        ✕
                    </button>
                </div>

                {/* Send Via */}
                <div
                    style={{
                        padding: "14px 24px",
                        borderBottom: "1px solid #f1f5f9",
                        flexShrink: 0,
                    }}
                >
                    <label
                        style={{
                            fontSize: 11,
                            fontWeight: 600,
                            color: "#6b7280",
                            textTransform: "uppercase",
                            letterSpacing: ".5px",
                            display: "block",
                            marginBottom: 8,
                        }}
                    >
                        Send Via
                    </label>
                    <div style={{ display: "flex", gap: 8 }}>
                        {sendOptions.map((opt) => (
                            <button
                                key={opt.val}
                                onClick={() =>
                                    !opt.disabled && setSentVia(opt.val)
                                }
                                title={
                                    opt.disabled
                                        ? "No contact info available"
                                        : ""
                                }
                                style={{
                                    flex: 1,
                                    padding: "9px 12px",
                                    borderRadius: 8,
                                    border: `2px solid ${sentVia === opt.val ? "#1d64c8" : "#e5e7eb"}`,
                                    background:
                                        sentVia === opt.val
                                            ? "#eff6ff"
                                            : opt.disabled
                                              ? "#f9fafb"
                                              : "#fff",
                                    color:
                                        sentVia === opt.val
                                            ? "#1d4ed8"
                                            : opt.disabled
                                              ? "#d1d5db"
                                              : "#374151",
                                    fontWeight: 600,
                                    fontSize: 13,
                                    cursor: opt.disabled
                                        ? "not-allowed"
                                        : "pointer",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: 6,
                                    transition: "all .15s",
                                    fontFamily: "Inter, sans-serif",
                                }}
                            >
                                {opt.icon} {opt.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Preview */}
                <div
                    style={{ padding: "16px 24px", overflowY: "auto", flex: 1 }}
                >
                    {hasSent && (
                        <div
                            style={{
                                marginBottom: 12,
                                padding: "9px 14px",
                                borderRadius: 8,
                                background: "#fef9c3",
                                border: "1px solid #fde68a",
                                fontSize: 12,
                                color: "#92400e",
                                display: "flex",
                                gap: 6,
                            }}
                        >
                            <span>⚠️</span>
                            <span>
                                Already sent on{" "}
                                <strong>{formatDate(ticket.sent_date)}</strong>{" "}
                                via {ticket.sent_via}. This will resend it.
                            </span>
                        </div>
                    )}
                    <div
                        style={{
                            border: "1px solid #e5e7eb",
                            borderRadius: 10,
                            overflow: "hidden",
                            fontSize: 13,
                        }}
                    >
                        <div
                            style={{
                                background: "#f3f4f6",
                                padding: "10px 16px",
                                borderBottom: "1px solid #e5e7eb",
                            }}
                        >
                            <div
                                style={{
                                    color: "#6b7280",
                                    fontSize: 12,
                                    marginBottom: 3,
                                }}
                            >
                                <span
                                    style={{
                                        fontWeight: 600,
                                        color: "#374151",
                                    }}
                                >
                                    To:{" "}
                                </span>
                                {recipientDisplay()}
                            </div>
                            <div style={{ color: "#6b7280", fontSize: 12 }}>
                                <span
                                    style={{
                                        fontWeight: 600,
                                        color: "#374151",
                                    }}
                                >
                                    Subject:{" "}
                                </span>
                                Traffic Violation Notice —{" "}
                                {ticket.ticket_number}
                            </div>
                        </div>
                        <div
                            style={{
                                padding: "18px 20px",
                                background: "#fff",
                                lineHeight: 1.75,
                                color: "#374151",
                            }}
                        >
                            <p style={{ margin: "0 0 12px" }}>
                                Dear{" "}
                                <strong style={{ color: "#111827" }}>
                                    {ticket.violator_name}
                                </strong>
                                ,
                            </p>
                            <p style={{ margin: "0 0 12px" }}>
                                You have been issued an electronic traffic
                                violation ticket by the{" "}
                                <strong style={{ color: "#111827" }}>
                                    PNP Traffic Division
                                </strong>
                                .
                            </p>
                            <div
                                style={{
                                    background: "#f8fafc",
                                    border: "1px solid #e2e8f0",
                                    borderLeft: "4px solid #1d64c8",
                                    borderRadius: "0 6px 6px 0",
                                    padding: "14px 16px",
                                    margin: "14px 0",
                                }}
                            >
                                {[
                                    ["Ticket Number", ticket.ticket_number],
                                    [
                                        "Fine Amount",
                                        formatMoney(ticket.fine_amount),
                                    ],
                                    ["Due Date", dueDateFormatted],
                                    [
                                        "Violation",
                                        ticket.violation?.violation_type
                                            ?.name ?? "Traffic Violation",
                                    ],
                                    [
                                        "Location",
                                        ticket.violation?.location ?? "—",
                                    ],
                                ].map(([k, v]) => (
                                    <div
                                        key={k}
                                        style={{
                                            display: "flex",
                                            gap: 8,
                                            padding: "4px 0",
                                            borderBottom: "1px solid #f1f5f9",
                                        }}
                                    >
                                        <span
                                            style={{
                                                width: 130,
                                                fontSize: 12,
                                                fontWeight: 600,
                                                color: "#6b7280",
                                                flexShrink: 0,
                                            }}
                                        >
                                            {k}:
                                        </span>
                                        <span
                                            style={{
                                                color: "#111827",
                                                fontWeight: 500,
                                                fontSize: 13,
                                            }}
                                        >
                                            {v}
                                        </span>
                                    </div>
                                ))}
                            </div>
                            <p style={{ margin: "12px 0" }}>
                                Please settle your fine{" "}
                                <strong style={{ color: "#111827" }}>
                                    on or before {dueDateFormatted}
                                </strong>{" "}
                                to avoid additional penalties.
                            </p>
                            <p
                                style={{
                                    margin: "0 0 12px",
                                    fontSize: 12,
                                    color: "#6b7280",
                                    fontStyle: "italic",
                                }}
                            >
                                If you believe this ticket was issued in error,
                                you may file a dispute at your nearest LGU
                                office.
                            </p>
                            <p style={{ margin: 0 }}>
                                —{" "}
                                <strong style={{ color: "#111827" }}>
                                    PNP Traffic Violog System
                                </strong>
                            </p>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div
                    style={{
                        padding: "14px 24px",
                        borderTop: "1px solid #e5e7eb",
                        display: "flex",
                        gap: 10,
                        background: "#fafafa",
                        flexShrink: 0,
                    }}
                >
                    <button
                        onClick={onClose}
                        disabled={sending}
                        style={{
                            flex: 1,
                            padding: "10px 0",
                            borderRadius: 8,
                            border: "1px solid #e5e7eb",
                            background: "#fff",
                            color: "#374151",
                            fontWeight: 600,
                            fontSize: 14,
                            cursor: sending ? "not-allowed" : "pointer",
                            fontFamily: "Inter, sans-serif",
                            opacity: sending ? 0.6 : 1,
                        }}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => onSubmit(sentVia)}
                        disabled={sending}
                        style={{
                            flex: 2,
                            padding: "10px 0",
                            borderRadius: 8,
                            border: "none",
                            background: sending
                                ? "#93c5fd"
                                : hasSent
                                  ? "#0f766e"
                                  : "#1d64c8",
                            color: "#fff",
                            fontWeight: 600,
                            fontSize: 14,
                            cursor: sending ? "not-allowed" : "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 8,
                            fontFamily: "Inter, sans-serif",
                        }}
                    >
                        {sending
                            ? "⏳ Sending..."
                            : hasSent
                              ? "📨 Confirm Resend"
                              : "📬 Confirm & Send"}
                    </button>
                </div>
            </div>
        </div>
    );
}

// ─── Action Dropdown ──────────────────────────────────────────────────────────
function ActionDropdown({ ticket, role, onStatusClick, onNoticeClick }) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        if (!open) return;
        const handler = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, [open]);

    const hasSent = !!ticket.sent_date;
    const canManage = ["pnp_admin", "lgu_admin"].includes(role);
    const canPayment =
        ["pnp_admin", "lgu_admin"].includes(role) &&
        !["paid", "dismissed"].includes(ticket.status);

    return (
        <div style={{ position: "relative" }} ref={ref}>
            <button
                onClick={() => setOpen((o) => !o)}
                style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 3,
                    padding: "6px 12px",
                    borderRadius: 7,
                    border: "1px solid #e5e7eb",
                    background: open ? "#f3f4f6" : "#fff",
                    color: "#374151",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    fontFamily: "Inter, sans-serif",
                    transition: "background 0.12s ease",
                    whiteSpace: "nowrap",
                    marginRight: "20px",
                }}
            >
                Actions
                <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    style={{
                        transform: open ? "rotate(180deg)" : "rotate(0)",
                        transition: "transform 0.15s ease",
                    }}
                >
                    <polyline points="6 9 12 15 18 9" />
                </svg>
            </button>

            {open && (
                <div
                    style={{
                        position: "fixed",
                        zIndex: 9999,
                        background: "#fff",
                        border: "1px solid #e5e7eb",
                        borderRadius: 10,
                        boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                        minWidth: 180,
                        overflow: "hidden",
                        animation: "fadeDown 0.15s ease",
                    }}
                    ref={(el) => {
                        if (!el || !ref.current) return;
                        const trigger = ref.current.querySelector("button");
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
                    {/* View Details */}
                    <Link
                        href={route("etickets.show", ticket.id)}
                        onClick={() => setOpen(false)}
                        style={ddItem()}
                        onMouseEnter={(e) =>
                            (e.currentTarget.style.background = "#f9fafb")
                        }
                        onMouseLeave={(e) =>
                            (e.currentTarget.style.background = "transparent")
                        }
                    >
                        <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#374151"
                            strokeWidth="2"
                        >
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                        </svg>
                        View Details
                    </Link>

                    {/* Update Status */}
                    {canManage && ticket.status !== "paid" && (
                        <>
                            <div style={{ height: 1, background: "#f3f4f6" }} />
                            <button
                                onClick={() => {
                                    setOpen(false);
                                    onStatusClick(ticket);
                                }}
                                style={{
                                    ...ddItem(),
                                    border: "none",
                                    width: "100%",
                                    cursor: "pointer",
                                    fontFamily: "Inter, sans-serif",
                                }}
                                onMouseEnter={(e) =>
                                    (e.currentTarget.style.background =
                                        "#f9fafb")
                                }
                                onMouseLeave={(e) =>
                                    (e.currentTarget.style.background =
                                        "transparent")
                                }
                            >
                                <svg
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#4338ca"
                                    strokeWidth="2"
                                >
                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                </svg>
                                <span style={{ color: "#4338ca" }}>
                                    Update Status
                                </span>
                            </button>
                        </>
                    )}

                    {/* Send / Resend Notice */}
                    {canManage && (
                        <>
                            <div style={{ height: 1, background: "#f3f4f6" }} />
                            <button
                                onClick={() => {
                                    setOpen(false);
                                    onNoticeClick(ticket);
                                }}
                                style={{
                                    ...ddItem(),
                                    border: "none",
                                    width: "100%",
                                    cursor: "pointer",
                                    fontFamily: "Inter, sans-serif",
                                }}
                                onMouseEnter={(e) =>
                                    (e.currentTarget.style.background =
                                        "#f9fafb")
                                }
                                onMouseLeave={(e) =>
                                    (e.currentTarget.style.background =
                                        "transparent")
                                }
                            >
                                <svg
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#374151"
                                    strokeWidth="2"
                                >
                                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                                    <polyline points="22,6 12,13 2,6" />
                                </svg>
                                {hasSent ? "Resend Notice" : "Send Notice"}
                            </button>
                        </>
                    )}

                    {/* Record Payment */}
                    {canPayment && (
                        <>
                            <div style={{ height: 1, background: "#f3f4f6" }} />
                            <Link
                                href={route("payments.create", {
                                    eticket_id: ticket.id,
                                })}
                                onClick={() => setOpen(false)}
                                style={{ ...ddItem(), color: "#15803d" }}
                                onMouseEnter={(e) =>
                                    (e.currentTarget.style.background =
                                        "#f0fdf4")
                                }
                                onMouseLeave={(e) =>
                                    (e.currentTarget.style.background =
                                        "transparent")
                                }
                            >
                                <svg
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#15803d"
                                    strokeWidth="2"
                                >
                                    <rect
                                        x="1"
                                        y="4"
                                        width="22"
                                        height="16"
                                        rx="2"
                                        ry="2"
                                    />
                                    <line x1="1" y1="10" x2="23" y2="10" />
                                </svg>
                                <span style={{ color: "#15803d" }}>
                                    Record Payment
                                </span>
                            </Link>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

const ddItem = () => ({
    display: "flex",
    alignItems: "center",
    gap: 9,
    padding: "9px 14px",
    fontSize: 13,
    fontWeight: 500,
    color: "#374151",
    textDecoration: "none",
    background: "transparent",
    transition: "background 0.1s ease",
});

// ─── Main Component ───────────────────────────────────────────────────────────
export default function ETicketsIndex({ etickets, statuses = [] }) {
    const { auth } = usePage().props;
    const user = auth.user;
    const role = user?.role;

    const [search, setSearch] = useState(
        new URLSearchParams(window.location.search).get("search") || "",
    );
    const [filterStatus, setFilterStatus] = useState(
        new URLSearchParams(window.location.search).get("status") || "",
    );
    const [dateFrom, setDateFrom] = useState(
        new URLSearchParams(window.location.search).get("date_from") || "",
    );
    const [dateTo, setDateTo] = useState(
        new URLSearchParams(window.location.search).get("date_to") || "",
    );

    const [statusModal, setStatusModal] = useState(null);
    const [noticeModal, setNoticeModal] = useState(null);
    const [sendingId, setSendingId] = useState(null);
    const [flash, setFlash] = useState(null);

    const items = etickets?.data || [];
    const total = etickets?.total || 0;
    const paidCount = items.filter((t) => t.status === "paid").length;
    const overdueCount = items.filter((t) => t.status === "overdue").length;
    const totalAmount = items.reduce(
        (sum, t) => sum + parseFloat(t.fine_amount || 0),
        0,
    );

    const applyFilters = useCallback(
        (overrides = {}) => {
            const params = {
                search,
                status: filterStatus,
                date_from: dateFrom,
                date_to: dateTo,
                ...overrides,
            };
            Object.keys(params).forEach((k) => !params[k] && delete params[k]);
            router.get(route("etickets.index"), params, {
                preserveState: true,
                replace: true,
            });
        },
        [search, filterStatus, dateFrom, dateTo],
    );

    const handleSearchKey = (e) => {
        if (e.key === "Enter") applyFilters();
    };
    const handleStatusFilter = (val) => {
        setFilterStatus(val);
        applyFilters({ status: val });
    };

    const submitStatusUpdate = (newStatus) => {
        router.post(
            route("etickets.updateStatus", statusModal.id),
            { status: newStatus },
            {
                onSuccess: () => {
                    setStatusModal(null);
                    showFlash("success", "Status updated successfully.");
                },
                onError: () => showFlash("error", "Failed to update status."),
            },
        );
    };

    const handleSendNotice = (sentVia) => {
        setSendingId(noticeModal.id);
        router.post(
            route("etickets.resend", noticeModal.id),
            { sent_via: sentVia },
            {
                onSuccess: () => {
                    const wasSent = !!noticeModal.sent_date;
                    setSendingId(null);
                    setNoticeModal(null);
                    showFlash(
                        "success",
                        wasSent
                            ? "Notice resent successfully."
                            : "Notice sent successfully.",
                    );
                },
                onError: () => {
                    setSendingId(null);
                    showFlash("error", "Failed to send notice.");
                },
            },
        );
    };

    const showFlash = (type, msg) => {
        setFlash({ type, msg });
        setTimeout(() => setFlash(null), 3500);
    };

    const clearFilters = () => {
        setSearch("");
        setFilterStatus("");
        setDateFrom("");
        setDateTo("");
        router.get(route("etickets.index"), {}, { replace: true });
    };

    const hasFilters = search || filterStatus || dateFrom || dateTo;
    const formatMoney = (v) =>
        `₱${parseFloat(v || 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;
    const formatDate = (d) =>
        d
            ? new Date(d).toLocaleDateString("en-PH", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
              })
            : "—";
    const isOverdueDate = (due) => due && new Date(due) < new Date();

    return (
        <AuthenticatedLayout title="E-Tickets">
            <Head title="E-Tickets" />

            {/* ── Flash ── */}
            {flash && (
                <div
                    style={{
                        position: "fixed",
                        top: 24,
                        right: 24,
                        zIndex: 9999,
                        padding: "12px 20px",
                        borderRadius: 10,
                        background:
                            flash.type === "success" ? "#15803d" : "#dc2626",
                        color: "#fff",
                        fontWeight: 600,
                        fontSize: 14,
                        boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        animation: "slideIn .25s ease",
                    }}
                >
                    {flash.type === "success" ? "✓" : "✕"} {flash.msg}
                </div>
            )}

            {/* ── Modals ── */}
            {statusModal && (
                <UpdateStatusModal
                    eticket={statusModal}
                    onClose={() => setStatusModal(null)}
                    onSubmit={submitStatusUpdate}
                />
            )}
            {noticeModal && (
                <SendNoticeModal
                    ticket={noticeModal}
                    onClose={() => !sendingId && setNoticeModal(null)}
                    onSubmit={handleSendNotice}
                    sending={sendingId === noticeModal.id}
                />
            )}

            <div style={{ padding: 24, fontFamily: "Inter, sans-serif" }}>
                {/* ── Header ── */}
                <div
                    style={{
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        marginBottom: 24,
                        flexWrap: "wrap",
                        gap: 12,
                    }}
                >
                    <div>
                        <h1
                            style={{
                                fontSize: 24,
                                fontWeight: 700,
                                color: "#111827",
                                margin: 0,
                            }}
                        >
                            E-Tickets
                        </h1>
                        <p
                            style={{
                                fontSize: 14,
                                color: "#6b7280",
                                margin: "4px 0 0",
                            }}
                        >
                            Manage and track all issued electronic tickets
                        </p>
                    </div>
                </div>

                {/* ── Stat Cards ── */}
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns:
                            "repeat(auto-fit, minmax(200px, 1fr))",
                        gap: 16,
                        marginBottom: 24,
                    }}
                >
                    <StatCard
                        label="Total E-Tickets"
                        value={total.toLocaleString()}
                        icon="🎫"
                        color="#1554a0"
                        sub={`Page showing ${items.length}`}
                    />
                    <StatCard
                        label="Paid (this page)"
                        value={paidCount}
                        icon="✅"
                        color="#15803d"
                        sub="Cleared violations"
                    />
                    <StatCard
                        label="Overdue (this page)"
                        value={overdueCount}
                        icon="⚠️"
                        color="#dc2626"
                        sub={
                            overdueCount > 0
                                ? "Action required"
                                : "None overdue"
                        }
                    />
                    <StatCard
                        label="Fine Total (this page)"
                        value={formatMoney(totalAmount)}
                        icon="💰"
                        color="#d97706"
                        sub="Combined fines"
                    />
                </div>

                {/* ── Overdue alert ── */}
                {overdueCount > 0 && (
                    <div
                        style={{
                            background: "#fef2f2",
                            border: "1px solid #fecaca",
                            borderLeft: "4px solid #dc2626",
                            borderRadius: 10,
                            padding: "12px 16px",
                            marginBottom: 20,
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            fontSize: 14,
                            color: "#991b1b",
                            fontWeight: 500,
                        }}
                    >
                        ⚠️ {overdueCount} ticket{overdueCount > 1 ? "s" : ""} on
                        this page {overdueCount > 1 ? "are" : "is"} overdue.
                        Please review and take action.
                    </div>
                )}

                {/* ── Filters ── */}
                <div
                    style={{
                        background: "#fff",
                        border: "1px solid #e5e7eb",
                        borderRadius: 12,
                        padding: 20,
                        marginBottom: 20,
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 12,
                        alignItems: "flex-end",
                    }}
                >
                    <div style={{ flex: "1 1 240px" }}>
                        <label
                            style={{
                                display: "block",
                                fontSize: 12,
                                fontWeight: 600,
                                color: "#374151",
                                marginBottom: 6,
                                textTransform: "uppercase",
                                letterSpacing: ".5px",
                            }}
                        >
                            Search
                        </label>
                        <div style={{ position: "relative" }}>
                            <span
                                style={{
                                    position: "absolute",
                                    left: 10,
                                    top: "50%",
                                    transform: "translateY(-50%)",
                                    color: "#9ca3af",
                                    fontSize: 16,
                                }}
                            >
                                🔍
                            </span>
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={handleSearchKey}
                                placeholder="Ticket #, name, phone..."
                                style={{
                                    width: "100%",
                                    paddingLeft: 34,
                                    paddingRight: 12,
                                    paddingTop: 9,
                                    paddingBottom: 9,
                                    borderRadius: 8,
                                    border: "1px solid #d1d5db",
                                    fontSize: 14,
                                    color: "#111827",
                                    outline: "none",
                                    boxSizing: "border-box",
                                }}
                            />
                        </div>
                    </div>
                    <div style={{ flex: "0 1 180px" }}>
                        <label
                            style={{
                                display: "block",
                                fontSize: 12,
                                fontWeight: 600,
                                color: "#374151",
                                marginBottom: 6,
                                textTransform: "uppercase",
                                letterSpacing: ".5px",
                            }}
                        >
                            Status
                        </label>
                        <select
                            value={filterStatus}
                            onChange={(e) => handleStatusFilter(e.target.value)}
                            style={{
                                width: "100%",
                                padding: "9px 12px",
                                borderRadius: 8,
                                border: "1px solid #d1d5db",
                                fontSize: 14,
                                color: "#111827",
                                background: "#fff",
                                outline: "none",
                            }}
                        >
                            <option value="">All Statuses</option>
                            {Object.entries(STATUS_CONFIG).map(([val, cfg]) => (
                                <option key={val} value={val}>
                                    {cfg.icon} {cfg.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div style={{ flex: "0 1 160px" }}>
                        <label
                            style={{
                                display: "block",
                                fontSize: 12,
                                fontWeight: 600,
                                color: "#374151",
                                marginBottom: 6,
                                textTransform: "uppercase",
                                letterSpacing: ".5px",
                            }}
                        >
                            From
                        </label>
                        <input
                            type="date"
                            value={dateFrom}
                            onChange={(e) => setDateFrom(e.target.value)}
                            style={{
                                width: "100%",
                                padding: "9px 12px",
                                borderRadius: 8,
                                border: "1px solid #d1d5db",
                                fontSize: 14,
                                color: "#111827",
                                outline: "none",
                                boxSizing: "border-box",
                            }}
                        />
                    </div>
                    <div style={{ flex: "0 1 160px" }}>
                        <label
                            style={{
                                display: "block",
                                fontSize: 12,
                                fontWeight: 600,
                                color: "#374151",
                                marginBottom: 6,
                                textTransform: "uppercase",
                                letterSpacing: ".5px",
                            }}
                        >
                            To
                        </label>
                        <input
                            type="date"
                            value={dateTo}
                            onChange={(e) => setDateTo(e.target.value)}
                            style={{
                                width: "100%",
                                padding: "9px 12px",
                                borderRadius: 8,
                                border: "1px solid #d1d5db",
                                fontSize: 14,
                                color: "#111827",
                                outline: "none",
                                boxSizing: "border-box",
                            }}
                        />
                    </div>
                    <div
                        style={{
                            display: "flex",
                            gap: 8,
                            alignItems: "center",
                            paddingTop: 2,
                        }}
                    >
                        <button
                            onClick={() => applyFilters()}
                            style={{
                                padding: "9px 18px",
                                borderRadius: 8,
                                border: "none",
                                background: "#1d64c8",
                                color: "#fff",
                                fontWeight: 600,
                                fontSize: 14,
                                cursor: "pointer",
                                whiteSpace: "nowrap",
                            }}
                        >
                            Search
                        </button>
                        {hasFilters && (
                            <button
                                onClick={clearFilters}
                                style={{
                                    padding: "9px 14px",
                                    borderRadius: 8,
                                    border: "1px solid #e5e7eb",
                                    background: "#fff",
                                    color: "#6b7280",
                                    fontWeight: 600,
                                    fontSize: 14,
                                    cursor: "pointer",
                                    whiteSpace: "nowrap",
                                }}
                            >
                                Clear
                            </button>
                        )}
                    </div>
                </div>

                {/* ── Status Pills ── */}
                <div
                    style={{
                        display: "flex",
                        gap: 8,
                        flexWrap: "wrap",
                        marginBottom: 16,
                    }}
                >
                    <button
                        onClick={() => handleStatusFilter("")}
                        style={{
                            padding: "5px 14px",
                            borderRadius: 20,
                            border: "1.5px solid",
                            borderColor: !filterStatus ? "#1d64c8" : "#e5e7eb",
                            background: !filterStatus ? "#dbeafe" : "#fff",
                            color: !filterStatus ? "#1d4ed8" : "#6b7280",
                            fontWeight: 600,
                            fontSize: 12,
                            cursor: "pointer",
                        }}
                    >
                        All
                    </button>
                    {Object.entries(STATUS_CONFIG).map(([val, cfg]) => (
                        <button
                            key={val}
                            onClick={() => handleStatusFilter(val)}
                            style={{
                                padding: "5px 14px",
                                borderRadius: 20,
                                border: "1.5px solid",
                                borderColor:
                                    filterStatus === val ? cfg.dot : "#e5e7eb",
                                background:
                                    filterStatus === val ? cfg.bg : "#fff",
                                color:
                                    filterStatus === val
                                        ? cfg.color
                                        : "#6b7280",
                                fontWeight: 600,
                                fontSize: 12,
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                gap: 4,
                            }}
                        >
                            {cfg.icon} {cfg.label}
                        </button>
                    ))}
                </div>

                {/* ── Table ── */}
                <div
                    style={{
                        background: "#fff",
                        border: "1px solid #e5e7eb",
                        borderRadius: 12,
                        overflow: "visible",
                    }}
                >
                    {items.length === 0 ? (
                        <div
                            style={{
                                padding: "64px 24px",
                                textAlign: "center",
                                borderRadius: 12,
                            }}
                        >
                            <div style={{ fontSize: 48, marginBottom: 12 }}>
                                🎫
                            </div>
                            <div
                                style={{
                                    fontSize: 18,
                                    fontWeight: 600,
                                    color: "#374151",
                                    marginBottom: 6,
                                }}
                            >
                                No e-tickets found
                            </div>
                            <div style={{ fontSize: 14, color: "#9ca3af" }}>
                                {hasFilters
                                    ? "Try adjusting your filters or search query."
                                    : "E-tickets will appear here once violations are processed."}
                            </div>
                            {hasFilters && (
                                <button
                                    onClick={clearFilters}
                                    style={{
                                        marginTop: 16,
                                        padding: "8px 20px",
                                        borderRadius: 8,
                                        border: "1px solid #e5e7eb",
                                        background: "#fff",
                                        color: "#374151",
                                        fontWeight: 600,
                                        fontSize: 14,
                                        cursor: "pointer",
                                    }}
                                >
                                    Clear Filters
                                </button>
                            )}
                        </div>
                    ) : (
                        <div style={{ overflowX: "auto", borderRadius: 12 }}>
                            <table
                                style={{
                                    width: "100%",
                                    borderCollapse: "collapse",
                                    fontSize: 14,
                                }}
                            >
                                <thead>
                                    <tr
                                        style={{
                                            borderBottom: "2px solid #f1f5f9",
                                            background: "#f9fafb",
                                        }}
                                    >
                                        {[
                                            "Ticket #",
                                            "Violator",
                                            "Contact",
                                            "Fine Amount",
                                            "Due Date",
                                            "Status",
                                            "Sent Via",
                                            "Issued",
                                            "",
                                        ].map((h, i) => (
                                            <th
                                                key={i}
                                                style={{
                                                    padding: "12px 16px",
                                                    textAlign:
                                                        h === ""
                                                            ? "right"
                                                            : "left",
                                                    fontSize: 11,
                                                    fontWeight: 700,
                                                    color: "#6b7280",
                                                    textTransform: "uppercase",
                                                    letterSpacing: ".6px",
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.map((ticket, i) => {
                                        const overdue = isOverdueDate(
                                            ticket.due_date,
                                        );
                                        return (
                                            <tr
                                                key={ticket.id}
                                                style={{
                                                    borderBottom:
                                                        i < items.length - 1
                                                            ? "1px solid #f1f5f9"
                                                            : "none",
                                                    background:
                                                        ticket.status ===
                                                        "overdue"
                                                            ? "#fffbfb"
                                                            : i % 2 === 1
                                                              ? "#fafafa"
                                                              : "#fff",
                                                    transition:
                                                        "background .15s",
                                                }}
                                                onMouseEnter={(e) =>
                                                    (e.currentTarget.style.background =
                                                        "#f0f7ff")
                                                }
                                                onMouseLeave={(e) =>
                                                    (e.currentTarget.style.background =
                                                        ticket.status ===
                                                        "overdue"
                                                            ? "#fffbfb"
                                                            : i % 2 === 1
                                                              ? "#fafafa"
                                                              : "#fff")
                                                }
                                            >
                                                <td
                                                    style={{
                                                        padding: "14px 16px",
                                                        whiteSpace: "nowrap",
                                                    }}
                                                >
                                                    <Link
                                                        href={route(
                                                            "etickets.show",
                                                            ticket.id,
                                                        )}
                                                        style={{
                                                            color: "#1d64c8",
                                                            fontWeight: 700,
                                                            textDecoration:
                                                                "none",
                                                            fontFamily:
                                                                "monospace",
                                                            fontSize: 13,
                                                        }}
                                                    >
                                                        {ticket.ticket_number ||
                                                            `#${ticket.id}`}
                                                    </Link>
                                                </td>
                                                <td
                                                    style={{
                                                        padding: "14px 16px",
                                                    }}
                                                >
                                                    <div
                                                        style={{
                                                            fontWeight: 600,
                                                            color: "#111827",
                                                        }}
                                                    >
                                                        {ticket.violator_name ||
                                                            ticket.violation
                                                                ?.violator_name ||
                                                            "—"}
                                                    </div>
                                                    {ticket.violation
                                                        ?.violation_type
                                                        ?.name && (
                                                        <div
                                                            style={{
                                                                fontSize: 12,
                                                                color: "#9ca3af",
                                                                marginTop: 2,
                                                            }}
                                                        >
                                                            {
                                                                ticket.violation
                                                                    .violation_type
                                                                    .name
                                                            }
                                                        </div>
                                                    )}
                                                    {ticket.violation
                                                        ?.officer && (
                                                        <div
                                                            style={{
                                                                fontSize: 11,
                                                                color: "#6b7280",
                                                                marginTop: 2,
                                                            }}
                                                        >
                                                            👮{" "}
                                                            {
                                                                ticket.violation
                                                                    .officer
                                                                    .first_name
                                                            }{" "}
                                                            {
                                                                ticket.violation
                                                                    .officer
                                                                    .last_name
                                                            }
                                                        </div>
                                                    )}
                                                </td>
                                                <td
                                                    style={{
                                                        padding: "14px 16px",
                                                        color: "#374151",
                                                        whiteSpace: "nowrap",
                                                    }}
                                                >
                                                    {ticket.violator_phone ||
                                                        ticket.violator_email ||
                                                        "—"}
                                                </td>
                                                <td
                                                    style={{
                                                        padding: "14px 16px",
                                                        fontWeight: 700,
                                                        whiteSpace: "nowrap",
                                                        color:
                                                            ticket.status ===
                                                            "paid"
                                                                ? "#15803d"
                                                                : "#111827",
                                                    }}
                                                >
                                                    {formatMoney(
                                                        ticket.fine_amount,
                                                    )}
                                                </td>
                                                <td
                                                    style={{
                                                        padding: "14px 16px",
                                                        whiteSpace: "nowrap",
                                                        color:
                                                            overdue &&
                                                            ticket.status !==
                                                                "paid"
                                                                ? "#dc2626"
                                                                : "#374151",
                                                        fontWeight:
                                                            overdue &&
                                                            ticket.status !==
                                                                "paid"
                                                                ? 600
                                                                : 400,
                                                    }}
                                                >
                                                    {formatDate(
                                                        ticket.due_date,
                                                    )}
                                                    {overdue &&
                                                        ticket.status !==
                                                            "paid" && (
                                                            <span
                                                                style={{
                                                                    display:
                                                                        "block",
                                                                    fontSize: 11,
                                                                    color: "#dc2626",
                                                                }}
                                                            >
                                                                OVERDUE
                                                            </span>
                                                        )}
                                                </td>
                                                <td
                                                    style={{
                                                        padding: "14px 16px",
                                                        whiteSpace: "nowrap",
                                                    }}
                                                >
                                                    <StatusBadge
                                                        status={ticket.status}
                                                    />
                                                </td>
                                                <td
                                                    style={{
                                                        padding: "14px 16px",
                                                        color: "#6b7280",
                                                        fontSize: 13,
                                                        textTransform:
                                                            "capitalize",
                                                    }}
                                                >
                                                    {ticket.sent_via || "—"}
                                                    {ticket.sent_date && (
                                                        <div
                                                            style={{
                                                                fontSize: 11,
                                                                color: "#9ca3af",
                                                            }}
                                                        >
                                                            {formatDate(
                                                                ticket.sent_date,
                                                            )}
                                                        </div>
                                                    )}
                                                </td>
                                                <td
                                                    style={{
                                                        padding: "14px 16px",
                                                        color: "#6b7280",
                                                        fontSize: 13,
                                                        whiteSpace: "nowrap",
                                                    }}
                                                >
                                                    {formatDate(
                                                        ticket.created_at,
                                                    )}
                                                </td>
                                                <td
                                                    style={{
                                                        padding: "14px 16px",
                                                        textAlign: "right",
                                                    }}
                                                >
                                                    <ActionDropdown
                                                        ticket={ticket}
                                                        role={role}
                                                        onStatusClick={
                                                            setStatusModal
                                                        }
                                                        onNoticeClick={
                                                            setNoticeModal
                                                        }
                                                    />
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* ── Pagination ── */}
                {etickets?.links && etickets.links.length > 3 && (
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginTop: 20,
                            flexWrap: "wrap",
                            gap: 12,
                        }}
                    >
                        <div style={{ fontSize: 13, color: "#6b7280" }}>
                            Showing{" "}
                            <strong style={{ color: "#111827" }}>
                                {etickets.from}–{etickets.to}
                            </strong>{" "}
                            of{" "}
                            <strong style={{ color: "#111827" }}>
                                {etickets.total}
                            </strong>{" "}
                            e-tickets
                        </div>
                        <div style={{ display: "flex", gap: 4 }}>
                            {etickets.links.map((link, i) => (
                                <button
                                    key={i}
                                    disabled={!link.url || link.active}
                                    onClick={() =>
                                        link.url && router.get(link.url)
                                    }
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                    style={{
                                        padding: "6px 12px",
                                        borderRadius: 6,
                                        border: "1px solid",
                                        borderColor: link.active
                                            ? "#1d64c8"
                                            : "#e5e7eb",
                                        background: link.active
                                            ? "#1d64c8"
                                            : "#fff",
                                        color: link.active
                                            ? "#fff"
                                            : !link.url
                                              ? "#d1d5db"
                                              : "#374151",
                                        fontSize: 13,
                                        fontWeight: link.active ? 700 : 500,
                                        cursor: link.url
                                            ? "pointer"
                                            : "default",
                                        minWidth: 36,
                                        textAlign: "center",
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
                @keyframes slideIn  { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
                @keyframes fadeIn   { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
                @keyframes fadeDown { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }
            `}</style>
        </AuthenticatedLayout>
    );
}
