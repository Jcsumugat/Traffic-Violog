import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';

export default function AdminDashboard({ myViolations = 0 }) {
    const { auth } = usePage().props;
    const user = auth.user;

    const initials = `${(user?.first_name || '?')[0]}${(user?.last_name || '?')[0]}`.toUpperCase();

    const quickActions = [
        {
            label: 'Record Violation',
            desc:  'Issue a new traffic violation ticket',
            icon:  '📝',
            href:  route('violations.create'),
            color: '#1d64c8',
            bg:    '#dbeafe',
        },
        {
            label: 'My Violations',
            desc:  'View all violations you have recorded',
            icon:  '📋',
            href:  route('violations.index'),
            color: '#0f766e',
            bg:    '#ccfbf1',
        },
        {
            label: 'My Profile',
            desc:  'Update your account information',
            icon:  '👤',
            href:  route('profile.edit'),
            color: '#7c3aed',
            bg:    '#f3e8ff',
        },
    ];

    const reminders = [
        'Always capture a clear photo of the violation as evidence.',
        'Ensure the plate number is entered correctly before submitting.',
        'Submit violations promptly so the PNP Admin can process them.',
        'GPS location is auto-captured — make sure location access is enabled.',
        'Double-check violator details before finalizing the record.',
    ];

    return (
        <AuthenticatedLayout title="My Dashboard">
            <Head title="Officer Dashboard" />

            <div style={s.page}>

                {/* ── Welcome Banner ── */}
                <div style={s.banner}>
                    <div style={s.bannerLeft}>
                        <div style={s.avatar}>{initials}</div>
                        <div>
                            <div style={s.bannerGreeting}>Welcome back,</div>
                            <div style={s.bannerName}>{user?.first_name} {user?.last_name}</div>
                            {user?.badge_number && (
                                <div style={s.bannerBadge}>Badge #{user.badge_number}</div>
                            )}
                            {user?.rank && (
                                <div style={s.bannerRank}>{user.rank}</div>
                            )}
                        </div>
                    </div>
                    <div style={s.statBubble}>
                        <div style={s.bubbleValue}>{myViolations.toLocaleString()}</div>
                        <div style={s.bubbleLabel}>Violations Recorded</div>
                    </div>
                </div>

                {/* ── Quick Actions ── */}
                <div>
                    <h3 style={s.sectionTitle}>Quick Actions</h3>
                    <div style={s.actionsGrid}>
                        {quickActions.map((action, i) => (
                            <Link key={i} href={action.href} style={s.actionCard}>
                                <div style={{ ...s.actionIcon, background: action.bg, color: action.color }}>
                                    {action.icon}
                                </div>
                                <div style={s.actionLabel}>{action.label}</div>
                                <div style={s.actionDesc}>{action.desc}</div>
                                <div style={{ ...s.actionArrow, color: action.color }}>→</div>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* ── Reminders ── */}
                <div style={s.remindersCard}>
                    <div style={s.remindersHeader}>
                        <span style={s.remindersIcon}>💡</span>
                        <h3 style={s.remindersTitle}>Officer Reminders</h3>
                    </div>
                    <ul style={s.remindersList}>
                        {reminders.map((r, i) => (
                            <li key={i} style={s.reminderItem}>
                                <span style={s.reminderDot}>•</span>
                                <span>{r}</span>
                            </li>
                        ))}
                    </ul>
                </div>

            </div>
        </AuthenticatedLayout>
    );
}

const s = {
    page: { display: 'flex', flexDirection: 'column', gap: '20px' },

    banner: {
        background: 'linear-gradient(135deg, #0a2d6e 0%, #1554a0 60%, #2e7ed6 100%)',
        borderRadius: '14px', padding: '24px 28px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: '16px',
    },
    bannerLeft:     { display: 'flex', alignItems: 'center', gap: '16px' },
    avatar: {
        width: '56px', height: '56px', borderRadius: '50%',
        background: 'rgba(255,255,255,0.2)', color: '#fff',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '22px', fontWeight: 700, flexShrink: 0,
        border: '2px solid rgba(255,255,255,0.3)',
    },
    bannerGreeting: { fontSize: '13px', color: '#93c5fd', marginBottom: '2px' },
    bannerName:     { fontSize: '22px', fontWeight: 700, color: '#fff', letterSpacing: '-0.3px' },
    bannerBadge:    { fontSize: '12px', color: '#bfdbfe', marginTop: '4px' },
    bannerRank:     { fontSize: '12px', color: '#93c5fd', marginTop: '2px' },

    statBubble: {
        background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)',
        borderRadius: '12px', padding: '16px 24px', textAlign: 'center',
        border: '1px solid rgba(255,255,255,0.2)',
    },
    bubbleValue: { fontSize: '32px', fontWeight: 700, color: '#fff', lineHeight: 1 },
    bubbleLabel: { fontSize: '12px', color: '#bfdbfe', marginTop: '4px' },

    sectionTitle: { fontSize: '15px', fontWeight: 600, color: '#111827', marginBottom: '12px' },

    actionsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' },
    actionCard: {
        background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px',
        padding: '20px', textDecoration: 'none', display: 'flex', flexDirection: 'column', gap: '6px',
        boxShadow: '0 1px 4px rgba(0,0,0,0.04)', transition: 'box-shadow .15s, transform .15s',
        cursor: 'pointer',
    },
    actionIcon:  { width: '44px', height: '44px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', marginBottom: '4px' },
    actionLabel: { fontSize: '15px', fontWeight: 700, color: '#111827' },
    actionDesc:  { fontSize: '12px', color: '#6b7280', lineHeight: 1.5, flex: 1 },
    actionArrow: { fontSize: '18px', fontWeight: 700, marginTop: '4px' },

    remindersCard: {
        background: '#fffbeb', border: '1px solid #fde68a',
        borderRadius: '12px', padding: '20px',
    },
    remindersHeader: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' },
    remindersIcon:   { fontSize: '18px' },
    remindersTitle:  { fontSize: '14px', fontWeight: 600, color: '#92400e', margin: 0 },
    remindersList:   { margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' },
    reminderItem:    { display: 'flex', gap: '8px', fontSize: '13px', color: '#78350f', lineHeight: 1.5 },
    reminderDot:     { color: '#d97706', fontWeight: 700, flexShrink: 0, marginTop: '1px' },
};