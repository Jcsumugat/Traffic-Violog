import { useState, useCallback } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";

// ─── Role config ──────────────────────────────────────────────────────────────
const ROLE_CONFIG = {
    officer: {
        label: "PNP Officer",
        bg: "#dbeafe",
        color: "#1d4ed8",
        icon: "🚔",
    },
    pnp_admin: {
        label: "PNP Admin",
        bg: "#ccfbf1",
        color: "#0f766e",
        icon: "👮",
    },
    lgu_admin: {
        label: "LGU Treasurer",
        bg: "#f3e8ff",
        color: "#7c3aed",
        icon: "💼",
    },
};

const DEPARTMENTS = ["Traffic Division", "Finance", "Administration", "Other"];
const ROLES = ["officer", "pnp_admin", "lgu_admin"];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const formatDate = (d) =>
    d
        ? new Date(d).toLocaleDateString("en-PH", {
              month: "short",
              day: "numeric",
              year: "numeric",
          })
        : "—";

// ─── Sub-components ───────────────────────────────────────────────────────────

function RoleBadge({ role }) {
    const cfg = ROLE_CONFIG[role] || {
        label: role,
        bg: "#f3f4f6",
        color: "#6b7280",
        icon: "👤",
    };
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
            {cfg.icon} {cfg.label}
        </span>
    );
}

function StatusPill({ active }) {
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
                background: active ? "#dcfce7" : "#f3f4f6",
                color: active ? "#15803d" : "#6b7280",
            }}
        >
            <span
                style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: active ? "#22c55e" : "#d1d5db",
                    display: "inline-block",
                }}
            />
            {active ? "Active" : "Inactive"}
        </span>
    );
}

function InitialsAvatar({ first, last, role, size = 38 }) {
    const cfg = ROLE_CONFIG[role] || { bg: "#dbeafe", color: "#1d4ed8" };
    const initials = `${(first || "?")[0]}${(last || "?")[0]}`.toUpperCase();
    return (
        <div
            style={{
                width: size,
                height: size,
                borderRadius: "50%",
                background: cfg.bg,
                color: cfg.color,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: size * 0.37,
                flexShrink: 0,
            }}
        >
            {initials}
        </div>
    );
}

