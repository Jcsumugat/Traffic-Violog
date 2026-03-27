import { useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";

// ─── Helpers ─────────────────────────────────────────────────────────────────
const fmt = (n) =>
    "₱" +
    Number(n || 0).toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
const fmtDate = (d) =>
    d
        ? new Date(d).toLocaleDateString("en-PH", {
              year: "numeric",
              month: "long",
              day: "numeric",
          })
        : "—";
const fmtDateShort = (d) =>
    d
        ? new Date(d).toLocaleDateString("en-PH", {
              year: "numeric",
              month: "short",
              day: "numeric",
          })
        : "—";
const ordinal = (n) => {
    const s = ["th", "st", "nd", "rd"],
        v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
};
const calcFine = (base, mult, attempt) =>
    Number(base) * Math.pow(Number(mult), attempt - 1);

const STATUS_CONFIG = {
    recorded: {
        label: "Recorded",
        color: "#374151",
        bg: "#f3f4f6",
        dot: "#94a3b8",
    },
    submitted: {
        label: "Submitted",
        color: "#1d64c8",
        bg: "#eff6ff",
        dot: "#2e7ed6",
    },
    ticketed: {
        label: "Ticketed",
        color: "#d97706",
        bg: "#fffbeb",
        dot: "#d97706",
    },
    paid: { label: "Paid", color: "#15803d", bg: "#f0fdf4", dot: "#16a34a" },
};

const VEHICLE_ICONS = { Car: "🚗", Motorcycle: "🏍️", Van: "🚐", Others: "🚛" };

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function Show({
    violation,
    violationType,
    offenseHistory = [],
    canEdit,
    canDelete,
    canSubmit,
    canGenerateTicket,
}) {
    const { auth } = usePage().props;
    const role = auth?.user?.role;

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [ticketing, setTicketing] = useState(false);

    const sc = STATUS_CONFIG[violation.status] || STATUS_CONFIG.recorded;
    const vehicleIcon = VEHICLE_ICONS[violation.vehicle_type] || "🚗";
    const officerName = violation.officer
        ? `${violation.officer.first_name} ${violation.officer.last_name}`
        : "—";

    // Fine schedule: always show 1st/2nd/3rd
    const baseFine = Number(violationType?.base_fine || 0);
    const multiplier = Number(violationType?.repeat_offense_multiplier || 1);
    const fineTiers = [1, 2, 3].map((n) => ({
        n,
        fine: calcFine(baseFine, multiplier, n),
        isCurrent: n === Number(violation.attempt_count),
    }));

    const handleSubmit = () => {
        setSubmitting(true);
        router.post(
            `/violations/${violation.id}/submit`,
            {},
            {
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const handleGenerateTicket = () => {
        setTicketing(true);
        router.post(
            `/violations/${violation.id}/generate-eticket`,
            {},
            {
                onFinish: () => setTicketing(false),
            },
        );
    };

    const handleDelete = () => {
        router.delete(`/violations/${violation.id}`, {
            onSuccess: () => setShowDeleteModal(false),
        });
    };

    const gpsUrl =
        violation.latitude && violation.longitude
            ? `https://maps.google.com/?q=${violation.latitude},${violation.longitude}`
            : null;

    const photoUrl = violation.photo_evidence
        ? `/storage/${violation.photo_evidence}`
        : null;

    return (
        <AuthenticatedLayout title="Violation Details">
            <Head title={`Violation — ${violation.violator_name}`} />

            <div style={s.page}>
                {/* ── Breadcrumb ── */}
                <div style={s.breadcrumb}>
                    <Link href="/violations" style={s.breadcrumbLink}>
                        Violations
                    </Link>
                    <span style={s.breadcrumbSep}>›</span>
                    <span style={s.breadcrumbCurrent}>
                        {violation.violator_name}
                    </span>
                </div>

                {/* ── Page header ── */}
                <div style={s.pageHeader}>
                    <div>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "10px",
                                flexWrap: "wrap",
                            }}
                        >
                            <h2 style={s.pageTitle}>
                                {violation.violator_name}
                            </h2>
                            <span
                                style={{
                                    ...s.statusBadge,
                                    background: sc.bg,
                                    color: sc.color,
                                }}
                            >
                                <span
                                    style={{
                                        ...s.statusDot,
                                        background: sc.dot,
                                    }}
                                />
                                {sc.label}
                            </span>
                        </div>
                        <div style={s.pageMeta}>
                            <span>
                                {vehicleIcon} {violation.vehicle_type}
                            </span>
                            {violation.vehicle_plate && (
                                <>
                                    <span style={s.metaSep}>·</span>
                                    <span style={s.plateChip}>
                                        {violation.vehicle_plate}
                                    </span>
                                </>
                            )}
                            <span style={s.metaSep}>·</span>
                            <span>{fmtDate(violation.violation_date)}</span>
                            <span style={s.metaSep}>·</span>
                            <span style={{ color: "#1d64c8" }}>
                                {ordinal(violation.attempt_count || 1)} offense
                            </span>
                        </div>
                    </div>
                </div>

                {/* ── Action buttons ── */}
                <div style={s.actionBar}>
                    {canSubmit && (
                        <button
                            onClick={handleSubmit}
                            disabled={submitting}
                            style={{
                                ...s.btnBlue,
                                opacity: submitting ? 0.7 : 1,
                            }}
                        >
                            <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.5"
                            >
                                <polyline points="22 2 15 22 11 13 2 9 22 2" />
                            </svg>
                            {submitting ? "Submitting…" : "Submit to Admin"}
                        </button>
                    )}
                    {canEdit && (
                        <Link
                            href={`/violations/${violation.id}/edit`}
                            style={s.btnGhost}
                        >
                            <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                            </svg>
                            Edit
                        </Link>
                    )}
                    {canGenerateTicket && (
                        <button
                            onClick={handleGenerateTicket}
                            disabled={ticketing}
                            style={{
                                ...s.btnAmber,
                                opacity: ticketing ? 0.7 : 1,
                            }}
                        >
                            <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v2z" />
                            </svg>
                            {ticketing ? "Issuing…" : "Issue E-Ticket"}
                        </button>
                    )}
                    {canDelete && (
                        <button
                            onClick={() => setShowDeleteModal(true)}
                            style={s.btnDanger}
                        >
                            <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                <path d="M10 11v6" />
                                <path d="M14 11v6" />
                                <path d="M9 6V4h6v2" />
                            </svg>
                            Delete
                        </button>
                    )}
                    <Link href="/violations" style={s.btnGhost}>
                        ← Back to List
                    </Link>
                </div>

                {/* ── Two-column layout ── */}
                <div style={s.twoCol}>
                    {/* ════ LEFT COLUMN ════ */}
                    <div>
                        {/* Violator Details */}
                        <div style={s.card}>
                            <div style={s.cardHeader}>
                                <span style={s.cardIcon}>👤</span>
                                <h3 style={s.cardTitle}>
                                    Violator Information
                                </h3>
                            </div>
                            <div style={s.cardBody}>
                                <div style={s.dl}>
                                    <DField
                                        label="Full Name"
                                        value={violation.violator_name}
                                    />
                                    <DField
                                        label="Contact"
                                        value={violation.violator_contact}
                                    />
                                    <DField
                                        label="Sex"
                                        value={violation.violator_sex}
                                    />
                                    <DField
                                        label="Age"
                                        value={
                                            violation.violator_age
                                                ? `${violation.violator_age} years old`
                                                : null
                                        }
                                    />
                                    <DField
                                        label="Birthdate"
                                        value={fmtDate(
                                            violation.violator_birthdate,
                                        )}
                                    />
                                </div>
                                {violation.violator_address && (
                                    <div style={{ marginTop: "12px" }}>
                                        <div style={s.dt}>Address</div>
                                        <div style={s.dd}>
                                            {violation.violator_address}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Vehicle Details */}
                        <div style={s.card}>
                            <div style={s.cardHeader}>
                                <span style={s.cardIcon}>{vehicleIcon}</span>
                                <h3 style={s.cardTitle}>Vehicle Information</h3>
                            </div>
                            <div style={s.cardBody}>
                                <div style={s.dl}>
                                    <DField
                                        label="Vehicle Type"
                                        value={violation.vehicle_type}
                                    />
                                    <DField
                                        label="Plate Number"
                                        value={
                                            violation.vehicle_plate ? (
                                                <span
                                                    style={{
                                                        fontFamily: "monospace",
                                                        fontWeight: 800,
                                                        fontSize: "15px",
                                                        letterSpacing: "2px",
                                                    }}
                                                >
                                                    {violation.vehicle_plate}
                                                </span>
                                            ) : null
                                        }
                                    />
                                    <DField
                                        label="License No."
                                        value={violation.vehicle_license_number}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Violation Details */}
                        <div style={s.card}>
                            <div style={s.cardHeader}>
                                <span style={s.cardIcon}>📋</span>
                                <h3 style={s.cardTitle}>Violation Details</h3>
                            </div>
                            <div style={s.cardBody}>
                                <div style={s.dl}>
                                    <DField
                                        label="Violation Type"
                                        value={
                                            <span>
                                                {violationType?.code && (
                                                    <span
                                                        style={{
                                                            fontFamily:
                                                                "monospace",
                                                            fontWeight: 700,
                                                            color: "#1d64c8",
                                                            marginRight: "6px",
                                                        }}
                                                    >
                                                        {violationType.code}
                                                    </span>
                                                )}
                                                {violationType?.name}
                                            </span>
                                        }
                                    />
                                    <DField
                                        label="Date"
                                        value={fmtDate(
                                            violation.violation_date,
                                        )}
                                    />
                                    <DField
                                        label="Recorded By"
                                        value={officerName}
                                    />
                                    <DField
                                        label="Offense #"
                                        value={
                                            <span
                                                style={{
                                                    fontWeight: 700,
                                                    color:
                                                        violation.attempt_count >=
                                                        3
                                                            ? "#dc2626"
                                                            : violation.attempt_count ===
                                                                2
                                                              ? "#d97706"
                                                              : "#15803d",
                                                }}
                                            >
                                                {ordinal(
                                                    violation.attempt_count ||
                                                        1,
                                                )}{" "}
                                                offense
                                            </span>
                                        }
                                    />
                                </div>

                                {/* Location */}
                                {(violation.location || gpsUrl) && (
                                    <div style={{ marginTop: "12px" }}>
                                        <div style={s.dt}>Location</div>
                                        <div
                                            style={{
                                                display: "flex",
                                                alignItems: "flex-start",
                                                justifyContent: "space-between",
                                                gap: "8px",
                                            }}
                                        >
                                            <div style={s.dd}>
                                                {violation.location ||
                                                    `${violation.latitude}, ${violation.longitude}`}
                                            </div>
                                            {gpsUrl && (
                                                <a
                                                    href={gpsUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    style={s.mapLink}
                                                >
                                                    <svg
                                                        width="12"
                                                        height="12"
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="2"
                                                    >
                                                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                                                        <circle
                                                            cx="12"
                                                            cy="10"
                                                            r="3"
                                                        />
                                                    </svg>
                                                    Map
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Description */}
                                {violation.description && (
                                    <div style={{ marginTop: "12px" }}>
                                        <div style={s.dt}>Description</div>
                                        <div
                                            style={{
                                                ...s.dd,
                                                lineHeight: 1.6,
                                                color: "#374151",
                                            }}
                                        >
                                            {violation.description}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* E-Ticket info (if issued) */}
                        {violation.eticket && (
                            <div style={{ ...s.card, borderColor: "#fde68a" }}>
                                <div
                                    style={{
                                        ...s.cardHeader,
                                        background: "#fffbeb",
                                    }}
                                >
                                    <span style={s.cardIcon}>🎫</span>
                                    <h3 style={s.cardTitle}>E-Ticket Issued</h3>
                                </div>
                                <div style={s.cardBody}>
                                    <div style={s.dl}>
                                        <DField
                                            label="Ticket No."
                                            value={
                                                <span
                                                    style={{
                                                        fontFamily: "monospace",
                                                        fontWeight: 800,
                                                        color: "#d97706",
                                                        fontSize: "15px",
                                                    }}
                                                >
                                                    {
                                                        violation.eticket
                                                            .ticket_number
                                                    }
                                                </span>
                                            }
                                        />
                                        <DField
                                            label="Fine Amount"
                                            value={
                                                <span
                                                    style={{
                                                        fontWeight: 800,
                                                        color: "#dc2626",
                                                        fontSize: "15px",
                                                    }}
                                                >
                                                    {fmt(
                                                        violation.eticket
                                                            .fine_amount,
                                                    )}
                                                </span>
                                            }
                                        />
                                        <DField
                                            label="Due Date"
                                            value={fmtDate(
                                                violation.eticket.due_date,
                                            )}
                                        />
                                        <DField
                                            label="Status"
                                            value={
                                                <span
                                                    style={{
                                                        ...s.statusBadge,
                                                        background:
                                                            STATUS_CONFIG[
                                                                violation
                                                                    .eticket
                                                                    .status
                                                            ]?.bg || "#f3f4f6",
                                                        color:
                                                            STATUS_CONFIG[
                                                                violation
                                                                    .eticket
                                                                    .status
                                                            ]?.color ||
                                                            "#374151",
                                                    }}
                                                >
                                                    {STATUS_CONFIG[
                                                        violation.eticket.status
                                                    ]?.label ||
                                                        violation.eticket
                                                            .status}
                                                </span>
                                            }
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ════ RIGHT COLUMN ════ */}
                    <div>
                        {/* Fine Schedule */}
                        <div style={s.card}>
                            <div style={s.cardHeader}>
                                <span style={s.cardIcon}>💰</span>
                                <h3 style={s.cardTitle}>Fine Schedule</h3>
                            </div>
                            <div style={s.cardBody}>
                                <div
                                    style={{
                                        fontSize: "12px",
                                        color: "#6b7280",
                                        marginBottom: "12px",
                                    }}
                                >
                                    Base: {fmt(baseFine)} · Multiplier:{" "}
                                    {multiplier}×
                                </div>
                                {fineTiers.map(({ n, fine, isCurrent }) => (
                                    <div
                                        key={n}
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "space-between",
                                            padding: "10px 12px",
                                            borderRadius: "8px",
                                            marginBottom: "6px",
                                            border: isCurrent
                                                ? "2px solid #1d64c8"
                                                : "1.5px solid #f3f4f6",
                                            background: isCurrent
                                                ? "#eff6ff"
                                                : "#fafafa",
                                        }}
                                    >
                                        <div
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "8px",
                                            }}
                                        >
                                            <div
                                                style={{
                                                    width: "24px",
                                                    height: "24px",
                                                    borderRadius: "50%",
                                                    background: isCurrent
                                                        ? "#1d64c8"
                                                        : "#e5e7eb",
                                                    color: isCurrent
                                                        ? "#fff"
                                                        : "#6b7280",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    fontSize: "11px",
                                                    fontWeight: 800,
                                                    flexShrink: 0,
                                                }}
                                            >
                                                {n}
                                            </div>
                                            <span
                                                style={{
                                                    fontSize: "13px",
                                                    color: isCurrent
                                                        ? "#1d64c8"
                                                        : "#6b7280",
                                                    fontWeight: isCurrent
                                                        ? 600
                                                        : 400,
                                                }}
                                            >
                                                {ordinal(n)} offense
                                            </span>
                                            {isCurrent && (
                                                <span
                                                    style={{
                                                        fontSize: "10px",
                                                        fontWeight: 700,
                                                        color: "#1d64c8",
                                                        background: "#dbeafe",
                                                        padding: "1px 6px",
                                                        borderRadius: "10px",
                                                    }}
                                                >
                                                    CURRENT
                                                </span>
                                            )}
                                        </div>
                                        <span
                                            style={{
                                                fontSize: "14px",
                                                fontWeight: 800,
                                                color: isCurrent
                                                    ? "#dc2626"
                                                    : "#374151",
                                            }}
                                        >
                                            {fmt(fine)}
                                        </span>
                                    </div>
                                ))}
                                {violation.attempt_count > 3 && (
                                    <div
                                        style={{
                                            fontSize: "12px",
                                            color: "#9ca3af",
                                            textAlign: "center",
                                            marginTop: "4px",
                                        }}
                                    >
                                        + {violation.attempt_count - 3} more
                                        prior offense
                                        {violation.attempt_count - 3 !== 1
                                            ? "s"
                                            : ""}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Evidence Photo */}
                        <div style={s.card}>
                            <div style={s.cardHeader}>
                                <span style={s.cardIcon}>📷</span>
                                <h3 style={s.cardTitle}>Evidence Photo</h3>
                            </div>
                            {photoUrl ? (
                                <>
                                    <img
                                        src={photoUrl}
                                        alt="Evidence"
                                        style={{
                                            width: "100%",
                                            maxHeight: "240px",
                                            objectFit: "cover",
                                            display: "block",
                                        }}
                                    />
                                    <div
                                        style={{
                                            padding: "10px 14px",
                                            display: "flex",
                                            justifyContent: "flex-end",
                                        }}
                                    >
                                        <a
                                            href={photoUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            style={{
                                                fontSize: "12px",
                                                color: "#1d64c8",
                                                textDecoration: "none",
                                                fontWeight: 500,
                                            }}
                                        >
                                            View full size ↗
                                        </a>
                                    </div>
                                </>
                            ) : (
                                <div
                                    style={{
                                        padding: "32px 20px",
                                        textAlign: "center",
                                        color: "#9ca3af",
                                    }}
                                >
                                    <div
                                        style={{
                                            fontSize: "32px",
                                            marginBottom: "8px",
                                            opacity: 0.4,
                                        }}
                                    >
                                        📷
                                    </div>
                                    <div style={{ fontSize: "13px" }}>
                                        No evidence photo
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Offense History Timeline */}
                        {offenseHistory.length > 0 && (
                            <div style={s.card}>
                                <div style={s.cardHeader}>
                                    <span style={s.cardIcon}>🕐</span>
                                    <h3 style={s.cardTitle}>Offense History</h3>
                                    <span
                                        style={{
                                            marginLeft: "auto",
                                            fontSize: "11px",
                                            color: "#6b7280",
                                            background: "#f3f4f6",
                                            padding: "2px 8px",
                                            borderRadius: "20px",
                                            fontWeight: 600,
                                        }}
                                    >
                                        {offenseHistory.length} total
                                    </span>
                                </div>
                                <div style={{ padding: "8px 16px 16px" }}>
                                    {offenseHistory.map((offense, i) => {
                                        const osc =
                                            STATUS_CONFIG[offense.status] ||
                                            STATUS_CONFIG.recorded;
                                        const isCurrent =
                                            offense.id === violation.id;
                                        const isLast =
                                            i === offenseHistory.length - 1;
                                        return (
                                            <div
                                                key={offense.id}
                                                style={{
                                                    display: "flex",
                                                    gap: "12px",
                                                    paddingBottom: isLast
                                                        ? 0
                                                        : "4px",
                                                }}
                                            >
                                                {/* Timeline spine */}
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        flexDirection: "column",
                                                        alignItems: "center",
                                                        flexShrink: 0,
                                                        width: "28px",
                                                    }}
                                                >
                                                    <div
                                                        style={{
                                                            width: "28px",
                                                            height: "28px",
                                                            borderRadius: "50%",
                                                            background:
                                                                isCurrent
                                                                    ? "#1d64c8"
                                                                    : "#f3f4f6",
                                                            border: isCurrent
                                                                ? "2px solid #1d64c8"
                                                                : "2px solid #e5e7eb",
                                                            display: "flex",
                                                            alignItems:
                                                                "center",
                                                            justifyContent:
                                                                "center",
                                                            fontSize: "11px",
                                                            fontWeight: 800,
                                                            flexShrink: 0,
                                                            color: isCurrent
                                                                ? "#fff"
                                                                : "#6b7280",
                                                        }}
                                                    >
                                                        {offense.attempt_count ||
                                                            i + 1}
                                                    </div>
                                                    {!isLast && (
                                                        <div
                                                            style={{
                                                                width: "2px",
                                                                flex: 1,
                                                                minHeight:
                                                                    "20px",
                                                                background:
                                                                    "#f3f4f6",
                                                                margin: "3px 0",
                                                            }}
                                                        />
                                                    )}
                                                </div>
                                                {/* Content */}
                                                <div
                                                    style={{
                                                        flex: 1,
                                                        paddingBottom: isLast
                                                            ? 0
                                                            : "12px",
                                                        paddingTop: "3px",
                                                    }}
                                                >
                                                    <div
                                                        style={{
                                                            display: "flex",
                                                            alignItems:
                                                                "center",
                                                            gap: "6px",
                                                            flexWrap: "wrap",
                                                        }}
                                                    >
                                                        <span
                                                            style={{
                                                                fontSize:
                                                                    "13px",
                                                                fontWeight:
                                                                    isCurrent
                                                                        ? 700
                                                                        : 500,
                                                                color: isCurrent
                                                                    ? "#1d64c8"
                                                                    : "#111827",
                                                            }}
                                                        >
                                                            {fmtDateShort(
                                                                offense.violation_date,
                                                            )}
                                                        </span>
                                                        {isCurrent && (
                                                            <span
                                                                style={{
                                                                    fontSize:
                                                                        "10px",
                                                                    fontWeight: 700,
                                                                    color: "#1d64c8",
                                                                    background:
                                                                        "#dbeafe",
                                                                    padding:
                                                                        "1px 6px",
                                                                    borderRadius:
                                                                        "10px",
                                                                }}
                                                            >
                                                                THIS RECORD
                                                            </span>
                                                        )}
                                                        <span
                                                            style={{
                                                                fontSize:
                                                                    "11px",
                                                                fontWeight: 600,
                                                                color: osc.color,
                                                                background:
                                                                    osc.bg,
                                                                padding:
                                                                    "1px 7px",
                                                                borderRadius:
                                                                    "10px",
                                                            }}
                                                        >
                                                            {osc.label}
                                                        </span>
                                                    </div>
                                                    {offense.location && (
                                                        <div
                                                            style={{
                                                                fontSize:
                                                                    "11.5px",
                                                                color: "#9ca3af",
                                                                marginTop:
                                                                    "2px",
                                                            }}
                                                        >
                                                            📍{" "}
                                                            {offense.location}
                                                        </div>
                                                    )}
                                                    {offense.officer && (
                                                        <div
                                                            style={{
                                                                fontSize:
                                                                    "11.5px",
                                                                color: "#9ca3af",
                                                                marginTop:
                                                                    "1px",
                                                            }}
                                                        >
                                                            Officer:{" "}
                                                            {
                                                                offense.officer
                                                                    .first_name
                                                            }{" "}
                                                            {
                                                                offense.officer
                                                                    .last_name
                                                            }
                                                        </div>
                                                    )}
                                                    {offense.id !==
                                                        violation.id && (
                                                        <Link
                                                            href={`/violations/${offense.id}`}
                                                            style={{
                                                                fontSize:
                                                                    "11.5px",
                                                                color: "#1d64c8",
                                                                textDecoration:
                                                                    "none",
                                                                fontWeight: 500,
                                                                display:
                                                                    "inline-block",
                                                                marginTop:
                                                                    "2px",
                                                            }}
                                                        >
                                                            View record ↗
                                                        </Link>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* ── Delete Modal ── */}
            {showDeleteModal && (
                <div style={s.modalOverlay}>
                    <div style={s.modal}>
                        <div style={s.modalIconWrap}>🗑️</div>
                        <h3 style={s.modalTitle}>Delete Violation Record?</h3>
                        <p style={s.modalText}>
                            This will permanently delete the violation record
                            for{" "}
                            <strong style={{ color: "#111827" }}>
                                {violation.violator_name}
                            </strong>
                            {violation.photo_evidence
                                ? " and its evidence photo"
                                : ""}
                            . This cannot be undone.
                        </p>
                        <div style={s.modalBtns}>
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                style={s.modalCancel}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDelete}
                                style={s.modalConfirm}
                            >
                                Yes, Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                input:focus, select:focus, textarea:focus {
                    outline: none !important;
                    border-color: #2e7ed6 !important;
                    box-shadow: 0 0 0 3px rgba(46,126,214,0.12) !important;
                }
            `}</style>
        </AuthenticatedLayout>
    );
}

// ─── Detail Field ─────────────────────────────────────────────────────────────
function DField({ label, value }) {
    if (value === null || value === undefined || value === "") return null;
    return (
        <div>
            <div style={s.dt}>{label}</div>
            <div style={s.dd}>{value}</div>
        </div>
    );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = {
    page: {
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        maxWidth: "1000px",
        margin: "0 auto",
    },

    breadcrumb: {
        display: "flex",
        alignItems: "center",
        gap: "6px",
        fontSize: "13px",
        color: "#6b7280",
    },
    breadcrumbLink: {
        color: "#1d64c8",
        fontWeight: 500,
        textDecoration: "none",
    },
    breadcrumbSep: { color: "#d1d5db" },
    breadcrumbCurrent: { color: "#111827", fontWeight: 500 },

    pageHeader: {
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "12px",
    },
    pageTitle: {
        fontSize: "20px",
        fontWeight: 800,
        color: "#111827",
        letterSpacing: "-0.4px",
    },
    pageMeta: {
        display: "flex",
        alignItems: "center",
        gap: "6px",
        fontSize: "13px",
        color: "#6b7280",
        marginTop: "4px",
        flexWrap: "wrap",
    },
    metaSep: { color: "#d1d5db" },
    plateChip: {
        fontFamily: "monospace",
        fontWeight: 700,
        color: "#374151",
        background: "#f3f4f6",
        padding: "1px 7px",
        borderRadius: "5px",
        letterSpacing: "1.5px",
    },

    statusBadge: {
        display: "inline-flex",
        alignItems: "center",
        gap: "5px",
        padding: "3px 10px",
        borderRadius: "20px",
        fontSize: "12px",
        fontWeight: 600,
    },
    statusDot: {
        width: "6px",
        height: "6px",
        borderRadius: "50%",
        flexShrink: 0,
    },

    actionBar: { display: "flex", flexWrap: "wrap", gap: "8px" },

    twoCol: {
        display: "grid",
        gridTemplateColumns: "1fr 320px",
        gap: "16px",
        alignItems: "start",
    },

    card: {
        background: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: "12px",
        overflow: "hidden",
        boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
        marginBottom: "16px",
    },
    cardHeader: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "12px 16px",
        borderBottom: "1px solid #f3f4f6",
        background: "#fafafa",
    },
    cardIcon: { fontSize: "16px" },
    cardTitle: { fontSize: "13.5px", fontWeight: 700, color: "#111827" },
    cardBody: { padding: "16px" },

    dl: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 20px" },
    dt: {
        fontSize: "10.5px",
        fontWeight: 600,
        color: "#9ca3af",
        textTransform: "uppercase",
        letterSpacing: "0.06em",
        marginBottom: "2px",
    },
    dd: { fontSize: "13.5px", fontWeight: 500, color: "#111827" },

    mapLink: {
        display: "inline-flex",
        alignItems: "center",
        gap: "4px",
        fontSize: "12px",
        color: "#1d64c8",
        textDecoration: "none",
        fontWeight: 500,
        padding: "3px 8px",
        background: "#eff6ff",
        borderRadius: "6px",
        border: "1px solid #bfdbfe",
        whiteSpace: "nowrap",
        flexShrink: 0,
    },

    // Buttons
    btnBlue: {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "8px 16px",
        background: "#1d64c8",
        border: "none",
        borderRadius: "8px",
        color: "#fff",
        fontSize: "13px",
        fontWeight: 600,
        cursor: "pointer",
        fontFamily: "Inter, sans-serif",
        transition: "all 0.15s",
    },
    btnGhost: {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "8px 16px",
        background: "#fff",
        border: "1.5px solid #e5e7eb",
        borderRadius: "8px",
        color: "#374151",
        fontSize: "13px",
        fontWeight: 500,
        cursor: "pointer",
        fontFamily: "Inter, sans-serif",
        textDecoration: "none",
        transition: "all 0.15s",
    },
    btnAmber: {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "8px 16px",
        background: "#fffbeb",
        border: "1.5px solid #fde68a",
        borderRadius: "8px",
        color: "#d97706",
        fontSize: "13px",
        fontWeight: 600,
        cursor: "pointer",
        fontFamily: "Inter, sans-serif",
        transition: "all 0.15s",
    },
    btnDanger: {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "8px 16px",
        background: "#fef2f2",
        border: "1.5px solid #fecaca",
        borderRadius: "8px",
        color: "#dc2626",
        fontSize: "13px",
        fontWeight: 600,
        cursor: "pointer",
        fontFamily: "Inter, sans-serif",
        transition: "all 0.15s",
    },

    // Modal
    modalOverlay: {
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 999,
        padding: "16px",
        backdropFilter: "blur(2px)",
    },
    modal: {
        background: "#fff",
        borderRadius: "14px",
        padding: "32px 28px",
        maxWidth: "400px",
        width: "100%",
        textAlign: "center",
        boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
    },
    modalIconWrap: { fontSize: "36px", marginBottom: "12px" },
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
        color: "#fff",
        fontSize: "13.5px",
        fontWeight: 700,
        cursor: "pointer",
        fontFamily: "Inter, sans-serif",
    },
};

// Responsive two-col
if (typeof document !== "undefined") {
    const style = document.createElement("style");
    style.textContent = `@media (max-width: 768px) { .sv-two-col { grid-template-columns: 1fr !important; } }`;
    document.head.appendChild(style);
}
