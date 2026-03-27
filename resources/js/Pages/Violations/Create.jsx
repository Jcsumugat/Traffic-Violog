import { useForm, Head, Link, router } from '@inertiajs/react';
import { useState, useRef, useEffect } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function Create({ violationTypes = [], errors: serverErrors = {} }) {
    const { data, setData, post, processing, errors } = useForm({
        // Violator info
        violator_name:      '',
        violator_contact:   '',
        violator_sex:       '',
        violator_address:   '',
        violator_birthdate: '',
        violator_age:       '',
        // Vehicle info
        vehicle_type:           '',
        vehicle_license_number: '',
        vehicle_plate:          '',
        // Violation info
        violation_type_id: '',
        violation_date:    new Date().toISOString().split('T')[0],
        description:       '',
        // Location
        location:   '',
        latitude:   '',
        longitude:  '',
        // Evidence
        photo_evidence: null,
    });

    const [photoPreview, setPhotoPreview]     = useState(null);
    const [gpsLoading, setGpsLoading]         = useState(false);
    const [gpsStatus, setGpsStatus]           = useState('');
    const [activeSection, setActiveSection]   = useState(1);
    const fileInputRef   = useRef(null);
    const cameraInputRef = useRef(null);

    const allErrors = { ...serverErrors, ...errors };

    // Auto-calculate age from birthdate
    useEffect(() => {
        if (data.violator_birthdate) {
            const birth = new Date(data.violator_birthdate);
            const today = new Date();
            let age = today.getFullYear() - birth.getFullYear();
            const m = today.getMonth() - birth.getMonth();
            if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
            setData('violator_age', age > 0 ? String(age) : '');
        }
    }, [data.violator_birthdate]);

    // Phone number formatter — auto-inserts dashes: 09XX-XXX-XXXX
    const handlePhoneChange = (e) => {
        let val = e.target.value.replace(/\D/g, ''); // digits only
        if (val.length > 11) val = val.slice(0, 11);
        // Format as 09XX-XXX-XXXX
        if (val.length > 7)      val = val.slice(0, 4) + '-' + val.slice(4, 7) + '-' + val.slice(7);
        else if (val.length > 4) val = val.slice(0, 4) + '-' + val.slice(4);
        setData('violator_contact', val);
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setData('photo_evidence', file);
        const reader = new FileReader();
        reader.onloadend = () => setPhotoPreview(reader.result);
        reader.readAsDataURL(file);
    };

    const handleGetGPS = () => {
        if (!navigator.geolocation) { setGpsStatus('error'); return; }
        setGpsStatus('loading');
        setGpsLoading(true);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const lat = pos.coords.latitude.toFixed(6);
                const lng = pos.coords.longitude.toFixed(6);
                setData(prev => ({
                    ...prev,
                    latitude:  lat,
                    longitude: lng,
                    location:  prev.location || `${lat}, ${lng}`,
                }));
                setGpsStatus('success');
                setGpsLoading(false);
            },
            () => { setGpsStatus('error'); setGpsLoading(false); },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/violations', { forceFormData: true });
    };

    const sections = [
        { num: 1, label: 'Violator Info',  icon: '👤' },
        { num: 2, label: 'Vehicle Info',   icon: '🚗' },
        { num: 3, label: 'Violation Info', icon: '📋' },
        { num: 4, label: 'Evidence',       icon: '📷' },
    ];

    return (
        <AuthenticatedLayout title="Record Violation">
            <Head title="Record Violation" />

            <div style={s.page}>

                {/* ── Page Header ── */}
                <div style={s.pageHeader}>
                    <div>
                        <h2 style={s.pageTitle}>Record New Violation</h2>
                        <p style={s.pageSub}>Fill in all required fields marked with <span style={{ color: '#dc2626' }}>*</span></p>
                    </div>
                    <Link href="/violations" style={s.backBtn}>← Back to Violations</Link>
                </div>

                {/* ── Section Tabs ── */}
                <div style={s.tabRow}>
                    {sections.map((sec) => (
                        <button
                            key={sec.num}
                            type="button"
                            onClick={() => setActiveSection(sec.num)}
                            style={{ ...s.tab, ...(activeSection === sec.num ? s.tabActive : {}) }}
                        >
                            <span>{sec.icon}</span>
                            <span>{sec.label}</span>
                        </button>
                    ))}
                </div>

                <form onSubmit={handleSubmit} encType="multipart/form-data">
                    <div style={s.formBody}>

                        {/* ══ SECTION 1: VIOLATOR INFO ══ */}
                        <div style={{ display: activeSection === 1 ? 'block' : 'none' }}>
                            <div style={s.card}>
                                <div style={s.cardHeader}>
                                    <span style={s.cardIcon}>👤</span>
                                    <h3 style={s.cardTitle}>Violator Information</h3>
                                </div>

                                <div style={s.grid2}>
                                    {/* Full Name */}
                                    <Field label="Full Name" required error={allErrors.violator_name}>
                                        <Input
                                            value={data.violator_name}
                                            onChange={e => setData('violator_name', e.target.value)}
                                            placeholder="Juan Dela Cruz"
                                            hasError={!!allErrors.violator_name}
                                            required
                                        />
                                    </Field>

                                    {/* Phone Number */}
                                    <Field label="Phone Number" error={allErrors.violator_contact}>
                                        <div style={s.phoneWrap}>
                                            <span style={s.phoneFlag}>🇵🇭</span>
                                            <input
                                                type="tel"
                                                value={data.violator_contact}
                                                onChange={handlePhoneChange}
                                                placeholder="09XX-XXX-XXXX"
                                                maxLength={13}
                                                style={{
                                                    ...s.phoneInput,
                                                    borderColor: allErrors.violator_contact ? '#dc2626' : '#d1d5db',
                                                }}
                                            />
                                        </div>
                                        {/* Live validation hint */}
                                        {data.violator_contact && data.violator_contact.replace(/\D/g, '').length < 11 && (
                                            <p style={s.hintMsg}>
                                                {11 - data.violator_contact.replace(/\D/g, '').length} digits remaining
                                            </p>
                                        )}
                                        {data.violator_contact && data.violator_contact.replace(/\D/g, '').length === 11 && (
                                            <p style={s.validMsg}>✓ Valid Philippine number</p>
                                        )}
                                    </Field>

                                    {/* Sex */}
                                    <Field label="Sex" required error={allErrors.violator_sex}>
                                        <Select
                                            value={data.violator_sex}
                                            onChange={e => setData('violator_sex', e.target.value)}
                                            hasError={!!allErrors.violator_sex}
                                            required
                                        >
                                            <option value="" disabled>Select sex</option>
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
                                        </Select>
                                    </Field>

                                    {/* Birthdate + Age */}
                                    <div style={s.row2}>
                                        <Field label="Birthdate" error={allErrors.violator_birthdate}>
                                            <Input
                                                type="date"
                                                value={data.violator_birthdate}
                                                onChange={e => setData('violator_birthdate', e.target.value)}
                                                hasError={!!allErrors.violator_birthdate}
                                            />
                                        </Field>
                                        <Field label="Age" error={allErrors.violator_age}>
                                            <Input
                                                type="number"
                                                value={data.violator_age}
                                                onChange={e => setData('violator_age', e.target.value)}
                                                placeholder="Auto"
                                                hasError={!!allErrors.violator_age}
                                                min="1" max="120"
                                            />
                                        </Field>
                                    </div>
                                </div>

                                {/* Address — full width */}
                                <div style={{ marginTop: '14px' }}>
                                    <Field label="Address" error={allErrors.violator_address}>
                                        <Input
                                            value={data.violator_address}
                                            onChange={e => setData('violator_address', e.target.value)}
                                            placeholder="Street, Barangay, Municipality, Province"
                                            hasError={!!allErrors.violator_address}
                                        />
                                    </Field>
                                </div>

                                <div style={s.sectionNav}>
                                    <div />
                                    <button type="button" onClick={() => setActiveSection(2)} style={s.nextBtn}>
                                        Next: Vehicle Info →
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* ══ SECTION 2: VEHICLE INFO ══ */}
                        <div style={{ display: activeSection === 2 ? 'block' : 'none' }}>
                            <div style={s.card}>
                                <div style={s.cardHeader}>
                                    <span style={s.cardIcon}>🚗</span>
                                    <h3 style={s.cardTitle}>Vehicle Information</h3>
                                </div>

                                <div style={s.grid2}>
                                    <Field label="Vehicle Type" required error={allErrors.vehicle_type}>
                                        <div style={s.vehicleGrid}>
                                            {['Car', 'Motorcycle', 'Van', 'Others'].map((type) => (
                                                <button
                                                    key={type}
                                                    type="button"
                                                    onClick={() => setData('vehicle_type', type)}
                                                    style={{
                                                        ...s.vehicleBtn,
                                                        ...(data.vehicle_type === type ? s.vehicleBtnActive : {}),
                                                    }}
                                                >
                                                    <span style={s.vehicleIcon}>
                                                        {type === 'Car' ? '🚗' : type === 'Motorcycle' ? '🏍️' : type === 'Van' ? '🚐' : '🚛'}
                                                    </span>
                                                    <span style={{
                                                        ...s.vehicleLabel,
                                                        color: data.vehicle_type === type ? '#1d64c8' : '#374151',
                                                    }}>{type}</span>
                                                </button>
                                            ))}
                                        </div>
                                        {allErrors.vehicle_type && <p style={s.errorMsg}>{allErrors.vehicle_type}</p>}
                                    </Field>

                                    <Field label="Plate Number" required error={allErrors.vehicle_plate}>
                                        <Input
                                            value={data.vehicle_plate}
                                            onChange={e => setData('vehicle_plate', e.target.value.toUpperCase())}
                                            placeholder="ABC 1234"
                                            hasError={!!allErrors.vehicle_plate}
                                            style={{ textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 600 }}
                                            required
                                        />
                                    </Field>

                                    <Field label="License Number" error={allErrors.vehicle_license_number}>
                                        <Input
                                            value={data.vehicle_license_number}
                                            onChange={e => setData('vehicle_license_number', e.target.value.toUpperCase())}
                                            placeholder="N01-23-456789"
                                            hasError={!!allErrors.vehicle_license_number}
                                            style={{ textTransform: 'uppercase', letterSpacing: '1px' }}
                                        />
                                    </Field>
                                </div>

                                <div style={s.sectionNav}>
                                    <button type="button" onClick={() => setActiveSection(1)} style={s.prevBtn}>← Previous</button>
                                    <button type="button" onClick={() => setActiveSection(3)} style={s.nextBtn}>Next: Violation Info →</button>
                                </div>
                            </div>
                        </div>

                        {/* ══ SECTION 3: VIOLATION INFO ══ */}
                        <div style={{ display: activeSection === 3 ? 'block' : 'none' }}>
                            <div style={s.card}>
                                <div style={s.cardHeader}>
                                    <span style={s.cardIcon}>📋</span>
                                    <h3 style={s.cardTitle}>Violation Details</h3>
                                </div>

                                <div style={s.grid2}>
                                    <Field label="Type of Violation" required error={allErrors.violation_type_id}>
                                        <Select
                                            value={data.violation_type_id}
                                            onChange={e => setData('violation_type_id', e.target.value)}
                                            hasError={!!allErrors.violation_type_id}
                                            required
                                        >
                                            <option value="" disabled>Select violation type</option>
                                            {violationTypes.map(vt => (
                                                <option key={vt.id} value={vt.id}>
                                                    {vt.code} — {vt.name} (₱{Number(vt.base_fine).toLocaleString()})
                                                </option>
                                            ))}
                                        </Select>
                                    </Field>

                                    <Field label="Violation Date" required error={allErrors.violation_date}>
                                        <Input
                                            type="date"
                                            value={data.violation_date}
                                            onChange={e => setData('violation_date', e.target.value)}
                                            hasError={!!allErrors.violation_date}
                                            required
                                        />
                                    </Field>
                                </div>

                                <div style={{ marginTop: '14px' }}>
                                    <Field label="Location / Address" error={allErrors.location}>
                                        <Input
                                            value={data.location}
                                            onChange={e => setData('location', e.target.value)}
                                            placeholder="Enter location or use GPS"
                                            hasError={!!allErrors.location}
                                        />
                                    </Field>

                                    <div style={s.gpsRow}>
                                        <button
                                            type="button"
                                            onClick={handleGetGPS}
                                            disabled={gpsLoading}
                                            style={{ ...s.gpsBtn, opacity: gpsLoading ? 0.7 : 1, cursor: gpsLoading ? 'not-allowed' : 'pointer' }}
                                        >
                                            {gpsLoading ? '⏳ Getting location...' : '📍 Auto-capture GPS'}
                                        </button>
                                        {gpsStatus === 'success' && (
                                            <span style={s.gpsSuccess}>✓ GPS captured ({data.latitude}, {data.longitude})</span>
                                        )}
                                        {gpsStatus === 'error' && (
                                            <span style={s.gpsError}>✗ GPS unavailable — enter location manually</span>
                                        )}
                                    </div>

                                    {(data.latitude || data.longitude) && (
                                        <div style={s.coordRow}>
                                            <span style={s.coordLabel}>Lat:</span>
                                            <span style={s.coordVal}>{data.latitude}</span>
                                            <span style={s.coordLabel}>Lng:</span>
                                            <span style={s.coordVal}>{data.longitude}</span>
                                        </div>
                                    )}
                                </div>

                                <Field label="Description / Remarks" style={{ marginTop: '14px' }} error={allErrors.description}>
                                    <textarea
                                        value={data.description}
                                        onChange={e => setData('description', e.target.value)}
                                        placeholder="Describe what happened..."
                                        rows={3}
                                        style={s.textarea}
                                    />
                                </Field>

                                <div style={s.sectionNav}>
                                    <button type="button" onClick={() => setActiveSection(2)} style={s.prevBtn}>← Previous</button>
                                    <button type="button" onClick={() => setActiveSection(4)} style={s.nextBtn}>Next: Evidence →</button>
                                </div>
                            </div>
                        </div>

                        {/* ══ SECTION 4: EVIDENCE ══ */}
                        <div style={{ display: activeSection === 4 ? 'block' : 'none' }}>
                            <div style={s.card}>
                                <div style={s.cardHeader}>
                                    <span style={s.cardIcon}>📷</span>
                                    <h3 style={s.cardTitle}>Evidence Photo</h3>
                                </div>

                                {!photoPreview ? (
                                    <div style={s.uploadArea}>
                                        <span style={s.uploadIcon}>📷</span>
                                        <p style={s.uploadTitle}>Capture or Upload Evidence Photo</p>
                                        <p style={s.uploadSub}>JPG, PNG up to 10MB</p>
                                        <div style={s.uploadBtnRow}>
                                            <button type="button" onClick={() => cameraInputRef.current?.click()} style={s.camBtn}>
                                                📷 Take Photo
                                            </button>
                                            <button type="button" onClick={() => fileInputRef.current?.click()} style={s.uploadBtn}>
                                                📁 Choose File
                                            </button>
                                        </div>
                                        <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" onChange={handlePhotoChange} style={{ display: 'none' }} />
                                        <input ref={fileInputRef}   type="file" accept="image/*" onChange={handlePhotoChange} style={{ display: 'none' }} />
                                    </div>
                                ) : (
                                    <div style={s.previewWrap}>
                                        <img src={photoPreview} alt="Evidence" style={s.previewImg} />
                                        <div style={s.previewActions}>
                                            <span style={s.previewLabel}>✓ Photo captured</span>
                                            <button
                                                type="button"
                                                onClick={() => { setPhotoPreview(null); setData('photo_evidence', null); }}
                                                style={s.removeBtn}
                                            >
                                                ✕ Remove
                                            </button>
                                        </div>
                                    </div>
                                )}
                                {allErrors.photo_evidence && <p style={s.errorMsg}>{allErrors.photo_evidence}</p>}

                                {/* Summary */}
                                <div style={s.summaryBox}>
                                    <p style={s.summaryTitle}>📝 Review Before Submitting</p>
                                    <div style={s.summaryGrid}>
                                        <SummaryItem label="Violator" value={data.violator_name || '—'} />
                                        <SummaryItem label="Phone"    value={data.violator_contact || '—'} />
                                        <SummaryItem label="Vehicle"  value={data.vehicle_type ? `${data.vehicle_type} — ${data.vehicle_plate || 'No plate'}` : '—'} />
                                        <SummaryItem label="Violation" value={
                                            violationTypes.find(v => String(v.id) === String(data.violation_type_id))?.name || '—'
                                        } />
                                        <SummaryItem label="Date"     value={data.violation_date || '—'} />
                                        <SummaryItem label="Location" value={data.location || '—'} />
                                    </div>
                                </div>

                                <div style={s.sectionNav}>
                                    <button type="button" onClick={() => setActiveSection(3)} style={s.prevBtn}>← Previous</button>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        style={{ ...s.submitBtn, opacity: processing ? 0.75 : 1, cursor: processing ? 'not-allowed' : 'pointer' }}
                                    >
                                        {processing ? (
                                            <span style={s.spinnerWrap}><span style={s.spinner} /> Saving...</span>
                                        ) : '✓ Save Violation Record'}
                                    </button>
                                </div>
                            </div>
                        </div>

                    </div>
                </form>
            </div>

            <style>{`
                input:focus, select:focus, textarea:focus {
                    outline: none !important;
                    border-color: #2e7ed6 !important;
                    box-shadow: 0 0 0 3px rgba(46,126,214,0.12) !important;
                }
                textarea { resize: vertical; }
                @keyframes spin { to { transform: rotate(360deg); } }
            `}</style>
        </AuthenticatedLayout>
    );
}

