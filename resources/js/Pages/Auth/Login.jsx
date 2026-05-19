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

    useEffect(() => { setMounted(true); }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/login');
    };

    const allErrors = { ...serverErrors, ...errors };

    return (
        <>
            <Head title="Admin Login — Traffic Violog" />

            <div style={s.root}>
                {/* ── Left Panel ── */}
                <div style={s.leftPanel}>
                    <div style={s.leftContent}>
                        {/* Badge emblem */}
                        <div style={s.emblem}>
                            <div style={s.emblemOuter}>
                                <div style={s.emblemInner}>
                                    <BadgeIcon />
                                </div>
                            </div>
                        </div>

                        <h1 style={s.brandTitle}>PNP Administration</h1>
                        <p style={s.brandSub}>Traffic Violog System</p>

                        <div style={s.divider} />

                        <div style={s.roleTag}>
                            <span style={s.roleDot} />
                            PNP Administrator Portal
                        </div>

                        <div style={s.featureList}>
                            {[
                                { icon: '📊', title: 'Violation Analytics', desc: 'Daily, weekly, monthly trends' },
                                { icon: '✅', title: 'Validate Records',     desc: 'Review & approve submissions' },
                                { icon: '🎫', title: 'Issue E-Tickets',      desc: 'Generate and track tickets' },
                                { icon: '👮', title: 'Manage Officers',      desc: 'Officers and accounts' },
                            ].map((item, i) => (
                                <div key={i} style={s.featureItem}>
                                    <div style={s.featureIconWrap}>{item.icon}</div>
                                    <div>
                                        <div style={s.featureTitle}>{item.title}</div>
                                        <div style={s.featureDesc}>{item.desc}</div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div style={s.leftFooter}>
                            University of Antique · TLMC<br />
                            <span style={s.footerSub}>Authorized Personnel Only</span>
                        </div>
                    </div>
                </div>

                {/* ── Right Panel ── */}
                <div style={s.rightPanel}>
                    <div style={{
                        ...s.card,
                        opacity: mounted ? 1 : 0,
                        transform: mounted ? 'translateY(0)' : 'translateY(20px)',
                    }}>
                        {/* Card top accent */}
                        <div style={s.cardAccent} />

                        <div style={s.cardHeader}>
                            <div style={s.cardBadge}>
                                <span>👮</span> PNP Admin
                            </div>
                            <h2 style={s.cardTitle}>Administrator Sign In</h2>
                            <p style={s.cardSub}>Access the violation management dashboard</p>
                        </div>

                        <form onSubmit={handleSubmit} style={s.form}>
                            {/* Username */}
                            <div style={s.field}>
                                <label style={s.label}>Username</label>
                                <div style={s.inputWrap}>
                                    <span style={s.inputIcon}>
                                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                                            <circle cx="12" cy="7" r="4"/>
                                        </svg>
                                    </span>
                                    <input
                                        type="text"
                                        value={data.username}
                                        onChange={e => setData('username', e.target.value)}
                                        placeholder="admin_pnp"
                                        autoComplete="username"
                                        style={{ ...s.input, borderColor: allErrors.username ? '#dc2626' : '#d1d5db' }}
                                        required
                                    />
                                </div>
                                {allErrors.username && <p style={s.errMsg}>{allErrors.username}</p>}
                            </div>

                            {/* Password */}
                            <div style={s.field}>
                                <label style={s.label}>Password</label>
                                <div style={s.inputWrap}>
                                    <span style={s.inputIcon}>
                                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <rect x="3" y="11" width="18" height="11" rx="2"/>
                                            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                                        </svg>
                                    </span>
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={data.password}
                                        onChange={e => setData('password', e.target.value)}
                                        placeholder="Enter password"
                                        autoComplete="current-password"
                                        style={{ ...s.input, borderColor: allErrors.password ? '#dc2626' : '#d1d5db', paddingRight: '44px' }}
                                        required
                                    />
                                    <button type="button" onClick={() => setShowPassword(!showPassword)} style={s.eyeBtn} tabIndex={-1}>
                                        {showPassword
                                            ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                                            : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                                        }
                                    </button>
                                </div>
                                {allErrors.password && <p style={s.errMsg}>{allErrors.password}</p>}
                            </div>

                            {/* Remember */}
                            <label style={s.checkLabel}>
                                <input type="checkbox" checked={data.remember} onChange={e => setData('remember', e.target.checked)} style={s.checkbox} />
                                <span style={s.checkText}>Keep me signed in</span>
                            </label>

                            {/* General error */}
                            {allErrors.general && (
                                <div style={s.alertErr}>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0 }}>
                                        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                                    </svg>
                                    {allErrors.general}
                                </div>
                            )}

                            <button type="submit" disabled={processing} style={{ ...s.submitBtn, opacity: processing ? 0.75 : 1, cursor: processing ? 'not-allowed' : 'pointer' }}>
                                {processing
                                    ? <span style={s.spinnerRow}><span style={s.spinner} /> Signing in...</span>
                                    : 'Sign In to Dashboard'
                                }
                            </button>
                        </form>

                        <div style={s.cardFooter}>
                            <p style={s.footerText}>
                                Are you a PNP Officer?{' '}
                                <Link href="/officer/login" style={s.footerLink}>Officer Login</Link>
                            </p>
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
                input:focus { outline: none !important; border-color: #1554a0 !important; box-shadow: 0 0 0 3px rgba(21,84,160,0.13) !important; }
                @keyframes spin { to { transform: rotate(360deg); } }
                @keyframes badgeShine {
                    0%   { opacity: 0.5; }
                    50%  { opacity: 1; }
                    100% { opacity: 0.5; }
                }
                @media (max-width: 768px) { .lp { display: none !important; } }
            `}</style>
        </>
    );
}

// ── Police Badge SVG Icon ────────────────────────────────────────────────────
function BadgeIcon() {
    return (
        <svg
            width="44"
            height="44"
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.3))' }}
        >
            {/* Outer badge shield shape */}
            <path
                d="M50 4 L88 18 L88 52 C88 72 70 88 50 96 C30 88 12 72 12 52 L12 18 Z"
                fill="rgba(255,255,255,0.15)"
                stroke="rgba(255,255,255,0.5)"
                strokeWidth="2"
            />
            {/* Inner shield */}
            <path
                d="M50 13 L80 24 L80 52 C80 68 66 81 50 88 C34 81 20 68 20 52 L20 24 Z"
                fill="rgba(255,255,255,0.08)"
                stroke="rgba(255,255,255,0.3)"
                strokeWidth="1.5"
            />
            {/* Top arc decoration */}
            <path
                d="M32 34 Q50 26 68 34"
                stroke="rgba(255,255,255,0.6)"
                strokeWidth="1.5"
                fill="none"
                strokeLinecap="round"
            />
            {/* Center star */}
            <polygon
                points="50,30 53.5,41 65,41 55.5,47.5 59,58.5 50,52 41,58.5 44.5,47.5 35,41 46.5,41"
                fill="rgba(255,255,255,0.9)"
                stroke="rgba(255,255,255,0.4)"
                strokeWidth="0.5"
            />
            {/* Center circle on star */}
            <circle cx="50" cy="44" r="5" fill="rgba(21,84,160,0.7)" />
            {/* Bottom banner */}
            <rect x="30" y="62" width="40" height="10" rx="2"
                fill="rgba(255,255,255,0.2)"
                stroke="rgba(255,255,255,0.4)"
                strokeWidth="1"
            />
            {/* Banner lines (text placeholder) */}
            <line x1="36" y1="66" x2="64" y2="66" stroke="rgba(255,255,255,0.7)" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="40" y1="69" x2="60" y2="69" stroke="rgba(255,255,255,0.4)" strokeWidth="1" strokeLinecap="round" />
            {/* Side bolts / rivets */}
            <circle cx="22" cy="44" r="2.5" fill="rgba(255,255,255,0.35)" stroke="rgba(255,255,255,0.5)" strokeWidth="1" />
            <circle cx="78" cy="44" r="2.5" fill="rgba(255,255,255,0.35)" stroke="rgba(255,255,255,0.5)" strokeWidth="1" />
        </svg>
    );
}

const NAV = '#0b2d6f';
const MID = '#1554a0';
const ACC = '#2e7ed6';

const s = {
    root:      { minHeight: '100vh', display: 'flex', fontFamily: "'Inter', sans-serif" },
    leftPanel: {
        width: '380px', minHeight: '100vh', flexShrink: 0,
        background: `linear-gradient(170deg, ${NAV} 0%, ${MID} 55%, ${ACC} 100%)`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '48px 32px',
    },
    leftContent:  { display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', width: '100%' },
    emblem:       { marginBottom: '20px' },
    emblemOuter:  { width: '88px', height: '88px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', border: '2px solid rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    emblemInner:  { width: '68px', height: '68px', borderRadius: '50%', background: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    brandTitle:   { fontSize: '22px', fontWeight: 700, color: '#fff', letterSpacing: '-0.3px' },
    brandSub:     { fontSize: '11px', color: 'rgba(255,255,255,0.55)', letterSpacing: '0.1em', textTransform: 'uppercase', marginTop: '4px' },
    divider:      { width: '40px', height: '2px', background: 'rgba(255,255,255,0.2)', borderRadius: '2px', margin: '22px auto' },
    roleTag:      { display: 'flex', alignItems: 'center', gap: '7px', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.18)', borderRadius: '20px', padding: '5px 14px', fontSize: '11.5px', color: 'rgba(255,255,255,0.85)', fontWeight: 600, marginBottom: '22px' },
    roleDot:      { width: '7px', height: '7px', borderRadius: '50%', background: '#7dd3fc', flexShrink: 0 },
    featureList:  { display: 'flex', flexDirection: 'column', gap: '9px', width: '100%', textAlign: 'left' },
    featureItem:  { display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px', background: 'rgba(255,255,255,0.07)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.09)' },
    featureIconWrap: { fontSize: '17px', flexShrink: 0, width: '28px', textAlign: 'center' },
    featureTitle: { fontSize: '12px', fontWeight: 600, color: '#fff', marginBottom: '1px' },
    featureDesc:  { fontSize: '10.5px', color: 'rgba(255,255,255,0.5)' },
    leftFooter:   { fontSize: '11px', color: 'rgba(255,255,255,0.35)', marginTop: '28px', lineHeight: 2 },
    footerSub:    { fontSize: '10px', color: 'rgba(255,255,255,0.25)', letterSpacing: '0.05em' },

    rightPanel: { flex: 1, background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 24px' },
    card: {
        width: '100%', maxWidth: '420px', background: '#fff',
        border: '1px solid #e5e7eb', borderRadius: '14px',
        boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
        overflow: 'hidden',
        transition: 'opacity 0.4s ease, transform 0.4s ease',
    },
    cardAccent:  { height: '4px', background: `linear-gradient(90deg, ${NAV}, ${ACC})` },
    cardHeader:  { padding: '28px 28px 0' },
    cardBadge:   { display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '20px', padding: '3px 12px', fontSize: '11.5px', fontWeight: 600, color: '#1d64c8', marginBottom: '14px' },
    cardTitle:   { fontSize: '20px', fontWeight: 700, color: '#111827', letterSpacing: '-0.3px', marginBottom: '4px' },
    cardSub:     { fontSize: '13px', color: '#6b7280' },
    form:        { display: 'flex', flexDirection: 'column', gap: '16px', padding: '22px 28px 0' },
    field:       { display: 'flex', flexDirection: 'column', gap: '5px' },
    label:       { fontSize: '12.5px', fontWeight: 500, color: '#374151' },
    inputWrap:   { position: 'relative' },
    inputIcon:   { position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', display: 'flex', pointerEvents: 'none' },
    input:       { width: '100%', padding: '10px 12px 10px 36px', background: '#fff', border: '1.5px solid', borderRadius: '8px', color: '#111827', fontSize: '14px', fontFamily: "'Inter', sans-serif", transition: 'all 0.15s ease', display: 'block' },
    eyeBtn:      { position: 'absolute', right: '11px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '4px' },
    errMsg:      { fontSize: '11.5px', color: '#dc2626', marginTop: '2px' },
    checkLabel:  { display: 'flex', alignItems: 'center', gap: '7px', cursor: 'pointer' },
    checkbox:    { width: '14px', height: '14px', accentColor: MID, cursor: 'pointer' },
    checkText:   { fontSize: '13px', color: '#6b7280' },
    alertErr:    { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', color: '#b91c1c', fontSize: '13px' },
    submitBtn:   { width: '100%', padding: '11px', background: MID, border: 'none', borderRadius: '8px', color: '#fff', fontSize: '14px', fontWeight: 700, fontFamily: "'Inter', sans-serif", cursor: 'pointer', transition: 'background 0.15s ease', letterSpacing: '0.01em' },
    spinnerRow:  { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' },
    spinner:     { display: 'inline-block', width: '13px', height: '13px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' },
    cardFooter:  { padding: '16px 28px 24px', display: 'flex', flexDirection: 'column', gap: '4px', borderTop: '1px solid #f3f4f6', marginTop: '20px' },
    footerText:  { fontSize: '12.5px', color: '#9ca3af', textAlign: 'center' },
    footerLink:  { color: MID, fontWeight: 600, textDecoration: 'none' },
};