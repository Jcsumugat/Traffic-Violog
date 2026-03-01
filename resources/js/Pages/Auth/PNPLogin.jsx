import { useForm, Link, Head } from "@inertiajs/react";
import { useState, useEffect } from "react";

export default function PNPLogin({ errors: serverErrors = {} }) {
    const { data, setData, post, processing, errors } = useForm({
        username: "",
        password: "",
        remember: false,
    });

    const [showPassword, setShowPassword] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        post("/login");
    };

    const allErrors = { ...serverErrors, ...errors };

    return (
        <>
            <Head title="Officer Login — Traffic Violog" />

            <div style={s.root}>
                {/* ── Left Panel — dark field-ready ── */}
                <div style={s.leftPanel}>
                    {/* Subtle grid texture */}
                    <div style={s.gridOverlay} />

                    <div style={s.leftContent}>
                        <div style={s.shieldWrap}>
                            <div style={s.shield}>
                                <span style={s.shieldIcon}>🚔</span>
                            </div>
                            <div style={s.shieldGlow} />
                        </div>

                        <h1 style={s.brandTitle}>PNP Traffic Officer</h1>
                        <p style={s.brandSub}>Field Operations Portal</p>

                        <div style={s.divider} />

                        <div style={s.statusRow}>
                            <span style={s.statusDot} />
                            <span style={s.statusText}>System Online</span>
                        </div>

                        <div style={s.infoCards}>
                            {[
                                {
                                    icon: "📝",
                                    label: "Record violations on-site",
                                },
                                {
                                    icon: "📍",
                                    label: "Auto GPS location capture",
                                },
                                {
                                    icon: "📷",
                                    label: "Camera evidence capture",
                                },
                                {
                                    icon: "📤",
                                    label: "Submit directly to admin",
                                },
                            ].map((item, i) => (
                                <div key={i} style={s.infoCard}>
                                    <span style={s.infoIcon}>{item.icon}</span>
                                    <span style={s.infoLabel}>
                                        {item.label}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div style={s.leftFooter}>
                            <div style={s.deviceHint}>
                                📱 Optimized for mobile & tablet
                            </div>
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
                        {/* Top bar */}
                        <div style={s.cardBar}>
                            <div style={s.cardBarDot} />
                            <div style={s.cardBarDot} />
                            <div style={s.cardBarDot} />
                        </div>

                        <div style={s.cardBody}>
                            <div style={s.cardBadge}>
                                <span>🚔</span> PNP Traffic Officer
                            </div>

                            <h2 style={s.cardTitle}>Officer Sign In</h2>
                            <p style={s.cardSub}>
                                Log in to record and manage violations
                            </p>

                            <form onSubmit={handleSubmit} style={s.form}>
                                {/* Username */}
                                <div style={s.field}>
                                    <label style={s.label}>
                                        Badge / Username
                                    </label>
                                    <div style={s.inputWrap}>
                                        <span style={s.inputIcon}>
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
                                            placeholder="officer1"
                                            autoComplete="username"
                                            style={{
                                                ...s.input,
                                                borderColor: allErrors.username
                                                    ? "#dc2626"
                                                    : "#d1d5db",
                                            }}
                                            required
                                        />
                                    </div>
                                    {allErrors.username && (
                                        <p style={s.errMsg}>
                                            {allErrors.username}
                                        </p>
                                    )}
                                </div>

                                {/* Password */}
                                <div style={s.field}>
                                    <label style={s.label}>Password</label>
                                    <div style={s.inputWrap}>
                                        <span style={s.inputIcon}>
                                            <svg
                                                width="15"
                                                height="15"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                            >
                                                <rect
                                                    x="3"
                                                    y="11"
                                                    width="18"
                                                    height="11"
                                                    rx="2"
                                                />
                                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                            </svg>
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
                                            placeholder="Enter password"
                                            autoComplete="current-password"
                                            style={{
                                                ...s.input,
                                                borderColor: allErrors.password
                                                    ? "#dc2626"
                                                    : "#d1d5db",
                                                paddingRight: "44px",
                                            }}
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPassword(!showPassword)
                                            }
                                            style={s.eyeBtn}
                                            tabIndex={-1}
                                        >
                                            {showPassword ? (
                                                <svg
                                                    width="15"
                                                    height="15"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                >
                                                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                                                    <line
                                                        x1="1"
                                                        y1="1"
                                                        x2="23"
                                                        y2="23"
                                                    />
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
                                                    <circle
                                                        cx="12"
                                                        cy="12"
                                                        r="3"
                                                    />
                                                </svg>
                                            )}
                                        </button>
                                    </div>
                                    {allErrors.password && (
                                        <p style={s.errMsg}>
                                            {allErrors.password}
                                        </p>
                                    )}
                                </div>

                                {/* Remember */}
                                <label style={s.checkLabel}>
                                    <input
                                        type="checkbox"
                                        checked={data.remember}
                                        onChange={(e) =>
                                            setData(
                                                "remember",
                                                e.target.checked,
                                            )
                                        }
                                        style={s.checkbox}
                                    />
                                    <span style={s.checkText}>
                                        Keep me signed in on this device
                                    </span>
                                </label>

                                {allErrors.general && (
                                    <div style={s.alertErr}>
                                        <svg
                                            width="14"
                                            height="14"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            style={{ flexShrink: 0 }}
                                        >
                                            <circle cx="12" cy="12" r="10" />
                                            <line
                                                x1="12"
                                                y1="8"
                                                x2="12"
                                                y2="12"
                                            />
                                            <line
                                                x1="12"
                                                y1="16"
                                                x2="12.01"
                                                y2="16"
                                            />
                                        </svg>
                                        {allErrors.general}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={processing}
                                    style={{
                                        ...s.submitBtn,
                                        opacity: processing ? 0.75 : 1,
                                        cursor: processing
                                            ? "not-allowed"
                                            : "pointer",
                                    }}
                                >
                                    {processing ? (
                                        <span style={s.spinnerRow}>
                                            <span style={s.spinner} /> Signing
                                            in...
                                        </span>
                                    ) : (
                                        "🚔 Sign In"
                                    )}
                                </button>
                            </form>

                            <div style={s.cardFooter}>
                                <p style={s.footerText}>
                                    PNP Admin?{" "}
                                    <Link href="/login" style={s.footerLink}>
                                        Admin Login
                                    </Link>
                                </p>
                                <p style={s.footerText}>
                                    LGU Treasurer?{" "}
                                    <Link
                                        href="/lgu/login"
                                        style={s.footerLink}
                                    >
                                        LGU Login
                                    </Link>
                                </p>
                                <p style={s.footerText}>
                                    Doesn't have an account yet?{" "}
                                    <Link href="/register" style={s.footerLink}>
                                        Register Here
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
                input:focus { outline: none !important; border-color: #0369a1 !important; box-shadow: 0 0 0 3px rgba(3,105,161,0.13) !important; }
                @keyframes spin { to { transform: rotate(360deg); } }
                @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
                @media (max-width: 768px) { .lp { display: none !important; } }
            `}</style>
        </>
    );
}

const s = {
    root: {
        minHeight: "100vh",
        display: "flex",
        fontFamily: "'Inter', sans-serif",
    },

    // Left panel — dark tactical
    leftPanel: {
        width: "360px",
        minHeight: "100vh",
        flexShrink: 0,
        background:
            "linear-gradient(170deg, #0c1a2e 0%, #0f2744 55%, #0e3560 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "48px 28px",
        position: "relative",
        overflow: "hidden",
    },
    gridOverlay: {
        position: "absolute",
        inset: 0,
        backgroundImage:
            "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
        backgroundSize: "32px 32px",
        pointerEvents: "none",
    },
    leftContent: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        width: "100%",
        position: "relative",
        zIndex: 1,
    },
    shieldWrap: { position: "relative", marginBottom: "20px" },
    shield: {
        width: "84px",
        height: "84px",
        borderRadius: "50%",
        background: "rgba(14,95,200,0.2)",
        border: "2px solid rgba(46,126,214,0.4)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        zIndex: 1,
    },
    shieldGlow: {
        position: "absolute",
        inset: "-8px",
        borderRadius: "50%",
        background:
            "radial-gradient(circle, rgba(46,126,214,0.15) 0%, transparent 70%)",
        pointerEvents: "none",
    },
    shieldIcon: { fontSize: "34px" },
    brandTitle: {
        fontSize: "20px",
        fontWeight: 700,
        color: "#e2e8f0",
        letterSpacing: "-0.2px",
    },
    brandSub: {
        fontSize: "11px",
        color: "rgba(148,163,184,0.7)",
        letterSpacing: "0.1em",
        textTransform: "uppercase",
        marginTop: "4px",
    },
    divider: {
        width: "36px",
        height: "1px",
        background: "rgba(71,85,105,0.6)",
        margin: "20px auto",
    },
    statusRow: {
        display: "flex",
        alignItems: "center",
        gap: "7px",
        marginBottom: "22px",
    },
    statusDot: {
        width: "7px",
        height: "7px",
        borderRadius: "50%",
        background: "#4ade80",
        animation: "pulse 2s ease infinite",
    },
    statusText: { fontSize: "11.5px", color: "#94a3b8", fontWeight: 500 },
    infoCards: {
        display: "flex",
        flexDirection: "column",
        gap: "7px",
        width: "100%",
        textAlign: "left",
    },
    infoCard: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        padding: "9px 12px",
        background: "rgba(255,255,255,0.04)",
        borderRadius: "7px",
        border: "1px solid rgba(255,255,255,0.06)",
    },
    infoIcon: { fontSize: "14px", flexShrink: 0 },
    infoLabel: { fontSize: "12px", color: "#94a3b8" },
    leftFooter: { marginTop: "28px" },
    deviceHint: {
        fontSize: "11px",
        color: "rgba(71,85,105,0.8)",
        background: "rgba(255,255,255,0.04)",
        padding: "6px 14px",
        borderRadius: "20px",
        border: "1px solid rgba(255,255,255,0.06)",
    },

    // Right
    rightPanel: {
        flex: 1,
        background: "#f8fafc",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "48px 24px",
    },
    card: {
        width: "100%",
        maxWidth: "420px",
        background: "#fff",
        border: "1px solid #e2e8f0",
        borderRadius: "14px",
        boxShadow: "0 4px 28px rgba(0,0,0,0.08)",
        overflow: "hidden",
        transition: "opacity 0.4s ease, transform 0.4s ease",
    },
    cardBar: {
        background: "#0f2744",
        padding: "10px 16px",
        display: "flex",
        gap: "6px",
        alignItems: "center",
    },
    cardBarDot: {
        width: "8px",
        height: "8px",
        borderRadius: "50%",
        background: "rgba(255,255,255,0.15)",
    },
    cardBody: { padding: "26px 28px 28px" },
    cardBadge: {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        background: "#f0f9ff",
        border: "1px solid #bae6fd",
        borderRadius: "20px",
        padding: "3px 12px",
        fontSize: "11.5px",
        fontWeight: 600,
        color: "#0369a1",
        marginBottom: "14px",
    },
    cardTitle: {
        fontSize: "20px",
        fontWeight: 700,
        color: "#0f172a",
        letterSpacing: "-0.3px",
        marginBottom: "4px",
    },
    cardSub: { fontSize: "13px", color: "#64748b", marginBottom: "0" },
    form: {
        display: "flex",
        flexDirection: "column",
        gap: "15px",
        marginTop: "20px",
    },
    field: { display: "flex", flexDirection: "column", gap: "5px" },
    label: { fontSize: "12.5px", fontWeight: 500, color: "#334155" },
    inputWrap: { position: "relative" },
    inputIcon: {
        position: "absolute",
        left: "11px",
        top: "50%",
        transform: "translateY(-50%)",
        color: "#94a3b8",
        display: "flex",
        pointerEvents: "none",
    },
    input: {
        width: "100%",
        padding: "10px 12px 10px 36px",
        background: "#fff",
        border: "1.5px solid",
        borderRadius: "8px",
        color: "#0f172a",
        fontSize: "14px",
        fontFamily: "'Inter', sans-serif",
        transition: "all 0.15s ease",
        display: "block",
    },
    eyeBtn: {
        position: "absolute",
        right: "11px",
        top: "50%",
        transform: "translateY(-50%)",
        background: "none",
        border: "none",
        color: "#94a3b8",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        padding: "4px",
    },
    errMsg: { fontSize: "11.5px", color: "#dc2626", marginTop: "2px" },
    checkLabel: {
        display: "flex",
        alignItems: "center",
        gap: "7px",
        cursor: "pointer",
    },
    checkbox: {
        width: "14px",
        height: "14px",
        accentColor: "#0369a1",
        cursor: "pointer",
    },
    checkText: { fontSize: "13px", color: "#64748b" },
    alertErr: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "10px 12px",
        background: "#fef2f2",
        border: "1px solid #fecaca",
        borderRadius: "8px",
        color: "#b91c1c",
        fontSize: "13px",
    },
    submitBtn: {
        width: "100%",
        padding: "11px",
        background: "linear-gradient(135deg, #0f2744, #1554a0)",
        border: "none",
        borderRadius: "8px",
        color: "#fff",
        fontSize: "14px",
        fontWeight: 700,
        fontFamily: "'Inter', sans-serif",
        cursor: "pointer",
        letterSpacing: "0.01em",
    },
    spinnerRow: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
    },
    spinner: {
        display: "inline-block",
        width: "13px",
        height: "13px",
        border: "2px solid rgba(255,255,255,0.3)",
        borderTopColor: "#fff",
        borderRadius: "50%",
        animation: "spin 0.7s linear infinite",
    },
    cardFooter: {
        marginTop: "18px",
        paddingTop: "16px",
        borderTop: "1px solid #f1f5f9",
        display: "flex",
        flexDirection: "column",
        gap: "4px",
    },
    footerText: { fontSize: "12.5px", color: "#94a3b8", textAlign: "center" },
    footerLink: { color: "#0369a1", fontWeight: 600, textDecoration: "none" },
};
