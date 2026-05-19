import { Head, Link, router, usePage } from "@inertiajs/react";
import { useState } from "react";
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

// ─── Info Row ─────────────────────────────────────────────────────────────────
function InfoRow({ label, value, highlight }) {
    return (
        <div
            style={{
                display: "flex",
                padding: "11px 16px",
                borderBottom: "1px solid #f1f5f9",
                background: highlight ? "#fffbeb" : "transparent",
            }}
        >
            <div
                style={{
                    width: 180,
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#9ca3af",
                    textTransform: "uppercase",
                    letterSpacing: ".5px",
                    flexShrink: 0,
                    paddingTop: 1,
                }}
            >
                {label}
            </div>
            <div
                style={{
                    fontSize: 14,
                    color: "#111827",
                    flex: 1,
                    wordBreak: "break-word",
                }}
            >
                {value || "—"}
            </div>
        </div>
    );
}

// ─── Section Card ─────────────────────────────────────────────────────────────
function SectionCard({ icon, title, children }) {
    return (
        <div
            style={{
                background: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: 12,
                overflow: "hidden",
                boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
            }}
        >
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "14px 16px",
                    borderBottom: "1px solid #f1f5f9",
                    background: "#fafafa",
                }}
            >
                <span style={{ fontSize: 18 }}>{icon}</span>
                <h3
                    style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: "#111827",
                        margin: 0,
                    }}
                >
                    {title}
                </h3>
            </div>
            <div>{children}</div>
        </div>
    );
}

// ─── Summary Card Helper ──────────────────────────────────────────────────────
function SummaryCard({ bg, border, color, children }) {
    return (
        <div
            style={{
                background: bg,
                border: `1px solid ${border}`,
                borderRadius: 12,
                padding: "16px 20px",
                color,
            }}
        >
            {children}
        </div>
    );
}

