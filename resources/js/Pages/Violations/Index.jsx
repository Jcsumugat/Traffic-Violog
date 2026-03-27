import { Head, Link, router, usePage } from "@inertiajs/react";
import { useState } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";

const STATUS_CONFIG = {
    recorded: { label: "Recorded", color: "#374151", bg: "#f3f4f6" },
    submitted: { label: "Submitted", color: "#1d64c8", bg: "#eff6ff" },
    ticketed: { label: "Ticketed", color: "#d97706", bg: "#fffbeb" },
    paid: { label: "Paid", color: "#15803d", bg: "#f0fdf4" },
    contested: { label: "Contested", color: "#7c3aed", bg: "#f5f3ff" },
    dismissed: { label: "Dismissed", color: "#6b7280", bg: "#f9fafb" },
};

const VEHICLE_ICONS = {
    Car: "🚗",
    Motorcycle: "🏍️",
    Van: "🚐",
    Others: "🚛",
};

export default function Index({
    violations = { data: [], links: [], meta: {} },
    filters = {},
    violationTypes = [],
}) {
    const { auth } = usePage().props;
    const role = auth?.user?.role;

    const [search, setSearch] = useState(filters.search || "");
    const [status, setStatus] = useState(filters.status || "");
    const [vehicle, setVehicle] = useState(filters.vehicle || "");
    const [dateFrom, setDateFrom] = useState(filters.date_from || "");
    const [dateTo, setDateTo] = useState(filters.date_to || "");
    const [confirmDel, setConfirmDel] = useState(null);

    const applyFilters = () => {
        router.get(
            "/violations",
            {
                search,
                status,
                vehicle,
                date_from: dateFrom,
                date_to: dateTo,
            },
            { preserveState: true, replace: true },
        );
    };

    const clearFilters = () => {
        setSearch("");
        setStatus("");
        setVehicle("");
        setDateFrom("");
        setDateTo("");
        router.get("/violations", {}, { preserveState: false });
    };

    const handleDelete = (id) => {
        router.delete(`/violations/${id}`, {
            onSuccess: () => setConfirmDel(null),
        });
    };

    const handleSubmit = (id) => {
        router.post(
            `/violations/${id}/submit`,
            {},
            {
                preserveScroll: true,
            },
        );
    };

    const hasFilters = search || status || vehicle || dateFrom || dateTo;
    const list = violations.data || [];

    return (
        <AuthenticatedLayout title="Violations">
            <Head title="Violations" />

            <div style={s.page}>
                {/* ── Header ── */}
                <div style={s.pageHeader}>
                    <div>
                        <h2 style={s.pageTitle}>
                            {role === "officer"
                                ? "My Violations"
                                : "All Violations"}
                        </h2>
                        <p style={s.pageSub}>
                            {violations.meta?.total ?? list.length} record
                            {(violations.meta?.total ?? list.length) !== 1
                                ? "s"
                                : ""}{" "}
                            found
                        </p>
                    </div>
                    {role === "officer" && (
                        <Link href="/violations/create" style={s.createBtn}>
                            + Record Violation
                        </Link>
                    )}
                </div>

                {/* ── Filters ── */}
                <div style={s.filterCard}>
                    <div style={s.filterGrid}>
                        {/* Search */}
                        <div style={s.filterField}>
                            <label style={s.filterLabel}>Search</label>
                            <div style={s.searchWrap}>
                                <span style={s.searchIcon}>🔍</span>
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    onKeyDown={(e) =>
                                        e.key === "Enter" && applyFilters()
                                    }
                                    placeholder="Name, plate, ticket..."
                                    style={s.searchInput}
                                />
                            </div>
                        </div>

                        {/* Status */}
                        <div style={s.filterField}>
                            <label style={s.filterLabel}>Status</label>
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                                style={s.select}
                            >
                                <option value="">All statuses</option>
                                {Object.entries(STATUS_CONFIG).map(
                                    ([val, cfg]) => (
                                        <option key={val} value={val}>
                                            {cfg.label}
                                        </option>
                                    ),
                                )}
                            </select>
                        </div>

                        {/* Vehicle */}
                        <div style={s.filterField}>
                            <label style={s.filterLabel}>Vehicle Type</label>
                            <select
                                value={vehicle}
                                onChange={(e) => setVehicle(e.target.value)}
                                style={s.select}
                            >
                                <option value="">All vehicles</option>
                                {["Car", "Motorcycle", "Van", "Others"].map(
                                    (v) => (
                                        <option key={v} value={v}>
                                            {VEHICLE_ICONS[v]} {v}
                                        </option>
                                    ),
                                )}
                            </select>
                        </div>

                        {/* Date range */}
                        <div style={s.filterField}>
                            <label style={s.filterLabel}>Date From</label>
                            <input
                                type="date"
                                value={dateFrom}
                                onChange={(e) => setDateFrom(e.target.value)}
                                style={s.dateInput}
                            />
                        </div>
                        <div style={s.filterField}>
                            <label style={s.filterLabel}>Date To</label>
                            <input
                                type="date"
                                value={dateTo}
                                onChange={(e) => setDateTo(e.target.value)}
                                style={s.dateInput}
                            />
                        </div>
                    </div>

                    <div style={s.filterActions}>
                        <button onClick={applyFilters} style={s.applyBtn}>
                            Apply Filters
                        </button>
                        {hasFilters && (
                            <button onClick={clearFilters} style={s.clearBtn}>
                                ✕ Clear
                            </button>
                        )}
                    </div>
                </div>

                {/* ── Table ── */}
                <div style={s.tableCard}>
                    {list.length === 0 ? (
                        <EmptyState
                            hasFilters={hasFilters}
                            onClear={clearFilters}
                            role={role}
                        />
                    ) : (
                        <>
                            {/* Desktop table */}
                            <div style={s.tableWrap}>
                                <table style={s.table}>
                                    <thead>
                                        <tr style={s.thead}>
                                            <th style={s.th}>Ticket / Date</th>
                                            <th style={s.th}>Violator</th>
                                            <th style={s.th}>Vehicle</th>
                                            <th style={s.th}>Violation</th>
                                            {role !== "officer" && (
                                                <th style={s.th}>Officer</th>
                                            )}
                                            <th style={s.th}>Status</th>
                                            <th
                                                style={{
                                                    ...s.th,
                                                    textAlign: "right",
                                                }}
                                            >
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {list.map((v, i) => {
                                            const sc =
                                                STATUS_CONFIG[v.status] ||
                                                STATUS_CONFIG.recorded;
                                            return (
                                                <tr
                                                    key={v.id}
                                                    style={{
                                                        ...s.tr,
                                                        background:
                                                            i % 2 === 0
                                                                ? "#ffffff"
                                                                : "#fafafa",
                                                    }}
                                                >
                                                    {/* Ticket / Date */}
                                                    <td style={s.td}>
                                                        <div
                                                            style={s.ticketNum}
                                                        >
                                                            #{v.id}
                                                        </div>
                                                        <div style={s.tdSub}>
                                                            {v.violation_date}
                                                        </div>
                                                    </td>

                                                    {/* Violator */}
                                                    <td style={s.td}>
                                                        <div style={s.tdMain}>
                                                            {v.violator_name}
                                                        </div>
                                                        {v.violator_contact && (
                                                            <div
                                                                style={s.tdSub}
                                                            >
                                                                {
                                                                    v.violator_contact
                                                                }
                                                            </div>
                                                        )}
                                                    </td>

                                                    {/* Vehicle */}
                                                    <td style={s.td}>
                                                        <div
                                                            style={
                                                                s.vehicleCell
                                                            }
                                                        >
                                                            <span>
                                                                {VEHICLE_ICONS[
                                                                    v
                                                                        .vehicle_type
                                                                ] || "🚗"}
                                                            </span>
                                                            <div>
                                                                <div
                                                                    style={
                                                                        s.tdMain
                                                                    }
                                                                >
                                                                    {
                                                                        v.vehicle_type
                                                                    }
                                                                </div>
                                                                <div
                                                                    style={
                                                                        s.plateNum
                                                                    }
                                                                >
                                                                    {v.vehicle_plate ||
                                                                        "—"}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    {/* Violation */}
                                                    <td style={s.td}>
                                                        <div style={s.tdMain}>
                                                            {v.violation_type
                                                                ?.name || "—"}
                                                        </div>
                                                        <div style={s.tdFine}>
                                                            ₱
                                                            {Number(
                                                                v.violation_type
                                                                    ?.base_fine ||
                                                                    0,
                                                            ).toLocaleString()}
                                                        </div>
                                                    </td>

                                                    {/* Officer (admin/treasurer only) */}
                                                    {role !== "officer" && (
                                                        <td style={s.td}>
                                                            <div
                                                                style={s.tdMain}
                                                            >
                                                                {v.officer
                                                                    ? `${v.officer.first_name} ${v.officer.last_name}`
                                                                    : "—"}
                                                            </div>
                                                        </td>
                                                    )}

                                                    {/* Status */}
                                                    <td style={s.td}>
                                                        <span
                                                            style={{
                                                                ...s.statusBadge,
                                                                background:
                                                                    sc.bg,
                                                                color: sc.color,
                                                            }}
                                                        >
                                                            {sc.label}
                                                        </span>
                                                    </td>

                                                    {/* Actions */}
                                                    <td
                                                        style={{
                                                            ...s.td,
                                                            textAlign: "right",
                                                        }}
                                                    >
                                                        <div
                                                            style={s.actionBtns}
                                                        >
                                                            <Link
                                                                href={`/violations/${v.id}`}
                                                                style={
                                                                    s.viewBtn
                                                                }
                                                            >
                                                                View
                                                            </Link>

                                                            {/* Officer: edit if recorded, submit if recorded */}
                                                            {role ===
                                                                "officer" &&
                                                                v.status ===
                                                                    "recorded" && (
                                                                    <>
                                                                        <Link
                                                                            href={`/violations/${v.id}/edit`}
                                                                            style={
                                                                                s.editBtn
                                                                            }
                                                                        >
                                                                            Edit
                                                                        </Link>
                                                                        <button
                                                                            onClick={() =>
                                                                                handleSubmit(
                                                                                    v.id,
                                                                                )
                                                                            }
                                                                            style={
                                                                                s.submitBtn
                                                                            }
                                                                        >
                                                                            Submit
                                                                        </button>
                                                                    </>
                                                                )}

                                                            {/* PNP Admin: generate e-ticket if submitted */}
                                                            {role ===
                                                                "pnp_admin" &&
                                                                v.status ===
                                                                    "submitted" && (
                                                                    <button
                                                                        onClick={() => {
                                                                            router.post(
                                                                                `/violations/${v.id}/generate-eticket`,
                                                                                {},
                                                                                {
                                                                                    preserveScroll: true,
                                                                                    onError:
                                                                                        (
                                                                                            errors,
                                                                                        ) =>
                                                                                            alert(
                                                                                                Object.values(
                                                                                                    errors,
                                                                                                )[0],
                                                                                            ),
                                                                                },
                                                                            );
                                                                        }}
                                                                        style={
                                                                            s.ticketBtn
                                                                        }
                                                                    >
                                                                        Issue
                                                                        Ticket
                                                                    </button>
                                                                )}

                                                            {/* Delete (officer=recorded only, admin=any) */}
                                                            {(role ===
                                                                "pnp_admin" ||
                                                                (role ===
                                                                    "officer" &&
                                                                    v.status ===
                                                                        "recorded")) && (
                                                                <button
                                                                    onClick={() =>
                                                                        setConfirmDel(
                                                                            v.id,
                                                                        )
                                                                    }
                                                                    style={
                                                                        s.deleteBtn
                                                                    }
                                                                >
                                                                    Delete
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

                            {/* Pagination */}
                            {violations.links &&
                                violations.links.length > 3 && (
                                    <div style={s.pagination}>
                                        {violations.links.map((link, i) => (
                                            <button
                                                key={i}
                                                disabled={!link.url}
                                                onClick={() =>
                                                    link.url &&
                                                    router.get(link.url)
                                                }
                                                style={{
                                                    ...s.pageBtn,
                                                    ...(link.active
                                                        ? s.pageBtnActive
                                                        : {}),
                                                    opacity: !link.url
                                                        ? 0.4
                                                        : 1,
                                                    cursor: !link.url
                                                        ? "not-allowed"
                                                        : "pointer",
                                                }}
                                                dangerouslySetInnerHTML={{
                                                    __html: link.label,
                                                }}
                                            />
                                        ))}
                                    </div>
                                )}
                        </>
                    )}
                </div>
            </div>

            {/* ── Delete Confirm Modal ── */}
            {confirmDel && (
                <div style={s.modalOverlay}>
                    <div style={s.modal}>
                        <div style={s.modalIcon}>🗑️</div>
                        <h3 style={s.modalTitle}>Delete Violation?</h3>
                        <p style={s.modalText}>
                            This action cannot be undone. The violation record
                            will be permanently deleted.
                        </p>
                        <div style={s.modalBtns}>
                            <button
                                onClick={() => setConfirmDel(null)}
                                style={s.modalCancel}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => handleDelete(confirmDel)}
                                style={s.modalConfirm}
                            >
                                Yes, Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                input:focus, select:focus { outline: none !important; border-color: #2e7ed6 !important; box-shadow: 0 0 0 3px rgba(46,126,214,0.12) !important; }
                tr:hover td { background: #f0f7ff !important; }
            `}</style>
        </AuthenticatedLayout>
    );
}

function EmptyState({ hasFilters, onClear, role }) {
    return (
        <div style={s.empty}>
            <span style={s.emptyIcon}>📋</span>
            <h3 style={s.emptyTitle}>
                {hasFilters ? "No results found" : "No violations recorded yet"}
            </h3>
            <p style={s.emptySub}>
                {hasFilters
                    ? "Try adjusting your search or filter criteria."
                    : role === "officer"
                      ? "Start by recording a new violation."
                      : "Violations recorded by officers will appear here."}
            </p>
            {hasFilters && (
                <button onClick={onClear} style={s.emptyClearBtn}>
                    Clear Filters
                </button>
            )}
            {!hasFilters && role === "officer" && (
                <Link href="/violations/create" style={s.emptyCreateBtn}>
                    + Record First Violation
                </Link>
            )}
        </div>
    );
}

const s = {
    page: { display: "flex", flexDirection: "column", gap: "20px" },
    pageHeader: {
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "12px",
    },
    pageTitle: {
        fontSize: "20px",
        fontWeight: 700,
        color: "#111827",
        letterSpacing: "-0.3px",
    },
    pageSub: { fontSize: "13px", color: "#6b7280", marginTop: "2px" },
    createBtn: {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "9px 18px",
        background: "#1d64c8",
        border: "none",
        borderRadius: "8px",
        color: "#ffffff",
        fontSize: "13.5px",
        fontWeight: 600,
        textDecoration: "none",
        cursor: "pointer",
        fontFamily: "Inter, sans-serif",
        transition: "background 0.15s ease",
    },

    // Filter card
    filterCard: {
        background: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: "12px",
        padding: "16px 20px",
        boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
    },
    filterGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
        gap: "12px",
        marginBottom: "14px",
    },
    filterField: { display: "flex", flexDirection: "column", gap: "5px" },
    filterLabel: {
        fontSize: "11.5px",
        fontWeight: 600,
        color: "#6b7280",
        textTransform: "uppercase",
        letterSpacing: "0.06em",
    },
    filterActions: { display: "flex", alignItems: "center", gap: "8px" },
    searchWrap: { position: "relative" },
    searchIcon: {
        position: "absolute",
        left: "10px",
        top: "50%",
        transform: "translateY(-50%)",
        fontSize: "13px",
        pointerEvents: "none",
    },
    searchInput: {
        width: "100%",
        padding: "8px 10px 8px 30px",
        border: "1.5px solid #d1d5db",
        borderRadius: "7px",
        fontSize: "13px",
        color: "#111827",
        fontFamily: "Inter, sans-serif",
        background: "#fff",
        transition: "all 0.15s ease",
    },
    select: {
        width: "100%",
        padding: "8px 10px",
        border: "1.5px solid #d1d5db",
        borderRadius: "7px",
        fontSize: "13px",
        color: "#111827",
        fontFamily: "Inter, sans-serif",
        background: "#fff",
        cursor: "pointer",
        transition: "all 0.15s ease",
    },
    dateInput: {
        width: "100%",
        padding: "8px 10px",
        border: "1.5px solid #d1d5db",
        borderRadius: "7px",
        fontSize: "13px",
        color: "#111827",
        fontFamily: "Inter, sans-serif",
        background: "#fff",
    },
    applyBtn: {
        padding: "8px 18px",
        background: "#1d64c8",
        border: "none",
        borderRadius: "7px",
        color: "#fff",
        fontSize: "13px",
        fontWeight: 600,
        cursor: "pointer",
        fontFamily: "Inter, sans-serif",
    },
    clearBtn: {
        padding: "8px 14px",
        background: "#f3f4f6",
        border: "1px solid #e5e7eb",
        borderRadius: "7px",
        color: "#6b7280",
        fontSize: "13px",
        fontWeight: 500,
        cursor: "pointer",
        fontFamily: "Inter, sans-serif",
    },

    // Table
    tableCard: {
        background: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: "12px",
        overflow: "hidden",
        boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
    },
    tableWrap: { overflowX: "auto" },
    table: { width: "100%", borderCollapse: "collapse", minWidth: "700px" },
    thead: { background: "#f9fafb", borderBottom: "1px solid #e5e7eb" },
    th: {
        padding: "10px 14px",
        textAlign: "left",
        fontSize: "11px",
        fontWeight: 700,
        color: "#6b7280",
        textTransform: "uppercase",
        letterSpacing: "0.07em",
        whiteSpace: "nowrap",
    },
    tr: {
        borderBottom: "1px solid #f3f4f6",
        transition: "background 0.1s ease",
    },
    td: { padding: "12px 14px", verticalAlign: "middle" },

    ticketNum: { fontSize: "13px", fontWeight: 700, color: "#1d64c8" },
    tdMain: { fontSize: "13px", fontWeight: 500, color: "#111827" },
    tdSub: { fontSize: "11.5px", color: "#9ca3af", marginTop: "2px" },
    tdFine: {
        fontSize: "12px",
        color: "#15803d",
        fontWeight: 600,
        marginTop: "2px",
    },
    vehicleCell: { display: "flex", alignItems: "center", gap: "8px" },
    plateNum: {
        fontSize: "11.5px",
        fontFamily: "monospace",
        fontWeight: 700,
        color: "#374151",
        letterSpacing: "1px",
    },
    statusBadge: {
        display: "inline-block",
        padding: "3px 10px",
        borderRadius: "20px",
        fontSize: "11.5px",
        fontWeight: 600,
    },

    // Action buttons
    actionBtns: {
        display: "flex",
        alignItems: "center",
        gap: "5px",
        justifyContent: "flex-end",
        flexWrap: "wrap",
    },
    viewBtn: {
        padding: "5px 10px",
        background: "#f3f4f6",
        border: "1px solid #e5e7eb",
        borderRadius: "6px",
        color: "#374151",
        fontSize: "12px",
        fontWeight: 500,
        cursor: "pointer",
        textDecoration: "none",
        fontFamily: "Inter, sans-serif",
    },
    editBtn: {
        padding: "5px 10px",
        background: "#eff6ff",
        border: "1px solid #bfdbfe",
        borderRadius: "6px",
        color: "#1d64c8",
        fontSize: "12px",
        fontWeight: 500,
        cursor: "pointer",
        textDecoration: "none",
        fontFamily: "Inter, sans-serif",
    },
    submitBtn: {
        padding: "5px 10px",
        background: "#f0fdf4",
        border: "1px solid #86efac",
        borderRadius: "6px",
        color: "#15803d",
        fontSize: "12px",
        fontWeight: 600,
        cursor: "pointer",
        fontFamily: "Inter, sans-serif",
    },
    ticketBtn: {
        padding: "5px 10px",
        background: "#fffbeb",
        border: "1px solid #fde68a",
        borderRadius: "6px",
        color: "#d97706",
        fontSize: "12px",
        fontWeight: 600,
        cursor: "pointer",
        fontFamily: "Inter, sans-serif",
    },
    deleteBtn: {
        padding: "5px 10px",
        background: "#fef2f2",
        border: "1px solid #fecaca",
        borderRadius: "6px",
        color: "#dc2626",
        fontSize: "12px",
        fontWeight: 500,
        cursor: "pointer",
        fontFamily: "Inter, sans-serif",
    },

    // Pagination
    pagination: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "4px",
        padding: "16px",
    },
    pageBtn: {
        minWidth: "34px",
        height: "34px",
        padding: "0 10px",
        border: "1.5px solid #e5e7eb",
        borderRadius: "7px",
        background: "#fff",
        color: "#374151",
        fontSize: "13px",
        fontWeight: 500,
        cursor: "pointer",
        fontFamily: "Inter, sans-serif",
        transition: "all 0.15s ease",
    },
    pageBtnActive: {
        background: "#1d64c8",
        borderColor: "#1d64c8",
        color: "#ffffff",
        fontWeight: 700,
    },

    // Empty state
    empty: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "10px",
        padding: "56px 24px",
        textAlign: "center",
    },
    emptyIcon: { fontSize: "40px" },
    emptyTitle: { fontSize: "16px", fontWeight: 700, color: "#111827" },
    emptySub: { fontSize: "13.5px", color: "#6b7280", maxWidth: "340px" },
    emptyClearBtn: {
        padding: "8px 18px",
        background: "#f3f4f6",
        border: "1.5px solid #e5e7eb",
        borderRadius: "8px",
        color: "#374151",
        fontSize: "13px",
        fontWeight: 600,
        cursor: "pointer",
        fontFamily: "Inter, sans-serif",
    },
    emptyCreateBtn: {
        display: "inline-flex",
        alignItems: "center",
        padding: "9px 20px",
        background: "#1d64c8",
        borderRadius: "8px",
        color: "#ffffff",
        fontSize: "13.5px",
        fontWeight: 600,
        textDecoration: "none",
        marginTop: "4px",
    },

    // Delete modal
    modalOverlay: {
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 999,
        padding: "16px",
    },
    modal: {
        background: "#ffffff",
        borderRadius: "14px",
        padding: "32px 28px",
        maxWidth: "380px",
        width: "100%",
        textAlign: "center",
        boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
    },
    modalIcon: { fontSize: "36px", marginBottom: "12px" },
    modalTitle: {
        fontSize: "17px",
        fontWeight: 700,
        color: "#111827",
        marginBottom: "8px",
    },
    modalText: {
        fontSize: "13.5px",
        color: "#6b7280",
        lineHeight: 1.6,
        marginBottom: "24px",
    },
    modalBtns: { display: "flex", gap: "10px", justifyContent: "center" },
    modalCancel: {
        flex: 1,
        padding: "10px",
        background: "#f3f4f6",
        border: "1.5px solid #e5e7eb",
        borderRadius: "8px",
        color: "#374151",
        fontSize: "13.5px",
        fontWeight: 600,
        cursor: "pointer",
        fontFamily: "Inter, sans-serif",
    },
    modalConfirm: {
        flex: 1,
        padding: "10px",
        background: "#dc2626",
        border: "none",
        borderRadius: "8px",
        color: "#ffffff",
        fontSize: "13.5px",
        fontWeight: 700,
        cursor: "pointer",
        fontFamily: "Inter, sans-serif",
    },
};
