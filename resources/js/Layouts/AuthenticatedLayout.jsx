import { useState, useEffect } from "react";
import { Link, usePage, router } from "@inertiajs/react";

// ─── Nav config per role ──────────────────────────────────────────────────────
const NAV_ITEMS = {
    officer: [
        { href: "/dashboard", icon: <HomeIcon />, label: "Dashboard" },
        { href: "/violations/create", icon: <PlusIcon />, label: "Record Violation" },
        { href: "/violations", icon: <ListIcon />, label: "My Violations" },
        { href: "/profile", icon: <UserIcon />, label: "My Profile" },
    ],
    pnp_admin: [
        { href: "/dashboard", icon: <HomeIcon />, label: "Dashboard" },
        { href: "/violations", icon: <ListIcon />, label: "All Violations" },
        { href: "/etickets", icon: <TicketIcon />, label: "E-Tickets" },
        { href: "/officers", icon: <UsersIcon />, label: "Manage Officers" },
        { href: "/violation-types", icon: <TagIcon />, label: "Violation Types" },
        { href: "/reports", icon: <ChartIcon />, label: "Reports" },
        { href: "/profile", icon: <UserIcon />, label: "My Profile" },
    ],
    lgu_admin: [
        { href: "/dashboard", icon: <HomeIcon />, label: "Dashboard" },
        { href: "/payments", icon: <CashIcon />, label: "Payments" },
        { href: "/etickets", icon: <TicketIcon />, label: "E-Tickets" },
        { href: "/profile", icon: <UserIcon />, label: "My Profile" },
    ],
};

const ROLE_LABELS = {
    officer:   { label: "PNP Officer",   color: "#2e7ed6", bg: "#eff6ff" },
    pnp_admin: { label: "PNP Admin",     color: "#0f766e", bg: "#f0fdf9" },
    lgu_admin: { label: "LGU Treasurer", color: "#15803d", bg: "#f0fdf4" },
};

const SIDEBAR_THEME = {
    officer: {
        gradient: "linear-gradient(180deg, #0b2d6f 0%, #0e3a8a 60%, #1554a0 100%)",
        activeBg: "rgba(255,255,255,0.12)",
        activeBoxShadow: "inset 0 0 0 1px rgba(255,255,255,0.1)",
        dotColor: "#7dd3fc",
        logoBg: "rgba(255,255,255,0.15)",
        logoBorder: "rgba(255,255,255,0.2)",
        badgeBorder: "rgba(255,255,255,0.06)",
    },
    pnp_admin: {
        gradient: "linear-gradient(180deg, #0b2d6f 0%, #0e3a8a 60%, #1554a0 100%)",
        activeBg: "rgba(255,255,255,0.12)",
        activeBoxShadow: "inset 0 0 0 1px rgba(255,255,255,0.1)",
        dotColor: "#7dd3fc",
        logoBg: "rgba(255,255,255,0.15)",
        logoBorder: "rgba(255,255,255,0.2)",
        badgeBorder: "rgba(255,255,255,0.06)",
    },
    lgu_admin: {
        gradient: "linear-gradient(170deg, #14532d 0%, #166534 55%, #15803d 100%)",
        activeBg: "rgba(255,255,255,0.12)",
        activeBoxShadow: "inset 0 0 0 1px rgba(255,255,255,0.1)",
        dotColor: "#86efac",
        logoBg: "rgba(255,255,255,0.12)",
        logoBorder: "rgba(255,255,255,0.18)",
        badgeBorder: "rgba(255,255,255,0.08)",
    },
};

