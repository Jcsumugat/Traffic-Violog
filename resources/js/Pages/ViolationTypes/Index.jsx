import { useState, useCallback, useRef, useEffect } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const formatMoney = v =>
    `₱${parseFloat(v || 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

const formatDate = d =>
    d ? new Date(d).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" }) : "—";

// ─── Sub-components ───────────────────────────────────────────────────────────

function ActivePill({ active }) {
    return (
        <span style={{
            display: "inline-flex", alignItems: "center", gap: 5,
            padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600,
            background: active ? "#dcfce7" : "#f3f4f6",
            color: active ? "#15803d" : "#6b7280",
        }}>
            <span style={{
                width: 7, height: 7, borderRadius: "50%",
                background: active ? "#22c55e" : "#d1d5db",
                display: "inline-block",
            }} />
            {active ? "Active" : "Inactive"}
        </span>
    );
}

function StatCard({ label, value, icon, color = "#1554a0", sub }) {
    return (
        <div style={{
            background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb",
            padding: "20px 24px", display: "flex", alignItems: "center", gap: 16,
        }}>
            <div style={{
                width: 48, height: 48, borderRadius: 12, background: `${color}18`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 22, flexShrink: 0,
            }}>{icon}</div>
            <div>
                <div style={{ fontSize: 22, fontWeight: 700, color: "#111827", lineHeight: 1.2 }}>{value}</div>
                <div style={{ fontSize: 13, color: "#6b7280", marginTop: 2 }}>{label}</div>
                {sub && <div style={{ fontSize: 12, color, marginTop: 2 }}>{sub}</div>}
            </div>
        </div>
    );
}

// ─── Actions Dropdown ─────────────────────────────────────────────────────────
function ActionsDropdown({ vt, onView, onEdit, onToggle, onDelete }) {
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
        <div style={{ position: "relative", display: "flex", justifyContent: "center" }} ref={ref}>
            <button
                onClick={() => setOpen((o) => !o)}
                style={{
                    display: "inline-flex", alignItems: "center",
                    justifyContent: "center", gap: 5,
                    padding: "6px 12px", borderRadius: 7,
                    border: "1px solid #e5e7eb",
                    background: open ? "#f3f4f6" : "#fff",
                    color: "#374151", fontSize: 13, fontWeight: 600,
                    cursor: "pointer", fontFamily: "Inter, sans-serif",
                    transition: "background 0.12s ease", whiteSpace: "nowrap",
                }}
            >
                Actions
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2.5"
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
                        position: "fixed", zIndex: 9999,
                        background: "#fff", border: "1px solid #e5e7eb",
                        borderRadius: 10, boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                        minWidth: 172, overflow: "hidden",
                        animation: "fadeDown 0.15s ease",
                    }}
                    ref={(el) => {
                        if (!el || !ref.current) return;
                        const trigger = ref.current.querySelector("button");
                        const rect = trigger.getBoundingClientRect();
                        const spaceBelow = window.innerHeight - rect.bottom;
                        const dropH = el.offsetHeight || 180;
                        el.style.top = spaceBelow < dropH
                            ? `${rect.top - dropH - 4}px`
                            : `${rect.bottom + 4}px`;
                        el.style.left = `${rect.right - el.offsetWidth}px`;
                    }}
                >
                    {/* View */}
                    <button
                        onClick={() => { setOpen(false); onView(vt); }}
                        style={{ ...itemStyle, border: "none", width: "100%", cursor: "pointer", fontFamily: "Inter, sans-serif" }}
                        onMouseEnter={e => e.currentTarget.style.background = "#f9fafb"}
                        onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                        </svg>
                        View Details
                    </button>

                    <div style={divider} />

                    {/* Edit */}
                    <button
                        onClick={() => { setOpen(false); onEdit(vt); }}
                        style={{ ...itemStyle, border: "none", width: "100%", cursor: "pointer", fontFamily: "Inter, sans-serif" }}
                        onMouseEnter={e => e.currentTarget.style.background = "#f9fafb"}
                        onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4338ca" strokeWidth="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                        <span style={{ color: "#4338ca" }}>Edit</span>
                    </button>

                    <div style={divider} />

                    {/* Toggle Active */}
                    <button
                        onClick={() => { setOpen(false); onToggle(vt); }}
                        style={{ ...itemStyle, border: "none", width: "100%", cursor: "pointer", fontFamily: "Inter, sans-serif" }}
                        onMouseEnter={e => e.currentTarget.style.background = vt.is_active ? "#fffbeb" : "#f0fdf4"}
                        onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    >
                        {vt.is_active ? (
                            <>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2">
                                    <circle cx="12" cy="12" r="10" />
                                    <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                                </svg>
                                <span style={{ color: "#d97706" }}>Deactivate</span>
                            </>
                        ) : (
                            <>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#15803d" strokeWidth="2">
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                                <span style={{ color: "#15803d" }}>Activate</span>
                            </>
                        )}
                    </button>

                    <div style={divider} />

                    {/* Delete */}
                    <button
                        onClick={() => { setOpen(false); onDelete(vt); }}
                        style={{ ...itemStyle, border: "none", width: "100%", cursor: "pointer", fontFamily: "Inter, sans-serif" }}
                        onMouseEnter={e => e.currentTarget.style.background = "#fef2f2"}
                        onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                            <path d="M10 11v6" /><path d="M14 11v6" />
                            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                        </svg>
                        <span style={{ color: "#dc2626" }}>Delete</span>
                    </button>
                </div>
            )}
        </div>
    );
}

const itemStyle = {
    display: "flex", alignItems: "center", gap: 9,
    padding: "9px 14px", fontSize: 13, fontWeight: 500,
    color: "#374151", textDecoration: "none",
    background: "transparent", transition: "background 0.1s ease",
    textAlign: "left",
};

const divider = { height: 1, background: "#f3f4f6" };

// ─── View Modal ───────────────────────────────────────────────────────────────
function ViewModal({ vt, onClose, onEdit }) {
    const repeatFine = parseFloat(vt.base_fine || 0) * parseFloat(vt.repeat_offense_multiplier || 1);

    return (
        <div style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)",
            zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
        }} onClick={onClose}>
            <div style={{
                background: "#fff", borderRadius: 16, width: "100%", maxWidth: 500,
                maxHeight: "90vh", overflowY: "auto",
                boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
            }} onClick={e => e.stopPropagation()}>

                {/* Header */}
                <div style={{
                    background: "linear-gradient(135deg, #0a2d6e 0%, #1554a0 60%, #2e7ed6 100%)",
                    borderRadius: "16px 16px 0 0", padding: "24px 24px 20px",
                    display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12,
                }}>
                    <div>
                        <div style={{
                            display: "inline-block", background: "rgba(255,255,255,0.15)",
                            borderRadius: 8, padding: "3px 10px", fontSize: 12,
                            fontWeight: 700, color: "#e0f2fe", letterSpacing: 1,
                            fontFamily: "monospace", marginBottom: 8,
                        }}>{vt.code}</div>
                        <div style={{ fontSize: 20, fontWeight: 700, color: "#fff" }}>{vt.name}</div>
                        <div style={{ marginTop: 8 }}>
                            <ActivePill active={vt.is_active} />
                        </div>
                    </div>
                    <button onClick={onClose} style={{
                        background: "rgba(255,255,255,0.15)", border: "none", color: "#fff",
                        borderRadius: 8, width: 32, height: 32, cursor: "pointer",
                        fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                    }}>×</button>
                </div>

                {/* Body */}
                <div style={{ padding: 24 }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
                        <div style={{
                            background: "#f0fdf4", border: "1px solid #bbf7d0",
                            borderRadius: 10, padding: "14px 16px", textAlign: "center",
                        }}>
                            <div style={{ fontSize: 11, fontWeight: 600, color: "#15803d", textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 4 }}>Base Fine</div>
                            <div style={{ fontSize: 22, fontWeight: 700, color: "#166534" }}>{formatMoney(vt.base_fine)}</div>
                        </div>
                        <div style={{
                            background: "#fef3c7", border: "1px solid #fde68a",
                            borderRadius: 10, padding: "14px 16px", textAlign: "center",
                        }}>
                            <div style={{ fontSize: 11, fontWeight: 600, color: "#d97706", textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 4 }}>Repeat Offense</div>
                            <div style={{ fontSize: 22, fontWeight: 700, color: "#92400e" }}>{formatMoney(repeatFine)}</div>
                            <div style={{ fontSize: 11, color: "#b45309", marginTop: 2 }}>×{parseFloat(vt.repeat_offense_multiplier || 1).toFixed(1)} multiplier</div>
                        </div>
                    </div>

                    <div style={{ border: "1px solid #e5e7eb", borderRadius: 10, overflow: "hidden", marginBottom: 20 }}>
                        {[
                            { label: "Code",        value: vt.code },
                            { label: "Name",        value: vt.name },
                            { label: "Description", value: vt.description || "No description provided." },
                            { label: "Multiplier",  value: `×${parseFloat(vt.repeat_offense_multiplier || 1).toFixed(2)}` },
                            { label: "Created",     value: formatDate(vt.created_at) },
                            { label: "Updated",     value: formatDate(vt.updated_at) },
                        ].map(({ label, value }, i, arr) => (
                            <div key={label} style={{
                                display: "flex", padding: "11px 16px",
                                borderBottom: i < arr.length - 1 ? "1px solid #f1f5f9" : "none",
                                background: i % 2 === 0 ? "#fff" : "#fafafa",
                            }}>
                                <div style={{ width: 120, fontSize: 12, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: ".5px", flexShrink: 0, paddingTop: 1 }}>
                                    {label}
                                </div>
                                <div style={{ fontSize: 14, color: "#111827", wordBreak: "break-word" }}>{value}</div>
                            </div>
                        ))}
                    </div>

                    <div style={{ display: "flex", gap: 10 }}>
                        <button onClick={onClose} style={{
                            flex: 1, padding: "10px 0", borderRadius: 8,
                            border: "1px solid #e5e7eb", background: "#fff",
                            color: "#374151", fontWeight: 600, fontSize: 14, cursor: "pointer",
                        }}>Close</button>
                        <button onClick={onEdit} style={{
                            flex: 1, padding: "10px 0", borderRadius: 8, border: "none",
                            background: "#1d64c8", color: "#fff",
                            fontWeight: 600, fontSize: 14, cursor: "pointer",
                        }}>Edit</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── Edit / Create Modal ──────────────────────────────────────────────────────
function EditModal({ vt, onClose, onSuccess }) {
    const isNew = !vt;
    const [form, setForm] = useState({
        code:                      vt?.code                      || "",
        name:                      vt?.name                      || "",
        description:               vt?.description               || "",
        base_fine:                 vt?.base_fine                 ?? "",
        repeat_offense_multiplier: vt?.repeat_offense_multiplier ?? 1.0,
        is_active:                 vt?.is_active                 ?? true,
    });
    const [errors,  setErrors]  = useState({});
    const [saving,  setSaving]  = useState(false);

    const set = (key, val) => setForm(f => ({ ...f, [key]: val }));
    const repeatFinePreview = parseFloat(form.base_fine || 0) * parseFloat(form.repeat_offense_multiplier || 1);

    const handleSubmit = () => {
        setSaving(true);
        const payload = { ...form, code: form.code.toUpperCase() };
        if (isNew) {
            router.post(route("violation-types.store"), payload, {
                onSuccess: () => { setSaving(false); onSuccess("Violation type created successfully."); },
                onError:   errs => { setSaving(false); setErrors(errs); },
            });
        } else {
            router.patch(route("violation-types.update", vt.id), payload, {
                onSuccess: () => { setSaving(false); onSuccess("Violation type updated successfully."); },
                onError:   errs => { setSaving(false); setErrors(errs); },
            });
        }
    };

    const inputStyle = (name) => ({
        width: "100%", padding: "9px 12px", borderRadius: 8,
        border: `1px solid ${errors[name] ? "#dc2626" : "#d1d5db"}`,
        fontSize: 14, color: "#111827", outline: "none", boxSizing: "border-box",
    });

    const labelStyle = {
        display: "block", fontSize: 12, fontWeight: 600, color: "#374151",
        marginBottom: 5, textTransform: "uppercase", letterSpacing: ".5px",
    };

    return (
        <div style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)",
            zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
        }} onClick={onClose}>
            <div style={{
                background: "#fff", borderRadius: 16, width: "100%", maxWidth: 520,
                maxHeight: "90vh", overflowY: "auto",
                boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
            }} onClick={e => e.stopPropagation()}>

                <div style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "20px 24px", borderBottom: "1px solid #e5e7eb",
                }}>
                    <div>
                        <div style={{ fontSize: 17, fontWeight: 700, color: "#111827" }}>
                            {isNew ? "Add Violation Type" : "Edit Violation Type"}
                        </div>
                        {!isNew && <div style={{ fontSize: 13, color: "#6b7280" }}>{vt.name}</div>}
                    </div>
                    <button onClick={onClose} style={{
                        background: "#f3f4f6", border: "none", color: "#374151",
                        borderRadius: 8, width: 32, height: 32, cursor: "pointer",
                        fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center",
                    }}>×</button>
                </div>

                <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 14 }}>
                    <div style={{ display: "grid", gridTemplateColumns: "120px 1fr", gap: 14 }}>
                        <div>
                            <label style={labelStyle}>Code</label>
                            <input
                                type="text" value={form.code} maxLength={10}
                                onChange={e => set("code", e.target.value.toUpperCase())}
                                placeholder="e.g. SPEED"
                                style={{ ...inputStyle("code"), fontFamily: "monospace", letterSpacing: 1 }}
                            />
                            {errors.code && <p style={{ margin: "4px 0 0", fontSize: 12, color: "#dc2626" }}>{errors.code}</p>}
                        </div>
                        <div>
                            <label style={labelStyle}>Violation Name</label>
                            <input
                                type="text" value={form.name} maxLength={100}
                                onChange={e => set("name", e.target.value)}
                                placeholder="e.g. Overspeeding"
                                style={inputStyle("name")}
                            />
                            {errors.name && <p style={{ margin: "4px 0 0", fontSize: 12, color: "#dc2626" }}>{errors.name}</p>}
                        </div>
                    </div>

                    <div>
                        <label style={labelStyle}>Description <span style={{ fontWeight: 400, color: "#9ca3af", textTransform: "none" }}>(optional)</span></label>
                        <textarea
                            value={form.description} rows={3} maxLength={500}
                            onChange={e => set("description", e.target.value)}
                            placeholder="Brief description of this violation..."
                            style={{ ...inputStyle("description"), resize: "vertical" }}
                        />
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                        <div>
                            <label style={labelStyle}>Base Fine (₱)</label>
                            <input
                                type="number" value={form.base_fine} min={0} step={0.01}
                                onChange={e => set("base_fine", e.target.value)}
                                placeholder="0.00" style={inputStyle("base_fine")}
                            />
                            {errors.base_fine && <p style={{ margin: "4px 0 0", fontSize: 12, color: "#dc2626" }}>{errors.base_fine}</p>}
                        </div>
                        <div>
                            <label style={labelStyle}>Repeat Multiplier</label>
                            <input
                                type="number" value={form.repeat_offense_multiplier} min={1} max={3} step={0.1}
                                onChange={e => set("repeat_offense_multiplier", e.target.value)}
                                placeholder="1.0" style={inputStyle("repeat_offense_multiplier")}
                            />
                            {errors.repeat_offense_multiplier && <p style={{ margin: "4px 0 0", fontSize: 12, color: "#dc2626" }}>{errors.repeat_offense_multiplier}</p>}
                        </div>
                    </div>

                    {form.base_fine > 0 && (
                        <div style={{
                            background: "#f0f9ff", border: "1px solid #bae6fd",
                            borderRadius: 8, padding: "10px 14px",
                            display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13,
                        }}>
                            <span style={{ color: "#0369a1" }}>
                                Repeat offense fine: <strong>{formatMoney(repeatFinePreview)}</strong>
                            </span>
                            <span style={{ color: "#0369a1", fontSize: 12 }}>×{parseFloat(form.repeat_offense_multiplier || 1).toFixed(1)}</span>
                        </div>
                    )}

                    {!isNew && (
                        <div>
                            <label style={labelStyle}>Status</label>
                            <select
                                value={form.is_active}
                                onChange={e => set("is_active", e.target.value === "true")}
                                style={{ ...inputStyle("is_active"), background: "#fff" }}
                            >
                                <option value={true}>Active</option>
                                <option value={false}>Inactive</option>
                            </select>
                        </div>
                    )}

                    {Object.keys(errors).length > 0 && (
                        <div style={{
                            background: "#fef2f2", border: "1px solid #fecaca",
                            borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#dc2626",
                        }}>
                            Please fix the errors above before saving.
                        </div>
                    )}

                    <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                        <button onClick={onClose} style={{
                            flex: 1, padding: "10px 0", borderRadius: 8,
                            border: "1px solid #e5e7eb", background: "#fff",
                            color: "#374151", fontWeight: 600, fontSize: 14, cursor: "pointer",
                        }}>Cancel</button>
                        <button onClick={handleSubmit} disabled={saving} style={{
                            flex: 2, padding: "10px 0", borderRadius: 8, border: "none",
                            background: saving ? "#93c5fd" : "#1d64c8",
                            color: "#fff", fontWeight: 600, fontSize: 14,
                            cursor: saving ? "not-allowed" : "pointer",
                        }}>
                            {saving ? "Saving..." : isNew ? "Create Violation Type" : "Save Changes"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── Delete Confirm Modal ─────────────────────────────────────────────────────
function DeleteModal({ vt, onClose, onConfirm }) {
    return (
        <div style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)",
            zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
        }} onClick={onClose}>
            <div style={{
                background: "#fff", borderRadius: 16, padding: 32,
                width: "100%", maxWidth: 400, boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
            }} onClick={e => e.stopPropagation()}>
                <h3 style={{ margin: "0 0 10px", fontSize: 18, fontWeight: 700, color: "#111827" }}>
                    Delete Violation Type?
                </h3>
                <p style={{ margin: "0 0 6px", fontSize: 14, color: "#6b7280", lineHeight: 1.6 }}>
                    <strong style={{ color: "#111827" }}>{vt.name}</strong> ({vt.code}) will be permanently deleted.
                </p>
                <p style={{ margin: "0 0 28px", fontSize: 13, color: "#dc2626", lineHeight: 1.5 }}>
                    This cannot be undone. Only types with no violations can be deleted.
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
export default function ViolationTypesIndex({ violationTypes, filters = {} }) {
    const items = violationTypes?.data || [];
    const total = violationTypes?.total || 0;

    const [search,       setSearch]       = useState(filters.search || "");
    const [filterStatus, setFilterStatus] = useState(filters.status || "");

    const [viewVT,   setViewVT]   = useState(null);
    const [editVT,   setEditVT]   = useState(null);
    const [deleteVT, setDeleteVT] = useState(null);
    const [flash,    setFlash]    = useState(null);

    const activeCount   = items.filter(v => v.is_active).length;
    const inactiveCount = items.filter(v => !v.is_active).length;
    const avgFine       = items.length
        ? items.reduce((s, v) => s + parseFloat(v.base_fine || 0), 0) / items.length
        : 0;

    const showFlash = (type, msg) => {
        setFlash({ type, msg });
        setTimeout(() => setFlash(null), 3500);
    };

    const applyFilters = useCallback((overrides = {}) => {
        const params = { search, status: filterStatus, ...overrides };
        Object.keys(params).forEach(k => !params[k] && delete params[k]);
        router.get(route("violation-types.index"), params, { preserveState: true, replace: true });
    }, [search, filterStatus]);

    const handleSearchKey  = e => { if (e.key === "Enter") applyFilters(); };
    const handleStatFilter = val => { setFilterStatus(val); applyFilters({ status: val }); };
    const clearFilters = () => {
        setSearch(""); setFilterStatus("");
        router.get(route("violation-types.index"), {}, { replace: true });
    };

    const hasFilters = search || filterStatus;

    const handleModalSuccess = (msg) => {
        setEditVT(null);
        showFlash("success", msg);
        router.reload({ preserveScroll: true });
    };

    const handleToggle = (vt) => {
        router.post(route("violation-types.toggleActive", vt.id), {}, {
            onSuccess: () => showFlash("success", `"${vt.name}" ${vt.is_active ? "deactivated" : "activated"}.`),
            onError:   () => showFlash("error", "Failed to update status."),
        });
    };

    const handleDelete = () => {
        router.delete(route("violation-types.destroy", deleteVT.id), {
            onSuccess: () => {
                setDeleteVT(null);
                showFlash("success", "Violation type deleted.");
                router.reload({ preserveScroll: true });
            },
            onError: () => {
                setDeleteVT(null);
                showFlash("error", "Cannot delete — this type has existing violations. Deactivate it instead.");
            },
        });
    };

    return (
        <AuthenticatedLayout title="Violation Types">
            <Head title="Violation Types" />

            {/* ── Flash ── */}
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

            {/* ── Modals ── */}
            {viewVT && (
                <ViewModal
                    vt={viewVT}
                    onClose={() => setViewVT(null)}
                    onEdit={() => { setViewVT(null); setEditVT(viewVT); }}
                />
            )}
            {editVT !== null && (
                <EditModal
                    vt={editVT || null}
                    onClose={() => setEditVT(null)}
                    onSuccess={handleModalSuccess}
                />
            )}
            {deleteVT && (
                <DeleteModal
                    vt={deleteVT}
                    onClose={() => setDeleteVT(null)}
                    onConfirm={handleDelete}
                />
            )}

            <div style={{ fontFamily: "Inter, sans-serif", display: "flex", flexDirection: "column", gap: 24 }}>

                {/* ── Header ── */}
                <div style={{
                    display: "flex", alignItems: "flex-start", justifyContent: "space-between",
                    flexWrap: "wrap", gap: 12, paddingBottom: 4,
                }}>
                    <div>
                        <h1 style={{ fontSize: 22, fontWeight: 700, color: "#111827", margin: 0 }}>Violation Types</h1>
                        <p style={{ fontSize: 14, color: "#6b7280", margin: "4px 0 0" }}>
                            Manage fine categories used by traffic officers
                        </p>
                    </div>
                    <button onClick={() => setEditVT(false)} style={{
                        display: "inline-flex", alignItems: "center", gap: 6,
                        padding: "9px 18px", borderRadius: 8, border: "none",
                        background: "#1d64c8", color: "#fff",
                        fontWeight: 600, fontSize: 13.5, cursor: "pointer",
                        fontFamily: "Inter, sans-serif",
                    }}>+ Add Violation Type</button>
                </div>

                {/* ── Stat Cards ── */}
                <div style={{
                    display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 16,
                }}>
                    <StatCard label="Total Types"        value={total}             icon="📋" color="#1554a0" sub={`Page showing ${items.length}`} />
                    <StatCard label="Active (this page)" value={activeCount}       icon="✅" color="#15803d" sub="Available to officers" />
                    <StatCard label="Inactive"           value={inactiveCount}     icon="🔴" color="#dc2626" sub="Hidden from forms" />
                    <StatCard label="Avg. Base Fine"     value={formatMoney(avgFine)} icon="💰" color="#d97706" sub="This page average" />
                </div>

                {/* ── Filter Bar ── */}
                <div style={{
                    background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12,
                    padding: "20px 24px",
                    display: "flex", flexWrap: "wrap", gap: 14, alignItems: "flex-end",
                }}>
                    <div style={{ flex: "1 1 240px" }}>
                        <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".5px" }}>Search</label>
                        <div style={{ position: "relative" }}>
                            <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#9ca3af", fontSize: 16 }}>🔍</span>
                            <input
                                type="text" value={search}
                                onChange={e => setSearch(e.target.value)}
                                onKeyDown={handleSearchKey}
                                placeholder="Name or code..."
                                style={{
                                    width: "100%", paddingLeft: 34, paddingRight: 12,
                                    paddingTop: 9, paddingBottom: 9,
                                    borderRadius: 8, border: "1px solid #d1d5db",
                                    fontSize: 14, color: "#111827", outline: "none",
                                    boxSizing: "border-box",
                                }}
                            />
                        </div>
                    </div>

                    <div style={{ flex: "0 1 160px" }}>
                        <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".5px" }}>Status</label>
                        <select value={filterStatus} onChange={e => handleStatFilter(e.target.value)} style={{
                            width: "100%", padding: "9px 12px", borderRadius: 8,
                            border: "1px solid #d1d5db", fontSize: 14, color: "#111827",
                            background: "#fff", outline: "none",
                        }}>
                            <option value="">All</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>

                    <div style={{ display: "flex", gap: 8, alignItems: "center", paddingTop: 2 }}>
                        <button onClick={() => applyFilters()} style={{
                            padding: "9px 18px", borderRadius: 8, border: "none",
                            background: "#1d64c8", color: "#fff",
                            fontWeight: 600, fontSize: 14, cursor: "pointer", whiteSpace: "nowrap",
                            fontFamily: "Inter, sans-serif",
                        }}>Search</button>
                        {hasFilters && (
                            <button onClick={clearFilters} style={{
                                padding: "9px 14px", borderRadius: 8,
                                border: "1px solid #e5e7eb", background: "#fff",
                                color: "#6b7280", fontWeight: 600, fontSize: 14,
                                cursor: "pointer", whiteSpace: "nowrap",
                                fontFamily: "Inter, sans-serif",
                            }}>Clear</button>
                        )}
                    </div>
                </div>

                {/* ── Table ── */}
                <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, overflow: "visible" }}>
                    {items.length === 0 ? (
                        <div style={{ padding: "64px 24px", textAlign: "center" }}>
                            <div style={{ fontSize: 44, marginBottom: 12 }}>📋</div>
                            <div style={{ fontSize: 16, fontWeight: 700, color: "#111827", marginBottom: 6 }}>No violation types found</div>
                            <div style={{ fontSize: 14, color: "#9ca3af" }}>
                                {hasFilters ? "Try adjusting your filters." : "Add violation types to get started."}
                            </div>
                            {!hasFilters && (
                                <button onClick={() => setEditVT(false)} style={{
                                    marginTop: 16, padding: "9px 20px", borderRadius: 8,
                                    border: "none", background: "#1d64c8", color: "#fff",
                                    fontWeight: 600, fontSize: 14, cursor: "pointer",
                                    fontFamily: "Inter, sans-serif",
                                }}>+ Add First Violation Type</button>
                            )}
                            {hasFilters && (
                                <button onClick={clearFilters} style={{
                                    marginTop: 16, padding: "9px 20px", borderRadius: 8,
                                    border: "1px solid #e5e7eb", background: "#fff",
                                    color: "#374151", fontWeight: 600, fontSize: 14, cursor: "pointer",
                                    fontFamily: "Inter, sans-serif",
                                }}>Clear Filters</button>
                            )}
                        </div>
                    ) : (
                        <div style={{ overflowX: "auto", borderRadius: 12 }}>
                            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                                <thead>
                                    <tr style={{ background: "#f9fafb", borderBottom: "2px solid #f1f5f9" }}>
                                        {["Code", "Violation Name", "Base Fine", "Repeat Fine", "Multiplier", "Status"].map(h => (
                                            <th key={h} style={{
                                                padding: "13px 18px", textAlign: "left",
                                                fontSize: 11, fontWeight: 700, color: "#6b7280",
                                                textTransform: "uppercase", letterSpacing: ".6px", whiteSpace: "nowrap",
                                            }}>{h}</th>
                                        ))}
                                        <th style={{
                                            padding: "13px 18px", textAlign: "center",
                                            fontSize: 11, fontWeight: 700, color: "#6b7280",
                                            textTransform: "uppercase", letterSpacing: ".6px", whiteSpace: "nowrap",
                                        }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.map((vt, i) => {
                                        const repeatFine = parseFloat(vt.base_fine || 0) * parseFloat(vt.repeat_offense_multiplier || 1);
                                        return (
                                            <tr key={vt.id}
                                                style={{
                                                    borderBottom: i < items.length - 1 ? "1px solid #f1f5f9" : "none",
                                                    background: !vt.is_active ? "#fafafa" : i % 2 === 1 ? "#fafafa" : "#fff",
                                                    opacity: !vt.is_active ? 0.7 : 1,
                                                    transition: "background .15s",
                                                }}
                                                onMouseEnter={e => e.currentTarget.style.background = "#f0f7ff"}
                                                onMouseLeave={e => e.currentTarget.style.background = !vt.is_active ? "#fafafa" : i % 2 === 1 ? "#fafafa" : "#fff"}
                                            >
                                                {/* Code */}
                                                <td style={{ padding: "14px 18px" }}>
                                                    <span style={{
                                                        fontFamily: "monospace", fontSize: 13, fontWeight: 700,
                                                        color: "#1554a0", background: "#dbeafe",
                                                        padding: "3px 8px", borderRadius: 6, letterSpacing: .5,
                                                    }}>{vt.code}</span>
                                                </td>

                                                {/* Name */}
                                                <td style={{ padding: "14px 18px" }}>
                                                    <div style={{ fontWeight: 600, color: "#111827" }}>{vt.name}</div>
                                                    {vt.description && (
                                                        <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 2, maxWidth: 260, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                                            {vt.description}
                                                        </div>
                                                    )}
                                                </td>

                                                {/* Base Fine */}
                                                <td style={{ padding: "14px 18px", fontWeight: 700, color: "#15803d", whiteSpace: "nowrap" }}>
                                                    {formatMoney(vt.base_fine)}
                                                </td>

                                                {/* Repeat Fine */}
                                                <td style={{ padding: "14px 18px", fontWeight: 600, color: "#d97706", whiteSpace: "nowrap" }}>
                                                    {formatMoney(repeatFine)}
                                                </td>

                                                {/* Multiplier */}
                                                <td style={{ padding: "14px 18px", color: "#374151", whiteSpace: "nowrap" }}>
                                                    ×{parseFloat(vt.repeat_offense_multiplier || 1).toFixed(2)}
                                                </td>

                                                {/* Status */}
                                                <td style={{ padding: "14px 18px", whiteSpace: "nowrap" }}>
                                                    <ActivePill active={vt.is_active} />
                                                </td>

                                                {/* Actions */}
                                                <td style={{ padding: "14px 18px", textAlign: "center" }}>
                                                    <ActionsDropdown
                                                        vt={vt}
                                                        onView={setViewVT}
                                                        onEdit={setEditVT}
                                                        onToggle={handleToggle}
                                                        onDelete={setDeleteVT}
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
                {violationTypes?.links && violationTypes.links.length > 3 && (
                    <div style={{
                        display: "flex", justifyContent: "space-between",
                        alignItems: "center", flexWrap: "wrap", gap: 12,
                    }}>
                        <div style={{ fontSize: 13, color: "#6b7280" }}>
                            Showing{" "}
                            <strong style={{ color: "#111827" }}>{violationTypes.from}–{violationTypes.to}</strong>
                            {" "}of{" "}
                            <strong style={{ color: "#111827" }}>{violationTypes.total}</strong> types
                        </div>
                        <div style={{ display: "flex", gap: 4 }}>
                            {violationTypes.links.map((link, i) => (
                                <button key={i} disabled={!link.url || link.active}
                                    onClick={() => link.url && router.get(link.url)}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                    style={{
                                        padding: "6px 12px", borderRadius: 6, border: "1px solid",
                                        borderColor: link.active ? "#1d64c8" : "#e5e7eb",
                                        background: link.active ? "#1d64c8" : "#fff",
                                        color: link.active ? "#fff" : !link.url ? "#d1d5db" : "#374151",
                                        fontSize: 13, fontWeight: link.active ? 700 : 500,
                                        cursor: link.url ? "pointer" : "default",
                                        minWidth: 36, textAlign: "center",
                                        fontFamily: "Inter, sans-serif",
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
                @keyframes fadeDown {
                    from { opacity: 0; transform: translateY(-6px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                input:focus, select:focus, textarea:focus {
                    outline: none !important;
                    border-color: #2e7ed6 !important;
                    box-shadow: 0 0 0 3px rgba(46,126,214,0.12) !important;
                }
            `}</style>
        </AuthenticatedLayout>
    );
}