// ─── Helper components ────────────────────────────────────────────────────────

function Field({ label, required, error, children, style }) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', ...style }}>
            <label style={s.label}>
                {label}
                {required && <span style={{ color: '#dc2626', marginLeft: '3px' }}>*</span>}
            </label>
            {children}
            {error && <p style={s.errorMsg}>{error}</p>}
        </div>
    );
}

function Input({ hasError, style: extraStyle, ...props }) {
    return (
        <input
            style={{ ...s.input, borderColor: hasError ? '#dc2626' : '#d1d5db', ...extraStyle }}
            {...props}
        />
    );
}

function Select({ hasError, children, ...props }) {
    return (
        <select
            style={{ ...s.input, borderColor: hasError ? '#dc2626' : '#d1d5db', color: props.value ? '#111827' : '#9ca3af' }}
            {...props}
        >
            {children}
        </select>
    );
}

function SummaryItem({ label, value }) {
    return (
        <div style={s.summaryItem}>
            <span style={s.summaryLabel}>{label}</span>
            <span style={s.summaryValue}>{value}</span>
        </div>
    );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = {
    page:       { display: 'flex', flexDirection: 'column', gap: '20px' },
    pageHeader: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' },
    pageTitle:  { fontSize: '20px', fontWeight: 700, color: '#111827', letterSpacing: '-0.3px' },
    pageSub:    { fontSize: '13px', color: '#6b7280', marginTop: '2px' },
    backBtn:    {
        display: 'inline-flex', alignItems: 'center', gap: '6px',
        padding: '7px 14px', background: '#f3f4f6', border: '1px solid #e5e7eb',
        borderRadius: '8px', fontSize: '13px', color: '#374151', textDecoration: 'none',
        fontWeight: 500,
    },

    tabRow: { display: 'flex', gap: '6px', flexWrap: 'wrap' },
    tab: {
        display: 'flex', alignItems: 'center', gap: '6px',
        padding: '8px 14px', background: '#ffffff', border: '1.5px solid #e5e7eb',
        borderRadius: '8px', fontSize: '12.5px', fontWeight: 500, color: '#6b7280',
        cursor: 'pointer', transition: 'all 0.15s ease', fontFamily: 'Inter, sans-serif',
    },
    tabActive: { background: '#eff6ff', borderColor: '#2e7ed6', color: '#1d64c8', fontWeight: 600 },

    formBody: {},

    card: {
        background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '12px',
        padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
    },
    cardHeader: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', paddingBottom: '14px', borderBottom: '1px solid #f3f4f6' },
    cardIcon:   { fontSize: '20px' },
    cardTitle:  { fontSize: '15px', fontWeight: 700, color: '#111827' },

    grid2: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' },
    row2:  { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' },

    label:    { fontSize: '12.5px', fontWeight: 500, color: '#374151' },
    input: {
        width: '100%', padding: '9px 12px', background: '#ffffff',
        border: '1.5px solid', borderRadius: '8px', color: '#111827',
        fontSize: '13.5px', fontFamily: 'Inter, sans-serif',
        transition: 'all 0.15s ease', display: 'block',
    },
    errorMsg: { fontSize: '11.5px', color: '#dc2626', marginTop: '2px' },
    hintMsg:  { fontSize: '11.5px', color: '#d97706', marginTop: '2px' },
    validMsg: { fontSize: '11.5px', color: '#15803d', marginTop: '2px', fontWeight: 500 },

    // Phone field
    phoneWrap: {
        display: 'flex', alignItems: 'center',
        border: '1.5px solid #d1d5db', borderRadius: '8px',
        overflow: 'hidden', background: '#fff',
        transition: 'all 0.15s ease',
    },
    phoneFlag: {
        padding: '9px 10px 9px 12px', fontSize: '16px',
        borderRight: '1.5px solid #e5e7eb', background: '#f9fafb',
        lineHeight: 1, flexShrink: 0,
    },
    phoneInput: {
        flex: 1, padding: '9px 12px', border: 'none', outline: 'none',
        fontSize: '13.5px', fontFamily: 'Inter, monospace', color: '#111827',
        letterSpacing: '1px', background: 'transparent',
    },

    vehicleGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' },
    vehicleBtn: {
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
        padding: '10px 6px', background: '#f9fafb', border: '1.5px solid #e5e7eb',
        borderRadius: '9px', cursor: 'pointer', transition: 'all 0.15s ease',
        fontFamily: 'Inter, sans-serif',
    },
    vehicleBtnActive: { background: '#eff6ff', borderColor: '#2e7ed6', boxShadow: '0 0 0 2px rgba(46,126,214,0.12)' },
    vehicleIcon:      { fontSize: '22px' },
    vehicleLabel:     { fontSize: '11px', fontWeight: 600, textAlign: 'center' },

    gpsRow:    { display: 'flex', alignItems: 'center', gap: '12px', marginTop: '8px', flexWrap: 'wrap' },
    gpsBtn: {
        display: 'inline-flex', alignItems: 'center', gap: '6px',
        padding: '7px 14px', background: '#f0fdf4', border: '1.5px solid #86efac',
        borderRadius: '8px', fontSize: '12.5px', fontWeight: 600, color: '#15803d',
        cursor: 'pointer', fontFamily: 'Inter, sans-serif',
    },
    gpsSuccess: { fontSize: '12px', color: '#15803d', fontWeight: 500 },
    gpsError:   { fontSize: '12px', color: '#dc2626', fontWeight: 500 },
    coordRow:   { display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px', flexWrap: 'wrap' },
    coordLabel: { fontSize: '11.5px', fontWeight: 600, color: '#6b7280' },
    coordVal:   { fontSize: '11.5px', color: '#374151', fontFamily: 'monospace', background: '#f3f4f6', padding: '2px 6px', borderRadius: '4px' },

    textarea: {
        width: '100%', padding: '9px 12px', background: '#ffffff',
        border: '1.5px solid #d1d5db', borderRadius: '8px', color: '#111827',
        fontSize: '13.5px', fontFamily: 'Inter, sans-serif',
        transition: 'all 0.15s ease', display: 'block', minHeight: '80px',
    },

    uploadArea: {
        border: '2px dashed #d1d5db', borderRadius: '12px', padding: '36px 24px',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px',
        background: '#fafafa', cursor: 'pointer', textAlign: 'center',
    },
    uploadIcon:   { fontSize: '36px' },
    uploadTitle:  { fontSize: '14px', fontWeight: 600, color: '#374151' },
    uploadSub:    { fontSize: '12px', color: '#9ca3af' },
    uploadBtnRow: { display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' },
    camBtn: {
        padding: '8px 18px', background: '#1d64c8', border: 'none',
        borderRadius: '8px', color: '#fff', fontSize: '13px', fontWeight: 600,
        cursor: 'pointer', fontFamily: 'Inter, sans-serif',
    },
    uploadBtn: {
        padding: '8px 18px', background: '#ffffff', border: '1.5px solid #d1d5db',
        borderRadius: '8px', color: '#374151', fontSize: '13px', fontWeight: 600,
        cursor: 'pointer', fontFamily: 'Inter, sans-serif',
    },

    previewWrap:    { border: '1px solid #e5e7eb', borderRadius: '10px', overflow: 'hidden' },
    previewImg:     { width: '100%', maxHeight: '320px', objectFit: 'cover', display: 'block' },
    previewActions: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: '#f9fafb' },
    previewLabel:   { fontSize: '13px', fontWeight: 500, color: '#15803d' },
    removeBtn: {
        padding: '5px 12px', background: '#fef2f2', border: '1px solid #fecaca',
        borderRadius: '6px', color: '#dc2626', fontSize: '12px', fontWeight: 600,
        cursor: 'pointer', fontFamily: 'Inter, sans-serif',
    },

    summaryBox: {
        background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px',
        padding: '16px', marginTop: '20px',
    },
    summaryTitle: { fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '12px' },
    summaryGrid:  { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px' },
    summaryItem:  { display: 'flex', flexDirection: 'column', gap: '2px' },
    summaryLabel: { fontSize: '10.5px', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' },
    summaryValue: { fontSize: '13px', color: '#111827', fontWeight: 500 },

    sectionNav: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px', paddingTop: '16px', borderTop: '1px solid #f3f4f6' },
    prevBtn: {
        padding: '9px 18px', background: '#f3f4f6', border: '1.5px solid #e5e7eb',
        borderRadius: '8px', color: '#374151', fontSize: '13.5px', fontWeight: 500,
        cursor: 'pointer', fontFamily: 'Inter, sans-serif',
    },
    nextBtn: {
        padding: '9px 18px', background: '#1d64c8', border: 'none',
        borderRadius: '8px', color: '#ffffff', fontSize: '13.5px', fontWeight: 600,
        cursor: 'pointer', fontFamily: 'Inter, sans-serif',
    },
    submitBtn: {
        padding: '10px 24px', background: '#15803d', border: 'none',
        borderRadius: '8px', color: '#ffffff', fontSize: '13.5px', fontWeight: 700,
        cursor: 'pointer', fontFamily: 'Inter, sans-serif',
        display: 'flex', alignItems: 'center', gap: '8px',
    },
    spinnerWrap: { display: 'flex', alignItems: 'center', gap: '8px' },
    spinner: {
        display: 'inline-block', width: '13px', height: '13px',
        border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff',
        borderRadius: '50%', animation: 'spin 0.7s linear infinite', flexShrink: 0,
    },
};