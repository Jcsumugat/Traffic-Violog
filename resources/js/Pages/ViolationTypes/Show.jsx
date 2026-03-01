import { useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const formatMoney = v =>
    `₱${parseFloat(v || 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

const formatDate = d =>
    d ? new Date(d).toLocaleDateString("en-PH", { month: "long", day: "numeric", year: "numeric" }) : "—";

const formatDateTime = d =>
    d ? new Date(d).toLocaleString("en-PH", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";

/**
 * Calculate fine based on attempt count and multiplier.
 * attempt 1 → base_fine × 1.0
 * attempt 2 → base_fine × multiplier
 * attempt 3 → base_fine × multiplier²
 */
const calcFine = (baseFine, multiplier, attempt) =>
    parseFloat(baseFine || 0) * Math.pow(parseFloat(multiplier || 1), attempt - 1);

const STATUS_CONFIG = {
    recorded:  { label: "Recorded",  bg: "#dbeafe", color: "#1d4ed8", dot: "#3b82f6" },
    submitted: { label: "Submitted", bg: "#f3f4f6", color: "#374151", dot: "#9ca3af" },
    ticketed:  { label: "Ticketed",  bg: "#fef3c7", color: "#92400e", dot: "#d97706" },
    paid:      { label: "Paid",      bg: "#dcfce7", color: "#166534", dot: "#22c55e" },
    contested: { label: "Contested", bg: "#ede9fe", color: "#5b21b6", dot: "#8b5cf6" },
    dismissed: { label: "Dismissed", bg: "#f3f4f6", color: "#6b7280", dot: "#d1d5db" },
};

const VEHICLE_ICONS = { Car: "🚗", Motorcycle: "🏍️", Van: "🚐", Others: "🚛" };

function StatusBadge({ status }) {
    const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.recorded;
    return (
        <span style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            padding: "4px 12px", borderRadius: 20, fontSize: 13, fontWeight: 600,
            background: cfg.bg, color: cfg.color,
        }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: cfg.dot, display: "inline-block" }} />
            {cfg.label}
        </span>
    );
}

function InfoRow({ label, value, highlight }) {
    return (
        <div style={{
            display: "flex", padding: "11px 16px",
            borderBottom: "1px solid #f1f5f9",
        }}>
            <div style={{
                width: 160, fontSize: 12, fontWeight: 600, color: "#9ca3af",
                textTransform: "uppercase", letterSpacing: ".5px", flexShrink: 0, paddingTop: 1,
            }}>{label}</div>
            <div style={{
                fontSize: 14, color: highlight ? "#1d4ed8" : "#111827",
                fontWeight: highlight ? 600 : 400, wordBreak: "break-word",
            }}>{value || "—"}</div>
        </div>
    );
}

function Section({ title, icon, children }) {
    return (
        <div style={{
            background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12,
            overflow: "hidden", marginBottom: 20,
        }}>
            <div style={{
                padding: "14px 20px", borderBottom: "1px solid #e5e7eb",
                display: "flex", alignItems: "center", gap: 10,
                background: "#fafafa",
            }}>
                <span style={{ fontSize: 18 }}>{icon}</span>
                <span style={{ fontSize: 15, fontWeight: 700, color: "#111827" }}>{title}</span>
            </div>
            <div>{children}</div>
        </div>
    );
}

// ─── Offense History Timeline ─────────────────────────────────────────────────
function OffenseHistory({ history, currentId, baseFine, multiplier }) {
    if (!history || history.length === 0) return null;

    return (
        <Section title="Offense History" icon="📜">
            <div style={{ padding: "16px 20px" }}>
                <div style={{
                    fontSize: 12, color: "#6b7280", marginBottom: 16,
                    background: "#fef3c7", border: "1px solid #fde68a",
                    borderRadius: 8, padding: "8px 12px",
                }}>
                    ⚠️ This violator has <strong>{history.length}</strong> recorded offense(s) for this violation type.
                    Fines escalate with each repeat offense.
                </div>

                <div style={{ position: "relative" }}>
                    {/* Vertical line */}
                    {history.length > 1 && (
                        <div style={{
                            position: "absolute", left: 19, top: 24, bottom: 24,
                            width: 2, background: "#e5e7eb", zIndex: 0,
                        }} />
                    )}

                    {history.map((offense, i) => {
                        const isCurrent = offense.id === currentId;
                        const fine = calcFine(baseFine, multiplier, offense.attempt_count);
                        const ordinal = ["1st", "2nd", "3rd"][i] || `${i + 1}th`;

                        return (
                            <div key={offense.id} style={{
                                display: "flex", gap: 14, marginBottom: i < history.length - 1 ? 16 : 0,
                                position: "relative", zIndex: 1,
                            }}>
                                {/* Dot */}
                                <div style={{
                                    width: 40, height: 40, borderRadius: "50%", flexShrink: 0,
                                    background: isCurrent ? "#1d64c8" : "#f3f4f6",
                                    border: `2px solid ${isCurrent ? "#1d64c8" : "#e5e7eb"}`,
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    fontSize: 11, fontWeight: 700,
                                    color: isCurrent ? "#fff" : "#6b7280",
                                }}>{ordinal}</div>

                                {/* Card */}
                                <div style={{
                                    flex: 1, border: `1px solid ${isCurrent ? "#bfdbfe" : "#e5e7eb"}`,
                                    borderRadius: 10, padding: "12px 16px",
                                    background: isCurrent ? "#eff6ff" : "#fafafa",
                                }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
                                        <div>
                                            <div style={{ fontWeight: 700, color: "#111827", fontSize: 14 }}>
                                                {ordinal} Offense
                                                {isCurrent && (
                                                    <span style={{
                                                        marginLeft: 8, fontSize: 11, fontWeight: 600,
                                                        background: "#1d64c8", color: "#fff",
                                                        padding: "2px 7px", borderRadius: 10,
                                                    }}>Current</span>
                                                )}
                                            </div>
                                            <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>
                                                {formatDate(offense.violation_date)} · {offense.location || "Location not recorded"}
                                            </div>
                                        </div>
                                        <div style={{ textAlign: "right" }}>
                                            <div style={{
                                                fontSize: 16, fontWeight: 700,
                                                color: i === 0 ? "#15803d" : i === 1 ? "#d97706" : "#dc2626",
                                            }}>{formatMoney(fine)}</div>
                                            {i > 0 && (
                                                <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 1 }}>
                                                    ×{parseFloat(multiplier).toFixed(1)} multiplier applied
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div style={{ marginTop: 8, display: "flex", gap: 8, alignItems: "center" }}>
                                        <StatusBadge status={offense.status} />
                                        {offense.officer && (
                                            <span style={{ fontSize: 12, color: "#9ca3af" }}>
                                                by {offense.officer.first_name} {offense.officer.last_name}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </Section>
    );
}

// ─── Fine Breakdown Card ──────────────────────────────────────────────────────
function FineBreakdown({ violation, violationType }) {
    const attempt = violation.attempt_count || 1;
    const baseFine = parseFloat(violationType?.base_fine || 0);
    const multiplier = parseFloat(violationType?.repeat_offense_multiplier || 1);
    const currentFine = calcFine(baseFine, multiplier, attempt);

    const rows = [
        { label: "1st Offense", fine: baseFine, active: attempt === 1 },
        { label: "2nd Offense", fine: calcFine(baseFine, multiplier, 2), active: attempt === 2 },
        { label: "3rd Offense", fine: calcFine(baseFine, multiplier, 3), active: attempt === 3 },
    ];

    return (
        <div style={{
            background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12,
            overflow: "hidden", marginBottom: 20,
        }}>
            <div style={{
                background: "linear-gradient(135deg, #0a2d6e 0%, #1554a0 60%, #2e7ed6 100%)",
                padding: "20px 24px",
            }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.65)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>
                    Fine Amount Due
                </div>
                <div style={{ fontSize: 36, fontWeight: 800, color: "#fff", letterSpacing: -1 }}>
                    {formatMoney(currentFine)}
                </div>
                <div style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", marginTop: 4 }}>
                    {violationType?.name} · {["1st", "2nd", "3rd"][attempt - 1] || `${attempt}th`} Offense
                </div>
            </div>

            <div style={{ padding: "16px 20px" }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 12 }}>
                    Fine Schedule
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {rows.map(({ label, fine, active }) => (
                        <div key={label} style={{
                            display: "flex", justifyContent: "space-between", alignItems: "center",
                            padding: "10px 14px", borderRadius: 8,
                            background: active ? "#eff6ff" : "#fafafa",
                            border: `1px solid ${active ? "#bfdbfe" : "#f1f5f9"}`,
                        }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <div style={{
                                    width: 8, height: 8, borderRadius: "50%",
                                    background: active ? "#1d64c8" : "#d1d5db",
                                }} />
                                <span style={{ fontSize: 13, fontWeight: active ? 700 : 500, color: active ? "#1d4ed8" : "#6b7280" }}>
                                    {label}
                                </span>
                                {active && (
                                    <span style={{
                                        fontSize: 10, fontWeight: 700, background: "#1d64c8",
                                        color: "#fff", padding: "1px 6px", borderRadius: 8,
                                    }}>THIS OFFENSE</span>
                                )}
                            </div>
                            <span style={{
                                fontSize: 14, fontWeight: 700,
                                color: active ? "#1d4ed8" : "#9ca3af",
                            }}>{formatMoney(fine)}</span>
                        </div>
                    ))}
                </div>

                {multiplier > 1 && (
                    <div style={{
                        marginTop: 12, padding: "8px 12px", background: "#fef3c7",
                        border: "1px solid #fde68a", borderRadius: 8, fontSize: 12, color: "#92400e",
                    }}>
                        💡 Repeat multiplier: ×{multiplier.toFixed(2)} per offense (Base: {formatMoney(baseFine)})
                    </div>
                )}
            </div>
        </div>
    );
}

// ─── Delete Modal ─────────────────────────────────────────────────────────────
function DeleteModal({ violation, onClose, onConfirm }) {
    return (
        <div style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)",
            zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
        }} onClick={onClose}>
            <div style={{
                background: "#fff", borderRadius: 16, padding: 28,
                width: "100%", maxWidth: 400,
                boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
            }} onClick={e => e.stopPropagation()}>
                <div style={{ fontSize: 40, textAlign: "center", marginBottom: 12 }}>🗑️</div>
                <h3 style={{ margin: "0 0 8px", fontSize: 18, fontWeight: 700, color: "#111827", textAlign: "center" }}>
                    Delete This Violation?
                </h3>
                <p style={{ margin: "0 0 24px", fontSize: 14, color: "#6b7280", textAlign: "center", lineHeight: 1.6 }}>
                    Violation record for <strong style={{ color: "#111827" }}>{violation.violator_name}</strong> will be permanently deleted. This cannot be undone.
                </p>
                <div style={{ display: "flex", gap: 10 }}>
                    <button onClick={onClose} style={{
                        flex: 1, padding: "10px 0", borderRadius: 8,
                        border: "1px solid #e5e7eb", background: "#fff",
                        color: "#374151", fontWeight: 600, fontSize: 14, cursor: "pointer",
                    }}>Cancel</button>
                    <button onClick={onConfirm} style={{
                        flex: 1, padding: "10px 0", borderRadius: 8, border: "none",
                        background: "#dc2626", color: "#fff",
                        fontWeight: 600, fontSize: 14, cursor: "pointer",
                    }}>Delete</button>
                </div>
            </div>
        </div>
    );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function ViolationsShow({ violation, violationType, offenseHistory = [], canEdit = false, canDelete = false, canSubmit = false, canGenerateTicket = false }) {
    const { auth } = usePage().props;
    const role = auth?.user?.role;

    const [showDelete, setShowDelete] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [flash, setFlash] = useState(null);

    const attempt = violation.attempt_count || 1;
    const baseFine = parseFloat(violationType?.base_fine || 0);
    const multiplier = parseFloat(violationType?.repeat_offense_multiplier || 1);
    const currentFine = calcFine(baseFine, multiplier, attempt);

    const showFlash = (type, msg) => {
        setFlash({ type, msg });
        setTimeout(() => setFlash(null), 3500);
    };

    const handleSubmit = () => {
        setSubmitting(true);
        router.post(route("violations.submit", violation.id), {}, {
            onSuccess: () => { setSubmitting(false); showFlash("success", "Violation submitted to PNP Admin."); },
            onError:   () => { setSubmitting(false); showFlash("error", "Failed to submit."); },
        });
    };

    const handleGenerateTicket = () => {
        setGenerating(true);
        router.post(route("etickets.generateFromViolation", violation.id), {}, {
            onSuccess: () => { setGenerating(false); showFlash("success", "E-Ticket generated successfully."); },
            onError:   () => { setGenerating(false); showFlash("error", "Failed to generate ticket."); },
        });
    };

    const handleDelete = () => {
        router.delete(route("violations.destroy", violation.id), {
            onSuccess: () => router.visit(route("violations.index")),
            onError:   () => showFlash("error", "Failed to delete."),
        });
    };

    return (
        <AuthenticatedLayout title="Violation Details">
            <Head title={`Violation — ${violation.violator_name}`} />

            {/* Flash */}
            {flash && (
                <div style={{
                    position: "fixed", top: 24, right: 24, zIndex: 9999,
                    padding: "12px 20px", borderRadius: 10,
                    background: flash.type === "success" ? "#15803d" : "#dc2626",
                    color: "#fff", fontWeight: 600, fontSize: 14,
                    boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
                    display: "flex", alignItems: "center", gap: 8,
                    animation: "slideIn .25s ease",
                }}>
                    {flash.type === "success" ? "✓" : "✕"} {flash.msg}
                </div>
            )}

            {showDelete && (
                <DeleteModal
                    violation={violation}
                    onClose={() => setShowDelete(false)}
                    onConfirm={handleDelete}
                />
            )}

            <div style={{ padding: 24, fontFamily: "Inter, sans-serif", maxWidth: 1100, margin: "0 auto" }}>

                {/* ── Breadcrumb + Header ── */}
                <div style={{ marginBottom: 24 }}>
                    <div style={{ fontSize: 13, color: "#9ca3af", marginBottom: 8 }}>
                        <Link href={route("violations.index")} style={{ color: "#1d64c8", textDecoration: "none" }}>
                            Violations
                        </Link>
                        {" / "}
                        <span style={{ color: "#374151" }}>{violation.violator_name}</span>
                    </div>

                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                        <div>
                            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                                <h1 style={{ fontSize: 26, fontWeight: 800, color: "#111827", margin: 0 }}>
                                    {violation.violator_name}
                                </h1>
                                <StatusBadge status={violation.status} />
                                {attempt > 1 && (
                                    <span style={{
                                        fontSize: 12, fontWeight: 700,
                                        background: "#fef3c7", color: "#92400e",
                                        border: "1px solid #fde68a", padding: "3px 10px",
                                        borderRadius: 20,
                                    }}>
                                        ⚠️ {["", "1st", "2nd", "3rd"][attempt] || `${attempt}th`} Repeat Offense
                                    </span>
                                )}
                            </div>
                            <div style={{ fontSize: 14, color: "#6b7280", marginTop: 4 }}>
                                {VEHICLE_ICONS[violation.vehicle_type]} {violation.vehicle_type} · {violationType?.name} · {formatDate(violation.violation_date)}
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                            <Link href={route("violations.index")} style={{
                                padding: "9px 16px", borderRadius: 8,
                                border: "1px solid #e5e7eb", background: "#fff",
                                color: "#374151", fontWeight: 600, fontSize: 14,
                                textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 6,
                            }}>← Back</Link>

                            {canEdit && (
                                <Link href={route("violations.edit", violation.id)} style={{
                                    padding: "9px 16px", borderRadius: 8,
                                    border: "1px solid #c7d2fe", background: "#eef2ff",
                                    color: "#4338ca", fontWeight: 600, fontSize: 14,
                                    textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 6,
                                }}>✏️ Edit</Link>
                            )}

                            {canSubmit && violation.status === "recorded" && (
                                <button onClick={handleSubmit} disabled={submitting} style={{
                                    padding: "9px 16px", borderRadius: 8, border: "none",
                                    background: submitting ? "#93c5fd" : "#1d64c8",
                                    color: "#fff", fontWeight: 600, fontSize: 14,
                                    cursor: submitting ? "not-allowed" : "pointer",
                                    display: "inline-flex", alignItems: "center", gap: 6,
                                }}>
                                    {submitting ? "Submitting..." : "📤 Submit to Admin"}
                                </button>
                            )}

                            {canGenerateTicket && violation.status === "submitted" && (
                                <button onClick={handleGenerateTicket} disabled={generating} style={{
                                    padding: "9px 16px", borderRadius: 8, border: "none",
                                    background: generating ? "#fcd34d" : "#d97706",
                                    color: "#fff", fontWeight: 600, fontSize: 14,
                                    cursor: generating ? "not-allowed" : "pointer",
                                    display: "inline-flex", alignItems: "center", gap: 6,
                                }}>
                                    {generating ? "Generating..." : "🎫 Issue E-Ticket"}
                                </button>
                            )}

                            {canDelete && (
                                <button onClick={() => setShowDelete(true)} style={{
                                    padding: "9px 14px", borderRadius: 8,
                                    border: "1px solid #fecaca", background: "#fef2f2",
                                    color: "#dc2626", fontWeight: 600, fontSize: 14,
                                    cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6,
                                }}>🗑️</button>
                            )}
                        </div>
                    </div>
                </div>

                {/* ── Two-column layout ── */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20, alignItems: "start" }}>

                    {/* ── Left Column ── */}
                    <div>
                        {/* Violator Info */}
                        <Section title="Violator Information" icon="👤">
                            <InfoRow label="Full Name"   value={violation.violator_name} highlight />
                            <InfoRow label="Contact"     value={violation.violator_contact} />
                            <InfoRow label="Sex"         value={violation.violator_sex} />
                            <InfoRow label="Birthdate"   value={formatDate(violation.violator_birthdate)} />
                            <InfoRow label="Age"         value={violation.violator_age ? `${violation.violator_age} years old` : null} />
                            <div style={{ borderBottom: "none" }}>
                                <InfoRow label="Address" value={violation.violator_address} />
                            </div>
                        </Section>

                        {/* Vehicle Info */}
                        <Section title="Vehicle Information" icon={VEHICLE_ICONS[violation.vehicle_type] || "🚗"}>
                            <InfoRow label="Vehicle Type"    value={`${VEHICLE_ICONS[violation.vehicle_type]} ${violation.vehicle_type}`} />
                            <InfoRow label="Plate Number"    value={violation.vehicle_plate} highlight />
                            <div style={{ borderBottom: "none" }}>
                                <InfoRow label="License No."  value={violation.vehicle_license_number} />
                            </div>
                        </Section>

                        {/* Violation Info */}
                        <Section title="Violation Details" icon="⚖️">
                            <InfoRow label="Violation Type" value={violationType?.name} highlight />
                            <InfoRow label="Code"           value={violationType?.code} />
                            <InfoRow label="Date"           value={formatDate(violation.violation_date)} />
                            <InfoRow label="Location"       value={violation.location} />
                            {violation.latitude && violation.longitude && (
                                <InfoRow
                                    label="GPS"
                                    value={`${parseFloat(violation.latitude).toFixed(6)}, ${parseFloat(violation.longitude).toFixed(6)}`}
                                />
                            )}
                            <InfoRow label="Offense No."    value={`${["1st", "2nd", "3rd"][attempt - 1] || `${attempt}th`} Offense (Attempt #${attempt})`} />
                            <div style={{ borderBottom: "none" }}>
                                <InfoRow label="Description" value={violation.description} />
                            </div>
                        </Section>

                        {/* Offense History */}
                        <OffenseHistory
                            history={offenseHistory}
                            currentId={violation.id}
                            baseFine={baseFine}
                            multiplier={multiplier}
                        />

                        {/* Recording Info */}
                        <Section title="Record Information" icon="📋">
                            <InfoRow label="Recorded By"   value={violation.officer ? `${violation.officer.first_name} ${violation.officer.last_name}` : "—"} />
                            <InfoRow label="Badge No."     value={violation.officer?.badge_number} />
                            <InfoRow label="Status"        value={<StatusBadge status={violation.status} />} />
                            <InfoRow label="Created"       value={formatDateTime(violation.created_at)} />
                            <div style={{ borderBottom: "none" }}>
                                <InfoRow label="Last Updated" value={formatDateTime(violation.updated_at)} />
                            </div>
                        </Section>
                    </div>

                    {/* ── Right Column ── */}
                    <div>
                        {/* Fine Breakdown */}
                        <FineBreakdown violation={violation} violationType={violationType} />

                        {/* Evidence Photo */}
                        <div style={{
                            background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12,
                            overflow: "hidden", marginBottom: 20,
                        }}>
                            <div style={{
                                padding: "14px 20px", borderBottom: "1px solid #e5e7eb",
                                display: "flex", alignItems: "center", gap: 10,
                                background: "#fafafa",
                            }}>
                                <span style={{ fontSize: 18 }}>📸</span>
                                <span style={{ fontSize: 15, fontWeight: 700, color: "#111827" }}>Evidence Photo</span>
                            </div>

                            {violation.photo_evidence ? (
                                <div>
                                    <img
                                        src={`/storage/${violation.photo_evidence}`}
                                        alt="Evidence"
                                        style={{
                                            width: "100%", display: "block",
                                            maxHeight: 280, objectFit: "cover",
                                        }}
                                        onError={e => { e.target.style.display = "none"; e.target.nextSibling.style.display = "flex"; }}
                                    />
                                    <div style={{
                                        display: "none", padding: "32px 20px",
                                        flexDirection: "column", alignItems: "center",
                                        color: "#9ca3af", fontSize: 13,
                                    }}>
                                        <span style={{ fontSize: 32, marginBottom: 8 }}>🖼️</span>
                                        <span>Image could not be loaded</span>
                                    </div>
                                    <div style={{ padding: "10px 16px", borderTop: "1px solid #f1f5f9" }}>
                                        <a
                                            href={`/storage/${violation.photo_evidence}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            style={{
                                                fontSize: 13, color: "#1d64c8", textDecoration: "none",
                                                fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 4,
                                            }}
                                        >🔗 View Full Size</a>
                                    </div>
                                </div>
                            ) : (
                                <div style={{
                                    padding: "40px 20px", textAlign: "center",
                                    color: "#9ca3af",
                                }}>
                                    <div style={{ fontSize: 36, marginBottom: 8 }}>📷</div>
                                    <div style={{ fontSize: 13 }}>No photo evidence attached</div>
                                </div>
                            )}
                        </div>

                        {/* GPS Map Link */}
                        {violation.latitude && violation.longitude && (
                            <div style={{
                                background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12,
                                padding: "16px 20px", marginBottom: 20,
                            }}>
                                <div style={{ fontSize: 14, fontWeight: 700, color: "#111827", marginBottom: 8 }}>
                                    📍 GPS Location
                                </div>
                                <div style={{ fontSize: 13, color: "#6b7280", marginBottom: 10 }}>
                                    {parseFloat(violation.latitude).toFixed(6)}, {parseFloat(violation.longitude).toFixed(6)}
                                </div>
                                <a
                                    href={`https://maps.google.com/?q=${violation.latitude},${violation.longitude}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{
                                        display: "inline-flex", alignItems: "center", gap: 6,
                                        padding: "8px 14px", borderRadius: 8,
                                        background: "#eff6ff", border: "1px solid #bfdbfe",
                                        color: "#1d4ed8", fontWeight: 600, fontSize: 13,
                                        textDecoration: "none",
                                    }}
                                >🗺️ Open in Google Maps</a>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
                @keyframes slideIn {
                    from { opacity: 0; transform: translateX(20px); }
                    to   { opacity: 1; transform: translateX(0); }
                }
                @media (max-width: 768px) {
                    .show-grid { grid-template-columns: 1fr !important; }
                }
            `}</style>
        </AuthenticatedLayout>
    );
}