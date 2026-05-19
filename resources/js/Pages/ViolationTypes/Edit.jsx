import { useState, useEffect, useRef } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const formatMoney = v =>
    `₱${parseFloat(v || 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

/**
 * Fine calculation: base_fine × multiplier^(attempt - 1)
 */
const calcFine = (baseFine, multiplier, attempt) =>
    parseFloat(baseFine || 0) * Math.pow(parseFloat(multiplier || 1), attempt - 1);

const calcAge = (birthdate) => {
    if (!birthdate) return "";
    const today = new Date();
    const birth = new Date(birthdate);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return age >= 0 ? String(age) : "";
};

const VEHICLE_TYPES = [
    { value: "Car",        icon: "🚗", label: "Car" },
    { value: "Motorcycle", icon: "🏍️", label: "Motorcycle" },
    { value: "Van",        icon: "🚐", label: "Van" },
    { value: "Others",     icon: "🚛", label: "Others" },
];

const SECTIONS = ["Violator Info", "Vehicle Info", "Violation Info", "Evidence"];

// ─── Sub-components ───────────────────────────────────────────────────────────
function StepIndicator({ current, total, labels }) {
    return (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 32, gap: 0 }}>
            {labels.map((label, i) => {
                const done    = i < current;
                const active  = i === current;
                return (
                    <div key={i} style={{ display: "flex", alignItems: "center" }}>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: 72 }}>
                            <div style={{
                                width: 36, height: 36, borderRadius: "50%",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                fontWeight: 700, fontSize: 14,
                                background: done ? "#15803d" : active ? "#1d64c8" : "#f3f4f6",
                                color: done || active ? "#fff" : "#9ca3af",
                                border: `2px solid ${done ? "#15803d" : active ? "#1d64c8" : "#e5e7eb"}`,
                                transition: "all .2s",
                            }}>
                                {done ? "✓" : i + 1}
                            </div>
                            <div style={{
                                fontSize: 11, fontWeight: active ? 700 : 500,
                                color: active ? "#1d64c8" : done ? "#15803d" : "#9ca3af",
                                marginTop: 4, textAlign: "center", whiteSpace: "nowrap",
                            }}>{label}</div>
                        </div>
                        {i < total - 1 && (
                            <div style={{
                                width: 48, height: 2, marginBottom: 18,
                                background: done ? "#15803d" : "#e5e7eb",
                                transition: "background .2s",
                            }} />
                        )}
                    </div>
                );
            })}
        </div>
    );
}

function FieldGroup({ label, error, required, hint, children }) {
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={{
                fontSize: 12, fontWeight: 600, color: "#374151",
                textTransform: "uppercase", letterSpacing: ".5px",
            }}>
                {label}
                {required && <span style={{ color: "#dc2626", marginLeft: 3 }}>*</span>}
                {hint && <span style={{ fontWeight: 400, color: "#9ca3af", textTransform: "none", marginLeft: 6 }}>{hint}</span>}
            </label>
            {children}
            {error && <p style={{ margin: 0, fontSize: 12, color: "#dc2626" }}>{error}</p>}
        </div>
    );
}

function Input({ style, ...props }) {
    return (
        <input style={{
            width: "100%", padding: "10px 12px", borderRadius: 8,
            border: "1px solid #d1d5db", fontSize: 14,
            color: "#111827", outline: "none", boxSizing: "border-box",
            background: "#fff",
            ...style,
        }} {...props} />
    );
}

function Select({ children, style, ...props }) {
    return (
        <select style={{
            width: "100%", padding: "10px 12px", borderRadius: 8,
            border: "1px solid #d1d5db", fontSize: 14,
            color: "#111827", outline: "none", background: "#fff",
            boxSizing: "border-box",
            ...style,
        }} {...props}>
            {children}
        </select>
    );
}

// ─── Section 1 — Violator Info ────────────────────────────────────────────────
function SectionViolator({ data, errors, onChange }) {
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <FieldGroup label="Full Name" error={errors.violator_name} required>
                    <Input
                        type="text"
                        value={data.violator_name}
                        onChange={e => onChange("violator_name", e.target.value)}
                        placeholder="Juan Dela Cruz"
                        style={{ borderColor: errors.violator_name ? "#dc2626" : "#d1d5db" }}
                    />
                </FieldGroup>
                <FieldGroup label="Contact (Phone/Email)" error={errors.violator_contact}>
                    <Input
                        type="text"
                        value={data.violator_contact}
                        onChange={e => onChange("violator_contact", e.target.value)}
                        placeholder="09XXXXXXXXX or email"
                    />
                </FieldGroup>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 80px", gap: 16 }}>
                <FieldGroup label="Sex" error={errors.violator_sex}>
                    <Select
                        value={data.violator_sex}
                        onChange={e => onChange("violator_sex", e.target.value)}
                    >
                        <option value="">Select Sex</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                    </Select>
                </FieldGroup>
                <FieldGroup label="Birthdate" error={errors.violator_birthdate}>
                    <Input
                        type="date"
                        value={data.violator_birthdate}
                        onChange={e => {
                            onChange("violator_birthdate", e.target.value);
                            onChange("violator_age", calcAge(e.target.value));
                        }}
                        max={new Date().toISOString().split("T")[0]}
                    />
                </FieldGroup>
                <FieldGroup label="Age">
                    <Input
                        type="number"
                        value={data.violator_age}
                        readOnly
                        style={{ background: "#f9fafb", color: "#6b7280", cursor: "not-allowed" }}
                    />
                </FieldGroup>
            </div>

            <FieldGroup label="Address" error={errors.violator_address}>
                <Input
                    type="text"
                    value={data.violator_address}
                    onChange={e => onChange("violator_address", e.target.value)}
                    placeholder="Street, Barangay, Municipality, Province"
                />
            </FieldGroup>
        </div>
    );
}

// ─── Section 2 — Vehicle Info ─────────────────────────────────────────────────
function SectionVehicle({ data, errors, onChange }) {
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <FieldGroup label="Vehicle Type" error={errors.vehicle_type} required>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
                    {VEHICLE_TYPES.map(({ value, icon, label }) => (
                        <button
                            key={value}
                            type="button"
                            onClick={() => onChange("vehicle_type", value)}
                            style={{
                                padding: "14px 8px", borderRadius: 10, cursor: "pointer",
                                border: `2px solid ${data.vehicle_type === value ? "#1d64c8" : "#e5e7eb"}`,
                                background: data.vehicle_type === value ? "#eff6ff" : "#fff",
                                display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
                                transition: "all .15s",
                            }}
                        >
                            <span style={{ fontSize: 28 }}>{icon}</span>
                            <span style={{
                                fontSize: 12, fontWeight: 600,
                                color: data.vehicle_type === value ? "#1d4ed8" : "#374151",
                            }}>{label}</span>
                        </button>
                    ))}
                </div>
            </FieldGroup>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <FieldGroup label="Plate Number" error={errors.vehicle_plate}>
                    <Input
                        type="text"
                        value={data.vehicle_plate}
                        onChange={e => onChange("vehicle_plate", e.target.value.toUpperCase())}
                        placeholder="ABC 1234"
                        style={{ fontFamily: "monospace", letterSpacing: 2, fontSize: 15 }}
                    />
                </FieldGroup>
                <FieldGroup label="License Number" error={errors.vehicle_license_number}>
                    <Input
                        type="text"
                        value={data.vehicle_license_number}
                        onChange={e => onChange("vehicle_license_number", e.target.value.toUpperCase())}
                        placeholder="N01-23-456789"
                        style={{ fontFamily: "monospace", letterSpacing: 1 }}
                    />
                </FieldGroup>
            </div>
        </div>
    );
}

// ─── Section 3 — Violation Info ───────────────────────────────────────────────
function SectionViolation({ data, errors, onChange, violationTypes, offenseCount }) {
    const selectedType = violationTypes.find(vt => String(vt.id) === String(data.violation_type_id));
    const fine = selectedType
        ? calcFine(selectedType.base_fine, selectedType.repeat_offense_multiplier, offenseCount)
        : 0;

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <FieldGroup label="Violation Type" error={errors.violation_type_id} required>
                <Select
                    value={data.violation_type_id}
                    onChange={e => onChange("violation_type_id", e.target.value)}
                    style={{ borderColor: errors.violation_type_id ? "#dc2626" : "#d1d5db" }}
                >
                    <option value="">Select a violation type...</option>
                    {violationTypes.map(vt => (
                        <option key={vt.id} value={vt.id}>
                            [{vt.code}] {vt.name} — Base: {formatMoney(vt.base_fine)}
                        </option>
                    ))}
                </Select>
            </FieldGroup>

            {/* Fine preview for current offense level */}
            {selectedType && (
                <div style={{
                    background: "#eff6ff", border: "1px solid #bfdbfe",
                    borderRadius: 10, padding: "14px 18px",
                }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "#1d4ed8", textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 6 }}>
                        Computed Fine for {["1st", "2nd", "3rd"][offenseCount - 1] || `${offenseCount}th`} Offense
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                        <div style={{ fontSize: 28, fontWeight: 800, color: "#1d4ed8" }}>
                            {formatMoney(fine)}
                        </div>
                        <div style={{ fontSize: 13, color: "#3b82f6", textAlign: "right" }}>
                            Base {formatMoney(selectedType.base_fine)}
                            {offenseCount > 1 && ` × ${parseFloat(selectedType.repeat_offense_multiplier).toFixed(2)}^${offenseCount - 1}`}
                        </div>
                    </div>
                    {offenseCount > 1 && (
                        <div style={{
                            marginTop: 8, fontSize: 12, color: "#92400e",
                            background: "#fef3c7", border: "1px solid #fde68a",
                            borderRadius: 6, padding: "5px 10px", display: "inline-block",
                        }}>
                            ⚠️ Repeat offense — fine escalated by ×{parseFloat(selectedType.repeat_offense_multiplier).toFixed(2)} per offense
                        </div>
                    )}
                </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <FieldGroup label="Violation Date" error={errors.violation_date} required>
                    <Input
                        type="date"
                        value={data.violation_date}
                        onChange={e => onChange("violation_date", e.target.value)}
                        max={new Date().toISOString().split("T")[0]}
                        style={{ borderColor: errors.violation_date ? "#dc2626" : "#d1d5db" }}
                    />
                </FieldGroup>
                <FieldGroup label="Location" error={errors.location}>
                    <Input
                        type="text"
                        value={data.location}
                        onChange={e => onChange("location", e.target.value)}
                        placeholder="Street / Area"
                    />
                </FieldGroup>
            </div>

            <FieldGroup label="Description" hint="(optional)">
                <textarea
                    value={data.description}
                    onChange={e => onChange("description", e.target.value)}
                    rows={3}
                    placeholder="Additional details about the violation..."
                    style={{
                        width: "100%", padding: "10px 12px", borderRadius: 8,
                        border: "1px solid #d1d5db", fontSize: 14, color: "#111827",
                        outline: "none", resize: "vertical", boxSizing: "border-box",
                        fontFamily: "Inter, sans-serif",
                    }}
                />
            </FieldGroup>
        </div>
    );
}

// ─── Section 4 — Evidence ─────────────────────────────────────────────────────
function SectionEvidence({ data, errors, onChange, existingPhoto }) {
    const fileRef = useRef(null);
    const [preview, setPreview] = useState(null);

    // Show existing photo if no new file selected
    const displayPhoto = preview || (existingPhoto ? `/storage/${existingPhoto}` : null);

    const handleFile = (file) => {
        if (!file) return;
        onChange("photo_evidence", file);
        const reader = new FileReader();
        reader.onload = e => setPreview(e.target.result);
        reader.readAsDataURL(file);
    };

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Current / New Photo */}
            <FieldGroup label="Evidence Photo" hint="(optional — leave blank to keep existing)">
                <div
                    onClick={() => fileRef.current?.click()}
                    style={{
                        border: `2px dashed ${errors.photo_evidence ? "#dc2626" : "#d1d5db"}`,
                        borderRadius: 10, padding: "20px", textAlign: "center",
                        cursor: "pointer", background: "#fafafa", transition: "all .15s",
                    }}
                    onDragOver={e => { e.preventDefault(); e.currentTarget.style.borderColor = "#1d64c8"; }}
                    onDragLeave={e => { e.currentTarget.style.borderColor = "#d1d5db"; }}
                    onDrop={e => {
                        e.preventDefault();
                        e.currentTarget.style.borderColor = "#d1d5db";
                        const file = e.dataTransfer.files[0];
                        if (file?.type.startsWith("image/")) handleFile(file);
                    }}
                >
                    <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={e => handleFile(e.target.files[0])}
                    />
                    <div style={{ fontSize: 28, marginBottom: 6 }}>📷</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>
                        Click to upload or drag & drop
                    </div>
                    <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 2 }}>PNG, JPG up to 10MB</div>
                </div>
            </FieldGroup>

            {/* Preview */}
            {displayPhoto && (
                <div style={{ borderRadius: 10, overflow: "hidden", border: "1px solid #e5e7eb" }}>
                    <div style={{
                        padding: "8px 14px", background: "#fafafa", borderBottom: "1px solid #e5e7eb",
                        fontSize: 12, fontWeight: 600, color: "#6b7280", textTransform: "uppercase", letterSpacing: ".5px",
                    }}>
                        {preview ? "New Photo Preview" : "Current Evidence Photo"}
                    </div>
                    <img
                        src={displayPhoto}
                        alt="Evidence preview"
                        style={{ width: "100%", maxHeight: 280, objectFit: "cover", display: "block" }}
                    />
                    {preview && (
                        <div style={{ padding: "8px 14px", background: "#f0fdf4", borderTop: "1px solid #d1fae5" }}>
                            <span style={{ fontSize: 12, color: "#15803d", fontWeight: 600 }}>✓ New photo selected — will replace existing</span>
                        </div>
                    )}
                </div>
            )}

            {/* Summary Review */}
            <div style={{
                background: "#f0f9ff", border: "1px solid #bae6fd",
                borderRadius: 10, padding: "14px 18px",
            }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#0369a1", marginBottom: 4 }}>📋 Review before saving</div>
                <div style={{ fontSize: 13, color: "#0c4a6e", lineHeight: 1.7 }}>
                    You are editing a <strong>recorded violation</strong>. Changes will update the record immediately.
                    Make sure all information is accurate before saving.
                </div>
            </div>
        </div>
    );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function ViolationsEdit({ violation, violationTypes = [], offenseCount = 1 }) {
    const [step, setStep] = useState(0);
    const [saving, setSaving] = useState(false);
    const [flash, setFlash] = useState(null);

    const [data, setData] = useState({
        violator_name:          violation.violator_name          || "",
        violator_contact:       violation.violator_contact       || "",
        violator_sex:           violation.violator_sex           || "",
        violator_birthdate:     violation.violator_birthdate     || "",
        violator_age:           String(violation.violator_age    || ""),
        violator_address:       violation.violator_address       || "",
        vehicle_type:           violation.vehicle_type           || "",
        vehicle_plate:          violation.vehicle_plate          || "",
        vehicle_license_number: violation.vehicle_license_number || "",
        violation_type_id:      String(violation.violation_type_id || ""),
        violation_date:         violation.violation_date         || "",
        location:               violation.location               || "",
        latitude:               violation.latitude               || "",
        longitude:              violation.longitude              || "",
        description:            violation.description            || "",
        photo_evidence:         null, // only set if replacing
    });

    const [errors, setErrors] = useState({});

    const onChange = (key, val) => {
        setData(d => ({ ...d, [key]: val }));
        if (errors[key]) setErrors(e => ({ ...e, [key]: null }));
    };

    const showFlash = (type, msg) => {
        setFlash({ type, msg });
        setTimeout(() => setFlash(null), 3500);
    };

    // Per-section validation
    const validateStep = () => {
        const errs = {};
        if (step === 0) {
            if (!data.violator_name.trim()) errs.violator_name = "Violator name is required.";
        }
        if (step === 1) {
            if (!data.vehicle_type) errs.vehicle_type = "Vehicle type is required.";
        }
        if (step === 2) {
            if (!data.violation_type_id) errs.violation_type_id = "Violation type is required.";
            if (!data.violation_date)    errs.violation_date    = "Date is required.";
        }
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleNext = () => { if (validateStep()) setStep(s => s + 1); };
    const handleBack = () => setStep(s => s - 1);

    const handleSubmit = () => {
        if (!validateStep()) return;
        setSaving(true);

        const formData = new FormData();
        formData.append("_method", "PATCH");
        Object.entries(data).forEach(([k, v]) => {
            if (v !== null && v !== undefined) formData.append(k, v);
        });

        router.post(route("violations.update", violation.id), formData, {
            forceFormData: true,
            onSuccess: () => {
                setSaving(false);
                router.visit(route("violations.show", violation.id));
            },
            onError: (errs) => {
                setSaving(false);
                setErrors(errs);
                showFlash("error", "Please fix the errors and try again.");
                // Jump back to the first section with an error
                if (errs.violator_name || errs.violator_contact || errs.violator_sex) setStep(0);
                else if (errs.vehicle_type || errs.vehicle_plate) setStep(1);
                else if (errs.violation_type_id || errs.violation_date) setStep(2);
            },
        });
    };

    return (
        <AuthenticatedLayout title="Edit Violation">
            <Head title="Edit Violation" />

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

            <div style={{ padding: 24, fontFamily: "Inter, sans-serif" }}>

                {/* ── Header ── */}
                <div style={{ marginBottom: 24 }}>
                    <div style={{ fontSize: 13, color: "#9ca3af", marginBottom: 8 }}>
                        <a href={route("violations.index")} style={{ color: "#1d64c8", textDecoration: "none" }}>Violations</a>
                        {" / "}
                        <a href={route("violations.show", violation.id)} style={{ color: "#1d64c8", textDecoration: "none" }}>
                            {violation.violator_name}
                        </a>
                        {" / Edit"}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                        <div>
                            <h1 style={{ fontSize: 24, fontWeight: 800, color: "#111827", margin: "0 0 4px" }}>
                                Edit Violation
                            </h1>
                            <p style={{ fontSize: 14, color: "#6b7280", margin: 0 }}>
                                Updating record for <strong>{violation.violator_name}</strong>
                            </p>
                        </div>
                        <a href={route("violations.show", violation.id)} style={{
                            padding: "9px 16px", borderRadius: 8,
                            border: "1px solid #e5e7eb", background: "#fff",
                            color: "#374151", fontWeight: 600, fontSize: 14, textDecoration: "none",
                        }}>✕ Cancel</a>
                    </div>
                </div>

                {/* ── Offense Count Banner (if repeat) ── */}
                {offenseCount > 1 && (
                    <div style={{
                        background: "#fef3c7", border: "1px solid #fde68a",
                        borderRadius: 10, padding: "12px 18px", marginBottom: 20,
                        fontSize: 14, color: "#92400e", fontWeight: 600,
                        display: "flex", alignItems: "center", gap: 8,
                    }}>
                        ⚠️ This is the <strong>{["", "1st", "2nd", "3rd"][offenseCount] || `${offenseCount}th`}</strong> recorded offense for this violator.
                        Fines are escalated accordingly.
                    </div>
                )}

                {/* ── Card ── */}
                <div style={{
                    background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16,
                    maxWidth: 700, margin: "0 auto", overflow: "hidden",
                }}>
                    {/* Step indicator */}
                    <div style={{ padding: "28px 32px 0", borderBottom: "1px solid #f1f5f9" }}>
                        <StepIndicator current={step} total={SECTIONS.length} labels={SECTIONS} />
                    </div>

                    {/* Section content */}
                    <div style={{ padding: "28px 32px" }}>
                        <div style={{ marginBottom: 24 }}>
                            <h2 style={{ fontSize: 18, fontWeight: 700, color: "#111827", margin: "0 0 4px" }}>
                                {SECTIONS[step]}
                            </h2>
                            <p style={{ fontSize: 13, color: "#6b7280", margin: 0 }}>
                                {step === 0 && "Update violator's personal information."}
                                {step === 1 && "Update vehicle details."}
                                {step === 2 && "Update violation type, date, and location."}
                                {step === 3 && "Replace evidence photo if needed, then save."}
                            </p>
                        </div>

                        {step === 0 && <SectionViolator  data={data} errors={errors} onChange={onChange} />}
                        {step === 1 && <SectionVehicle   data={data} errors={errors} onChange={onChange} />}
                        {step === 2 && (
                            <SectionViolation
                                data={data}
                                errors={errors}
                                onChange={onChange}
                                violationTypes={violationTypes}
                                offenseCount={offenseCount}
                            />
                        )}
                        {step === 3 && (
                            <SectionEvidence
                                data={data}
                                errors={errors}
                                onChange={onChange}
                                existingPhoto={violation.photo_evidence}
                            />
                        )}
                    </div>

                    {/* Navigation Footer */}
                    <div style={{
                        padding: "16px 32px", borderTop: "1px solid #f1f5f9",
                        display: "flex", justifyContent: "space-between", alignItems: "center",
                        background: "#fafafa",
                    }}>
                        <div style={{ fontSize: 13, color: "#9ca3af" }}>
                            Step {step + 1} of {SECTIONS.length}
                        </div>
                        <div style={{ display: "flex", gap: 10 }}>
                            {step > 0 && (
                                <button onClick={handleBack} style={{
                                    padding: "10px 20px", borderRadius: 8,
                                    border: "1px solid #e5e7eb", background: "#fff",
                                    color: "#374151", fontWeight: 600, fontSize: 14, cursor: "pointer",
                                }}>← Back</button>
                            )}
                            {step < SECTIONS.length - 1 ? (
                                <button onClick={handleNext} style={{
                                    padding: "10px 24px", borderRadius: 8, border: "none",
                                    background: "#1d64c8", color: "#fff",
                                    fontWeight: 600, fontSize: 14, cursor: "pointer",
                                }}>Next →</button>
                            ) : (
                                <button onClick={handleSubmit} disabled={saving} style={{
                                    padding: "10px 28px", borderRadius: 8, border: "none",
                                    background: saving ? "#93c5fd" : "#15803d",
                                    color: "#fff", fontWeight: 600, fontSize: 14,
                                    cursor: saving ? "not-allowed" : "pointer",
                                    display: "inline-flex", alignItems: "center", gap: 8,
                                }}>
                                    {saving ? "Saving..." : "💾 Save Changes"}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
                @keyframes slideIn {
                    from { opacity: 0; transform: translateX(20px); }
                    to   { opacity: 1; transform: translateX(0); }
                }
            `}</style>
        </AuthenticatedLayout>
    );
}