// ─── Status Update Modal ──────────────────────────────────────────────────────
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
                zIndex: 1000,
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
                    animation: "fadeIn 0.18s ease",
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
function SendNoticeModal({ eticket, onClose, onSubmit, sending }) {
    const [sentVia, setSentVia] = useState(
        eticket.violator_email
            ? "email"
            : eticket.violator_phone
              ? "sms"
              : "manual",
    );

    const hasSent = !!eticket.sent_date;

    const dueDateFormatted = eticket.due_date
        ? new Date(eticket.due_date).toLocaleDateString("en-PH", {
              month: "long",
              day: "numeric",
              year: "numeric",
          })
        : "—";

    const sendOptions = [
        {
            val: "email",
            icon: "✉️",
            label: "Email",
            disabled: !eticket.violator_email,
        },
        {
            val: "sms",
            icon: "📱",
            label: "SMS",
            disabled: !eticket.violator_phone,
        },
        { val: "manual", icon: "📄", label: "Manual", disabled: false },
    ];

    const recipientDisplay = () => {
        if (sentVia === "email")
            return (
                eticket.violator_email || (
                    <span style={{ color: "#dc2626" }}>No email on file</span>
                )
            );
        if (sentVia === "sms")
            return (
                eticket.violator_phone || (
                    <span style={{ color: "#dc2626" }}>No phone on file</span>
                )
            );
        return (
            <span style={{ color: "#6b7280", fontStyle: "italic" }}>
                Manual delivery — no digital send
            </span>
        );
    };

    return (
        <div
            style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0,0,0,0.55)",
                zIndex: 1000,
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
                            Preview what the violator will receive before
                            sending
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
                            marginTop: -2,
                        }}
                    >
                        ✕
                    </button>
                </div>

                {/* Send Via Selector */}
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
                    {/* Already sent warning */}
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
                                alignItems: "flex-start",
                            }}
                        >
                            <span style={{ flexShrink: 0 }}>⚠️</span>
                            <span>
                                A notice was already sent on{" "}
                                <strong>{formatDate(eticket.sent_date)}</strong>{" "}
                                via {eticket.sent_via}. This will resend it.
                            </span>
                        </div>
                    )}

                    {/* Email/message preview card */}
                    <div
                        style={{
                            border: "1px solid #e5e7eb",
                            borderRadius: 10,
                            overflow: "hidden",
                            fontSize: 13,
                        }}
                    >
                        {/* "Chrome" bar */}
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
                                {eticket.ticket_number}
                            </div>
                        </div>

                        {/* Body */}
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
                                    {eticket.violator_name}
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

                            {/* Ticket details box */}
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
                                    ["Ticket Number", eticket.ticket_number],
                                    [
                                        "Fine Amount",
                                        formatMoney(eticket.fine_amount),
                                    ],
                                    ["Due Date", dueDateFormatted],
                                    [
                                        "Violation",
                                        eticket.violation?.violation_type
                                            ?.name ?? "Traffic Violation",
                                    ],
                                    [
                                        "Location",
                                        eticket.violation?.location ?? "—",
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
                            <p
                                style={{
                                    margin: 0,
                                    fontSize: 13,
                                    color: "#374151",
                                }}
                            >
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
                            transition: "background .15s",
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

// ─── Main Component ───────────────────────────────────────────────────────────
export default function Show({ eticket }) {
    const { auth } = usePage().props;
    const role = auth?.user?.role;

    const [statusModal, setStatusModal] = useState(false);
    const [noticeModal, setNoticeModal] = useState(false);
    const [sending, setSending] = useState(false);
    const [flash, setFlash] = useState(null);

    const cfg = STATUS_CONFIG[eticket.status] || STATUS_CONFIG.issued;
    const isOverdue =
        eticket.due_date &&
        new Date(eticket.due_date) < new Date() &&
        eticket.status !== "paid";
    const canManage = ["pnp_admin", "lgu_admin"].includes(role);
    const hasSent = !!eticket.sent_date;

    const showFlash = (type, msg) => {
        setFlash({ type, msg });
        setTimeout(() => setFlash(null), 3500);
    };

    const handleStatusUpdate = (newStatus) => {
        router.post(
            route("etickets.updateStatus", eticket.id),
            { status: newStatus },
            {
                onSuccess: () => {
                    setStatusModal(false);
                    showFlash("success", "Status updated successfully.");
                },
                onError: () => showFlash("error", "Failed to update status."),
            },
        );
    };

    const handleSendNotice = (sentVia) => {
        setSending(true);
        router.post(
            route("etickets.resend", eticket.id),
            { sent_via: sentVia },
            {
                onSuccess: () => {
                    setSending(false);
                    setNoticeModal(false);
                    showFlash(
                        "success",
                        hasSent
                            ? "Notice resent successfully."
                            : "Notice sent successfully.",
                    );
                },
                onError: () => {
                    setSending(false);
                    showFlash("error", "Failed to send notice.");
                },
            },
        );
    };

    return (
        <AuthenticatedLayout title="E-Ticket Details">
            <Head title={`E-Ticket ${eticket.ticket_number}`} />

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

            {/* ── Status Update Modal ── */}
            {statusModal && (
                <UpdateStatusModal
                    eticket={eticket}
                    onClose={() => setStatusModal(false)}
                    onSubmit={handleStatusUpdate}
                />
            )}

            {/* ── Send Notice Modal ── */}
            {noticeModal && (
                <SendNoticeModal
                    eticket={eticket}
                    onClose={() => setNoticeModal(false)}
                    onSubmit={handleSendNotice}
                    sending={sending}
                />
            )}

            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 20,
                    fontFamily: "Inter, sans-serif",
                }}
            >
                {/* ── Header ── */}
                <div
                    style={{
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: 12,
                    }}
                >
                    <div>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 10,
                                flexWrap: "wrap",
                            }}
                        >
                            <h2
                                style={{
                                    fontSize: 20,
                                    fontWeight: 700,
                                    color: "#111827",
                                    margin: 0,
                                    fontFamily: "monospace",
                                }}
                            >
                                {eticket.ticket_number}
                            </h2>
                            <span
                                style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 5,
                                    padding: "3px 12px",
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
                                {cfg.icon} {cfg.label}
                            </span>
                            {isOverdue && (
                                <span
                                    style={{
                                        padding: "3px 10px",
                                        borderRadius: 20,
                                        fontSize: 12,
                                        fontWeight: 700,
                                        background: "#fee2e2",
                                        color: "#dc2626",
                                    }}
                                >
                                    ⚠️ OVERDUE
                                </span>
                            )}
                        </div>
                        <p
                            style={{
                                fontSize: 13,
                                color: "#6b7280",
                                marginTop: 4,
                            }}
                        >
                            Issued on {formatDate(eticket.created_at)}
                        </p>
                    </div>

                    {/* Action Buttons */}
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <Link href="/etickets" style={btn.back}>
                            ← Back
                        </Link>

                        {canManage && eticket.status !== "paid" && (
                            <button
                                onClick={() => setStatusModal(true)}
                                style={btn.edit}
                            >
                                ✏️ Update Status
                            </button>
                        )}

                        {canManage && (
                            <button
                                onClick={() => setNoticeModal(true)}
                                style={{
                                    ...btn.send,
                                    background: hasSent ? "#0f766e" : "#1d64c8",
                                }}
                            >
                                {hasSent
                                    ? "📨 Resend Notice"
                                    : "📬 Send Notice"}
                            </button>
                        )}
                    </div>
                </div>

                {/* ── Summary Cards ── */}
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns:
                            "repeat(auto-fit, minmax(180px, 1fr))",
                        gap: 12,
                    }}
                >
                    <SummaryCard bg="#f0fdf4" border="#bbf7d0" color="#166534">
                        <div
                            style={{
                                fontSize: 11,
                                fontWeight: 600,
                                textTransform: "uppercase",
                                letterSpacing: ".5px",
                                marginBottom: 4,
                            }}
                        >
                            Fine Amount
                        </div>
                        <div style={{ fontSize: 24, fontWeight: 700 }}>
                            {formatMoney(eticket.fine_amount)}
                        </div>
                        <div
                            style={{ fontSize: 12, marginTop: 2, opacity: 0.8 }}
                        >
                            {eticket.status === "paid" ? "✅ Paid" : "Unpaid"}
                        </div>
                    </SummaryCard>

                    <SummaryCard
                        bg={isOverdue ? "#fef2f2" : "#eff6ff"}
                        border={isOverdue ? "#fecaca" : "#bfdbfe"}
                        color={isOverdue ? "#991b1b" : "#1e40af"}
                    >
                        <div
                            style={{
                                fontSize: 11,
                                fontWeight: 600,
                                textTransform: "uppercase",
                                letterSpacing: ".5px",
                                marginBottom: 4,
                            }}
                        >
                            Due Date
                        </div>
                        <div style={{ fontSize: 20, fontWeight: 700 }}>
                            {formatDate(eticket.due_date)}
                        </div>
                        <div
                            style={{ fontSize: 12, marginTop: 2, opacity: 0.8 }}
                        >
                            {isOverdue
                                ? "⚠️ Past due date"
                                : eticket.status === "paid"
                                  ? "✅ Settled"
                                  : "Pending"}
                        </div>
                    </SummaryCard>

                    <SummaryCard bg="#f5f3ff" border="#ddd6fe" color="#4c1d95">
                        <div
                            style={{
                                fontSize: 11,
                                fontWeight: 600,
                                textTransform: "uppercase",
                                letterSpacing: ".5px",
                                marginBottom: 4,
                            }}
                        >
                            Sent Via
                        </div>
                        <div
                            style={{
                                fontSize: 20,
                                fontWeight: 700,
                                textTransform: "capitalize",
                            }}
                        >
                            {eticket.sent_via || "Not sent"}
                        </div>
                        <div
                            style={{ fontSize: 12, marginTop: 2, opacity: 0.8 }}
                        >
                            {eticket.sent_date
                                ? `Sent ${formatDate(eticket.sent_date)}`
                                : "Not yet sent"}
                        </div>
                    </SummaryCard>

                    {eticket.paid_date && (
                        <SummaryCard
                            bg="#dcfce7"
                            border="#bbf7d0"
                            color="#166534"
                        >
                            <div
                                style={{
                                    fontSize: 11,
                                    fontWeight: 600,
                                    textTransform: "uppercase",
                                    letterSpacing: ".5px",
                                    marginBottom: 4,
                                }}
                            >
                                Paid Date
                            </div>
                            <div style={{ fontSize: 20, fontWeight: 700 }}>
                                {formatDate(eticket.paid_date)}
                            </div>
                            <div
                                style={{
                                    fontSize: 12,
                                    marginTop: 2,
                                    opacity: 0.8,
                                }}
                            >
                                Ref: {eticket.payment_reference || "—"}
                            </div>
                        </SummaryCard>
                    )}
                </div>

                {/* ── Detail Grid ── */}
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns:
                            "repeat(auto-fit, minmax(340px, 1fr))",
                        gap: 16,
                    }}
                >
                    {/* Violator Info */}
                    <SectionCard icon="👤" title="Violator Information">
                        <InfoRow
                            label="Full Name"
                            value={eticket.violator_name}
                        />
                        <InfoRow label="Email" value={eticket.violator_email} />
                        <InfoRow label="Phone" value={eticket.violator_phone} />
                    </SectionCard>

                    {/* Ticket Info */}
                    <SectionCard icon="🎫" title="Ticket Information">
                        <InfoRow
                            label="Ticket #"
                            value={eticket.ticket_number}
                        />
                        <InfoRow
                            label="Status"
                            value={`${cfg.icon} ${cfg.label}`}
                        />
                        <InfoRow
                            label="Fine"
                            value={formatMoney(eticket.fine_amount)}
                        />
                        <InfoRow
                            label="Due Date"
                            value={formatDate(eticket.due_date)}
                            highlight={isOverdue}
                        />
                        <InfoRow
                            label="Issued"
                            value={formatDate(eticket.created_at)}
                        />
                        <InfoRow label="Sent Via" value={eticket.sent_via} />
                        <InfoRow
                            label="Sent Date"
                            value={formatDate(eticket.sent_date)}
                        />
                        {eticket.paid_date && (
                            <InfoRow
                                label="Paid Date"
                                value={formatDate(eticket.paid_date)}
                            />
                        )}
                        {eticket.payment_reference && (
                            <InfoRow
                                label="Payment Ref"
                                value={eticket.payment_reference}
                            />
                        )}
                    </SectionCard>
                </div>

                {/* ── Linked Violation ── */}
                {eticket.violation && (
                    <SectionCard icon="📋" title="Linked Violation">
                        <InfoRow
                            label="Violator"
                            value={eticket.violation.violator_name}
                        />
                        <InfoRow
                            label="Vehicle"
                            value={`${eticket.violation.vehicle_type} — ${eticket.violation.vehicle_plate || "No plate"}`}
                        />
                        <InfoRow
                            label="Violation"
                            value={eticket.violation.violation_type?.name}
                        />
                        <InfoRow
                            label="Date"
                            value={formatDate(eticket.violation.violation_date)}
                        />
                        <InfoRow
                            label="Location"
                            value={eticket.violation.location}
                        />
                        <InfoRow
                            label="Issued By"
                            value={
                                eticket.violation.officer
                                    ? `${eticket.violation.officer.first_name} ${eticket.violation.officer.last_name}`
                                    : null
                            }
                        />
                        <InfoRow
                            label="Badge #"
                            value={eticket.violation.officer?.badge_number}
                        />
                        <InfoRow
                            label="Department"
                            value={eticket.violation.officer?.department}
                        />
                        <div style={{ padding: "12px 16px" }}>
                            <Link
                                href={`/violations/${eticket.violation.id}`}
                                style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 6,
                                    padding: "7px 16px",
                                    borderRadius: 8,
                                    border: "1px solid #bfdbfe",
                                    background: "#eff6ff",
                                    color: "#1d64c8",
                                    fontSize: 13,
                                    fontWeight: 600,
                                    textDecoration: "none",
                                }}
                            >
                                View Violation →
                            </Link>
                        </div>
                    </SectionCard>
                )}

                {/* ── Payment Records ── */}
                {eticket.payments && eticket.payments.length > 0 && (
                    <SectionCard
                        icon="💰"
                        title={`Payment Records (${eticket.payments.length})`}
                    >
                        <div style={{ overflowX: "auto" }}>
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
                                            background: "#f9fafb",
                                            borderBottom: "1px solid #e5e7eb",
                                        }}
                                    >
                                        {[
                                            "Date",
                                            "Amount",
                                            "Method",
                                            "Reference",
                                            "Notes",
                                        ].map((h) => (
                                            <th
                                                key={h}
                                                style={{
                                                    padding: "10px 16px",
                                                    textAlign: "left",
                                                    fontSize: 11,
                                                    fontWeight: 700,
                                                    color: "#6b7280",
                                                    textTransform: "uppercase",
                                                    letterSpacing: ".5px",
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {eticket.payments.map((payment, i) => (
                                        <tr
                                            key={payment.id}
                                            style={{
                                                borderBottom:
                                                    i <
                                                    eticket.payments.length - 1
                                                        ? "1px solid #f1f5f9"
                                                        : "none",
                                                background:
                                                    i % 2 === 0
                                                        ? "#fff"
                                                        : "#fafafa",
                                            }}
                                        >
                                            <td
                                                style={{
                                                    padding: "12px 16px",
                                                    whiteSpace: "nowrap",
                                                    color: "#374151",
                                                }}
                                            >
                                                {formatDate(
                                                    payment.payment_date,
                                                )}
                                            </td>
                                            <td
                                                style={{
                                                    padding: "12px 16px",
                                                    fontWeight: 700,
                                                    color: "#15803d",
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                {formatMoney(
                                                    payment.amount_paid,
                                                )}
                                            </td>
                                            <td
                                                style={{
                                                    padding: "12px 16px",
                                                    color: "#374151",
                                                    textTransform: "capitalize",
                                                }}
                                            >
                                                {payment.payment_method}
                                            </td>
                                            <td
                                                style={{
                                                    padding: "12px 16px",
                                                    color: "#6b7280",
                                                    fontFamily: "monospace",
                                                    fontSize: 12,
                                                }}
                                            >
                                                {payment.reference_number ||
                                                    "—"}
                                            </td>
                                            <td
                                                style={{
                                                    padding: "12px 16px",
                                                    color: "#6b7280",
                                                    fontSize: 13,
                                                }}
                                            >
                                                {payment.notes || "—"}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "flex-end",
                                padding: "12px 16px",
                                borderTop: "2px solid #f1f5f9",
                                gap: 12,
                                alignItems: "center",
                            }}
                        >
                            <span style={{ fontSize: 13, color: "#6b7280" }}>
                                Total Paid:
                            </span>
                            <span
                                style={{
                                    fontSize: 16,
                                    fontWeight: 700,
                                    color: "#15803d",
                                }}
                            >
                                {formatMoney(
                                    eticket.payments.reduce(
                                        (s, p) =>
                                            s + parseFloat(p.amount_paid || 0),
                                        0,
                                    ),
                                )}
                            </span>
                        </div>
                    </SectionCard>
                )}
            </div>

            <style>{`
                @keyframes slideIn {
                    from { opacity: 0; transform: translateX(20px); }
                    to   { opacity: 1; transform: translateX(0); }
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(-8px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </AuthenticatedLayout>
    );
}

// ─── Button Styles ────────────────────────────────────────────────────────────
const btn = {
    back: {
        padding: "8px 16px",
        borderRadius: 8,
        border: "1px solid #e5e7eb",
        background: "#fff",
        color: "#374151",
        fontSize: 13,
        fontWeight: 500,
        textDecoration: "none",
        display: "inline-flex",
        alignItems: "center",
        fontFamily: "Inter, sans-serif",
    },
    edit: {
        padding: "8px 16px",
        borderRadius: 8,
        border: "1px solid #c7d2fe",
        background: "#eef2ff",
        color: "#4338ca",
        fontSize: 13,
        fontWeight: 600,
        cursor: "pointer",
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontFamily: "Inter, sans-serif",
    },
    send: {
        padding: "8px 16px",
        borderRadius: 8,
        border: "none",
        color: "#fff",
        fontSize: 13,
        fontWeight: 600,
        cursor: "pointer",
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontFamily: "Inter, sans-serif",
        transition: "background .15s",
    },
};