// ─── Main Layout ─────────────────────────────────────────────────────────────
export default function AuthenticatedLayout({ children, title = "" }) {
    const { auth } = usePage().props;
    const user = auth?.user;
    const role = user?.role || "officer";
    const navItems = NAV_ITEMS[role] || NAV_ITEMS.officer;
    const roleInfo = ROLE_LABELS[role] || ROLE_LABELS.officer;
    const theme = SIDEBAR_THEME[role] || SIDEBAR_THEME.officer;

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [currentPath, setCurrentPath] = useState("");

    // ── Detect mobile ──
    useEffect(() => {
        const check = () => setIsMobile(window.innerWidth <= 768);
        check();
        window.addEventListener("resize", check);
        return () => window.removeEventListener("resize", check);
    }, []);

    // ── Close sidebar when switching to desktop ──
    useEffect(() => {
        if (!isMobile) setSidebarOpen(false);
    }, [isMobile]);

    useEffect(() => {
        setCurrentPath(window.location.pathname);
    }, []);

    useEffect(() => {
        const handler = () => setUserMenuOpen(false);
        document.addEventListener("click", handler);
        return () => document.removeEventListener("click", handler);
    }, []);

    const handleLogout = (e) => {
        e.preventDefault();
        setShowLogoutConfirm(true);
    };

    const confirmLogout = () => {
        router.post("/logout");
    };

    const isActive = (href) => {
        const exactRoutes = ["/dashboard", "/violations/create", "/profile"];
        if (exactRoutes.includes(href)) return currentPath === href;
        if (href === "/violations") {
            return (
                currentPath === "/violations" ||
                (currentPath.startsWith("/violations/") &&
                    currentPath !== "/violations/create")
            );
        }
        return currentPath === href || currentPath.startsWith(href + "/");
    };

    return (
        <div style={s.root}>

            {/* ── Sidebar ── */}
            <>
                {/* Overlay — only on mobile when open */}
                {isMobile && sidebarOpen && (
                    <div style={s.overlay} onClick={() => setSidebarOpen(false)} />
                )}

                <aside style={{
                    ...s.sidebar,
                    background: theme.gradient,
                    transform: isMobile && !sidebarOpen
                        ? "translateX(-100%)"
                        : "translateX(0)",
                }}>
                    {/* Logo */}
                    <div style={s.sidebarHeader}>
                        <div style={{
                            ...s.logoWrap,
                            background: theme.logoBg,
                            border: `1px solid ${theme.logoBorder}`,
                        }}>
                            <span style={s.logoIcon}>
                                {role === "lgu_admin" ? "🏛️" : "🚦"}
                            </span>
                        </div>
                        <div>
                            <div style={s.logoTitle}>Traffic Violog</div>
                            <div style={s.logoSub}>
                                {role === "lgu_admin" ? "LGU · Treasury" : "PNP · LGU System"}
                            </div>
                        </div>
                    </div>

                    {/* Role badge */}
                    <div style={{
                        ...s.roleBadgeWrap,
                        borderBottom: `1px solid ${theme.badgeBorder}`,
                    }}>
                        <div style={{
                            ...s.roleBadge,
                            background: roleInfo.bg,
                            color: roleInfo.color,
                        }}>
                            {roleInfo.label}
                        </div>
                    </div>

                    {/* Nav */}
                    <nav style={s.nav}>
                        <p style={s.navSection}>MENU</p>
                        {navItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                style={{
                                    ...s.navItem,
                                    ...(isActive(item.href) ? {
                                        background: theme.activeBg,
                                        boxShadow: theme.activeBoxShadow,
                                    } : {}),
                                }}
                                onClick={() => setSidebarOpen(false)}
                            >
                                <span style={{
                                    ...s.navIcon,
                                    color: isActive(item.href) ? "#ffffff" : "#94a3b8",
                                }}>
                                    {item.icon}
                                </span>
                                <span style={{
                                    ...s.navLabel,
                                    color: isActive(item.href) ? "#ffffff" : "#cbd5e1",
                                    fontWeight: isActive(item.href) ? 600 : 400,
                                }}>
                                    {item.label}
                                </span>
                                {isActive(item.href) && (
                                    <span style={{
                                        ...s.navActiveDot,
                                        background: theme.dotColor,
                                    }} />
                                )}
                            </Link>
                        ))}
                    </nav>

                    {/* Sidebar footer */}
                    <div style={s.sidebarFooter}>
                        <div style={s.sidebarUser}>
                            <div style={s.avatarSmall}>
                                {user?.first_name?.[0]}{user?.last_name?.[0]}
                            </div>
                            <div style={s.sidebarUserInfo}>
                                <div style={s.sidebarUserName}>
                                    {user?.first_name} {user?.last_name}
                                </div>
                                <div style={s.sidebarUserRole}>{user?.username}</div>
                            </div>
                        </div>
                        <button onClick={handleLogout} style={s.sidebarLogout} title="Sign out">
                            <LogoutIcon />
                        </button>
                    </div>
                </aside>
            </>

            {/* ── Main area ── */}
            <div style={{
                ...s.main,
                marginLeft: isMobile ? 0 : `${SIDEBAR_W}px`,
            }}>
                {/* Top navbar */}
                <header style={s.topbar}>
                    <div style={s.topbarLeft}>
                        <button
                            style={s.hamburger}
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            aria-label="Toggle sidebar"
                        >
                            <HamburgerIcon />
                        </button>
                        {title && <h1 style={s.pageTitle}>{title}</h1>}
                    </div>

                    <div style={s.topbarRight}>
                        <div
                            style={s.userMenuTrigger}
                            onClick={(e) => {
                                e.stopPropagation();
                                setUserMenuOpen(!userMenuOpen);
                            }}
                        >
                            <div style={{
                                ...s.avatar,
                                background: role === "lgu_admin"
                                    ? "linear-gradient(135deg, #14532d, #15803d)"
                                    : "linear-gradient(135deg, #1554a0, #2e7ed6)",
                            }}>
                                {user?.first_name?.[0]}{user?.last_name?.[0]}
                            </div>
                            {!isMobile && (
                                <div style={s.userInfo}>
                                    <span style={s.userName}>
                                        {user?.first_name} {user?.last_name}
                                    </span>
                                    <span style={{ ...s.userRole, color: roleInfo.color }}>
                                        {roleInfo.label}
                                    </span>
                                </div>
                            )}
                            <ChevronIcon style={{
                                transform: userMenuOpen ? "rotate(180deg)" : "rotate(0)",
                                transition: "transform 0.2s ease",
                                color: "#9ca3af",
                            }} />
                        </div>

                        {/* Dropdown */}
                        {userMenuOpen && (
                            <div style={s.userDropdown} onClick={(e) => e.stopPropagation()}>
                                <div style={s.dropdownHeader}>
                                    <div style={s.dropdownName}>
                                        {user?.first_name} {user?.last_name}
                                    </div>
                                    <div style={s.dropdownEmail}>{user?.email}</div>
                                </div>
                                <div style={s.dropdownDivider} />
                                <Link
                                    href="/profile"
                                    style={s.dropdownItem}
                                    onClick={() => setUserMenuOpen(false)}
                                >
                                    <UserIcon size={14} /> My Profile
                                </Link>
                                <div style={s.dropdownDivider} />
                                <button
                                    onClick={handleLogout}
                                    style={{ ...s.dropdownItem, ...s.dropdownLogout }}
                                >
                                    <LogoutIcon size={14} /> Sign Out
                                </button>
                            </div>
                        )}
                    </div>
                </header>

                {/* Page content */}
                <main style={s.content}>{children}</main>
            </div>

            {/* ── Logout Confirmation Modal ── */}
            {showLogoutConfirm && (
                <div
                    style={{
                        position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)",
                        zIndex: 9999, display: "flex", alignItems: "center",
                        justifyContent: "center", padding: 16,
                    }}
                    onClick={() => setShowLogoutConfirm(false)}
                >
                    <div
                        style={{
                            background: "#fff", borderRadius: 16, padding: "32px 28px",
                            width: "100%", maxWidth: 360, textAlign: "center",
                            boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 style={{ fontSize: 18, fontWeight: 700, color: "#111827", marginBottom: 8 }}>
                            Sign Out?
                        </h3>
                        <p style={{ fontSize: 14, color: "#6b7280", marginBottom: 24, lineHeight: 1.6 }}>
                            Are you sure you want to sign out of{" "}
                            <strong>Traffic Violog</strong>?
                        </p>
                        <div style={{ display: "flex", gap: 10 }}>
                            <button
                                onClick={() => setShowLogoutConfirm(false)}
                                style={{
                                    flex: 1, padding: "10px 0", borderRadius: 8,
                                    border: "1px solid #e5e7eb", background: "#fff",
                                    color: "#374151", fontWeight: 600, fontSize: 14, cursor: "pointer",
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmLogout}
                                style={{
                                    flex: 1, padding: "10px 0", borderRadius: 8,
                                    border: "none", background: "#dc2626", color: "#fff",
                                    fontWeight: 600, fontSize: 14, cursor: "pointer",
                                }}
                            >
                                Yes, Sign Out
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
                *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
                body { font-family: 'Inter', sans-serif; background: #f1f5f9; }
                a { text-decoration: none; }

                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(-6px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const SIDEBAR_W = 240;

const s = {
    root: {
        display: "flex",
        minHeight: "100vh",
        fontFamily: "'Inter', sans-serif",
        background: "#f1f5f9",
    },
    sidebar: {
        width: `${SIDEBAR_W}px`,
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: 100,
        transition: "transform 0.28s cubic-bezier(0.16,1,0.3,1)",
        boxShadow: "4px 0 24px rgba(0,0,0,0.15)",
    },
    overlay: {
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.45)",
        zIndex: 99,
    },
    sidebarHeader: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        padding: "20px 18px 16px",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
    },
    logoWrap: {
        width: "36px",
        height: "36px",
        borderRadius: "9px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
    },
    logoIcon:  { fontSize: "18px", lineHeight: 1 },
    logoTitle: { fontSize: "14px", fontWeight: 700, color: "#ffffff", letterSpacing: "-0.2px" },
    logoSub:   { fontSize: "10px", color: "rgba(255,255,255,0.45)", letterSpacing: "0.04em" },

    roleBadgeWrap: { padding: "10px 18px" },
    roleBadge: {
        display: "inline-block",
        padding: "3px 10px",
        borderRadius: "20px",
        fontSize: "11px",
        fontWeight: 600,
        letterSpacing: "0.03em",
    },

    nav: {
        flex: 1,
        padding: "12px 10px",
        display: "flex",
        flexDirection: "column",
        gap: "2px",
        overflowY: "auto",
    },
    navSection: {
        fontSize: "10px",
        fontWeight: 600,
        color: "rgba(255,255,255,0.3)",
        letterSpacing: "0.1em",
        padding: "8px 10px 4px",
    },
    navItem: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        padding: "9px 12px",
        borderRadius: "8px",
        cursor: "pointer",
        transition: "all 0.15s ease",
        textDecoration: "none",
        position: "relative",
    },
    navIcon: {
        display: "flex",
        alignItems: "center",
        flexShrink: 0,
        transition: "color 0.15s ease",
    },
    navLabel: { fontSize: "13.5px", transition: "all 0.15s ease", flex: 1 },
    navActiveDot: {
        width: "6px",
        height: "6px",
        borderRadius: "50%",
        flexShrink: 0,
    },

    sidebarFooter: {
        padding: "12px 14px",
        borderTop: "1px solid rgba(255,255,255,0.08)",
        display: "flex",
        alignItems: "center",
        gap: "8px",
    },
    sidebarUser: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        flex: 1,
        overflow: "hidden",
    },
    avatarSmall: {
        width: "30px",
        height: "30px",
        borderRadius: "50%",
        background: "rgba(255,255,255,0.2)",
        border: "1.5px solid rgba(255,255,255,0.3)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "11px",
        fontWeight: 700,
        color: "#ffffff",
        flexShrink: 0,
        letterSpacing: "-0.5px",
    },
    sidebarUserInfo: { overflow: "hidden" },
    sidebarUserName: {
        fontSize: "12px",
        fontWeight: 600,
        color: "#e2e8f0",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
    },
    sidebarUserRole: { fontSize: "10.5px", color: "rgba(255,255,255,0.4)" },
    sidebarLogout: {
        background: "none",
        border: "none",
        color: "rgba(255,255,255,0.4)",
        cursor: "pointer",
        padding: "6px",
        borderRadius: "6px",
        display: "flex",
        alignItems: "center",
        transition: "all 0.15s ease",
        flexShrink: 0,
    },

    main: {
        flex: 1,
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        transition: "margin-left 0.28s ease",
    },

    topbar: {
        height: "56px",
        background: "#ffffff",
        borderBottom: "1px solid #e5e7eb",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 20px",
        position: "sticky",
        top: 0,
        zIndex: 50,
        boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
    },
    topbarLeft:  { display: "flex", alignItems: "center", gap: "12px" },
    hamburger: {
        background: "none",
        border: "none",
        color: "#6b7280",
        cursor: "pointer",
        padding: "6px",
        borderRadius: "6px",
        display: "flex",
        alignItems: "center",
        transition: "background 0.15s ease",
    },
    pageTitle: {
        fontSize: "16px",
        fontWeight: 600,
        color: "#111827",
        letterSpacing: "-0.2px",
    },
    topbarRight: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        position: "relative",
    },
    userMenuTrigger: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        cursor: "pointer",
        padding: "5px 8px",
        borderRadius: "8px",
        border: "1px solid #e5e7eb",
        background: "#f9fafb",
        transition: "all 0.15s ease",
        userSelect: "none",
    },
    avatar: {
        width: "30px",
        height: "30px",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "11px",
        fontWeight: 700,
        color: "#ffffff",
        letterSpacing: "-0.5px",
        flexShrink: 0,
    },
    userInfo:  { display: "flex", flexDirection: "column", lineHeight: 1.3 },
    userName:  { fontSize: "13px", fontWeight: 600, color: "#111827", whiteSpace: "nowrap" },
    userRole:  { fontSize: "10.5px", fontWeight: 500 },

    userDropdown: {
        position: "absolute",
        top: "calc(100% + 6px)",
        right: 0,
        width: "210px",
        background: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: "10px",
        boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
        overflow: "hidden",
        animation: "fadeIn 0.15s ease",
        zIndex: 200,
    },
    dropdownHeader:  { padding: "12px 14px", background: "#f9fafb" },
    dropdownName:    { fontSize: "13px", fontWeight: 600, color: "#111827" },
    dropdownEmail:   { fontSize: "11.5px", color: "#6b7280", marginTop: "2px" },
    dropdownDivider: { height: "1px", background: "#f3f4f6" },
    dropdownItem: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "9px 14px",
        fontSize: "13px",
        color: "#374151",
        cursor: "pointer",
        transition: "background 0.12s ease",
        background: "none",
        border: "none",
        width: "100%",
        textAlign: "left",
        fontFamily: "'Inter', sans-serif",
        textDecoration: "none",
    },
    dropdownLogout: { color: "#dc2626" },

    content: { flex: 1, padding: "24px" },
};

// ─── SVG Icons ────────────────────────────────────────────────────────────────
function HomeIcon() {
    return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
}
function ListIcon() {
    return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>;
}
function PlusIcon() {
    return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>;
}
function UserIcon() {
    return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
}
function UsersIcon() {
    return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
}
function TicketIcon() {
    return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v2z"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/><line x1="9" y1="15" x2="9.01" y2="15"/><line x1="15" y1="15" x2="15.01" y2="15"/></svg>;
}
function TagIcon() {
    return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>;
}
function CashIcon() {
    return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>;
}
function LogoutIcon() {
    return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>;
}
function HamburgerIcon() {
    return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>;
}
function ChevronIcon({ style }) {
    return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={style}><polyline points="6 9 12 15 18 9"/></svg>;
}
function ChartIcon() {
    return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>;
}