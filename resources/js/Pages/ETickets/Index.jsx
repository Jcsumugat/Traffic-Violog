import { useState, useCallback } from "react";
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
                                }}
                            >
                                <span>{cfg.icon}</span>
                                {cfg.label}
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
                        }}
                    >
                        Save Status
                    </button>
                </div>
            </div>
        </div>
    );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function ETicketsIndex({ etickets, statuses = [] }) {
    const { auth } = usePage().props;
    const user = auth.user;
    const role = user?.role;

    // ── Filters state
    const [search, setSearch] = useState(
        new URLSearchParams(window.location.search).get("search") || ""
    );
    const [filterStatus, setFilterStatus] = useState(
        new URLSearchParams(window.location.search).get("status") || ""
    );
    const [dateFrom, setDateFrom] = useState(
        new URLSearchParams(window.location.search).get("date_from") || ""
    );
    const [dateTo, setDateTo] = useState(
        new URLSearchParams(window.location.search).get("date_to") || ""
    );

    // ── Modal state
    const [statusModal, setStatusModal] = useState(null); // eticket object
    const [resendingId, setResendingId] = useState(null);
    const [flash, setFlash] = useState(null);

    // ── Stats derived from current page data
    const items = etickets?.data || [];
    const total = etickets?.total || 0;
    const paidCount = items.filter((t) => t.status === "paid").length;
    const overdueCount = items.filter((t) => t.status === "overdue").length;
    const totalAmount = items.reduce(
        (sum, t) => sum + parseFloat(t.fine_amount || 0),
        0
    );

    // ── Helpers
    const applyFilters = useCallback(
        (overrides = {}) => {
            const params = {
                search,
                status: filterStatus,
                date_from: dateFrom,
                date_to: dateTo,
                ...overrides,
            };
            // Remove empty
            Object.keys(params).forEach((k) => !params[k] && delete params[k]);
            router.get(route("etickets.index"), params, {
                preserveState: true,
                replace: true,
            });
        },
        [search, filterStatus, dateFrom, dateTo]
    );

    const handleSearchKey = (e) => {
        if (e.key === "Enter") applyFilters();
    };

    const handleStatusFilter = (val) => {
        setFilterStatus(val);
        applyFilters({ status: val });
    };

    const handleUpdateStatus = (eticket) => {
        setStatusModal(eticket);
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
            }
        );
    };

    const handleResend = (eticket) => {
        setResendingId(eticket.id);
        router.post(
            route("etickets.resend", eticket.id),
            {},
            {
                onSuccess: () => {
                    setResendingId(null);
                    showFlash("success", "E-ticket resent successfully.");
                },
                onError: () => {
                    setResendingId(null);
                    showFlash("error", "Failed to resend e-ticket.");
                },
            }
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
        `₱${parseFloat(v || 0).toLocaleString("en-PH", {
            minimumFractionDigits: 2,
        })}`;

    const formatDate = (d) => {
        if (!d) return "—";
        return new Date(d).toLocaleDateString("en-PH", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
    };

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

            {/* ── Status Update Modal ── */}
            {statusModal && (
                <UpdateStatusModal
                    eticket={statusModal}
                    onClose={() => setStatusModal(null)}
                    onSubmit={submitStatusUpdate}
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
                        ⚠️ {overdueCount} ticket
                        {overdueCount > 1 ? "s" : ""} on this page{" "}
                        {overdueCount > 1 ? "are" : "is"} overdue. Please
                        review and take action.
                    </div>
                )}

                {/* ── Filter / Search Bar ── */}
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
                    {/* Search */}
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

                    {/* Status filter */}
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

                    {/* Date from */}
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

                    {/* Date to */}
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

                    {/* Buttons */}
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

                {/* ── Status Filter Pills ── */}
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

                {/* ── Table Card ── */}
                <div
                    style={{
                        background: "#fff",
                        border: "1px solid #e5e7eb",
                        borderRadius: 12,
                        overflow: "hidden",
                    }}
                >
                    {items.length === 0 ? (
                        /* Empty state */
                        <div
                            style={{
                                padding: "64px 24px",
                                textAlign: "center",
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
                                            borderBottom: "2px solid #f1f5f9",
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
                                            "Actions",
                                        ].map((h) => (
                                            <th
                                                key={h}
                                                style={{
                                                    padding: "12px 16px",
                                                    textAlign: "left",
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
                                            ticket.due_date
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
                                                {/* Ticket # */}
                                                <td
                                                    style={{
                                                        padding: "14px 16px",
                                                        whiteSpace: "nowrap",
                                                    }}
                                                >
                                                    <Link
                                                        href={route(
                                                            "etickets.show",
                                                            ticket.id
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

                                                {/* Violator */}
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
                                                </td>

                                                {/* Contact */}
                                                <td
                                                    style={{
                                                        padding: "14px 16px",
                                                        color: "#374151",
                                                        whiteSpace: "nowrap",
                                                    }}
                                                >
                                                    {ticket.violator_phone ||
                                                        "—"}
                                                </td>

                                                {/* Fine */}
                                                <td
                                                    style={{
                                                        padding: "14px 16px",
                                                        fontWeight: 700,
                                                        color:
                                                            ticket.status ===
                                                            "paid"
                                                                ? "#15803d"
                                                                : "#111827",
                                                        whiteSpace: "nowrap",
                                                    }}
                                                >
                                                    {formatMoney(
                                                        ticket.fine_amount
                                                    )}
                                                </td>

                                                {/* Due Date */}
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
                                                        ticket.due_date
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

                                                {/* Status */}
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

                                                {/* Sent Via */}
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
                                                                ticket.sent_date
                                                            )}
                                                        </div>
                                                    )}
                                                </td>

                                                {/* Issued Date */}
                                                <td
                                                    style={{
                                                        padding: "14px 16px",
                                                        color: "#6b7280",
                                                        fontSize: 13,
                                                        whiteSpace: "nowrap",
                                                    }}
                                                >
                                                    {formatDate(
                                                        ticket.created_at
                                                    )}
                                                </td>

                                                {/* Actions */}
                                                <td
                                                    style={{
                                                        padding: "14px 16px",
                                                        whiteSpace: "nowrap",
                                                    }}
                                                >
                                                    <div
                                                        style={{
                                                            display: "flex",
                                                            gap: 6,
                                                            alignItems:
                                                                "center",
                                                        }}
                                                    >
                                                        {/* View */}
                                                        <Link
                                                            href={route(
                                                                "etickets.show",
                                                                ticket.id
                                                            )}
                                                            style={{
                                                                padding:
                                                                    "5px 12px",
                                                                borderRadius: 6,
                                                                border: "1px solid #e5e7eb",
                                                                background:
                                                                    "#fff",
                                                                color: "#374151",
                                                                fontSize: 12,
                                                                fontWeight: 600,
                                                                textDecoration:
                                                                    "none",
                                                                display:
                                                                    "inline-flex",
                                                                alignItems:
                                                                    "center",
                                                                gap: 4,
                                                            }}
                                                        >
                                                            👁️ View
                                                        </Link>

                                                        {/* Update Status — pnp_admin or lgu_admin */}
                                                        {["pnp_admin", "lgu_admin"].includes(role) &&
                                                            ticket.status !== "paid" && (
                                                                <button
                                                                    onClick={() =>
                                                                        handleUpdateStatus(
                                                                            ticket
                                                                        )
                                                                    }
                                                                    style={{
                                                                        padding:
                                                                            "5px 12px",
                                                                        borderRadius: 6,
                                                                        border: "1px solid #c7d2fe",
                                                                        background:
                                                                            "#eef2ff",
                                                                        color: "#4338ca",
                                                                        fontSize: 12,
                                                                        fontWeight: 600,
                                                                        cursor: "pointer",
                                                                        display:
                                                                            "inline-flex",
                                                                        alignItems:
                                                                            "center",
                                                                        gap: 4,
                                                                    }}
                                                                >
                                                                    ✏️ Status
                                                                </button>
                                                            )}

                                                        {/* Resend — pnp_admin or lgu_admin */}
                                                        {["pnp_admin", "lgu_admin"].includes(role) && (
                                                            <button
                                                                onClick={() =>
                                                                    handleResend(
                                                                        ticket
                                                                    )
                                                                }
                                                                disabled={
                                                                    resendingId ===
                                                                    ticket.id
                                                                }
                                                                style={{
                                                                    padding:
                                                                        "5px 12px",
                                                                    borderRadius: 6,
                                                                    border: "1px solid #d1fae5",
                                                                    background:
                                                                        resendingId ===
                                                                        ticket.id
                                                                            ? "#f3f4f6"
                                                                            : "#ecfdf5",
                                                                    color:
                                                                        resendingId ===
                                                                        ticket.id
                                                                            ? "#9ca3af"
                                                                            : "#065f46",
                                                                    fontSize: 12,
                                                                    fontWeight: 600,
                                                                    cursor:
                                                                        resendingId ===
                                                                        ticket.id
                                                                            ? "not-allowed"
                                                                            : "pointer",
                                                                    display:
                                                                        "inline-flex",
                                                                    alignItems:
                                                                        "center",
                                                                    gap: 4,
                                                                }}
                                                            >
                                                                {resendingId ===
                                                                ticket.id
                                                                    ? "⏳ Sending..."
                                                                    : "📨 Resend"}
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
                                        cursor: link.url ? "pointer" : "default",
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
                @keyframes slideIn {
                    from { opacity: 0; transform: translateX(20px); }
                    to   { opacity: 1; transform: translateX(0); }
                }
            `}</style>
        </AuthenticatedLayout>
    );
}