import { useState, useCallback, useRef, useEffect } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";

const formatMoney = (v) =>
    `₱${parseFloat(v || 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

const formatDate = (d) => {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("en-PH", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
};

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
                    <div style={{ fontSize: 12, color, marginTop: 2 }}>
                        {sub}
                    </div>
                )}
            </div>
        </div>
    );
}

// ── Actions Dropdown ──────────────────────────────────────────────────────────
function ActionsDropdown({ payment, role, onDelete }) {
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

    return (
        <div style={{ position: "relative" }} ref={ref}>
            <button
                onClick={() => setOpen((o) => !o)}
                style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 5,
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
                    margin: "0 auto",
                    display: "flex",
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
                        // positioned via JS below
                        zIndex: 9999,
                        background: "#fff",
                        border: "1px solid #e5e7eb",
                        borderRadius: 10,
                        boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                        minWidth: 160,
                        overflow: "hidden",
                        animation: "fadeDown 0.15s ease",
                    }}
                    ref={(el) => {
                        if (!el || !ref.current) return;
                        const trigger = ref.current.querySelector("button");
                        const rect = trigger.getBoundingClientRect();
                        const spaceBelow = window.innerHeight - rect.bottom;
                        const dropH = el.offsetHeight || 140;
                        if (spaceBelow < dropH) {
                            el.style.top = `${rect.top - dropH - 4}px`;
                        } else {
                            el.style.top = `${rect.bottom + 4}px`;
                        }
                        // align right edge to trigger right edge
                        el.style.left = `${rect.right - el.offsetWidth}px`;
                    }}
                >
                    {/* View */}
                    <Link
                        href={route("payments.show", payment.id)}
                        onClick={() => setOpen(false)}
                        style={itemStyle()}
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

                    {role === "lgu_admin" && (
                        <>
                            <div
                                style={{ height: "1px", background: "#f3f4f6" }}
                            />

                            {/* Edit */}
                            <Link
                                href={route("payments.edit", payment.id)}
                                onClick={() => setOpen(false)}
                                style={itemStyle()}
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
                                    Edit Information
                                </span>
                            </Link>

                            <div
                                style={{ height: "1px", background: "#f3f4f6" }}
                            />

                            {/* Delete */}
                            <button
                                onClick={() => {
                                    setOpen(false);
                                    onDelete(payment.id);
                                }}
                                style={{
                                    ...itemStyle(),
                                    border: "none",
                                    width: "100%",
                                    cursor: "pointer",
                                    fontFamily: "Inter, sans-serif",
                                }}
                                onMouseEnter={(e) =>
                                    (e.currentTarget.style.background =
                                        "#fef2f2")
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
                                    stroke="#dc2626"
                                    strokeWidth="2"
                                >
                                    <polyline points="3 6 5 6 21 6" />
                                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                    <path d="M10 11v6" />
                                    <path d="M14 11v6" />
                                    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                                </svg>
                                <span style={{ color: "#dc2626" }}>Delete</span>
                            </button>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

const itemStyle = () => ({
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

// ─────────────────────────────────────────────────────────────────────────────

export default function PaymentsIndex({ payments, filters = {} }) {
    const { auth } = usePage().props;
    const role = auth?.user?.role;

    const [search, setSearch] = useState(filters.search || "");
    const [dateFrom, setDateFrom] = useState(filters.date_from || "");
    const [dateTo, setDateTo] = useState(filters.date_to || "");
    const [flash, setFlash] = useState(null);
    const [confirmDel, setConfirmDel] = useState(null);

    const items = payments?.data || [];
    const total = payments?.total || 0;
    const totalPaid = items.reduce(
        (s, p) => s + parseFloat(p.amount_paid || 0),
        0,
    );

    const today = new Date().toISOString().split("T")[0];
    const todayCount = items.filter((p) => {
        const d = p.payment_date?.split("T")[0] || p.payment_date;
        return d === today;
    }).length;

    const applyFilters = useCallback(
        (overrides = {}) => {
            const params = {
                search,
                date_from: dateFrom,
                date_to: dateTo,
                ...overrides,
            };
            Object.keys(params).forEach((k) => !params[k] && delete params[k]);
            router.get(route("payments.index"), params, {
                preserveState: true,
                replace: true,
            });
        },
        [search, dateFrom, dateTo],
    );

    const handleSearchKey = (e) => {
        if (e.key === "Enter") applyFilters();
    };

    const clearFilters = () => {
        setSearch("");
        setDateFrom("");
        setDateTo("");
        router.get(route("payments.index"), {}, { replace: true });
    };

    const showFlash = (type, msg) => {
        setFlash({ type, msg });
        setTimeout(() => setFlash(null), 3500);
    };

    const handleDelete = (id) => {
        router.delete(route("payments.destroy", id), {
            onSuccess: () => {
                setConfirmDel(null);
                showFlash("success", "Payment deleted.");
            },
            onError: () => {
                setConfirmDel(null);
                showFlash("error", "Failed to delete payment.");
            },
        });
    };

    const hasFilters = search || dateFrom || dateTo;

    return (
        <AuthenticatedLayout title="Payments">
            <Head title="Payments" />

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

            {/* ── Delete Confirm Modal ── */}
            {confirmDel && (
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
                    onClick={() => setConfirmDel(null)}
                >
                    <div
                        style={{
                            background: "#fff",
                            borderRadius: 16,
                            padding: 28,
                            width: "100%",
                            maxWidth: 400,
                            boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
                            animation: "fadeIn 0.18s ease",
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div
                            style={{
                                fontSize: 40,
                                textAlign: "center",
                                marginBottom: 12,
                            }}
                        >
                            🗑️
                        </div>
                        <h3
                            style={{
                                fontSize: 18,
                                fontWeight: 700,
                                color: "#111827",
                                textAlign: "center",
                                marginBottom: 8,
                            }}
                        >
                            Delete Payment?
                        </h3>
                        <p
                            style={{
                                fontSize: 13.5,
                                color: "#6b7280",
                                textAlign: "center",
                                lineHeight: 1.6,
                                marginBottom: 24,
                            }}
                        >
                            This will permanently delete the payment record and
                            may revert the e-ticket status.
                        </p>
                        <div style={{ display: "flex", gap: 10 }}>
                            <button
                                onClick={() => setConfirmDel(null)}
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
                                onClick={() => handleDelete(confirmDel)}
                                style={{
                                    flex: 1,
                                    padding: "10px 0",
                                    borderRadius: 8,
                                    border: "none",
                                    background: "#dc2626",
                                    color: "#fff",
                                    fontWeight: 600,
                                    fontSize: 14,
                                    cursor: "pointer",
                                    fontFamily: "Inter, sans-serif",
                                }}
                            >
                                Yes, Delete
                            </button>
                        </div>
                    </div>
                </div>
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
                            Payments
                        </h1>
                        <p
                            style={{
                                fontSize: 14,
                                color: "#6b7280",
                                margin: "4px 0 0",
                            }}
                        >
                            Walk-in cash payment records
                        </p>
                    </div>
                    {role === "lgu_admin" && (
                        <Link
                            href={route("payments.create")}
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 6,
                                padding: "10px 18px",
                                borderRadius: 8,
                                border: "none",
                                background: "#1d64c8",
                                color: "#fff",
                                fontWeight: 600,
                                fontSize: 14,
                                cursor: "pointer",
                                textDecoration: "none",
                            }}
                        >
                            + Record Payment
                        </Link>
                    )}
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
                        label="Total Payments"
                        value={total.toLocaleString()}
                        icon="🧾"
                        color="#1554a0"
                        sub={`Page showing ${items.length}`}
                    />
                    <StatCard
                        label="Total Collected"
                        value={formatMoney(totalPaid)}
                        icon="💰"
                        color="#15803d"
                        sub="This page"
                    />
                    <StatCard
                        label="Today's Payments"
                        value={todayCount}
                        icon="📅"
                        color="#d97706"
                        sub="Walk-in today"
                    />
                    <StatCard
                        label="Payment Method"
                        value="Cash Only"
                        icon="💵"
                        color="#6b7280"
                        sub="Walk-in accepted"
                    />
                </div>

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
                                placeholder="Ticket #, violator name..."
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
                        <div
                            style={{
                                padding: "64px 24px",
                                textAlign: "center",
                            }}
                        >
                            <div style={{ fontSize: 48, marginBottom: 12 }}>
                                🧾
                            </div>
                            <div
                                style={{
                                    fontSize: 18,
                                    fontWeight: 600,
                                    color: "#374151",
                                    marginBottom: 6,
                                }}
                            >
                                No payments found
                            </div>
                            <div style={{ fontSize: 14, color: "#9ca3af" }}>
                                {hasFilters
                                    ? "Try adjusting your filters or search query."
                                    : "Payments will appear here once they are recorded."}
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
                                            "Amount Paid",
                                            "Method",
                                            "Payment Date",
                                            "OR Number",
                                            "Received By",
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
                                    {items.map((payment, i) => (
                                        <tr
                                            key={payment.id}
                                            style={{
                                                borderBottom:
                                                    i < items.length - 1
                                                        ? "1px solid #f1f5f9"
                                                        : "none",
                                                background:
                                                    i % 2 === 1
                                                        ? "#fafafa"
                                                        : "#fff",
                                                transition: "background .15s",
                                            }}
                                            onMouseEnter={(e) =>
                                                (e.currentTarget.style.background =
                                                    "#f0f7ff")
                                            }
                                            onMouseLeave={(e) =>
                                                (e.currentTarget.style.background =
                                                    i % 2 === 1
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
                                                {payment.eticket ? (
                                                    <Link
                                                        href={route(
                                                            "etickets.show",
                                                            payment.eticket.id,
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
                                                        {payment.eticket
                                                            .ticket_number ||
                                                            `#${payment.eticket_id}`}
                                                    </Link>
                                                ) : (
                                                    "—"
                                                )}
                                            </td>

                                            {/* Violator */}
                                            <td
                                                style={{ padding: "14px 16px" }}
                                            >
                                                <div
                                                    style={{
                                                        fontWeight: 600,
                                                        color: "#111827",
                                                    }}
                                                >
                                                    {payment.eticket
                                                        ?.violator_name ||
                                                        payment.eticket
                                                            ?.violation
                                                            ?.violator_name ||
                                                        "—"}
                                                </div>
                                                {payment.eticket?.violation
                                                    ?.violation_type?.name && (
                                                    <div
                                                        style={{
                                                            fontSize: 12,
                                                            color: "#9ca3af",
                                                            marginTop: 2,
                                                        }}
                                                    >
                                                        {
                                                            payment.eticket
                                                                .violation
                                                                .violation_type
                                                                .name
                                                        }
                                                    </div>
                                                )}
                                            </td>

                                            {/* Amount */}
                                            <td
                                                style={{
                                                    padding: "14px 16px",
                                                    fontWeight: 700,
                                                    color: "#15803d",
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                {formatMoney(
                                                    payment.amount_paid,
                                                )}
                                            </td>

                                            {/* Method */}
                                            <td
                                                style={{
                                                    padding: "14px 16px",
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                <span
                                                    style={{
                                                        display: "inline-flex",
                                                        alignItems: "center",
                                                        gap: 5,
                                                        padding: "3px 10px",
                                                        borderRadius: 20,
                                                        fontSize: 12,
                                                        fontWeight: 600,
                                                        background: "#f0fdf4",
                                                        color: "#15803d",
                                                    }}
                                                >
                                                    💵 Cash
                                                </span>
                                            </td>

                                            {/* Payment Date */}
                                            <td
                                                style={{
                                                    padding: "14px 16px",
                                                    color: "#374151",
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                {formatDate(
                                                    payment.payment_date,
                                                )}
                                            </td>

                                            {/* OR Number */}
                                            <td
                                                style={{
                                                    padding: "14px 16px",
                                                    color: "#6b7280",
                                                    fontFamily: "monospace",
                                                    fontSize: 12,
                                                }}
                                            >
                                                {payment.reference_number ||
                                                    "—"}
                                            </td>

                                            {/* Received By */}
                                            <td
                                                style={{
                                                    padding: "14px 16px",
                                                    color: "#374151",
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                {payment.received_by
                                                    ? `${payment.received_by.first_name} ${payment.received_by.last_name}`
                                                    : "—"}
                                            </td>

                                            {/* Actions dropdown */}
                                            <td
                                                style={{
                                                    padding: "14px 16px",
                                                    textAlign: "right",
                                                }}
                                            >
                                                <ActionsDropdown
                                                    payment={payment}
                                                    role={role}
                                                    onDelete={setConfirmDel}
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>

                                {items.length > 0 && (
                                    <tfoot>
                                        <tr
                                            style={{
                                                borderTop: "2px solid #f1f5f9",
                                                background: "#f9fafb",
                                            }}
                                        >
                                            <td
                                                colSpan={2}
                                                style={{
                                                    padding: "12px 16px",
                                                    fontSize: 13,
                                                    fontWeight: 700,
                                                    color: "#374151",
                                                }}
                                            >
                                                Page Total
                                            </td>
                                            <td
                                                style={{
                                                    padding: "12px 16px",
                                                    fontSize: 14,
                                                    fontWeight: 700,
                                                    color: "#15803d",
                                                }}
                                            >
                                                {formatMoney(totalPaid)}
                                            </td>
                                            <td colSpan={5} />
                                        </tr>
                                    </tfoot>
                                )}
                            </table>
                        </div>
                    )}
                </div>

                {/* ── Pagination ── */}
                {payments?.links && payments.links.length > 3 && (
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
                                {payments.from}–{payments.to}
                            </strong>{" "}
                            of{" "}
                            <strong style={{ color: "#111827" }}>
                                {payments.total}
                            </strong>{" "}
                            payments
                        </div>
                        <div style={{ display: "flex", gap: 4 }}>
                            {payments.links.map((link, i) => (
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
                @keyframes slideIn {
                    from { opacity: 0; transform: translateX(20px); }
                    to   { opacity: 1; transform: translateX(0); }
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(-8px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                @keyframes fadeDown {
                    from { opacity: 0; transform: translateY(-6px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </AuthenticatedLayout>
    );
}
