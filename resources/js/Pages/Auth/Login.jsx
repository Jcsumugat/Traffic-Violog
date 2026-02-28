import { useForm, Link, Head } from '@inertiajs/react';
import { useState, useEffect } from 'react';

export default function Login({ errors: serverErrors = {} }) {
    const { data, setData, post, processing, errors } = useForm({
        username: '',
        password: '',
        remember: false,
    });

    const [showPassword, setShowPassword] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [activeRole, setActiveRole] = useState(null);

    useEffect(() => {
        setMounted(true);
    }, []);

    const roles = [
        { id: 'officer',   icon: '🚔', label: 'PNP Officer',   hint: 'officer1'  },
        { id: 'pnp_admin', icon: '👮', label: 'PNP Admin',     hint: 'admin_pnp' },
        { id: 'lgu_admin', icon: '💼', label: 'LGU Treasurer', hint: 'admin_lgu' },
    ];

    const handleRoleSelect = (role) => {
        setActiveRole(role.id);
        setData('username', role.hint);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/login');
    };

    const allErrors = { ...serverErrors, ...errors };

    return (
        <>
            <Head title="Login — Traffic Violog" />

            <div style={styles.root}>
                {/* Left panel */}
                <div style={styles.leftPanel}>
                    <div style={styles.leftContent}>
                        <div style={styles.emblemCircle}>
                            <span style={styles.emblemIcon}>🚦</span>
                        </div>
                        <h1 style={styles.brandTitle}>Traffic Violog</h1>
                        <p style={styles.brandSub}>Violation Management System</p>

                        <div style={styles.leftDivider} />

                        <div style={styles.infoList}>
                            {[
                                { icon: '📋', text: 'Record & manage traffic violations' },
                                { icon: '📊', text: 'Real-time analytics & dashboards' },
                                { icon: '🖨️', text: 'Generate reports & payment receipts' },
                                { icon: '📍', text: 'GPS location & photo evidence capture' },
                            ].map((item, i) => (
                                <div key={i} style={styles.infoItem}>
                                    <span style={styles.infoItemIcon}>{item.icon}</span>
                                    <span style={styles.infoItemText}>{item.text}</span>
                                </div>
                            ))}
                        </div>

                        <div style={styles.leftFooter}>
                            <p style={styles.leftFooterText}>
                                Philippine National Police<br />
                                University of Antique TLMC
                            </p>
                        </div>
                    </div>
                </div>

                {/* Right panel */}
                <div style={styles.rightPanel}>
                    <div style={{
                        ...styles.formCard,
                        opacity: mounted ? 1 : 0,
                        transform: mounted ? 'translateY(0)' : 'translateY(16px)',
                    }}>
                        <div style={styles.formHeader}>
                            <h2 style={styles.formTitle}>Welcome Back</h2>
                            <p style={styles.formSubtitle}>Sign in to your account to continue</p>
                        </div>

                        {/* Role Selector */}
                        <div style={styles.roleSection}>
                            <p style={styles.roleHeading}>I am a...</p>
                            <div style={styles.roleGrid}>
                                {roles.map((role) => (
                                    <button
                                        key={role.id}
                                        type="button"
                                        onClick={() => handleRoleSelect(role)}
                                        style={{
                                            ...styles.roleBtn,
                                            ...(activeRole === role.id ? styles.roleBtnActive : {}),
                                        }}
                                    >
                                        <span style={styles.roleIcon}>{role.icon}</span>
                                        <span style={{
                                            ...styles.roleLabel,
                                            color: activeRole === role.id ? '#1d64c8' : '#374151',
                                        }}>{role.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit} style={styles.form}>
                            <div style={styles.fieldGroup}>
                                <label style={styles.label} htmlFor="username">Username</label>
                                <div style={styles.inputWrap}>
                                    <span style={styles.inputIcon}>
                                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                                            stroke="currentColor" strokeWidth="2">
                                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                                            <circle cx="12" cy="7" r="4"/>
                                        </svg>
                                    </span>
                                    <input
                                        id="username"
                                        type="text"
                                        value={data.username}
                                        onChange={e => setData('username', e.target.value)}
                                        placeholder="Enter your username"
                                        autoComplete="username"
                                        style={{
                                            ...styles.input,
                                            borderColor: allErrors.username ? '#dc2626' : '#d1d5db',
                                        }}
                                        required
                                    />
                                </div>
                                {allErrors.username && <p style={styles.errorMsg}>{allErrors.username}</p>}
                            </div>

                            <div style={styles.fieldGroup}>
                                <label style={styles.label} htmlFor="password">Password</label>
                                <div style={styles.inputWrap}>
                                    <span style={styles.inputIcon}>
                                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                                            stroke="currentColor" strokeWidth="2">
                                            <rect x="3" y="11" width="18" height="11" rx="2"/>
                                            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                                        </svg>
                                    </span>
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={data.password}
                                        onChange={e => setData('password', e.target.value)}
                                        placeholder="Enter your password"
                                        autoComplete="current-password"
                                        style={{
                                            ...styles.input,
                                            borderColor: allErrors.password ? '#dc2626' : '#d1d5db',
                                            paddingRight: '44px',
                                        }}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        style={styles.eyeBtn}
                                        tabIndex={-1}
                                    >
                                        {showPassword ? (
                                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                                                stroke="currentColor" strokeWidth="2">
                                                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                                                <line x1="1" y1="1" x2="23" y2="23"/>
                                            </svg>
                                        ) : (
                                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                                                stroke="currentColor" strokeWidth="2">
                                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                                                <circle cx="12" cy="12" r="3"/>
                                            </svg>
                                        )}
                                    </button>
                                </div>
                                {allErrors.password && <p style={styles.errorMsg}>{allErrors.password}</p>}
                            </div>

                            <div style={styles.rememberRow}>
                                <label style={styles.checkLabel}>
                                    <input
                                        type="checkbox"
                                        checked={data.remember}
                                        onChange={e => setData('remember', e.target.checked)}
                                        style={styles.checkbox}
                                    />
                                    <span style={styles.checkText}>Remember me</span>
                                </label>
                            </div>

                            {allErrors.general && (
                                <div style={styles.alertError}>
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                                        stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0 }}>
                                        <circle cx="12" cy="12" r="10"/>
                                        <line x1="12" y1="8" x2="12" y2="12"/>
                                        <line x1="12" y1="16" x2="12.01" y2="16"/>
                                    </svg>
                                    {allErrors.general}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={processing}
                                style={{
                                    ...styles.submitBtn,
                                    opacity: processing ? 0.75 : 1,
                                    cursor: processing ? 'not-allowed' : 'pointer',
                                }}
                            >
                                {processing ? (
                                    <span style={styles.spinnerWrap}>
                                        <span style={styles.spinner} />
                                        Signing in...
                                    </span>
                                ) : 'Sign In'}
                            </button>
                        </form>

                        <div style={styles.formFooter}>
                            <p style={styles.formFooterText}>
                                No account?{' '}
                                <Link href="/register" style={styles.formFooterLink}>Register here</Link>
                            </p>
                        </div>
                    </div>

                    <p className="mobile-footer" style={styles.mobileFooter}>
                        Traffic Violog · PNP & LGU Authorized Personnel Only
                    </p>
                </div>
            </div>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
                *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
                body { font-family: 'Inter', sans-serif; background: #f3f4f6; }
                input:-webkit-autofill,
                input:-webkit-autofill:hover,
                input:-webkit-autofill:focus {
                    -webkit-box-shadow: 0 0 0px 1000px #fff inset !important;
                    -webkit-text-fill-color: #111827 !important;
                }
                input:focus {
                    outline: none !important;
                    border-color: #2e7ed6 !important;
                    box-shadow: 0 0 0 3px rgba(46,126,214,0.12) !important;
                }
                @keyframes spin { to { transform: rotate(360deg); } }
                @media (max-width: 768px) {
                    .left-panel { display: none !important; }
                    .mobile-footer { display: block !important; }
                }
            `}</style>
        </>
    );
}

const styles = {
    root: {
        minHeight: '100vh',
        display: 'flex',
        fontFamily: "'Inter', sans-serif",
    },
    leftPanel: {
        width: '400px',
        minHeight: '100vh',
        background: 'linear-gradient(160deg, #0a2d6e 0%, #1554a0 55%, #2e7ed6 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 36px',
        flexShrink: 0,
    },
    leftContent: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        width: '100%',
        height: '100%',
    },
    emblemCircle: {
        width: '84px',
        height: '84px',
        borderRadius: '50%',
        background: 'rgba(255,255,255,0.14)',
        border: '3px solid rgba(255,255,255,0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '18px',
    },
    emblemIcon: { fontSize: '36px', lineHeight: 1 },
    brandTitle: {
        fontSize: '26px',
        fontWeight: 700,
        color: '#ffffff',
        letterSpacing: '-0.3px',
        marginBottom: '6px',
    },
    brandSub: {
        fontSize: '12px',
        color: 'rgba(255,255,255,0.6)',
        fontWeight: 400,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
    },
    leftDivider: {
        width: '40px',
        height: '2px',
        background: 'rgba(255,255,255,0.25)',
        borderRadius: '2px',
        margin: '26px auto',
    },
    infoList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        width: '100%',
        textAlign: 'left',
    },
    infoItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '10px 14px',
        background: 'rgba(255,255,255,0.07)',
        borderRadius: '8px',
        border: '1px solid rgba(255,255,255,0.1)',
    },
    infoItemIcon: { fontSize: '15px', flexShrink: 0 },
    infoItemText: {
        fontSize: '12.5px',
        color: 'rgba(255,255,255,0.78)',
        lineHeight: 1.4,
    },
    leftFooter: { marginTop: '40px' },
    leftFooterText: {
        fontSize: '11px',
        color: 'rgba(255,255,255,0.35)',
        lineHeight: 1.9,
        letterSpacing: '0.03em',
    },
    rightPanel: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 24px',
        background: '#f3f4f6',
    },
    formCard: {
        width: '100%',
        maxWidth: '420px',
        background: '#ffffff',
        border: '1px solid #e5e7eb',
        borderRadius: '14px',
        padding: '36px 32px',
        boxShadow: '0 2px 16px rgba(0,0,0,0.07)',
        transition: 'opacity 0.4s ease, transform 0.4s ease',
    },
    formHeader: { marginBottom: '24px' },
    formTitle: {
        fontSize: '20px',
        fontWeight: 700,
        color: '#111827',
        marginBottom: '4px',
        letterSpacing: '-0.2px',
    },
    formSubtitle: { fontSize: '13px', color: '#6b7280' },
    roleSection: { marginBottom: '22px' },
    roleHeading: {
        fontSize: '11.5px',
        fontWeight: 600,
        color: '#6b7280',
        textTransform: 'uppercase',
        letterSpacing: '0.07em',
        marginBottom: '9px',
    },
    roleGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '7px',
    },
    roleBtn: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '5px',
        padding: '10px 6px',
        background: '#f9fafb',
        border: '1.5px solid #e5e7eb',
        borderRadius: '9px',
        cursor: 'pointer',
        transition: 'all 0.15s ease',
        fontFamily: "'Inter', sans-serif",
    },
    roleBtnActive: {
        background: '#eff6ff',
        borderColor: '#2e7ed6',
        boxShadow: '0 0 0 2px rgba(46,126,214,0.12)',
    },
    roleIcon: { fontSize: '18px', lineHeight: 1 },
    roleLabel: {
        fontSize: '10px',
        fontWeight: 600,
        textAlign: 'center',
        lineHeight: 1.2,
    },
    form: { display: 'flex', flexDirection: 'column', gap: '15px' },
    fieldGroup: { display: 'flex', flexDirection: 'column', gap: '5px' },
    label: { fontSize: '13px', fontWeight: 500, color: '#374151' },
    inputWrap: { position: 'relative' },
    inputIcon: {
        position: 'absolute',
        left: '11px',
        top: '50%',
        transform: 'translateY(-50%)',
        color: '#9ca3af',
        display: 'flex',
        pointerEvents: 'none',
    },
    input: {
        width: '100%',
        padding: '10px 12px 10px 36px',
        background: '#fff',
        border: '1.5px solid',
        borderRadius: '8px',
        color: '#111827',
        fontSize: '14px',
        fontFamily: "'Inter', sans-serif",
        transition: 'all 0.15s ease',
        display: 'block',
    },
    eyeBtn: {
        position: 'absolute',
        right: '11px',
        top: '50%',
        transform: 'translateY(-50%)',
        background: 'none',
        border: 'none',
        color: '#9ca3af',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        padding: '4px',
    },
    errorMsg: { fontSize: '12px', color: '#dc2626', marginTop: '2px' },
    rememberRow: { display: 'flex', alignItems: 'center' },
    checkLabel: { display: 'flex', alignItems: 'center', gap: '7px', cursor: 'pointer' },
    checkbox: { width: '14px', height: '14px', accentColor: '#1d64c8', cursor: 'pointer' },
    checkText: { fontSize: '13px', color: '#6b7280' },
    alertError: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '10px 12px',
        background: '#fef2f2',
        border: '1px solid #fecaca',
        borderRadius: '8px',
        color: '#b91c1c',
        fontSize: '13px',
    },
    submitBtn: {
        width: '100%',
        padding: '11px 24px',
        background: '#1d64c8',
        border: 'none',
        borderRadius: '8px',
        color: '#ffffff',
        fontSize: '14px',
        fontWeight: 600,
        fontFamily: "'Inter', sans-serif",
        cursor: 'pointer',
        transition: 'background 0.15s ease',
        marginTop: '4px',
        letterSpacing: '0.01em',
    },
    spinnerWrap: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
    },
    spinner: {
        display: 'inline-block',
        width: '13px',
        height: '13px',
        border: '2px solid rgba(255,255,255,0.3)',
        borderTopColor: '#fff',
        borderRadius: '50%',
        animation: 'spin 0.7s linear infinite',
    },
    formFooter: { marginTop: '18px', textAlign: 'center' },
    formFooterText: { fontSize: '13px', color: '#6b7280' },
    formFooterLink: { color: '#1d64c8', textDecoration: 'none', fontWeight: 600 },
    mobileFooter: {
        display: 'none',
        marginTop: '20px',
        fontSize: '11px',
        color: '#9ca3af',
        textAlign: 'center',
        letterSpacing: '0.04em',
    },
};