function StatCard({ label, value, icon, color = "#1554a0", sub }) {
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

// ─── View Modal ───────────────────────────────────────────────────────────────
function ViewModal({ officer, onClose, onEdit }) {
    const rows = [
        { label: "Username", value: `@${officer.username}` },
        { label: "Email", value: officer.email || "—" },
        { label: "Phone", value: officer.phone || "—" },
        { label: "Badge No.", value: officer.badge_number || "—" },
        { label: "Rank", value: officer.rank || "—" },
        { label: "Department", value: officer.department || "—" },
        { label: "Sex", value: officer.sex || "—" },
        { label: "Birthdate", value: formatDate(officer.birthdate) },
        { label: "Address", value: officer.address || "—" },
        { label: "Joined", value: formatDate(officer.created_at) },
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
                    width: "100%",
                    maxWidth: 520,
                    maxHeight: "90vh",
                    overflowY: "auto",
                    boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div
                    style={{
                        background:
                            "linear-gradient(135deg, #0a2d6e 0%, #1554a0 60%, #2e7ed6 100%)",
                        borderRadius: "16px 16px 0 0",
                        padding: "28px 28px 24px",
                        display: "flex",
                        alignItems: "center",
                        gap: 16,
                    }}
                >
                    <InitialsAvatar
                        first={officer.first_name}
                        last={officer.last_name}
                        role={officer.role}
                        size={56}
                    />
                    <div style={{ flex: 1 }}>
                        <div
                            style={{
                                fontSize: 20,
                                fontWeight: 700,
                                color: "#fff",
                            }}
                        >
                            {officer.first_name} {officer.last_name}
                        </div>
                        {officer.rank && (
                            <div
                                style={{
                                    fontSize: 13,
                                    color: "#93c5fd",
                                    marginTop: 2,
                                }}
                            >
                                {officer.rank}
                            </div>
                        )}
                        <div
                            style={{
                                marginTop: 8,
                                display: "flex",
                                gap: 8,
                                flexWrap: "wrap",
                            }}
                        >
                            <RoleBadge role={officer.role} />
                            <StatusPill active={officer.is_active} />
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        style={{
                            background: "rgba(255,255,255,0.15)",
                            border: "none",
                            color: "#fff",
                            borderRadius: 8,
                            width: 32,
                            height: 32,
                            cursor: "pointer",
                            fontSize: 18,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                        }}
                    >
                        ×
                    </button>
                </div>

                {/* Body */}
                <div style={{ padding: 28 }}>
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "1fr 1fr",
                            gap: 0,
                            border: "1px solid #e5e7eb",
                            borderRadius: 10,
                            overflow: "hidden",
                        }}
                    >
                        {rows.map(({ label, value }, i) => (
                            <div
                                key={label}
                                style={{
                                    padding: "12px 16px",
                                    borderBottom:
                                        i < rows.length - 2
                                            ? "1px solid #f1f5f9"
                                            : "none",
                                    borderRight:
                                        i % 2 === 0
                                            ? "1px solid #f1f5f9"
                                            : "none",
                                    background: i % 4 < 2 ? "#fff" : "#fafafa",
                                }}
                            >
                                <div
                                    style={{
                                        fontSize: 11,
                                        fontWeight: 600,
                                        color: "#9ca3af",
                                        textTransform: "uppercase",
                                        letterSpacing: ".5px",
                                        marginBottom: 3,
                                    }}
                                >
                                    {label}
                                </div>
                                <div
                                    style={{
                                        fontSize: 14,
                                        color: "#111827",
                                        fontWeight: 500,
                                        wordBreak: "break-word",
                                    }}
                                >
                                    {value}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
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
                            Close
                        </button>
                        <button
                            onClick={onEdit}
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
                            ✏️ Edit Officer
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── Edit Modal ───────────────────────────────────────────────────────────────
function EditModal({ officer, onClose, onSuccess }) {
    const [form, setForm] = useState({
        first_name: officer.first_name || "",
        last_name: officer.last_name || "",
        email: officer.email || "",
        phone: officer.phone || "",
        badge_number: officer.badge_number || "",
        rank: officer.rank || "",
        department: officer.department || "",
        sex: officer.sex || "",
        address: officer.address || "",
        birthdate: officer.birthdate ? officer.birthdate.split("T")[0] : "",
        role: officer.role || "officer",
        is_active: officer.is_active ?? true,
    });
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);

    const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

    const handleSubmit = () => {
        setSaving(true);
        router.patch(route("officers.update", officer.id), form, {
            onSuccess: () => {
                setSaving(false);
                onSuccess();
            },
            onError: (errs) => {
                setSaving(false);
                setErrors(errs);
            },
        });
    };

    const Field = ({ label, name, type = "text", options }) => (
        <div>
            <label
                style={{
                    display: "block",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#374151",
                    marginBottom: 5,
                    textTransform: "uppercase",
                    letterSpacing: ".5px",
                }}
            >
                {label}
            </label>
            {options ? (
                <select
                    value={form[name]}
                    onChange={(e) => set(name, e.target.value)}
                    style={{
                        width: "100%",
                        padding: "9px 12px",
                        borderRadius: 8,
                        border: `1px solid ${errors[name] ? "#dc2626" : "#d1d5db"}`,
                        fontSize: 14,
                        color: "#111827",
                        background: "#fff",
                        outline: "none",
                        boxSizing: "border-box",
                    }}
                >
                    {options.map((o) => (
                        <option key={o.value} value={o.value}>
                            {o.label}
                        </option>
                    ))}
                </select>
            ) : (
                <input
                    type={type}
                    value={form[name]}
                    onChange={(e) => set(name, e.target.value)}
                    style={{
                        width: "100%",
                        padding: "9px 12px",
                        borderRadius: 8,
                        border: `1px solid ${errors[name] ? "#dc2626" : "#d1d5db"}`,
                        fontSize: 14,
                        color: "#111827",
                        outline: "none",
                        boxSizing: "border-box",
                    }}
                />
            )}
            {errors[name] && (
                <p
                    style={{
                        margin: "4px 0 0",
                        fontSize: 12,
                        color: "#dc2626",
                    }}
                >
                    {errors[name]}
                </p>
            )}
        </div>
    );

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
                    width: "100%",
                    maxWidth: 580,
                    maxHeight: "90vh",
                    overflowY: "auto",
                    boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "20px 24px",
                        borderBottom: "1px solid #e5e7eb",
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 12,
                        }}
                    >
                        <InitialsAvatar
                            first={officer.first_name}
                            last={officer.last_name}
                            role={officer.role}
                            size={42}
                        />
                        <div>
                            <div
                                style={{
                                    fontSize: 17,
                                    fontWeight: 700,
                                    color: "#111827",
                                }}
                            >
                                Edit Officer
                            </div>
                            <div style={{ fontSize: 13, color: "#6b7280" }}>
                                {officer.first_name} {officer.last_name}
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        style={{
                            background: "#f3f4f6",
                            border: "none",
                            color: "#374151",
                            borderRadius: 8,
                            width: 32,
                            height: 32,
                            cursor: "pointer",
                            fontSize: 18,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        ×
                    </button>
                </div>

                {/* Form body */}
                <div
                    style={{
                        padding: 24,
                        display: "flex",
                        flexDirection: "column",
                        gap: 14,
                    }}
                >
                    <div
                        style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: "#9ca3af",
                            textTransform: "uppercase",
                            letterSpacing: ".8px",
                            marginBottom: -4,
                        }}
                    >
                        Personal Information
                    </div>
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "1fr 1fr",
                            gap: 14,
                        }}
                    >
                        <Field label="First Name" name="first_name" />
                        <Field label="Last Name" name="last_name" />
                    </div>
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "1fr 1fr",
                            gap: 14,
                        }}
                    >
                        <Field
                            label="Sex"
                            name="sex"
                            options={[
                                { value: "", label: "Select..." },
                                { value: "Male", label: "Male" },
                                { value: "Female", label: "Female" },
                                { value: "Other", label: "Other" },
                            ]}
                        />
                        <Field label="Birthdate" name="birthdate" type="date" />
                    </div>
                    <Field label="Address" name="address" />

                    <div
                        style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: "#9ca3af",
                            textTransform: "uppercase",
                            letterSpacing: ".8px",
                            marginTop: 4,
                            marginBottom: -4,
                        }}
                    >
                        Account & Role
                    </div>
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "1fr 1fr",
                            gap: 14,
                        }}
                    >
                        <Field label="Email" name="email" type="email" />
                        <Field label="Phone" name="phone" type="tel" />
                    </div>
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "1fr 1fr",
                            gap: 14,
                        }}
                    >
                        <Field
                            label="Role"
                            name="role"
                            options={ROLES.map((r) => ({
                                value: r,
                                label: `${ROLE_CONFIG[r].icon} ${ROLE_CONFIG[r].label}`,
                            }))}
                        />
                        <Field
                            label="Status"
                            name="is_active"
                            options={[
                                { value: true, label: "✅ Active" },
                                { value: false, label: "🔴 Inactive" },
                            ]}
                        />
                    </div>

                    <div
                        style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: "#9ca3af",
                            textTransform: "uppercase",
                            letterSpacing: ".8px",
                            marginTop: 4,
                            marginBottom: -4,
                        }}
                    >
                        PNP Details
                    </div>
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "1fr 1fr",
                            gap: 14,
                        }}
                    >
                        <Field label="Badge Number" name="badge_number" />
                        <Field label="Rank" name="rank" />
                    </div>
                    <Field
                        label="Department"
                        name="department"
                        options={[
                            { value: "", label: "Select..." },
                            ...DEPARTMENTS.map((d) => ({ value: d, label: d })),
                        ]}
                    />

                    {Object.keys(errors).length > 0 && (
                        <div
                            style={{
                                background: "#fef2f2",
                                border: "1px solid #fecaca",
                                borderRadius: 8,
                                padding: "10px 14px",
                                fontSize: 13,
                                color: "#dc2626",
                            }}
                        >
                            Please fix the errors above before saving.
                        </div>
                    )}

                    <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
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
                            onClick={handleSubmit}
                            disabled={saving}
                            style={{
                                flex: 2,
                                padding: "10px 0",
                                borderRadius: 8,
                                border: "none",
                                background: saving ? "#93c5fd" : "#1d64c8",
                                color: "#fff",
                                fontWeight: 600,
                                fontSize: 14,
                                cursor: saving ? "not-allowed" : "pointer",
                            }}
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function OfficersIndex({ officers, filters = {} }) {
    const { auth } = usePage().props;
    const currentUserId = auth.user?.id;

    const items = officers?.data || [];
    const total = officers?.total || 0;

    const [search, setSearch] = useState(filters.search || "");
    const [filterRole, setFilterRole] = useState(filters.role || "");
    const [filterStatus, setFilterStatus] = useState(filters.status || "");

    const [viewOfficer, setViewOfficer] = useState(null);
    const [editOfficer, setEditOfficer] = useState(null);
    const [flash, setFlash] = useState(null);

    const activeCount = items.filter((o) => o.is_active).length;
    const officerCount = items.filter((o) => o.role === "officer").length;
    const adminCount = items.filter((o) => o.role === "pnp_admin").length;

    const showFlash = (type, msg) => {
        setFlash({ type, msg });
        setTimeout(() => setFlash(null), 3500);
    };

    const applyFilters = useCallback(
        (overrides = {}) => {
            const params = {
                search,
                role: filterRole,
                status: filterStatus,
                ...overrides,
            };
            Object.keys(params).forEach((k) => !params[k] && delete params[k]);
            router.get(route("officers.index"), params, {
                preserveState: true,
                replace: true,
            });
        },
        [search, filterRole, filterStatus],
    );

    const handleSearchKey = (e) => {
        if (e.key === "Enter") applyFilters();
    };
    const handleRoleFilter = (val) => {
        setFilterRole(val);
        applyFilters({ role: val });
    };
    const handleStatFilter = (val) => {
        setFilterStatus(val);
        applyFilters({ status: val });
    };

    const clearFilters = () => {
        setSearch("");
        setFilterRole("");
        setFilterStatus("");
        router.get(route("officers.index"), {}, { replace: true });
    };

    const hasFilters = search || filterRole || filterStatus;

    const handleEditSuccess = () => {
        setEditOfficer(null);
        showFlash("success", "Officer updated successfully.");
        router.reload({ preserveScroll: true });
    };

    return (
        <AuthenticatedLayout title="Manage Officers">
            <Head title="Manage Officers" />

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
            {viewOfficer && (
                <ViewModal
                    officer={viewOfficer}
                    onClose={() => setViewOfficer(null)}
                    onEdit={() => {
                        setViewOfficer(null);
                        setEditOfficer(viewOfficer);
                    }}
                />
            )}
            {editOfficer && (
                <EditModal
                    officer={editOfficer}
                    onClose={() => setEditOfficer(null)}
                    onSuccess={handleEditSuccess}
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
                            Manage Officers
                        </h1>
                        <p
                            style={{
                                fontSize: 14,
                                color: "#6b7280",
                                margin: "4px 0 0",
                            }}
                        >
                            {total.toLocaleString()} total personnel registered
                        </p>
                    </div>
                    <Link
                        href={route("officers.create")}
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
                            textDecoration: "none",
                        }}
                    >
                        + Add Officer
                    </Link>
                </div>

                {/* ── Stat Cards ── */}
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns:
                            "repeat(auto-fit, minmax(190px, 1fr))",
                        gap: 16,
                        marginBottom: 24,
                    }}
                >
                    <StatCard
                        label="Total Personnel"
                        value={total.toLocaleString()}
                        icon="👥"
                        color="#1554a0"
                        sub={`Page showing ${items.length}`}
                    />
                    <StatCard
                        label="Active (this page)"
                        value={activeCount}
                        icon="✅"
                        color="#15803d"
                        sub="System access granted"
                    />
                    <StatCard
                        label="Officers"
                        value={officerCount}
                        icon="🚔"
                        color="#1d64c8"
                        sub="Field personnel"
                    />
                    <StatCard
                        label="PNP Admins"
                        value={adminCount}
                        icon="👮"
                        color="#0f766e"
                        sub="Admin accounts"
                    />
                </div>

                {/* ── Filter Bar ── */}
                <div
                    style={{
                        background: "#fff",
                        border: "1px solid #e5e7eb",
                        borderRadius: 12,
                        padding: 20,
                        marginBottom: 16,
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
                                placeholder="Name, username, badge #..."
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
                            Role
                        </label>
                        <select
                            value={filterRole}
                            onChange={(e) => handleRoleFilter(e.target.value)}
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
                            <option value="">All Roles</option>
                            {Object.entries(ROLE_CONFIG).map(([val, cfg]) => (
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
                            Status
                        </label>
                        <select
                            value={filterStatus}
                            onChange={(e) => handleStatFilter(e.target.value)}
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
                            <option value="">All</option>
                            <option value="active">✅ Active</option>
                            <option value="inactive">🔴 Inactive</option>
                        </select>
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

                {/* ── Role Pills ── */}
                <div
                    style={{
                        display: "flex",
                        gap: 8,
                        flexWrap: "wrap",
                        marginBottom: 16,
                    }}
                >
                    {[
                        { val: "", label: "All Roles" },
                        ...Object.entries(ROLE_CONFIG).map(([val, cfg]) => ({
                            val,
                            label: `${cfg.icon} ${cfg.label}`,
                        })),
                    ].map(({ val, label }) => (
                        <button
                            key={val}
                            onClick={() => handleRoleFilter(val)}
                            style={{
                                padding: "5px 14px",
                                borderRadius: 20,
                                border: "1.5px solid",
                                borderColor:
                                    filterRole === val ? "#1d64c8" : "#e5e7eb",
                                background:
                                    filterRole === val ? "#dbeafe" : "#fff",
                                color:
                                    filterRole === val ? "#1d4ed8" : "#6b7280",
                                fontWeight: 600,
                                fontSize: 12,
                                cursor: "pointer",
                            }}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                {/* ── Table ── */}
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
                                👥
                            </div>
                            <div
                                style={{
                                    fontSize: 18,
                                    fontWeight: 600,
                                    color: "#374151",
                                    marginBottom: 6,
                                }}
                            >
                                No officers found
                            </div>
                            <div style={{ fontSize: 14, color: "#9ca3af" }}>
                                {hasFilters
                                    ? "Try adjusting your filters."
                                    : "Add officers to get started."}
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
                                            "Officer",
                                            "Badge / Username",
                                            "Role",
                                            "Contact",
                                            "Joined",
                                            "Status",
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
                                    {items.map((officer, i) => {
                                        const isSelf =
                                            officer.id === currentUserId;
                                        return (
                                            <tr
                                                key={officer.id}
                                                style={{
                                                    borderBottom:
                                                        i < items.length - 1
                                                            ? "1px solid #f1f5f9"
                                                            : "none",
                                                    background:
                                                        !officer.is_active
                                                            ? "#fafafa"
                                                            : i % 2 === 1
                                                              ? "#fafafa"
                                                              : "#fff",
                                                    opacity: !officer.is_active
                                                        ? 0.75
                                                        : 1,
                                                    transition:
                                                        "background .15s",
                                                }}
                                                onMouseEnter={(e) =>
                                                    (e.currentTarget.style.background =
                                                        "#f0f7ff")
                                                }
                                                onMouseLeave={(e) =>
                                                    (e.currentTarget.style.background =
                                                        !officer.is_active
                                                            ? "#fafafa"
                                                            : i % 2 === 1
                                                              ? "#fafafa"
                                                              : "#fff")
                                                }
                                            >
                                                <td
                                                    style={{
                                                        padding: "14px 16px",
                                                    }}
                                                >
                                                    <div
                                                        style={{
                                                            display: "flex",
                                                            alignItems:
                                                                "center",
                                                            gap: 10,
                                                        }}
                                                    >
                                                        <InitialsAvatar
                                                            first={
                                                                officer.first_name
                                                            }
                                                            last={
                                                                officer.last_name
                                                            }
                                                            role={officer.role}
                                                        />
                                                        <div>
                                                            <div
                                                                style={{
                                                                    fontWeight: 600,
                                                                    color: "#111827",
                                                                }}
                                                            >
                                                                {
                                                                    officer.first_name
                                                                }{" "}
                                                                {
                                                                    officer.last_name
                                                                }
                                                                {isSelf && (
                                                                    <span
                                                                        style={{
                                                                            marginLeft: 6,
                                                                            fontSize: 11,
                                                                            color: "#1d64c8",
                                                                            fontWeight: 700,
                                                                        }}
                                                                    >
                                                                        (You)
                                                                    </span>
                                                                )}
                                                            </div>
                                                            {officer.rank && (
                                                                <div
                                                                    style={{
                                                                        fontSize: 12,
                                                                        color: "#9ca3af",
                                                                        marginTop: 2,
                                                                    }}
                                                                >
                                                                    {
                                                                        officer.rank
                                                                    }
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>

                                                <td
                                                    style={{
                                                        padding: "14px 16px",
                                                    }}
                                                >
                                                    <div
                                                        style={{
                                                            fontFamily:
                                                                "monospace",
                                                            fontSize: 13,
                                                            color: "#374151",
                                                        }}
                                                    >
                                                        {officer.badge_number ||
                                                            "—"}
                                                    </div>
                                                    <div
                                                        style={{
                                                            fontSize: 12,
                                                            color: "#9ca3af",
                                                            marginTop: 2,
                                                        }}
                                                    >
                                                        @{officer.username}
                                                    </div>
                                                </td>

                                                <td
                                                    style={{
                                                        padding: "14px 16px",
                                                        whiteSpace: "nowrap",
                                                    }}
                                                >
                                                    <RoleBadge
                                                        role={officer.role}
                                                    />
                                                </td>

                                                {/*                                                 <td style={{ padding: "14px 16px", color: "#374151", fontSize: 13 }}>
                                                    {officer.department || "—"}
                                                </td> */}

                                                <td
                                                    style={{
                                                        padding: "14px 16px",
                                                    }}
                                                >
                                                    <div
                                                        style={{
                                                            fontSize: 13,
                                                            color: "#374151",
                                                        }}
                                                    >
                                                        {officer.phone || "—"}
                                                    </div>
                                                    {officer.email && (
                                                        <div
                                                            style={{
                                                                fontSize: 12,
                                                                color: "#9ca3af",
                                                                marginTop: 2,
                                                            }}
                                                        >
                                                            {officer.email}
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
                                                        officer.created_at,
                                                    )}
                                                </td>

                                                <td
                                                    style={{
                                                        padding: "14px 16px",
                                                        whiteSpace: "nowrap",
                                                    }}
                                                >
                                                    <StatusPill
                                                        active={
                                                            officer.is_active
                                                        }
                                                    />
                                                </td>

                                                {/* Actions — View + Edit only */}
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
                                                        <button
                                                            onClick={() =>
                                                                setViewOfficer(
                                                                    officer,
                                                                )
                                                            }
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
                                                                cursor: "pointer",
                                                                display:
                                                                    "inline-flex",
                                                                alignItems:
                                                                    "center",
                                                                gap: 4,
                                                            }}
                                                        >
                                                            👁️ View
                                                        </button>

                                                        <button
                                                            onClick={() =>
                                                                setEditOfficer(
                                                                    officer,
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
                                                            ✏️ Edit
                                                        </button>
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
                {officers?.links && officers.links.length > 3 && (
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
                                {officers.from}–{officers.to}
                            </strong>{" "}
                            of{" "}
                            <strong style={{ color: "#111827" }}>
                                {officers.total}
                            </strong>{" "}
                            officers
                        </div>
                        <div style={{ display: "flex", gap: 4 }}>
                            {officers.links.map((link, i) => (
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
            `}</style>
        </AuthenticatedLayout>
    );
}
