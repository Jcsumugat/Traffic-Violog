import { useForm, Link, Head } from "@inertiajs/react";
import { useState, useEffect } from "react";

export default function LGULogin({ errors: serverErrors = {} }) {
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
            <Head title="LGU Login — Traffic Violog" />

            <div style={s.root}>
                {/* ── Left Panel — emerald government theme ── */}
                <div style={s.leftPanel}>
                    <div style={s.leftContent}>
                        {/* Coin/seal emblem */}
                        <div style={s.emblemRing}>
                            <div style={s.emblemCore}>
                                <span style={s.emblemIcon}>🏛️</span>
                            </div>
                        </div>

                        <h1 style={s.brandTitle}>LGU Treasurer</h1>
                        <p style={s.brandSub}>Municipal Revenue Portal</p>

                        <div style={s.divider} />

                        {/* Revenue metric cards */}
                        <div style={s.metricCards}>
                            <div style={s.metricCard}>
                                <div style={s.metricIcon}>💰</div>
                                <div style={s.metricLabel}>
                                    Revenue Tracking
                                </div>
                                <div style={s.metricDesc}>
                                    Daily, weekly & monthly income
                                </div>
                            </div>
                            <div style={s.metricCard}>
                                <div style={s.metricIcon}>🧾</div>
                                <div style={s.metricLabel}>Payment Records</div>
                                <div style={s.metricDesc}>
                                    Record & confirm payments
                                </div>
                            </div>
                            <div style={s.metricCard}>
                                <div style={s.metricIcon}>🖨️</div>
                                <div style={s.metricLabel}>Print Receipts</div>
                                <div style={s.metricDesc}>
                                    Generate official receipts
                                </div>
                            </div>
                        </div>

                        <div style={s.alertBox}>
                            <span style={s.alertBoxIcon}>⚠️</span>
                            <span style={s.alertBoxText}>
                                Authorized LGU Personnel Only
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
                            <div style={s.stripeOnline}>
                                <span style={s.onlineDot} />
                                Online
                            </div>
                        </div>

                        <div style={s.cardBody}>
                            <div style={s.cardBadge}>
                                <span>💼</span> LGU Treasurer
                            </div>

                            <h2 style={s.cardTitle}>Treasurer Sign In</h2>
                            <p style={s.cardSub}>
                                Access payment tracking and revenue dashboard
                            </p>

                            <form onSubmit={handleSubmit} style={s.form}>
                                {/* Username */}
                                <div style={s.field}>
                                    <label style={s.label}>Username</label>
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
                                            placeholder="admin_lgu"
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
                                        Keep me signed in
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
                                        "🏛️ Sign In to Treasury"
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
                                    PNP Officer?{" "}
                                    <Link
                                        href="/officer/login"
                                        style={s.footerLink}
                                    >
                                        Officer Login
                                    </Link>
                                </p>
                                <p style={s.footerText}>
                                    Doesn't have an account yet?{" "}
                                    <Link
                                        href="/lgu/register"
                                        style={s.footerLink}
                                    >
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
                input:focus { outline: none !important; border-color: #15803d !important; box-shadow: 0 0 0 3px rgba(21,128,61,0.13) !important; }
                @keyframes spin { to { transform: rotate(360deg); } }
                @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
                @media (max-width: 768px) { .lp { display: none !important; } }
            `}</style>
        </>
    );
}

const GRN = "#15803d";
const GMID = "#166534";
const GDRK = "#14532d";

const s = {
    root: {
        minHeight: "100vh",
        display: "flex",
        fontFamily: "'Inter', sans-serif",
    },

    // Left panel — emerald
    leftPanel: {
        width: "380px",
        minHeight: "100vh",
        flexShrink: 0,
        background: `linear-gradient(170deg, ${GDRK} 0%, ${GMID} 55%, ${GRN} 100%)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "48px 28px",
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
    emblemIcon: { fontSize: "28px" },
    brandTitle: {
        fontSize: "22px",
        fontWeight: 700,
        color: "#f0fdf4",
        letterSpacing: "-0.2px",
    },
    brandSub: {
        fontSize: "11px",
        color: "rgba(187,247,208,0.65)",
        letterSpacing: "0.1em",
        textTransform: "uppercase",
        marginTop: "4px",
    },
    divider: {
        width: "40px",
        height: "2px",
        background: "rgba(255,255,255,0.18)",
        borderRadius: "2px",
        margin: "22px auto",
    },
    metricCards: {
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        width: "100%",
        textAlign: "left",
    },
    metricCard: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "11px 13px",
        background: "rgba(255,255,255,0.07)",
        borderRadius: "9px",
        border: "1px solid rgba(255,255,255,0.1)",
    },
    metricIcon: { fontSize: "18px", flexShrink: 0 },
    metricLabel: {
        fontSize: "12px",
        fontWeight: 600,
        color: "#f0fdf4",
        marginBottom: "1px",
    },
    metricDesc: { fontSize: "10.5px", color: "rgba(187,247,208,0.55)" },
    alertBox: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        background: "rgba(254,243,199,0.1)",
        border: "1px solid rgba(253,230,138,0.25)",
        borderRadius: "8px",
        padding: "8px 14px",
        marginTop: "16px",
    },
    alertBoxIcon: { fontSize: "13px" },
    alertBoxText: {
        fontSize: "11px",
        color: "rgba(253,230,138,0.85)",
        fontWeight: 500,
    },
    leftFooter: {
        fontSize: "11px",
        color: "rgba(255,255,255,0.3)",
        marginTop: "24px",
        lineHeight: 2,
    },
    footerSub: { fontSize: "10px", color: "rgba(255,255,255,0.2)" },

    // Right
    rightPanel: {
        flex: 1,
        background: "#f0fdf4",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "48px 24px",
    },
    card: {
        width: "100%",
        maxWidth: "420px",
        background: "#fff",
        border: "1px solid #d1fae5",
        borderRadius: "14px",
        boxShadow: "0 4px 28px rgba(21,128,61,0.08)",
        overflow: "hidden",
        transition: "opacity 0.4s ease, transform 0.4s ease",
    },
    cardStripe: {
        background: GMID,
        padding: "10px 18px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
    },
    stripeLeft: { display: "flex", alignItems: "center", gap: "7px" },
    stripeIcon: { fontSize: "14px" },
    stripeText: {
        fontSize: "12px",
        fontWeight: 600,
        color: "rgba(255,255,255,0.8)",
    },
    stripeOnline: {
        display: "flex",
        alignItems: "center",
        gap: "5px",
        fontSize: "11px",
        color: "rgba(187,247,208,0.8)",
        fontWeight: 500,
    },
    onlineDot: {
        width: "7px",
        height: "7px",
        borderRadius: "50%",
        background: "#86efac",
        animation: "pulse 2s ease infinite",
    },
    cardBody: { padding: "26px 28px 28px" },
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
        marginBottom: "14px",
    },
    cardTitle: {
        fontSize: "20px",
        fontWeight: 700,
        color: "#111827",
        letterSpacing: "-0.3px",
        marginBottom: "4px",
    },
    cardSub: { fontSize: "13px", color: "#6b7280" },
    form: {
        display: "flex",
        flexDirection: "column",
        gap: "15px",
        marginTop: "20px",
    },
    field: { display: "flex", flexDirection: "column", gap: "5px" },
    label: { fontSize: "12.5px", fontWeight: 500, color: "#374151" },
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
    input: {
        width: "100%",
        padding: "10px 12px 10px 36px",
        background: "#fff",
        border: "1.5px solid",
        borderRadius: "8px",
        color: "#111827",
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
        color: "#9ca3af",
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
        accentColor: GRN,
        cursor: "pointer",
    },
    checkText: { fontSize: "13px", color: "#6b7280" },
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
        background: `linear-gradient(135deg, ${GDRK}, ${GRN})`,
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
        borderTop: "1px solid #f3f4f6",
        display: "flex",
        flexDirection: "column",
        gap: "4px",
    },
    footerText: { fontSize: "12.5px", color: "#9ca3af", textAlign: "center" },
    footerLink: { color: GRN, fontWeight: 600, textDecoration: "none" },
};
