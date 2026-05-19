import { Head, Link, router } from "@inertiajs/react";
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
function InfoRow({ label, value }) {
    return (
        <div
            style={{
                display: "flex",
                padding: "11px 16px",
                borderBottom: "1px solid #f1f5f9",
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
                    wordBreak: "break-word",
                    flex: 1,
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

// ─── Main Component ───────────────────────────────────────────────────────────
export default function Show({
    violation,
    violationType,
    offenseHistory = [],
    canEdit = false,
    canDelete = false,
    canSubmit = false,
    canGenerateTicket = false,
}) {
    const [confirmDel, setConfirmDel] = useState(false);
    const [confirmSubmit, setConfirmSubmit] = useState(false);
    const [confirmTicket, setConfirmTicket] = useState(false);
    const [lightbox,      setLightbox]      = useState(false); 

    const sc = STATUS_CONFIG[violation.status] || STATUS_CONFIG.recorded;

    const handleDelete = () => {
        router.delete(`/violations/${violation.id}`, {
            onSuccess: () => router.visit("/violations"),
        });
    };

    const handleSubmit = () => {
        router.post(
            `/violations/${violation.id}/submit`,
            {},
            {
                onSuccess: () => setConfirmSubmit(false),
            },
        );
    };

    const handleGenerateTicket = () => {
        router.post(
            `/violations/${violation.id}/generate-eticket`,
            {},
            {
                onSuccess: () => setConfirmTicket(false),
            },
        );
    };

    const repeatFine =
        parseFloat(violationType?.base_fine || 0) *
        parseFloat(violationType?.repeat_offense_multiplier || 1);

    return (
        <AuthenticatedLayout title="Violation Details">
            <Head title={`Violation #${violation.id}`} />

            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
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
                                }}
                            >
                                Violation #{violation.id}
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
                                    background: sc.bg,
                                    color: sc.color,
                                }}
                            >
                                <span
                                    style={{
                                        width: 7,
                                        height: 7,
                                        borderRadius: "50%",
                                        background: sc.color,
                                        display: "inline-block",
                                    }}
                                />
                                {sc.label}
                            </span>
                        </div>
                        <p
                            style={{
                                fontSize: 13,
                                color: "#6b7280",
                                marginTop: 4,
                            }}
                        >
                            Recorded on {formatDate(violation.created_at)}
                        </p>
                    </div>

                    {/* Action Buttons */}
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <Link href="/violations" style={btn.back}>
                            ← Back
                        </Link>

                        {canEdit && (
                            <Link
                                href={`/violations/${violation.id}/edit`}
                                style={btn.edit}
                            >
                                ✏️ Edit
                            </Link>
                        )}

                        {canSubmit && (
                            <button
                                onClick={() => setConfirmSubmit(true)}
                                style={btn.submit}
                            >
                                📤 Submit
                            </button>
                        )}

                        {canGenerateTicket && (
                            <button
                                onClick={() => setConfirmTicket(true)}
                                style={btn.ticket}
                            >
                                🎫 Issue E-Ticket
                            </button>
                        )}

                        {canDelete && (
                            <button
                                onClick={() => setConfirmDel(true)}
                                style={btn.delete}
                            >
                                🗑️ Delete
                            </button>
                        )}
                    </div>
                </div>

                {/* ── Fine Summary Banner ── */}
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns:
                            "repeat(auto-fit, minmax(180px, 1fr))",
                        gap: 12,
                    }}
                >
                    <div
                        style={summaryCard(
                            "#f0fdf4",
                            "#bbf7d0",
                            "#15803d",
                            "#166534",
                        )}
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
                            Base Fine
                        </div>
                        <div style={{ fontSize: 24, fontWeight: 700 }}>
                            {formatMoney(violationType?.base_fine)}
                        </div>
                        <div
                            style={{ fontSize: 12, marginTop: 2, opacity: 0.8 }}
                        >
                            {violationType?.name || "—"}
                        </div>
                    </div>

                    {violation.attempt_count > 1 && (
                        <div
                            style={summaryCard(
                                "#fef3c7",
                                "#fde68a",
                                "#d97706",
                                "#92400e",
                            )}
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
                                Repeat Fine (×
                                {parseFloat(
                                    violationType?.repeat_offense_multiplier ||
                                        1,
                                ).toFixed(1)}
                                )
                            </div>
                            <div style={{ fontSize: 24, fontWeight: 700 }}>
                                {formatMoney(repeatFine)}
                            </div>
                            <div
                                style={{
                                    fontSize: 12,
                                    marginTop: 2,
                                    opacity: 0.8,
                                }}
                            >
                                Offense #{violation.attempt_count}
                            </div>
                        </div>
                    )}

                    <div
                        style={summaryCard(
                            "#eff6ff",
                            "#bfdbfe",
                            "#1d64c8",
                            "#1e40af",
                        )}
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
                            Vehicle
                        </div>
                        <div style={{ fontSize: 24, fontWeight: 700 }}>
                            {VEHICLE_ICONS[violation.vehicle_type] || "🚗"}{" "}
                            {violation.vehicle_type}
                        </div>
                        <div
                            style={{
                                fontSize: 12,
                                marginTop: 2,
                                opacity: 0.8,
                                fontFamily: "monospace",
                                letterSpacing: 1,
                            }}
                        >
                            {violation.vehicle_plate || "No plate"}
                        </div>
                    </div>

                    <div
                        style={summaryCard(
                            "#f5f3ff",
                            "#ddd6fe",
                            "#7c3aed",
                            "#4c1d95",
                        )}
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
                            Offense #
                        </div>
                        <div style={{ fontSize: 24, fontWeight: 700 }}>
                            #{violation.attempt_count}
                        </div>
                        <div
                            style={{ fontSize: 12, marginTop: 2, opacity: 0.8 }}
                        >
                            {violation.attempt_count === 1
                                ? "First offense"
                                : "Repeat offender"}
                        </div>
                    </div>
                </div>

                {/* ── Main Grid ── */}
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
                            value={violation.violator_name}
                        />
                        <InfoRow
                            label="Contact"
                            value={violation.violator_contact}
                        />
                        <InfoRow label="Sex" value={violation.violator_sex} />
                        <InfoRow
                            label="Birthdate"
                            value={formatDate(violation.violator_birthdate)}
                        />
                        <InfoRow
                            label="Age"
                            value={
                                violation.violator_age
                                    ? `${violation.violator_age} years old`
                                    : null
                            }
                        />
                        <InfoRow
                            label="Address"
                            value={violation.violator_address}
                        />
                    </SectionCard>

                    {/* Violation Details */}
                    <SectionCard icon="📋" title="Violation Details">
                        <InfoRow label="Type" value={violationType?.name} />
                        <InfoRow label="Code" value={violationType?.code} />
                        <InfoRow
                            label="Date"
                            value={formatDate(violation.violation_date)}
                        />
                        <InfoRow label="Location" value={violation.location} />
                        {violation.latitude && violation.longitude && (
                            <InfoRow
                                label="Coordinates"
                                value={`${violation.latitude}, ${violation.longitude}`}
                            />
                        )}
                        <InfoRow
                            label="Description"
                            value={violation.description}
                        />
                    </SectionCard>

                    {/* Vehicle Info */}
                    <SectionCard icon="🚗" title="Vehicle Information">
                        <InfoRow
                            label="Type"
                            value={`${VEHICLE_ICONS[violation.vehicle_type] || ""} ${violation.vehicle_type}`}
                        />
                        <InfoRow
                            label="Plate Number"
                            value={violation.vehicle_plate}
                        />
                        <InfoRow
                            label="License Number"
                            value={violation.vehicle_license_number}
                        />
                    </SectionCard>

                    {/* Officer Info */}
                    <SectionCard icon="👮" title="Officer Information">
                        <InfoRow
                            label="Officer"
                            value={
                                violation.officer
                                    ? `${violation.officer.first_name} ${violation.officer.last_name}`
                                    : null
                            }
                        />
                        <InfoRow
                            label="Badge #"
                            value={violation.officer?.badge_number}
                        />
                        <InfoRow
                            label="Department"
                            value={violation.officer?.department}
                        />
                        <InfoRow
                            label="Recorded"
                            value={formatDate(violation.created_at)}
                        />
                        <InfoRow
                            label="Updated"
                            value={formatDate(violation.updated_at)}
                        />
                    </SectionCard>
                </div>

                {/* ── Photo Evidence ── */}
                {violation.photo_evidence && (
                    <SectionCard icon="📷" title="Photo Evidence">
                        <div style={{ padding: 16 }}>
                            <img
                                src={`/storage/${violation.photo_evidence}`}
                                alt="Evidence"
                                onClick={() => setLightbox(true)}
                                style={{
                                    width: "100%",
                                    maxHeight: 400,
                                    objectFit: "cover",
                                    borderRadius: 10,
                                    border: "1px solid #e5e7eb",
                                    cursor: "zoom-in",
                                }}
                            />
                        </div>
                    </SectionCard>
                )}

                {/* ── Lightbox ── */}
                {lightbox && (
                    <div
                        onClick={() => setLightbox(false)}
                        style={{
                            position: "fixed",
                            inset: 0,
                            zIndex: 9999,
                            background: "rgba(0,0,0,0.92)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            padding: 16,
                            animation: "fadeIn 0.18s ease",
                        }}
                    >
                        {/* Close button */}
                        <button
                            onClick={() => setLightbox(false)}
                            style={{
                                position: "absolute",
                                top: 16,
                                right: 16,
                                background: "rgba(255,255,255,0.15)",
                                border: "1px solid rgba(255,255,255,0.2)",
                                color: "#fff",
                                borderRadius: "50%",
                                width: 40,
                                height: 40,
                                fontSize: 18,
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                backdropFilter: "blur(4px)",
                            }}
                        >
                            ✕
                        </button>

                        {/* Image — stop click from closing when clicking the image itself */}
                        <img
                            src={`/storage/${violation.photo_evidence}`}
                            alt="Evidence Fullscreen"
                            onClick={(e) => e.stopPropagation()}
                            style={{
                                maxWidth: "100%",
                                maxHeight: "90vh",
                                objectFit: "contain",
                                borderRadius: 8,
                                boxShadow: "0 25px 80px rgba(0,0,0,0.6)",
                            }}
                        />
                    </div>
                )}

                {/* ── Offense History ── */}
                {offenseHistory.length > 0 && (
                    <SectionCard
                        icon="📜"
                        title={`Offense History (${offenseHistory.length} record${offenseHistory.length !== 1 ? "s" : ""})`}
                    >
                        <div style={{ padding: "8px 0" }}>
                            {offenseHistory.map((h, i) => {
                                const hsc =
                                    STATUS_CONFIG[h.status] ||
                                    STATUS_CONFIG.recorded;
                                const isCurrent = h.id === violation.id;
                                return (
                                    <div
                                        key={h.id}
                                        style={{
                                            display: "flex",
                                            alignItems: "flex-start",
                                            gap: 14,
                                            padding: "12px 16px",
                                            background: isCurrent
                                                ? "#eff6ff"
                                                : "transparent",
                                            borderLeft: isCurrent
                                                ? "3px solid #1d64c8"
                                                : "3px solid transparent",
                                        }}
                                    >
                                        {/* Timeline dot */}
                                        <div
                                            style={{
                                                width: 28,
                                                height: 28,
                                                borderRadius: "50%",
                                                flexShrink: 0,
                                                background: isCurrent
                                                    ? "#1d64c8"
                                                    : "#e5e7eb",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                fontSize: 11,
                                                fontWeight: 700,
                                                color: isCurrent
                                                    ? "#fff"
                                                    : "#6b7280",
                                                marginTop: 2,
                                            }}
                                        >
                                            {i + 1}
                                        </div>

                                        <div style={{ flex: 1 }}>
                                            <div
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: 8,
                                                    flexWrap: "wrap",
                                                }}
                                            >
                                                <span
                                                    style={{
                                                        fontSize: 13,
                                                        fontWeight: 600,
                                                        color: "#111827",
                                                    }}
                                                >
                                                    {formatDate(
                                                        h.violation_date,
                                                    )}
                                                </span>
                                                <span
                                                    style={{
                                                        padding: "2px 8px",
                                                        borderRadius: 12,
                                                        fontSize: 11,
                                                        fontWeight: 600,
                                                        background: hsc.bg,
                                                        color: hsc.color,
                                                    }}
                                                >
                                                    {hsc.label}
                                                </span>
                                                {isCurrent && (
                                                    <span
                                                        style={{
                                                            padding: "2px 8px",
                                                            borderRadius: 12,
                                                            fontSize: 11,
                                                            fontWeight: 600,
                                                            background:
                                                                "#dbeafe",
                                                            color: "#1d4ed8",
                                                        }}
                                                    >
                                                        Current
                                                    </span>
                                                )}
                                            </div>
                                            <div
                                                style={{
                                                    fontSize: 12,
                                                    color: "#6b7280",
                                                    marginTop: 3,
                                                }}
                                            >
                                                {h.location ||
                                                    "No location recorded"}
                                            </div>
                                            {h.officer && (
                                                <div
                                                    style={{
                                                        fontSize: 12,
                                                        color: "#9ca3af",
                                                        marginTop: 2,
                                                    }}
                                                >
                                                    by {h.officer.first_name}{" "}
                                                    {h.officer.last_name}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </SectionCard>
                )}

                {/* ── E-Ticket Link ── */}
                {violation.eticket && (
                    <div
                        style={{
                            background: "#f0fdf4",
                            border: "1px solid #bbf7d0",
                            borderRadius: 12,
                            padding: "14px 18px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            flexWrap: "wrap",
                            gap: 10,
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 10,
                            }}
                        >
                            <span style={{ fontSize: 20 }}>🎫</span>
                            <div>
                                <div
                                    style={{
                                        fontSize: 13,
                                        fontWeight: 600,
                                        color: "#15803d",
                                    }}
                                >
                                    E-Ticket Issued
                                </div>
                                <div style={{ fontSize: 12, color: "#16a34a" }}>
                                    {violation.eticket.ticket_number}
                                </div>
                            </div>
                        </div>
                        <Link
                            href={`/etickets/${violation.eticket.id}`}
                            style={{
                                padding: "7px 16px",
                                borderRadius: 8,
                                background: "#15803d",
                                color: "#fff",
                                fontSize: 13,
                                fontWeight: 600,
                                textDecoration: "none",
                            }}
                        >
                            View E-Ticket →
                        </Link>
                    </div>
                )}
            </div>

            {/* ── Delete Modal ── */}
            {confirmDel && (
                <Modal
                    icon="🗑️"
                    title="Delete Violation?"
                    text="This action cannot be undone. The violation record will be permanently deleted."
                    confirmLabel="Yes, Delete"
                    confirmStyle={{ background: "#dc2626" }}
                    onCancel={() => setConfirmDel(false)}
                    onConfirm={handleDelete}
                />
            )}

            {/* ── Submit Modal ── */}
            {confirmSubmit && (
                <Modal
                    icon="📤"
                    title="Submit Violation?"
                    text="This will send the violation to the PNP Admin for review. You won't be able to edit it after submitting."
                    confirmLabel="Yes, Submit"
                    confirmStyle={{ background: "#1d64c8" }}
                    onCancel={() => setConfirmSubmit(false)}
                    onConfirm={handleSubmit}
                />
            )}

            {/* ── Issue Ticket Modal ── */}
            {confirmTicket && (
                <Modal
                    icon="🎫"
                    title="Issue E-Ticket?"
                    text="This will generate an electronic ticket for this violation and notify the violator."
                    confirmLabel="Yes, Issue Ticket"
                    confirmStyle={{ background: "#d97706" }}
                    onCancel={() => setConfirmTicket(false)}
                    onConfirm={handleGenerateTicket}
                />
            )}

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(-8px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </AuthenticatedLayout>
    );
}

// ─── Reusable Confirm Modal ───────────────────────────────────────────────────
function Modal({
    icon,
    title,
    text,
    confirmLabel,
    confirmStyle,
    onCancel,
    onConfirm,
}) {
    return (
        <div
            style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0,0,0,0.45)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 999,
                padding: 16,
            }}
            onClick={onCancel}
        >
            <div
                style={{
                    background: "#fff",
                    borderRadius: 14,
                    padding: "32px 28px",
                    maxWidth: 400,
                    width: "100%",
                    textAlign: "center",
                    boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
                    animation: "fadeIn 0.18s ease",
                }}
                onClick={(e) => e.stopPropagation()}
            >
                <div style={{ fontSize: 40, marginBottom: 12 }}>{icon}</div>
                <h3
                    style={{
                        fontSize: 17,
                        fontWeight: 700,
                        color: "#111827",
                        marginBottom: 8,
                    }}
                >
                    {title}
                </h3>
                <p
                    style={{
                        fontSize: 13.5,
                        color: "#6b7280",
                        lineHeight: 1.6,
                        marginBottom: 24,
                    }}
                >
                    {text}
                </p>
                <div style={{ display: "flex", gap: 10 }}>
                    <button
                        onClick={onCancel}
                        style={{
                            flex: 1,
                            padding: "10px 0",
                            borderRadius: 8,
                            border: "1.5px solid #e5e7eb",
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
                        onClick={onConfirm}
                        style={{
                            flex: 1,
                            padding: "10px 0",
                            borderRadius: 8,
                            border: "none",
                            color: "#fff",
                            fontWeight: 600,
                            fontSize: 14,
                            cursor: "pointer",
                            fontFamily: "Inter, sans-serif",
                            ...confirmStyle,
                        }}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function summaryCard(bg, border, color, darkColor) {
    return {
        background: bg,
        border: `1px solid ${border}`,
        borderRadius: 12,
        padding: "16px 20px",
        color: darkColor,
    };
}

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
        border: "1px solid #bfdbfe",
        background: "#eff6ff",
        color: "#1d64c8",
        fontSize: 13,
        fontWeight: 600,
        textDecoration: "none",
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontFamily: "Inter, sans-serif",
    },
    submit: {
        padding: "8px 16px",
        borderRadius: 8,
        border: "none",
        background: "#1d64c8",
        color: "#fff",
        fontSize: 13,
        fontWeight: 600,
        cursor: "pointer",
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontFamily: "Inter, sans-serif",
    },
    ticket: {
        padding: "8px 16px",
        borderRadius: 8,
        border: "none",
        background: "#d97706",
        color: "#fff",
        fontSize: 13,
        fontWeight: 600,
        cursor: "pointer",
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontFamily: "Inter, sans-serif",
    },
    delete: {
        padding: "8px 16px",
        borderRadius: 8,
        border: "1px solid #fecaca",
        background: "#fef2f2",
        color: "#dc2626",
        fontSize: 13,
        fontWeight: 600,
        cursor: "pointer",
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontFamily: "Inter, sans-serif",
    },
};
