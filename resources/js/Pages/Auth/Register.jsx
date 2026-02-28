import { useForm, Link, Head } from '@inertiajs/react';
import { useState, useEffect } from 'react';

export default function Register({ errors: serverErrors = {} }) {
    const { data, setData, post, processing, errors } = useForm({
        first_name: '',
        last_name: '',
        sex: '',
        address: '',
        email: '',
        birthdate: '',
        phone: '',
        badge_number: '',
        username: '',
        password: '',
        password_confirmation: '',
        role: 'officer',
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [step, setStep] = useState(1); // Step 1: Role + Personal, Step 2: Account

    useEffect(() => setMounted(true), []);

    const roles = [
        { id: 'officer',   icon: '🚔', label: 'PNP Officer',   desc: 'Field violation recording' },
        { id: 'pnp_admin', icon: '👮', label: 'PNP Admin',     desc: 'Station management' },
        { id: 'lgu_admin', icon: '💼', label: 'LGU Treasurer', desc: 'Payment processing' },
    ];

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/register');
    };

    const allErrors = { ...serverErrors, ...errors };

    const canProceedStep1 = data.first_name && data.last_name && data.sex && data.role;

    return (
        <>
            <Head title="Register — Traffic Violog" />

            <div style={styles.root}>
                {/* Left Panel */}
                <div style={styles.leftPanel}>
                    <div style={styles.leftContent}>
                        <div style={styles.emblemCircle}>
                            <span style={styles.emblemIcon}>🚦</span>
                        </div>
                        <h1 style={styles.brandTitle}>Traffic Violog</h1>
                        <p style={styles.brandSub}>Violation Management System</p>

                        <div style={styles.leftDivider} />

                        {/* Step indicator */}
                        <div style={styles.stepsWrap}>
                            <p style={styles.stepsLabel}>Registration Steps</p>
                            {[
                                { num: 1, label: 'Role & Personal Info' },
                                { num: 2, label: 'Account Credentials' },
                            ].map((s) => (
                                <div key={s.num} style={styles.stepItem}>
                                    <div style={{
                                        ...styles.stepCircle,
                                        background: step >= s.num ? '#ffffff' : 'rgba(255,255,255,0.2)',
                                        color: step >= s.num ? '#1554a0' : 'rgba(255,255,255,0.5)',
                                        border: step >= s.num ? 'none' : '1.5px solid rgba(255,255,255,0.3)',
                                    }}>
                                        {step > s.num ? '✓' : s.num}
                                    </div>
                                    <span style={{
                                        ...styles.stepLabel,
                                        color: step >= s.num ? '#ffffff' : 'rgba(255,255,255,0.45)',
                                        fontWeight: step === s.num ? 600 : 400,
                                    }}>
                                        {s.label}
                                    </span>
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

                {/* Right Panel */}
                <div style={styles.rightPanel}>
                    <div style={{
                        ...styles.formCard,
                        opacity: mounted ? 1 : 0,
                        transform: mounted ? 'translateY(0)' : 'translateY(16px)',
                    }}>
                        {/* Header */}
                        <div style={styles.formHeader}>
                            <div style={styles.stepBadge}>Step {step} of 2</div>
                            <h2 style={styles.formTitle}>
                                {step === 1 ? 'Create Your Account' : 'Set Up Credentials'}
                            </h2>
                            <p style={styles.formSubtitle}>
                                {step === 1
                                    ? 'Choose your role and fill in your personal details'
                                    : 'Set your username and a secure password'}
                            </p>
                        </div>

                        <form onSubmit={handleSubmit}>
                            {/* ── STEP 1 ── */}
                            {step === 1 && (
                                <div style={styles.stepContent}>
                                    {/* Role */}
                                    <div style={styles.fieldGroup}>
                                        <label style={styles.label}>Register as</label>
                                        <div style={styles.roleGrid}>
                                            {roles.map((role) => (
                                                <button
                                                    key={role.id}
                                                    type="button"
                                                    onClick={() => setData('role', role.id)}
                                                    style={{
                                                        ...styles.roleBtn,
                                                        ...(data.role === role.id ? styles.roleBtnActive : {}),
                                                    }}
                                                >
                                                    <span style={styles.roleIcon}>{role.icon}</span>
                                                    <span style={{
                                                        ...styles.roleLabel,
                                                        color: data.role === role.id ? '#1d64c8' : '#374151',
                                                    }}>{role.label}</span>
                                                    <span style={{
                                                        ...styles.roleDesc,
                                                        color: data.role === role.id ? '#3b82f6' : '#9ca3af',
                                                    }}>{role.desc}</span>
                                                </button>
                                            ))}
                                        </div>
                                        {allErrors.role && <p style={styles.errorMsg}>{allErrors.role}</p>}
                                    </div>

                                    {/* Name row */}
                                    <div style={styles.row2}>
                                        <div style={styles.fieldGroup}>
                                            <label style={styles.label} htmlFor="first_name">First Name <span style={styles.req}>*</span></label>
                                            <input
                                                id="first_name"
                                                type="text"
                                                value={data.first_name}
                                                onChange={e => setData('first_name', e.target.value)}
                                                placeholder="Juan"
                                                style={{
                                                    ...styles.input,
                                                    borderColor: allErrors.first_name ? '#dc2626' : '#d1d5db',
                                                }}
                                                required
                                            />
                                            {allErrors.first_name && <p style={styles.errorMsg}>{allErrors.first_name}</p>}
                                        </div>
                                        <div style={styles.fieldGroup}>
                                            <label style={styles.label} htmlFor="last_name">Last Name <span style={styles.req}>*</span></label>
                                            <input
                                                id="last_name"
                                                type="text"
                                                value={data.last_name}
                                                onChange={e => setData('last_name', e.target.value)}
                                                placeholder="Dela Cruz"
                                                style={{
                                                    ...styles.input,
                                                    borderColor: allErrors.last_name ? '#dc2626' : '#d1d5db',
                                                }}
                                                required
                                            />
                                            {allErrors.last_name && <p style={styles.errorMsg}>{allErrors.last_name}</p>}
                                        </div>
                                    </div>

                                    {/* Sex + Birthdate row */}
                                    <div style={styles.row2}>
                                        <div style={styles.fieldGroup}>
                                            <label style={styles.label} htmlFor="sex">Sex <span style={styles.req}>*</span></label>
                                            <select
                                                id="sex"
                                                value={data.sex}
                                                onChange={e => setData('sex', e.target.value)}
                                                style={{
                                                    ...styles.input,
                                                    borderColor: allErrors.sex ? '#dc2626' : '#d1d5db',
                                                    color: data.sex ? '#111827' : '#9ca3af',
                                                    paddingLeft: '12px',
                                                }}
                                                required
                                            >
                                                <option value="" disabled>Select sex</option>
                                                <option value="Male">Male</option>
                                                <option value="Female">Female</option>
                                            </select>
                                            {allErrors.sex && <p style={styles.errorMsg}>{allErrors.sex}</p>}
                                        </div>
                                        <div style={styles.fieldGroup}>
                                            <label style={styles.label} htmlFor="birthdate">Birthdate</label>
                                            <input
                                                id="birthdate"
                                                type="date"
                                                value={data.birthdate}
                                                onChange={e => setData('birthdate', e.target.value)}
                                                style={{
                                                    ...styles.input,
                                                    borderColor: allErrors.birthdate ? '#dc2626' : '#d1d5db',
                                                    paddingLeft: '12px',
                                                    color: data.birthdate ? '#111827' : '#9ca3af',
                                                }}
                                            />
                                            {allErrors.birthdate && <p style={styles.errorMsg}>{allErrors.birthdate}</p>}
                                        </div>
                                    </div>

                                    {/* Phone + Badge row */}
                                    <div style={styles.row2}>
                                        <div style={styles.fieldGroup}>
                                            <label style={styles.label} htmlFor="phone">Phone Number</label>
                                            <input
                                                id="phone"
                                                type="tel"
                                                value={data.phone}
                                                onChange={e => setData('phone', e.target.value)}
                                                placeholder="09XX-XXX-XXXX"
                                                style={{
                                                    ...styles.input,
                                                    borderColor: allErrors.phone ? '#dc2626' : '#d1d5db',
                                                    paddingLeft: '12px',
                                                }}
                                            />
                                            {allErrors.phone && <p style={styles.errorMsg}>{allErrors.phone}</p>}
                                        </div>
                                        {(data.role === 'officer' || data.role === 'pnp_admin') && (
                                            <div style={styles.fieldGroup}>
                                                <label style={styles.label} htmlFor="badge_number">Badge Number</label>
                                                <input
                                                    id="badge_number"
                                                    type="text"
                                                    value={data.badge_number}
                                                    onChange={e => setData('badge_number', e.target.value)}
                                                    placeholder="PNP-001"
                                                    style={{
                                                        ...styles.input,
                                                        borderColor: allErrors.badge_number ? '#dc2626' : '#d1d5db',
                                                        paddingLeft: '12px',
                                                    }}
                                                />
                                                {allErrors.badge_number && <p style={styles.errorMsg}>{allErrors.badge_number}</p>}
                                            </div>
                                        )}
                                    </div>

                                    {/* Address */}
                                    <div style={styles.fieldGroup}>
                                        <label style={styles.label} htmlFor="address">Address</label>
                                        <input
                                            id="address"
                                            type="text"
                                            value={data.address}
                                            onChange={e => setData('address', e.target.value)}
                                            placeholder="Street, Barangay, Municipality, Province"
                                            style={{
                                                ...styles.input,
                                                borderColor: allErrors.address ? '#dc2626' : '#d1d5db',
                                                paddingLeft: '12px',
                                            }}
                                        />
                                        {allErrors.address && <p style={styles.errorMsg}>{allErrors.address}</p>}
                                    </div>

                                    {/* Next button */}
                                    <button
                                        type="button"
                                        onClick={() => setStep(2)}
                                        disabled={!canProceedStep1}
                                        style={{
                                            ...styles.submitBtn,
                                            marginTop: '8px',
                                            opacity: canProceedStep1 ? 1 : 0.5,
                                            cursor: canProceedStep1 ? 'pointer' : 'not-allowed',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '8px',
                                        }}
                                    >
                                        Next: Account Setup
                                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                                            stroke="currentColor" strokeWidth="2.5">
                                            <path d="M5 12h14M12 5l7 7-7 7"/>
                                        </svg>
                                    </button>
                                </div>
                            )}

                            {/* ── STEP 2 ── */}
                            {step === 2 && (
                                <div style={styles.stepContent}>
                                    {/* Summary card */}
                                    <div style={styles.summaryCard}>
                                        <div style={styles.summaryRole}>
                                            {roles.find(r => r.id === data.role)?.icon}{' '}
                                            {roles.find(r => r.id === data.role)?.label}
                                        </div>
                                        <div style={styles.summaryName}>
                                            {data.first_name} {data.last_name}
                                        </div>
                                    </div>

                                    {/* Email */}
                                    <div style={styles.fieldGroup}>
                                        <label style={styles.label} htmlFor="email">Email Address <span style={styles.req}>*</span></label>
                                        <div style={styles.inputWrap}>
                                            <span style={styles.inputIcon}>
                                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                                                    stroke="currentColor" strokeWidth="2">
                                                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                                                    <polyline points="22,6 12,13 2,6"/>
                                                </svg>
                                            </span>
                                            <input
                                                id="email"
                                                type="email"
                                                value={data.email}
                                                onChange={e => setData('email', e.target.value)}
                                                placeholder="you@example.com"
                                                autoComplete="email"
                                                style={{
                                                    ...styles.input,
                                                    borderColor: allErrors.email ? '#dc2626' : '#d1d5db',
                                                }}
                                                required
                                            />
                                        </div>
                                        {allErrors.email && <p style={styles.errorMsg}>{allErrors.email}</p>}
                                    </div>

                                    {/* Username */}
                                    <div style={styles.fieldGroup}>
                                        <label style={styles.label} htmlFor="username">Username <span style={styles.req}>*</span></label>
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
                                                placeholder="Choose a username"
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

                                    {/* Password */}
                                    <div style={styles.fieldGroup}>
                                        <label style={styles.label} htmlFor="password">Password <span style={styles.req}>*</span></label>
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
                                                placeholder="Minimum 8 characters"
                                                autoComplete="new-password"
                                                style={{
                                                    ...styles.input,
                                                    borderColor: allErrors.password ? '#dc2626' : '#d1d5db',
                                                    paddingRight: '44px',
                                                }}
                                                required
                                            />
                                            <button type="button" onClick={() => setShowPassword(!showPassword)}
                                                style={styles.eyeBtn} tabIndex={-1}>
                                                <EyeIcon open={showPassword} />
                                            </button>
                                        </div>
                                        {allErrors.password && <p style={styles.errorMsg}>{allErrors.password}</p>}
                                    </div>

                                    {/* Confirm Password */}
                                    <div style={styles.fieldGroup}>
                                        <label style={styles.label} htmlFor="password_confirmation">Confirm Password <span style={styles.req}>*</span></label>
                                        <div style={styles.inputWrap}>
                                            <span style={styles.inputIcon}>
                                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                                                    stroke="currentColor" strokeWidth="2">
                                                    <rect x="3" y="11" width="18" height="11" rx="2"/>
                                                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                                                </svg>
                                            </span>
                                            <input
                                                id="password_confirmation"
                                                type={showConfirm ? 'text' : 'password'}
                                                value={data.password_confirmation}
                                                onChange={e => setData('password_confirmation', e.target.value)}
                                                placeholder="Re-enter your password"
                                                autoComplete="new-password"
                                                style={{
                                                    ...styles.input,
                                                    borderColor: allErrors.password_confirmation ? '#dc2626'
                                                        : data.password_confirmation && data.password !== data.password_confirmation
                                                            ? '#f97316'
                                                            : data.password_confirmation && data.password === data.password_confirmation
                                                                ? '#16a34a'
                                                                : '#d1d5db',
                                                    paddingRight: '44px',
                                                }}
                                                required
                                            />
                                            <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                                                style={styles.eyeBtn} tabIndex={-1}>
                                                <EyeIcon open={showConfirm} />
                                            </button>
                                        </div>
                                        {data.password_confirmation && data.password !== data.password_confirmation && (
                                            <p style={{ ...styles.errorMsg, color: '#f97316' }}>Passwords do not match</p>
                                        )}
                                        {data.password_confirmation && data.password === data.password_confirmation && (
                                            <p style={{ ...styles.errorMsg, color: '#16a34a' }}>✓ Passwords match</p>
                                        )}
                                        {allErrors.password_confirmation && (
                                            <p style={styles.errorMsg}>{allErrors.password_confirmation}</p>
                                        )}
                                    </div>

                                    {/* Buttons row */}
                                    <div style={styles.btnRow}>
                                        <button
                                            type="button"
                                            onClick={() => setStep(1)}
                                            style={styles.backBtn}
                                        >
                                            ← Back
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            style={{
                                                ...styles.submitBtn,
                                                flex: 1,
                                                opacity: processing ? 0.75 : 1,
                                                cursor: processing ? 'not-allowed' : 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '8px',
                                            }}
                                        >
                                            {processing ? (
                                                <>
                                                    <span style={styles.spinner} />
                                                    Creating account...
                                                </>
                                            ) : 'Create Account'}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </form>

                        {/* Footer */}
                        <div style={styles.formFooter}>
                            <p style={styles.formFooterText}>
                                Already have an account?{' '}
                                <Link href="/login" style={styles.formFooterLink}>Sign in here</Link>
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
                input:focus, select:focus {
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

function EyeIcon({ open }) {
    return open ? (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
            <line x1="1" y1="1" x2="23" y2="23"/>
        </svg>
    ) : (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
        </svg>
    );
}

const styles = {
    root: {
        minHeight: '100vh',
        display: 'flex',
        fontFamily: "'Inter', sans-serif",
    },
    // LEFT PANEL
    leftPanel: {
        width: '340px',
        minHeight: '100vh',
        background: 'linear-gradient(160deg, #0a2d6e 0%, #1554a0 55%, #2e7ed6 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 32px',
        flexShrink: 0,
    },
    leftContent: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        width: '100%',
        minHeight: '100%',
    },
    emblemCircle: {
        width: '72px',
        height: '72px',
        borderRadius: '50%',
        background: 'rgba(255,255,255,0.14)',
        border: '3px solid rgba(255,255,255,0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '16px',
    },
    emblemIcon: { fontSize: '30px', lineHeight: 1 },
    brandTitle: {
        fontSize: '22px',
        fontWeight: 700,
        color: '#ffffff',
        letterSpacing: '-0.3px',
        marginBottom: '5px',
    },
    brandSub: {
        fontSize: '11px',
        color: 'rgba(255,255,255,0.6)',
        fontWeight: 400,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
    },
    leftDivider: {
        width: '36px',
        height: '2px',
        background: 'rgba(255,255,255,0.25)',
        borderRadius: '2px',
        margin: '22px auto',
    },
    stepsWrap: {
        width: '100%',
        textAlign: 'left',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
    },
    stepsLabel: {
        fontSize: '10.5px',
        fontWeight: 600,
        color: 'rgba(255,255,255,0.45)',
        textTransform: 'uppercase',
        letterSpacing: '0.08em',
        marginBottom: '4px',
    },
    stepItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
    },
    stepCircle: {
        width: '26px',
        height: '26px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '11px',
        fontWeight: 700,
        flexShrink: 0,
        transition: 'all 0.3s ease',
    },
    stepLabel: {
        fontSize: '13px',
        transition: 'all 0.3s ease',
    },
    leftFooter: { marginTop: 'auto', paddingTop: '36px' },
    leftFooterText: {
        fontSize: '11px',
        color: 'rgba(255,255,255,0.3)',
        lineHeight: 1.9,
        letterSpacing: '0.03em',
    },
    // RIGHT PANEL
    rightPanel: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 24px',
        background: '#f3f4f6',
    },
    formCard: {
        width: '100%',
        maxWidth: '520px',
        background: '#ffffff',
        border: '1px solid #e5e7eb',
        borderRadius: '14px',
        padding: '36px 32px',
        boxShadow: '0 2px 16px rgba(0,0,0,0.07)',
        transition: 'opacity 0.4s ease, transform 0.4s ease',
    },
    formHeader: { marginBottom: '22px' },
    stepBadge: {
        display: 'inline-block',
        padding: '3px 10px',
        background: '#eff6ff',
        color: '#1d64c8',
        borderRadius: '20px',
        fontSize: '11px',
        fontWeight: 600,
        letterSpacing: '0.03em',
        marginBottom: '10px',
    },
    formTitle: {
        fontSize: '20px',
        fontWeight: 700,
        color: '#111827',
        marginBottom: '4px',
        letterSpacing: '-0.2px',
    },
    formSubtitle: { fontSize: '13px', color: '#6b7280' },
    stepContent: {
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
    },
    // ROLE SELECTOR
    roleGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '7px',
    },
    roleBtn: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '3px',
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
    roleDesc: {
        fontSize: '9px',
        textAlign: 'center',
        lineHeight: 1.2,
    },
    // FORM FIELDS
    fieldGroup: { display: 'flex', flexDirection: 'column', gap: '5px' },
    row2: {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '10px',
    },
    label: { fontSize: '12.5px', fontWeight: 500, color: '#374151' },
    req: { color: '#dc2626', fontWeight: 600 },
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
        fontSize: '13.5px',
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
    errorMsg: { fontSize: '11.5px', color: '#dc2626', marginTop: '2px' },
    // Summary card
    summaryCard: {
        padding: '12px 14px',
        background: '#f0f7ff',
        border: '1px solid #bfdbfe',
        borderRadius: '9px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '4px',
    },
    summaryRole: {
        fontSize: '13px',
        fontWeight: 600,
        color: '#1d64c8',
    },
    summaryName: {
        fontSize: '13px',
        color: '#374151',
        fontWeight: 500,
    },
    // Buttons
    btnRow: {
        display: 'flex',
        gap: '10px',
        marginTop: '8px',
    },
    backBtn: {
        padding: '11px 18px',
        background: '#f3f4f6',
        border: '1.5px solid #e5e7eb',
        borderRadius: '8px',
        color: '#374151',
        fontSize: '13.5px',
        fontWeight: 500,
        fontFamily: "'Inter', sans-serif",
        cursor: 'pointer',
        transition: 'background 0.15s ease',
        flexShrink: 0,
    },
    submitBtn: {
        padding: '11px 20px',
        background: '#1d64c8',
        border: 'none',
        borderRadius: '8px',
        color: '#ffffff',
        fontSize: '13.5px',
        fontWeight: 600,
        fontFamily: "'Inter', sans-serif",
        cursor: 'pointer',
        transition: 'background 0.15s ease',
        letterSpacing: '0.01em',
    },
    spinner: {
        display: 'inline-block',
        width: '13px',
        height: '13px',
        border: '2px solid rgba(255,255,255,0.3)',
        borderTopColor: '#fff',
        borderRadius: '50%',
        animation: 'spin 0.7s linear infinite',
        flexShrink: 0,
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
    },
};