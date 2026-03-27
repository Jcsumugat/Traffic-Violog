import { useState, useEffect, useCallback } from 'react';
import { Link, usePage, router } from '@inertiajs/react';

// ─── Theme per role ───────────────────────────────────────────────────────────
const THEMES = {
    officer: {
        sidebarGradient: 'linear-gradient(180deg, #0b2d6f 0%, #0e3a8a 60%, #1554a0 100%)',
        activeItemBg:    'rgba(255,255,255,0.12)',
        activeDotColor:  '#7dd3fc',
        roleBadgeBg:     '#eff6ff',
        roleBadgeColor:  '#2e7ed6',
        avatarBg:        'linear-gradient(135deg, #1554a0, #2e7ed6)',
        pageBackground:  '#f1f5f9',
        topbarBg:        '#ffffff',
        topbarBorder:    '1px solid #e5e7eb',
        topbarShadow:    '0 1px 4px rgba(0,0,0,0.05)',
        topbarTitle:     '#111827',
        hamburgerColor:  '#6b7280',
        userBtnBorder:   '1px solid #e5e7eb',
        userBtnBg:       '#f9fafb',
        userNameColor:   '#111827',
        userRoleColor:   null,
        chevronColor:    '#9ca3af',
        accentStrip:     false,
    },
    pnp_admin: {
        sidebarGradient: 'linear-gradient(180deg, #0b2d6f 0%, #0e3a8a 60%, #1554a0 100%)',
        activeItemBg:    'rgba(255,255,255,0.12)',
        activeDotColor:  '#7dd3fc',
        roleBadgeBg:     '#f0fdf9',
        roleBadgeColor:  '#0f766e',
        avatarBg:        'linear-gradient(135deg, #1554a0, #2e7ed6)',
        pageBackground:  '#f1f5f9',
        topbarBg:        '#ffffff',
        topbarBorder:    '1px solid #e5e7eb',
        topbarShadow:    '0 1px 4px rgba(0,0,0,0.05)',
        topbarTitle:     '#111827',
        hamburgerColor:  '#6b7280',
        userBtnBorder:   '1px solid #e5e7eb',
        userBtnBg:       '#f9fafb',
        userNameColor:   '#111827',
        userRoleColor:   null,
        chevronColor:    '#9ca3af',
        accentStrip:     false,
    },
    lgu_admin: {
        sidebarGradient: 'linear-gradient(180deg, #14532d 0%, #166534 55%, #15803d 100%)',
        activeItemBg:    'rgba(255,255,255,0.12)',
        activeDotColor:  '#86efac',
        roleBadgeBg:     '#dcfce7',
        roleBadgeColor:  '#15803d',
        avatarBg:        'linear-gradient(135deg, #14532d, #16a34a)',
        pageBackground:  '#f8fffe',
        topbarBg:        '#ffffff',
        topbarBorder:    '1px solid #e5e7eb',
        topbarShadow:    '0 1px 4px rgba(0,0,0,0.05)',
        topbarTitle:     '#111827',
        hamburgerColor:  '#6b7280',
        userBtnBorder:   '1px solid #e5e7eb',
        userBtnBg:       '#f9fafb',
        userNameColor:   '#111827',
        userRoleColor:   '#15803d',
        chevronColor:    '#9ca3af',
        accentStrip:     false,
    },
};

