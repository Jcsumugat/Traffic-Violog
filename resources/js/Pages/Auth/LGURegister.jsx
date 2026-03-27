import { useForm, Link, Head } from "@inertiajs/react";
import { useState, useEffect } from "react";

export default function LGURegister({ errors: serverErrors = {} }) {
    const { data, setData, post, processing, errors } = useForm({
        first_name: "",
        last_name: "",
        sex: "",
        address: "",
        email: "",
        birthdate: "",
        phone: "",
        badge_number: "",
        username: "",
        password: "",
        password_confirmation: "",
        role: "lgu_admin",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [step, setStep] = useState(1);

    useEffect(() => setMounted(true), []);

    const handleSubmit = (e) => {
        e.preventDefault();
        post("/lgu/register");
    };

    const allErrors = { ...serverErrors, ...errors };
    const canProceedStep1 = data.first_name && data.last_name && data.sex;
    const passwordsMatch =
        data.password &&
        data.password_confirmation &&
        data.password === data.password_confirmation;
    const passwordsMismatch =
        data.password_confirmation &&
        data.password !== data.password_confirmation;

    return (
        <>
            <Head title="LGU Register — Traffic Violog" />

            <div style={s.root}>
                {/* ── Left Panel — emerald municipal ── */}
                <div style={s.leftPanel}>
                    <div style={s.leftContent}>
                        <div style={s.emblemIcon}>🏛️</div>

                        <h1 style={s.brandTitle}>LGU Registration</h1>
                        <p style={s.brandSub}>Municipal Treasury Portal</p>

                        <div style={s.divider} />

                        {/* Step tracker */}
                        <div style={s.stepsWrap}>
                            <p style={s.stepsLabel}>Registration Progress</p>
                            {[
                                { num: 1, label: "Personal Information" },
                                { num: 2, label: "Account Credentials" },
                            ].map((st) => (
                                <div key={st.num} style={s.stepRow}>
                                    <div
                                        style={{
                                            ...s.stepCircle,
                                            background:
                                                step > st.num
                                                    ? "#4ade80"
                                                    : step === st.num
                                                      ? "rgba(255,255,255,0.85)"
                                                      : "rgba(255,255,255,0.1)",
                                            border:
                                                step >= st.num
                                                    ? "none"
                                                    : "1.5px solid rgba(255,255,255,0.25)",
                                            color:
                                                step > st.num
                                                    ? "#14532d"
                                                    : step === st.num
                                                      ? "#15803d"
                                                      : "rgba(255,255,255,0.35)",
                                        }}
                                    >
                                        {step > st.num ? "✓" : st.num}
                                    </div>
                                    <span
                                        style={{
                                            ...s.stepLabel,
                                            color:
                                                step >= st.num
                                                    ? "#f0fdf4"
                                                    : "rgba(187,247,208,0.4)",
                                            fontWeight:
                                                step === st.num ? 600 : 400,
                                        }}
                                    >
                                        {st.label}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div style={s.infoBox}>
                            <span style={s.infoIcon}>ℹ️</span>
                            <span style={s.infoText}>
                                LGU Treasurer accounts are for municipal
                                treasury office staff only.
                            </span>
                        </div>

                        <div style={s.leftFooter}>
                            Municipal Treasury Office
                            <br />
                            <span style={s.footerSub}>
                                University of Antique TLMC
                            </span>
                        </div>
                    </div>
                </div>

                {/* ── Right Panel ── */}
                <div style={s.rightPanel}>
                    <div
                        style={{
                            ...s.card,
                            opacity: mounted ? 1 : 0,
                            transform: mounted
                                ? "translateY(0)"
                                : "translateY(20px)",
                        }}
                    >
                        {/* Top stripe */}
                        <div style={s.cardStripe}>
                            <div style={s.stripeLeft}>
                                <span style={s.stripeIcon}>🏛️</span>
                                <span style={s.stripeText}>
                                    LGU Revenue System
                                </span>
                            </div>
                            <span style={s.stripeStep}>Step {step} of 2</span>
                        </div>

                        <div style={s.cardBody}>
                            <div style={s.cardBadge}>
                                <span>💼</span> LGU Treasurer
                            </div>
                            <h2 style={s.cardTitle}>
                                {step === 1
                                    ? "Personal Information"
                                    : "Account Credentials"}
                            </h2>
                            <p style={s.cardSub}>
                                {step === 1
                                    ? "Fill in your personal details to register"
                                    : "Set your username and a secure password"}
                            </p>

                            <form onSubmit={handleSubmit}>
                                {/* ══ STEP 1 ══ */}
                                {step === 1 && (
                                    <div style={s.stepContent}>
                                        {/* Role display (fixed) */}
                                        <div style={s.roleDisplay}>
                                            <span style={s.roleDisplayIcon}>
                                                💼
                                            </span>
                                            <div>
                                                <div style={s.roleDisplayLabel}>
                                                    Registering as
                                                </div>
                                                <div style={s.roleDisplayValue}>
                                                    LGU Treasurer
                                                </div>
                                            </div>
                                        </div>

                                        {/* Name row */}
                                        <div style={s.row2}>
                                            <Field
                                                label="First Name"
                                                required
                                                error={allErrors.first_name}
                                                accent={GRN}
                                            >
                                                <input
                                                    type="text"
                                                    value={data.first_name}
                                                    onChange={(e) =>
                                                        setData(
                                                            "first_name",
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Maria"
                                                    style={{
                                                        ...s.input,
                                                        paddingLeft: "12px",
                                                        borderColor:
                                                            allErrors.first_name
                                                                ? "#dc2626"
                                                                : "#d1d5db",
                                                    }}
                                                    required
                                                />
                                            </Field>
                                            <Field
                                                label="Last Name"
                                                required
                                                error={allErrors.last_name}
                                                accent={GRN}
                                            >
                                                <input
                                                    type="text"
                                                    value={data.last_name}
                                                    onChange={(e) =>
                                                        setData(
                                                            "last_name",
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Santos"
                                                    style={{
                                                        ...s.input,
                                                        paddingLeft: "12px",
                                                        borderColor:
                                                            allErrors.last_name
                                                                ? "#dc2626"
                                                                : "#d1d5db",
                                                    }}
                                                    required
                                                />
                                            </Field>
                                        </div>

                                        {/* Sex + Birthdate */}
                                        <div style={s.row2}>
                                            <Field
                                                label="Sex"
                                                required
                                                error={allErrors.sex}
                                                accent={GRN}
                                            >
                                                <select
                                                    value={data.sex}
                                                    onChange={(e) =>
                                                        setData(
                                                            "sex",
                                                            e.target.value,
                                                        )
                                                    }
                                                    style={{
                                                        ...s.input,
                                                        paddingLeft: "12px",
                                                        borderColor:
                                                            allErrors.sex
                                                                ? "#dc2626"
                                                                : "#d1d5db",
                                                        color: data.sex
                                                            ? "#111827"
                                                            : "#9ca3af",
                                                    }}
                                                    required
                                                >
                                                    <option value="" disabled>
                                                        Select sex
                                                    </option>
                                                    <option value="Male">
                                                        Male
                                                    </option>
                                                    <option value="Female">
                                                        Female
                                                    </option>
                                                </select>
                                            </Field>
                                            <Field
                                                label="Birthdate"
                                                error={allErrors.birthdate}
                                                accent={GRN}
                                            >
                                                <input
                                                    type="date"
                                                    value={data.birthdate}
                                                    onChange={(e) =>
                                                        setData(
                                                            "birthdate",
                                                            e.target.value,
                                                        )
                                                    }
                                                    style={{
                                                        ...s.input,
                                                        paddingLeft: "12px",
                                                        borderColor:
                                                            allErrors.birthdate
                                                                ? "#dc2626"
                                                                : "#d1d5db",
                                                        color: data.birthdate
                                                            ? "#111827"
                                                            : "#9ca3af",
                                                    }}
                                                />
                                            </Field>
                                        </div>

                                        {/* Phone */}
                                        <Field
                                            label="Phone Number"
                                            error={allErrors.phone}
                                            accent={GRN}
                                        >
                                            <input
                                                type="tel"
                                                value={data.phone}
                                                onChange={(e) =>
                                                    setData(
                                                        "phone",
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="09XX-XXX-XXXX"
                                                style={{
                                                    ...s.input,
                                                    paddingLeft: "12px",
                                                    borderColor: allErrors.phone
                                                        ? "#dc2626"
                                                        : "#d1d5db",
                                                }}
                                            />
                                        </Field>

                                        {/* Address */}
                                        <Field
                                            label="Office Address"
                                            error={allErrors.address}
                                            accent={GRN}
                                        >
                                            <input
                                                type="text"
                                                value={data.address}
                                                onChange={(e) =>
                                                    setData(
                                                        "address",
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Municipal Hall, Barangay, Municipality, Province"
                                                style={{
                                                    ...s.input,
                                                    paddingLeft: "12px",
                                                    borderColor:
                                                        allErrors.address
                                                            ? "#dc2626"
                                                            : "#d1d5db",
                                                }}
                                            />
                                        </Field>

                                        <button
                                            type="button"
                                            onClick={() => setStep(2)}
                                            disabled={!canProceedStep1}
                                            style={{
                                                ...s.submitBtn,
                                                opacity: canProceedStep1
                                                    ? 1
                                                    : 0.5,
                                                cursor: canProceedStep1
                                                    ? "pointer"
                                                    : "not-allowed",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                gap: "8px",
                                            }}
                                        >
                                            Next: Account Setup
                                            <svg
                                                width="14"
                                                height="14"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2.5"
                                            >
                                                <path d="M5 12h14M12 5l7 7-7 7" />
                                            </svg>
                                        </button>
                                    </div>
                                )}

                                {/* ══ STEP 2 ══ */}
                                {step === 2 && (
                                    <div style={s.stepContent}>
                                        {/* Summary */}
                                        <div style={s.summaryCard}>
                                            <span style={s.summaryRole}>
                                                💼 LGU Treasurer
                                            </span>
                                            <span style={s.summaryName}>
                                                {data.first_name}{" "}
                                                {data.last_name}
                                            </span>
                                        </div>

                                        {/* Email */}
                                        <Field
                                            label="Email Address"
                                            required
                                            error={allErrors.email}
                                            accent={GRN}
                                        >
                                            <div style={s.inputWrap}>
                                                <span style={s.inputIcon}>
                                                    <MailIcon />
                                                </span>
                                                <input
                                                    type="email"
                                                    value={data.email}
                                                    onChange={(e) =>
                                                        setData(
                                                            "email",
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="treasurer@lgu.gov.ph"
                                                    autoComplete="email"
                                                    style={{
                                                        ...s.input,
                                                        borderColor:
                                                            allErrors.email
                                                                ? "#dc2626"
                                                                : "#d1d5db",
                                                    }}
                                                    required
                                                />
                                            </div>
                                        </Field>

                                        {/* Username */}
                                        <Field
                                            label="Username"
                                            required
                                            error={allErrors.username}
                                            accent={GRN}
                                        >
                                            <div style={s.inputWrap}>
                                                <span style={s.inputIcon}>
                                                    <UserIcon />
                                                </span>
                                                <input
                                                    type="text"
                                                    value={data.username}
                                                    onChange={(e) =>
                                                        setData(
                                                            "username",
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Choose a username"
                                                    autoComplete="username"
                                                    style={{
                                                        ...s.input,
                                                        borderColor:
                                                            allErrors.username
                                                                ? "#dc2626"
                                                                : "#d1d5db",
                                                    }}
                                                    required
                                                />
                                            </div>
                                        </Field>

                                        {/* Password */}
                                        <Field
                                            label="Password"
                                            required
                                            error={allErrors.password}
                                            accent={GRN}
                                        >
                                            <div style={s.inputWrap}>
                                                <span style={s.inputIcon}>
                                                    <LockIcon />
                                                </span>
                                                <input
                                                    type={
                                                        showPassword
                                                            ? "text"
                                                            : "password"
                                                    }
                                                    value={data.password}
                                                    onChange={(e) =>
                                                        setData(
                                                            "password",
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Minimum 6 characters"
                                                    autoComplete="new-password"
                                                    style={{
                                                        ...s.input,
                                                        borderColor:
                                                            allErrors.password
                                                                ? "#dc2626"
                                                                : "#d1d5db",
                                                        paddingRight: "44px",
                                                    }}
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setShowPassword(
                                                            !showPassword,
                                                        )
                                                    }
                                                    style={s.eyeBtn}
                                                    tabIndex={-1}
                                                >
                                                    <EyeIcon
                                                        open={showPassword}
                                                    />
                                                </button>
                                            </div>
                                        </Field>

                                        {/* Confirm Password */}
                                        <Field
                                            label="Confirm Password"
                                            required
                                            error={
                                                allErrors.password_confirmation
                                            }
                                            accent={GRN}
                                        >
                                            <div style={s.inputWrap}>
                                                <span style={s.inputIcon}>
                                                    <LockIcon />
                                                </span>
                                                <input
                                                    type={
                                                        showConfirm
                                                            ? "text"
                                                            : "password"
                                                    }
                                                    value={
                                                        data.password_confirmation
                                                    }
                                                    onChange={(e) =>
                                                        setData(
                                                            "password_confirmation",
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Re-enter your password"
                                                    autoComplete="new-password"
                                                    style={{
                                                        ...s.input,
                                                        paddingRight: "44px",
                                                        borderColor:
                                                            allErrors.password_confirmation
                                                                ? "#dc2626"
                                                                : passwordsMismatch
                                                                  ? "#f97316"
                                                                  : passwordsMatch
                                                                    ? "#16a34a"
                                                                    : "#d1d5db",
                                                    }}
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setShowConfirm(
                                                            !showConfirm,
                                                        )
                                                    }
                                                    style={s.eyeBtn}
                                                    tabIndex={-1}
                                                >
                                                    <EyeIcon
                                                        open={showConfirm}
                                                    />
                                                </button>
                                            </div>
                                            {passwordsMismatch && (
                                                <p
                                                    style={{
                                                        ...s.errMsg,
                                                        color: "#f97316",
                                                    }}
                                                >
                                                    Passwords do not match
                                                </p>
                                            )}
                                            {passwordsMatch && (
                                                <p
                                                    style={{
                                                        ...s.errMsg,
                                                        color: "#16a34a",
                                                    }}
                                                >
                                                    ✓ Passwords match
                                                </p>
                                            )}
                                        </Field>

                                        {/* Buttons */}
                                        <div style={s.btnRow}>
                                            <button
                                                type="button"
                                                onClick={() => setStep(1)}
                                                style={s.backBtn}
                                            >
                                                ← Back
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                style={{
                                                    ...s.submitBtn,
                                                    flex: 1,
                                                    opacity: processing
                                                        ? 0.75
                                                        : 1,
                                                    cursor: processing
                                                        ? "not-allowed"
                                                        : "pointer",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    gap: "8px",
                                                }}
                                            >
                                                {processing ? (
                                                    <>
                                                        <span
                                                            style={s.spinner}
                                                        />{" "}
                                                        Creating...
                                                    </>
                                                ) : (
                                                    "🏛️ Create LGU Account"
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </form>

                            <div style={s.cardFooter}>
                                <p style={s.footerText}>
                                    Already have an account?{" "}
                                    <Link
                                        href="/lgu/login"
                                        style={s.footerLink}
                                    >
                                        LGU Login
                                    </Link>
                                </p>
                                <p style={s.footerText}>
                                    PNP Officer/Admin?{" "}
                                    <Link href="/register" style={s.footerLink}>
                                        PNP Registration
                                    </Link>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
                *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
                body { font-family: 'Inter', sans-serif; }
                input:-webkit-autofill, input:-webkit-autofill:hover, input:-webkit-autofill:focus {
                    -webkit-box-shadow: 0 0 0px 1000px #fff inset !important;
                    -webkit-text-fill-color: #111827 !important;
                }
                input:focus, select:focus { outline: none !important; border-color: #15803d !important; box-shadow: 0 0 0 3px rgba(21,128,61,0.13) !important; }
                @keyframes spin { to { transform: rotate(360deg); } }
                @media (max-width: 768px) { .lp { display: none !important; } }
            `}</style>
        </>
    );
}

// ── Helpers ──────────────────────────────────────────────────────────────────
function Field({ label, required, error, children }) {
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
            <label style={s.label}>
                {label}
                {required && (
                    <span style={{ color: "#dc2626", marginLeft: "3px" }}>
                        *
                    </span>
                )}
            </label>
            {children}
            {error && <p style={s.errMsg}>{error}</p>}
        </div>
    );
}
function EyeIcon({ open }) {
    return open ? (
        <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
            <line x1="1" y1="1" x2="23" y2="23" />
        </svg>
    ) : (
        <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    );
}
function UserIcon() {
    return (
        <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
        </svg>
    );
}
function LockIcon() {
    return (
        <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <rect x="3" y="11" width="18" height="11" rx="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
    );
}
function MailIcon() {
    return (
        <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
            <polyline points="22,6 12,13 2,6" />
        </svg>
    );
}

const GRN = "#15803d";

const s = {
    root: {
        minHeight: "100vh",
        display: "flex",
        fontFamily: "'Inter', sans-serif",
    },
    leftPanel: {
        width: "320px",
        minHeight: "100vh",
        flexShrink: 0,
        background:
            "linear-gradient(170deg, #14532d 0%, #166534 55%, #15803d 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "48px 24px",
    },
    leftContent: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        width: "100%",
    },
    emblemRing: {
        width: "90px",
        height: "90px",
        borderRadius: "50%",
        border: "2px solid rgba(255,255,255,0.25)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: "18px",
        background: "rgba(255,255,255,0.08)",
    },
    emblemCore: {
        width: "70px",
        height: "70px",
        borderRadius: "50%",
        background: "rgba(255,255,255,0.1)",
        border: "1.5px solid rgba(255,255,255,0.18)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    },
    emblemIcon: {
        fontSize: "90px",
        lineHeight: 1,
        marginBottom: "16px",
        filter: "drop-shadow(0 4px 16px rgba(0,0,0,0.3))",
    },
    brandTitle: { fontSize: "19px", fontWeight: 700, color: "#f0fdf4" },
    brandSub: {
        fontSize: "10.5px",
        color: "rgba(187,247,208,0.6)",
        letterSpacing: "0.1em",
        textTransform: "uppercase",
        marginTop: "3px",
    },
    divider: {
        width: "32px",
        height: "2px",
        background: "rgba(255,255,255,0.15)",
        borderRadius: "2px",
        margin: "18px auto",
    },
    stepsWrap: {
        width: "100%",
        textAlign: "left",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        marginBottom: "18px",
    },
    stepsLabel: {
        fontSize: "10px",
        fontWeight: 600,
        color: "rgba(187,247,208,0.5)",
        textTransform: "uppercase",
        letterSpacing: "0.1em",
        marginBottom: "4px",
    },
    stepRow: { display: "flex", alignItems: "center", gap: "10px" },
    stepCircle: {
        width: "24px",
        height: "24px",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "11px",
        fontWeight: 700,
        flexShrink: 0,
        transition: "all 0.3s ease",
    },
    stepLabel: { fontSize: "12.5px", transition: "all 0.3s ease" },
    infoBox: {
        display: "flex",
        alignItems: "flex-start",
        gap: "8px",
        background: "rgba(255,255,255,0.07)",
        border: "1px solid rgba(255,255,255,0.12)",
        borderRadius: "8px",
        padding: "9px 12px",
        textAlign: "left",
    },
    infoIcon: { fontSize: "13px", flexShrink: 0, marginTop: "1px" },
    infoText: {
        fontSize: "11px",
        color: "rgba(187,247,208,0.7)",
        lineHeight: 1.5,
    },
    leftFooter: {
        fontSize: "11px",
        color: "rgba(255,255,255,0.25)",
        marginTop: "22px",
        lineHeight: 2,
    },
    footerSub: { fontSize: "10px", color: "rgba(255,255,255,0.15)" },

    rightPanel: {
        flex: 1,
        background: "#f0fdf4",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 20px",
    },
    card: {
        width: "100%",
        maxWidth: "500px",
        background: "#fff",
        border: "1px solid #d1fae5",
        borderRadius: "14px",
        boxShadow: "0 4px 28px rgba(21,128,61,0.09)",
        overflow: "hidden",
        transition: "opacity 0.4s ease, transform 0.4s ease",
    },
    cardStripe: {
        background: "#166534",
        padding: "9px 18px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
    },
    stripeLeft: { display: "flex", alignItems: "center", gap: "7px" },
    stripeIcon: { fontSize: "13px" },
    stripeText: {
        fontSize: "12px",
        fontWeight: 600,
        color: "rgba(255,255,255,0.75)",
    },
    stripeStep: {
        fontSize: "11px",
        color: "rgba(187,247,208,0.7)",
        fontWeight: 500,
    },
    cardBody: { padding: "22px 26px 26px" },
    cardBadge: {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        background: "#f0fdf4",
        border: "1px solid #bbf7d0",
        borderRadius: "20px",
        padding: "3px 12px",
        fontSize: "11.5px",
        fontWeight: 600,
        color: GRN,
        marginBottom: "12px",
    },
    cardTitle: {
        fontSize: "19px",
        fontWeight: 700,
        color: "#111827",
        letterSpacing: "-0.2px",
        marginBottom: "3px",
    },
    cardSub: { fontSize: "12.5px", color: "#6b7280" },
    stepContent: {
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        marginTop: "18px",
    },
    roleDisplay: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "11px 14px",
        background: "#f0fdf4",
        border: "1px solid #bbf7d0",
        borderRadius: "9px",
    },
    roleDisplayIcon: { fontSize: "22px" },
    roleDisplayLabel: { fontSize: "11px", color: "#6b7280", fontWeight: 500 },
    roleDisplayValue: { fontSize: "14px", fontWeight: 700, color: GRN },
    field: { display: "flex", flexDirection: "column", gap: "5px" },
    row2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" },
    label: { fontSize: "12.5px", fontWeight: 500, color: "#374151" },
    input: {
        width: "100%",
        padding: "9px 12px 9px 36px",
        background: "#fff",
        border: "1.5px solid",
        borderRadius: "8px",
        color: "#111827",
        fontSize: "13.5px",
        fontFamily: "'Inter', sans-serif",
        transition: "all 0.15s ease",
        display: "block",
    },
    inputWrap: { position: "relative" },
    inputIcon: {
        position: "absolute",
        left: "11px",
        top: "50%",
        transform: "translateY(-50%)",
        color: "#9ca3af",
        display: "flex",
        pointerEvents: "none",
    },
    eyeBtn: {
        position: "absolute",
        right: "11px",
        top: "50%",
        transform: "translateY(-50%)",
        background: "none",
        border: "none",
        color: "#9ca3af",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        padding: "4px",
    },
    errMsg: { fontSize: "11.5px", color: "#dc2626", marginTop: "2px" },
    summaryCard: {
        padding: "10px 14px",
        background: "#f0fdf4",
        border: "1px solid #bbf7d0",
        borderRadius: "9px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
    },
    summaryRole: { fontSize: "12.5px", fontWeight: 600, color: GRN },
    summaryName: { fontSize: "12.5px", color: "#374151", fontWeight: 500 },
    btnRow: { display: "flex", gap: "10px", marginTop: "6px" },
    backBtn: {
        padding: "10px 16px",
        background: "#f3f4f6",
        border: "1.5px solid #e5e7eb",
        borderRadius: "8px",
        color: "#374151",
        fontSize: "13px",
        fontWeight: 500,
        fontFamily: "'Inter', sans-serif",
        cursor: "pointer",
        flexShrink: 0,
    },
    submitBtn: {
        padding: "10px 18px",
        background: `linear-gradient(135deg, #14532d, ${GRN})`,
        border: "none",
        borderRadius: "8px",
        color: "#fff",
        fontSize: "13.5px",
        fontWeight: 700,
        fontFamily: "'Inter', sans-serif",
        cursor: "pointer",
        letterSpacing: "0.01em",
    },
    spinner: {
        display: "inline-block",
        width: "12px",
        height: "12px",
        border: "2px solid rgba(255,255,255,0.3)",
        borderTopColor: "#fff",
        borderRadius: "50%",
        animation: "spin 0.7s linear infinite",
        flexShrink: 0,
    },
    cardFooter: {
        marginTop: "16px",
        paddingTop: "14px",
        borderTop: "1px solid #f3f4f6",
        display: "flex",
        flexDirection: "column",
        gap: "4px",
    },
    footerText: { fontSize: "12px", color: "#9ca3af", textAlign: "center" },
    footerLink: { color: GRN, fontWeight: 600, textDecoration: "none" },
};