// ─── Nav config per role ──────────────────────────────────────────────────────
const NAV_ITEMS = {
    officer: [
        { href: '/dashboard',         icon: <HomeIcon />,   label: 'Dashboard'        },
        { href: '/violations/create',  icon: <PlusIcon />,   label: 'Record Violation' },
        { href: '/violations',         icon: <ListIcon />,   label: 'My Violations'    },
        { href: '/profile',            icon: <UserIcon />,   label: 'My Profile'       },
    ],
    pnp_admin: [
        { href: '/dashboard',          icon: <HomeIcon />,   label: 'Dashboard'        },
        { href: '/violations',         icon: <ListIcon />,   label: 'All Violations'   },
        { href: '/etickets',           icon: <TicketIcon />, label: 'E-Tickets'        },
        { href: '/officers',           icon: <UsersIcon />,  label: 'Manage Officers'  },
        { href: '/violation-types',    icon: <TagIcon />,    label: 'Violation Types'  },
        { href: '/profile',            icon: <UserIcon />,   label: 'My Profile'       },
    ],
    lgu_admin: [
        { href: '/dashboard',          icon: <HomeIcon />,   label: 'Dashboard'        },
        { href: '/payments',           icon: <CashIcon />,   label: 'Payments'         },
        { href: '/etickets',           icon: <TicketIcon />, label: 'E-Tickets'        },
        { href: '/profile',            icon: <UserIcon />,   label: 'My Profile'       },
    ],
};

const ROLE_LABELS = {
    officer:   { label: 'PNP Officer',   short: 'Officer'   },
    pnp_admin: { label: 'PNP Admin',     short: 'PNP Admin' },
    lgu_admin: { label: 'LGU Treasurer', short: 'Treasurer' },
};

// ─── Main Layout ──────────────────────────────────────────────────────────────
export default function AuthenticatedLayout({ children, title = '' }) {
    const { auth }   = usePage().props;
    const user       = auth?.user;
    const role       = user?.role || 'officer';
    const navItems   = NAV_ITEMS[role]  || NAV_ITEMS.officer;
    const roleInfo   = ROLE_LABELS[role] || ROLE_LABELS.officer;
    const theme      = THEMES[role]     || THEMES.officer;

    // drawerOpen only matters on mobile — CSS handles desktop always-visible
    const [drawerOpen,   setDrawerOpen]   = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [currentPath,  setCurrentPath]  = useState('');

    useEffect(() => {
        setCurrentPath(window.location.pathname);
    }, []);

    // Lock body scroll when mobile drawer is open
    useEffect(() => {
        if (drawerOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => { document.body.style.overflow = ''; };
    }, [drawerOpen]);

    // Close user menu on outside click
    useEffect(() => {
        const close = () => setUserMenuOpen(false);
        document.addEventListener('click', close);
        return () => document.removeEventListener('click', close);
    }, []);

const handleLogoutClick = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setUserMenuOpen(false);
    setShowLogoutModal(true);
}, []);
const [showLogoutModal, setShowLogoutModal] = useState(false);
const handleLogoutConfirm = useCallback(() => {
    router.post('/logout');
}, []);
    const handleNavClick = useCallback(() => {
        setDrawerOpen(false);
        setTimeout(() => setCurrentPath(window.location.pathname), 60);
    }, []);

    const isActive = (href) => {
        const exactRoutes = ['/dashboard', '/violations/create', '/profile'];
        if (exactRoutes.includes(href)) return currentPath === href;
        if (href === '/violations') {
            return currentPath === '/violations' ||
                (currentPath.startsWith('/violations/') && currentPath !== '/violations/create');
        }
        return currentPath === href || currentPath.startsWith(href + '/');
    };

    return (
        <>
            {/* ── All styles in one place — CSS controls layout, not JS ── */}
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

                *, *::before, *::after {
                    box-sizing: border-box;
                    margin: 0; padding: 0;
                    -webkit-tap-highlight-color: transparent;
                }
                html {
                    -webkit-text-size-adjust: 100%;
                    text-size-adjust: 100%;
                }
                body {
                    font-family: 'Inter', sans-serif;
                    overscroll-behavior-y: none;
                }
                a { text-decoration: none; }

                /* ════════════════════════════════════
                   ROOT LAYOUT
                   ════════════════════════════════════ */
                .tv-root {
                    display: flex;
                    min-height: 100vh;
                }

                /* ════════════════════════════════════
                   SIDEBAR
                   On desktop (≥768px): always visible, fixed, pushes content via margin
                   On mobile  (<768px): hidden drawer, slides in over content
                   ════════════════════════════════════ */
                .tv-sidebar {
                    width: 240px;
                    display: flex;
                    flex-direction: column;
                    flex-shrink: 0;
                    position: fixed;
                    top: 0; left: 0; bottom: 0;
                    z-index: 200;
                    overflow-y: auto;
                    overflow-x: hidden;
                    box-shadow: 4px 0 24px rgba(0,0,0,0.18);
                    /* Safe area for notched devices */
                    padding-bottom: env(safe-area-inset-bottom, 0px);
                    /* NO transition on desktop — instant */
                }

                /* ── Desktop: always in view ── */
                @media (min-width: 768px) {
                    .tv-sidebar {
                        transform: translateX(0) !important;
                    }
                    .tv-main {
                        margin-left: 240px;
                    }
                    /* Hide hamburger on desktop */
                    .tv-hamburger {
                        display: none !important;
                    }
                    /* Show name+role in topbar on desktop */
                    .tv-user-text { display: flex !important; }
                    .tv-user-chevron { display: block !important; }
                    .tv-user-btn {
                        padding: 5px 8px !important;
                    }
                    /* Hide ✕ close button on desktop */
                    .tv-sidebar-close { display: none !important; }
                }

                /* ── Mobile: hidden by default, drawer on open ── */
                @media (max-width: 767px) {
                    .tv-sidebar {
                        transform: translateX(-100%);
                        transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
                        will-change: transform;
                        /* Slightly narrower than screen so user sees page behind */
                        width: min(260px, 82vw);
                    }
                    .tv-sidebar.drawer-open {
                        transform: translateX(0);
                    }
                    .tv-main {
                        margin-left: 0 !important;
                    }
                    /* Compact user button on mobile — avatar only */
                    .tv-user-text    { display: none !important; }
                    .tv-user-chevron { display: none !important; }
                    .tv-user-btn {
                        padding: 5px !important;
                        border-color: transparent !important;
                        background: transparent !important;
                    }
                }

                /* ════════════════════════════════════
                   OVERLAY (mobile only)
                   ════════════════════════════════════ */
                .tv-overlay {
                    display: none;
                    position: fixed;
                    inset: 0;
                    background: rgba(0,0,0,0.52);
                    z-index: 199;
                    backdrop-filter: blur(1px);
                    -webkit-backdrop-filter: blur(1px);
                    animation: tvOverlayIn 0.22s ease forwards;
                }
                @media (max-width: 767px) {
                    .tv-overlay.show { display: block; }
                }

                /* ════════════════════════════════════
                   TOPBAR
                   ════════════════════════════════════ */
                .tv-topbar {
                    height: 56px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    position: sticky;
                    top: 0;
                    z-index: 100;
                    padding: 0 16px;
                    /* Handle Android status bar area */
                    padding-left:  max(16px, env(safe-area-inset-left,  16px));
                    padding-right: max(16px, env(safe-area-inset-right, 16px));
                }
                @media (min-width: 768px) {
                    .tv-topbar { padding: 0 20px; }
                }

                /* ════════════════════════════════════
                   HAMBURGER BUTTON
                   ════════════════════════════════════ */
                .tv-hamburger {
                    background: none;
                    border: none;
                    cursor: pointer;
                    border-radius: 8px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    /* 44px minimum touch target */
                    min-width: 44px;
                    min-height: 44px;
                    flex-shrink: 0;
                    transition: background 0.15s;
                }
                .tv-hamburger:active { background: rgba(0,0,0,0.07); }

                /* ════════════════════════════════════
                   NAV LINKS
                   ════════════════════════════════════ */
                .tv-nav-link {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 10px 12px;
                    border-radius: 8px;
                    text-decoration: none;
                    min-height: 44px; /* touch target */
                    transition: background 0.14s, transform 0.1s;
                    position: relative;
                }
                .tv-nav-link:hover  { background: rgba(255,255,255,0.08) !important; }
                .tv-nav-link:active { transform: scale(0.97); }

                /* ════════════════════════════════════
                   USER BUTTON
                   ════════════════════════════════════ */
                .tv-user-btn {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    cursor: pointer;
                    border-radius: 8px;
                    user-select: none;
                    min-height: 44px;
                    transition: opacity 0.15s;
                }
                .tv-user-btn:active { opacity: 0.7; }

                /* ════════════════════════════════════
                   DROPDOWN
                   ════════════════════════════════════ */
                .tv-dropdown {
                    position: absolute;
                    top: calc(100% + 6px);
                    right: 0;
                    width: 215px;
                    background: #fff;
                    border: 1px solid #e5e7eb;
                    border-radius: 10px;
                    box-shadow: 0 8px 32px rgba(0,0,0,0.13);
                    overflow: hidden;
                    animation: tvDropIn 0.14s ease;
                    z-index: 300;
                }
                @media (max-width: 359px) {
                    .tv-dropdown { right: -4px; width: 190px; }
                }
                .tv-dd-item {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 11px 14px;
                    font-size: 13px;
                    font-family: 'Inter', sans-serif;
                    color: #374151;
                    text-decoration: none;
                    cursor: pointer;
                    background: none;
                    border: none;
                    width: 100%;
                    text-align: left;
                    min-height: 44px;
                    transition: background 0.1s;
                }
                .tv-dd-item:hover  { background: #f9fafb; }
                .tv-dd-item:active { background: #f3f4f6; }
                .tv-dd-item.red    { color: #dc2626; }
                .tv-dd-item.red:hover  { background: #fef2f2; }
                .tv-dd-item.red:active { background: #fee2e2; }

                /* ════════════════════════════════════
                   MAIN CONTENT AREA
                   ════════════════════════════════════ */
                .tv-main {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    min-height: 100vh;
                    min-width: 0;
                }
                .tv-content {
                    flex: 1;
                    padding: 16px;
                    padding-bottom: max(16px, env(safe-area-inset-bottom, 16px));
                }
                @media (min-width: 768px) {
                    .tv-content { padding: 24px; }
                }

                /* ════════════════════════════════════
                   SIDEBAR CLOSE BUTTON (mobile only)
                   ════════════════════════════════════ */
                .tv-sidebar-close {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 32px; height: 32px;
                    border-radius: 7px;
                    background: rgba(255,255,255,0.1);
                    border: 1px solid rgba(255,255,255,0.18);
                    color: rgba(255,255,255,0.85);
                    cursor: pointer;
                    flex-shrink: 0;
                    transition: background 0.15s;
                }
                .tv-sidebar-close:active { background: rgba(255,255,255,0.2); }

                /* ════════════════════════════════════
                   LOGOUT BUTTON
                   ════════════════════════════════════ */
                .tv-logout {
                    background: none; border: none;
                    cursor: pointer;
                    border-radius: 6px;
                    display: flex; align-items: center; justify-content: center;
                    min-width: 40px; min-height: 40px;
                    flex-shrink: 0;
                    transition: background 0.15s, color 0.15s;
                    color: rgba(255,255,255,0.45);
                }
                .tv-logout:hover  { background: rgba(239,68,68,0.18); color: #fca5a5; }
                .tv-logout:active { background: rgba(239,68,68,0.28); color: #fca5a5; }

                /* ════════════════════════════════════
                   SCROLLBAR (sidebar nav)
                   ════════════════════════════════════ */
                .tv-nav-scroll::-webkit-scrollbar       { width: 3px; }
                .tv-nav-scroll::-webkit-scrollbar-track  { background: transparent; }
                .tv-nav-scroll::-webkit-scrollbar-thumb  { background: rgba(255,255,255,0.15); border-radius: 2px; }

                /* ════════════════════════════════════
                   ANIMATIONS
                   ════════════════════════════════════ */
                @keyframes tvOverlayIn {
                    from { opacity: 0; }
                    to   { opacity: 1; }
                }
                @keyframes tvDropIn {
                    from { opacity: 0; transform: translateY(-5px) scale(0.97); }
                    to   { opacity: 1; transform: translateY(0)  scale(1); }
                }
            `}</style>

            <div className="tv-root" style={{ background: theme.pageBackground, fontFamily: "'Inter', sans-serif" }}>

                {/* ── Mobile overlay ── */}
                <div
                    className={`tv-overlay${drawerOpen ? ' show' : ''}`}
                    onClick={() => setDrawerOpen(false)}
                />

                {/* ════════════════════════════════
                    SIDEBAR
                    ════════════════════════════════ */}
                <aside
                    className={`tv-sidebar${drawerOpen ? ' drawer-open' : ''}`}
                    style={{ background: theme.sidebarGradient }}
                >
                    {/* ── Logo row ── */}
                    <div style={{
                        display: 'flex', alignItems: 'center', gap: '10px',
                        padding: '18px 16px 14px',
                        borderBottom: '1px solid rgba(255,255,255,0.08)',
                        flexShrink: 0,
                    }}>
                        <div style={{
                            width: '36px', height: '36px', borderRadius: '9px',
                            background: 'rgba(255,255,255,0.15)',
                            border: '1px solid rgba(255,255,255,0.2)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            flexShrink: 0,
                        }}>
                            <span style={{ fontSize: '18px' }}>
                                {role === 'lgu_admin' ? '🏛️' : '🚦'}
                            </span>
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: '14px', fontWeight: 700, color: '#fff', letterSpacing: '-0.2px' }}>
                                Traffic Violog
                            </div>
                            <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.45)', letterSpacing: '0.04em' }}>
                                {role === 'lgu_admin' ? 'Municipal Treasury' : 'PNP · LGU System'}
                            </div>
                        </div>
                        {/* ✕ close — CSS hides on desktop */}
                        <button
                            className="tv-sidebar-close"
                            onClick={() => setDrawerOpen(false)}
                            aria-label="Close menu"
                        >
                            <CloseIcon />
                        </button>
                    </div>

                    {/* ── Role badge ── */}
                    <div style={{
                        padding: '10px 16px',
                        borderBottom: '1px solid rgba(255,255,255,0.06)',
                        flexShrink: 0,
                    }}>
                        <span style={{
                            display: 'inline-block',
                            padding: '3px 10px', borderRadius: '20px',
                            fontSize: '11px', fontWeight: 600, letterSpacing: '0.03em',
                            background: theme.roleBadgeBg,
                            color: theme.roleBadgeColor,
                        }}>
                            {roleInfo.label}
                        </span>
                    </div>

                    {/* ── Nav ── */}
                    <nav
                        className="tv-nav-scroll"
                        style={{
                            flex: 1, padding: '10px 8px',
                            display: 'flex', flexDirection: 'column', gap: '2px',
                            overflowY: 'auto',
                        }}
                    >
                        <p style={{
                            fontSize: '10px', fontWeight: 600,
                            color: 'rgba(255,255,255,0.3)', letterSpacing: '0.1em',
                            padding: '8px 10px 4px', flexShrink: 0,
                        }}>
                            MENU
                        </p>
                        {navItems.map((item) => {
                            const active = isActive(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className="tv-nav-link"
                                    style={{
                                        background: active ? theme.activeItemBg : 'transparent',
                                        boxShadow: active ? 'inset 0 0 0 1px rgba(255,255,255,0.1)' : 'none',
                                    }}
                                    onClick={handleNavClick}
                                >
                                    <span style={{
                                        display: 'flex', alignItems: 'center', flexShrink: 0,
                                        color: active ? '#fff' : '#94a3b8',
                                    }}>
                                        {item.icon}
                                    </span>
                                    <span style={{
                                        fontSize: '13.5px', flex: 1,
                                        color: active ? '#fff' : '#cbd5e1',
                                        fontWeight: active ? 600 : 400,
                                    }}>
                                        {item.label}
                                    </span>
                                    {active && (
                                        <span style={{
                                            width: '6px', height: '6px', borderRadius: '50%',
                                            background: theme.activeDotColor, flexShrink: 0,
                                        }} />
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* ── Footer: user + logout ── */}
                    <div style={{
                        padding: '12px 14px',
                        borderTop: '1px solid rgba(255,255,255,0.08)',
                        display: 'flex', alignItems: 'center', gap: '8px',
                        flexShrink: 0,
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, overflow: 'hidden' }}>
                            <div style={{
                                width: '32px', height: '32px', borderRadius: '50%',
                                background: 'rgba(255,255,255,0.2)',
                                border: '1.5px solid rgba(255,255,255,0.3)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '11px', fontWeight: 700, color: '#fff',
                                flexShrink: 0, letterSpacing: '-0.5px',
                            }}>
                                {user?.first_name?.[0]}{user?.last_name?.[0]}
                            </div>
                            <div style={{ overflow: 'hidden', flex: 1 }}>
                                <div style={{
                                    fontSize: '12px', fontWeight: 600, color: '#e2e8f0',
                                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                                }}>
                                    {user?.first_name} {user?.last_name}
                                </div>
                                <div style={{ fontSize: '10.5px', color: 'rgba(255,255,255,0.4)' }}>
                                    {user?.username}
                                </div>
                            </div>
                        </div>
                        <button
                            className="tv-logout"
                            onClick={handleLogoutClick}
                            title="Sign out"
                            aria-label="Sign out"
                        >
                            <LogoutIcon />
                        </button>
                    </div>
                </aside>

                {/* ════════════════════════════════
                    MAIN AREA
                    ════════════════════════════════ */}
                <div className="tv-main">

                    {/* ── Topbar ── */}
                    <header
                        className="tv-topbar"
                        style={{
                            background: theme.topbarBg,
                            borderBottom: theme.topbarBorder,
                            boxShadow: theme.topbarShadow,
                            position: 'relative',
                        }}
                    >
                        {/* LGU accent line */}
                        {theme.accentStrip && (
                            <div style={{
                                position: 'absolute', bottom: 0, left: 0, right: 0, height: '2px',
                                background: 'linear-gradient(90deg, #15803d, #86efac, #15803d)',
                                opacity: 0.6, pointerEvents: 'none',
                            }} />
                        )}

                        {/* Left: hamburger + title */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
                            {/* CSS hides this on desktop */}
                            <button
                                className="tv-hamburger"
                                style={{ color: theme.hamburgerColor }}
                                onClick={() => setDrawerOpen(o => !o)}
                                aria-label="Open navigation"
                            >
                                <HamburgerIcon />
                            </button>

                            {title && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                                    {role === 'lgu_admin' && (
                                        <div style={{
                                            width: '3px', height: '18px', borderRadius: '2px',
                                            background: '#15803d', flexShrink: 0,
                                        }} />
                                    )}
                                    <h1 style={{
                                        fontSize: '15px', fontWeight: 600, letterSpacing: '-0.2px',
                                        color: theme.topbarTitle,
                                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                                    }}>
                                        {title}
                                    </h1>
                                </div>
                            )}
                        </div>

                        {/* Right: user button */}
                        <div style={{ position: 'relative', flexShrink: 0 }}>
                            <div
                                className="tv-user-btn"
                                style={{
                                    border: theme.userBtnBorder,
                                    background: theme.userBtnBg,
                                }}
                                onClick={(e) => { e.stopPropagation(); setUserMenuOpen(o => !o); }}
                                role="button"
                                aria-label="User menu"
                                tabIndex={0}
                            >
                                {/* Avatar */}
                                <div style={{
                                    width: '32px', height: '32px', borderRadius: '50%',
                                    background: theme.avatarBg,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '11px', fontWeight: 700, color: '#fff',
                                    letterSpacing: '-0.5px', flexShrink: 0,
                                }}>
                                    {user?.first_name?.[0]}{user?.last_name?.[0]}
                                </div>

                                {/* Name + role — CSS hides on mobile */}
                                <div className="tv-user-text" style={{ flexDirection: 'column', lineHeight: 1.3 }}>
                                    <span style={{ fontSize: '13px', fontWeight: 600, color: theme.userNameColor, whiteSpace: 'nowrap' }}>
                                        {user?.first_name} {user?.last_name}
                                    </span>
                                    <span style={{ fontSize: '10.5px', fontWeight: 500, color: theme.userRoleColor || theme.roleBadgeColor }}>
                                        {roleInfo.label}
                                    </span>
                                </div>

                                <ChevronIcon className="tv-user-chevron" style={{
                                    transform: userMenuOpen ? 'rotate(180deg)' : 'rotate(0)',
                                    transition: 'transform 0.2s ease',
                                    color: theme.chevronColor,
                                }} />
                            </div>

                            {/* Dropdown */}
                            {userMenuOpen && (
                                <div
                                    className="tv-dropdown"
                                    onClick={e => e.stopPropagation()}
                                >
                                    <div style={{ padding: '12px 14px', background: '#f9fafb', borderBottom: '1px solid #f3f4f6' }}>
                                        <div style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>
                                            {user?.first_name} {user?.last_name}
                                        </div>
                                        <div style={{ fontSize: '11.5px', color: '#6b7280', marginTop: '2px' }}>
                                            {user?.email}
                                        </div>
                                    </div>
                                    <Link
                                        href="/profile"
                                        className="tv-dd-item"
                                        onClick={() => setUserMenuOpen(false)}
                                    >
                                        <UserIcon /> My Profile
                                    </Link>
                                    <div style={{ height: '1px', background: '#f3f4f6' }} />
                                    <button className="tv-dd-item red" onClick={handleLogoutClick}>
                                        <LogoutIcon /> Sign Out
                                    </button>
                                </div>
                            )}
                        </div>
                    </header>

                    {/* ── Page content ── */}
                    <main className="tv-content">
                        {children}
                    </main>
                </div>
            </div>

            {/* ── Logout Confirmation Modal ── */}
{showLogoutModal && (
    <div style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 9999, padding: '16px', backdropFilter: 'blur(2px)',
    }}>
        <div style={{
            background: '#fff', borderRadius: '16px', padding: '32px 28px',
            maxWidth: '380px', width: '100%', textAlign: 'center',
            boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
            animation: 'tvDropIn 0.18s ease',
        }}>
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>👋</div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#111827', marginBottom: '8px' }}>
                Sign Out?
            </h3>
            <p style={{ fontSize: '13.5px', color: '#6b7280', lineHeight: 1.6, marginBottom: '24px' }}>
                You will be returned to the login page.
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
                <button
                    onClick={() => setShowLogoutModal(false)}
                    style={{
                        flex: 1, padding: '11px', background: '#f3f4f6',
                        border: '1.5px solid #e5e7eb', borderRadius: '9px',
                        color: '#374151', fontSize: '14px', fontWeight: 600,
                        cursor: 'pointer', fontFamily: 'Inter, sans-serif',
                    }}
                >
                    Cancel
                </button>
                <button
                    onClick={handleLogoutConfirm}
                    style={{
                        flex: 1, padding: '11px', background: '#dc2626',
                        border: 'none', borderRadius: '9px',
                        color: '#fff', fontSize: '14px', fontWeight: 700,
                        cursor: 'pointer', fontFamily: 'Inter, sans-serif',
                    }}
                >
                    Yes, Sign Out
                </button>
            </div>
        </div>
    </div>
)}
        </>
    );
}

// ─── Icons ────────────────────────────────────────────────────────────────────
function HomeIcon()      { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>; }
function ListIcon()      { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>; }
function PlusIcon()      { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>; }
function UserIcon()      { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>; }
function UsersIcon()     { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>; }
function TicketIcon()    { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v2z"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/><line x1="9" y1="15" x2="9.01" y2="15"/><line x1="15" y1="15" x2="15.01" y2="15"/></svg>; }
function TagIcon()       { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>; }
function CashIcon()      { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>; }
function LogoutIcon()    { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>; }
function HamburgerIcon() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>; }
function CloseIcon()     { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>; }
function ChevronIcon({ style, className }) { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={style} className={className}><polyline points="6 9 12 15 18 9"/></svg>; }