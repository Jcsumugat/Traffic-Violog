import { useForm, Head, Link } from '@inertiajs/react';
import { useState, useRef, useEffect } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

// ─── Helpers ─────────────────────────────────────────────────────────────────
const fmt      = (n) => '₱' + Number(n || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const calcFine = (base, mult, attempt) => Number(base) * Math.pow(Number(mult), attempt - 1);
const ordinal  = (n) => { const s = ['th','st','nd','rd'], v = n % 100; return n + (s[(v-20)%10] || s[v] || s[0]); };

export default function Edit({ violation, violationTypes = [], offenseCount = 1 }) {
    const { data, setData, post, processing, errors } = useForm({
        _method:                 'PATCH',
        violator_name:           violation.violator_name           || '',
        violator_contact:        violation.violator_contact        || '',
        violator_sex:            violation.violator_sex            || '',
        violator_address:        violation.violator_address        || '',
        violator_birthdate:      violation.violator_birthdate      || '',
        violator_age:            violation.violator_age            ? String(violation.violator_age) : '',
        vehicle_type:            violation.vehicle_type            || '',
        vehicle_license_number:  violation.vehicle_license_number  || '',
        vehicle_plate:           violation.vehicle_plate           || '',
        violation_type_id:       violation.violation_type_id       ? String(violation.violation_type_id) : '',
        violation_date:          violation.violation_date          || '',
        description:             violation.description             || '',
        location:                violation.location                || '',
        latitude:                violation.latitude                ? String(violation.latitude)  : '',
        longitude:               violation.longitude               ? String(violation.longitude) : '',
        photo_evidence:          null, // new file only; existing is kept if null
    });

    const [photoPreview,   setPhotoPreview]   = useState(null); // new preview
    const [keepExisting,   setKeepExisting]   = useState(!!violation.photo_evidence);
    const [gpsStatus,      setGpsStatus]      = useState('');   // '' | 'loading' | 'success' | 'error'
    const [activeSection,  setActiveSection]  = useState(1);

    const fileInputRef   = useRef(null);
    const cameraInputRef = useRef(null);

    const existingPhotoUrl = violation.photo_evidence
        ? `/storage/${violation.photo_evidence}`
        : null;

    // ── Auto-calculate age from birthdate ──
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

    // ── Live fine calculation ──
    const selectedType = violationTypes.find(vt => String(vt.id) === String(data.violation_type_id));
    const currentFine  = selectedType
        ? calcFine(selectedType.base_fine, selectedType.multiplier || 1, offenseCount)
        : null;

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setData('photo_evidence', file);
        setKeepExisting(false);
        const reader = new FileReader();
        reader.onloadend = () => setPhotoPreview(reader.result);
        reader.readAsDataURL(file);
    };

    const removeNewPhoto = () => {
        setPhotoPreview(null);
        setData('photo_evidence', null);
        setKeepExisting(!!violation.photo_evidence);
        if (fileInputRef.current)   fileInputRef.current.value   = '';
        if (cameraInputRef.current) cameraInputRef.current.value = '';
    };

    const removeExistingPhoto = () => {
        setKeepExisting(false);
        setData('photo_evidence', null);
    };

    const handleGetGPS = () => {
        if (!navigator.geolocation) { setGpsStatus('error'); return; }
        setGpsStatus('loading');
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
            },
            () => setGpsStatus('error'),
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post(`/violations/${violation.id}`, { forceFormData: true });
    };

    const sections = [
        { num: 1, label: 'Violator Info',  icon: '👤' },
        { num: 2, label: 'Vehicle Info',   icon: '🚗' },
        { num: 3, label: 'Violation Info', icon: '📋' },
        { num: 4, label: 'Evidence',       icon: '📷' },
    ];

    // Section error indicators
    const sectionErrors = {
        1: !!(errors.violator_name || errors.violator_sex || errors.violator_contact || errors.violator_age || errors.violator_birthdate || errors.violator_address),
        2: !!(errors.vehicle_type || errors.vehicle_plate || errors.vehicle_license_number),
        3: !!(errors.violation_type_id || errors.violation_date || errors.location || errors.description),
        4: !!(errors.photo_evidence),
    };

    return (
        <AuthenticatedLayout title="Edit Violation">
            <Head title="Edit Violation" />

            <div style={s.page}>

                {/* ── Page Header ── */}
                <div style={s.pageHeader}>
                    <div>
                        <h2 style={s.pageTitle}>Edit Violation</h2>
                        <p style={s.pageSub}>
                            Editing record for <strong>{violation.violator_name}</strong> · Only <span style={{ color: '#dc2626' }}>recorded</span> violations can be edited
                        </p>
                    </div>
                    <Link href={`/violations/${violation.id}`} style={s.backBtn}>
                        ← Back to Detail
                    </Link>
                </div>

                {/* ── Live Fine Banner (shown when type selected) ── */}
                {selectedType && (
                    <div style={s.fineBanner}>
                        <div style={s.fineBannerLeft}>
                            <span style={s.fineBannerLabel}>Computed Fine</span>
                            <span style={s.fineBannerAmount}>{fmt(currentFine)}</span>
                        </div>
                        <div style={s.fineBannerRight}>
                            <span style={{ fontSize: '12px', color: '#6b7280' }}>
                                {ordinal(offenseCount)} offense · {fmt(selectedType.base_fine)} base × {selectedType.multiplier || 1}× multiplier
                            </span>
                            <span style={{
                                fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '10px',
                                background: offenseCount >= 3 ? '#fef2f2' : offenseCount === 2 ? '#fffbeb' : '#f0fdf4',
                                color:      offenseCount >= 3 ? '#dc2626' : offenseCount === 2 ? '#d97706' : '#15803d',
                            }}>
                                {ordinal(offenseCount)} offense
                            </span>
                        </div>
                    </div>
                )}

                {/* ── Section Tabs ── */}
                <div style={s.tabRow}>
                    {sections.map((sec) => (
                        <button
                            key={sec.num}
                            type="button"
                            onClick={() => setActiveSection(sec.num)}
                            style={{
                                ...s.tab,
                                ...(activeSection === sec.num ? s.tabActive : {}),
                                position: 'relative',
                            }}
                        >
                            <span>{sec.icon}</span>
                            <span>{sec.label}</span>
                            {sectionErrors[sec.num] && (
                                <span style={{
                                    position: 'absolute', top: '-4px', right: '-4px',
                                    width: '10px', height: '10px', borderRadius: '50%',
                                    background: '#dc2626', border: '2px solid #fff',
                                }} />
                            )}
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
                                    <Field label="Full Name" required error={errors.violator_name}>
                                        <Input
                                            value={data.violator_name}
                                            onChange={e => setData('violator_name', e.target.value)}
                                            placeholder="Juan Dela Cruz"
                                            hasError={!!errors.violator_name}
                                            required
                                        />
                                    </Field>

                                    <Field label="Contact (Phone/Email)" error={errors.violator_contact}>
                                        <Input
                                            value={data.violator_contact}
                                            onChange={e => setData('violator_contact', e.target.value)}
                                            placeholder="09XX-XXX-XXXX or email"
                                            hasError={!!errors.violator_contact}
                                        />
                                    </Field>

                                    <Field label="Sex" required error={errors.violator_sex}>
                                        <Select
                                            value={data.violator_sex}
                                            onChange={e => setData('violator_sex', e.target.value)}
                                            hasError={!!errors.violator_sex}
                                            required
                                        >
                                            <option value="" disabled>Select sex</option>
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
                                        </Select>
                                    </Field>

                                    <div style={s.row2}>
                                        <Field label="Birthdate" error={errors.violator_birthdate}>
                                            <Input
                                                type="date"
                                                value={data.violator_birthdate}
                                                onChange={e => setData('violator_birthdate', e.target.value)}
                                                hasError={!!errors.violator_birthdate}
                                            />
                                        </Field>
                                        <Field label="Age" error={errors.violator_age}>
                                            <Input
                                                type="number"
                                                value={data.violator_age}
                                                onChange={e => setData('violator_age', e.target.value)}
                                                placeholder="Auto"
                                                hasError={!!errors.violator_age}
                                                min="1" max="120"
                                            />
                                        </Field>
                                    </div>
                                </div>

                                <Field label="Address" error={errors.violator_address} style={{ marginTop: '14px' }}>
                                    <Input
                                        value={data.violator_address}
                                        onChange={e => setData('violator_address', e.target.value)}
                                        placeholder="Street, Barangay, Municipality, Province"
                                        hasError={!!errors.violator_address}
                                    />
                                </Field>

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
                                    <Field label="Vehicle Type" required error={errors.vehicle_type}>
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
                                        {errors.vehicle_type && <p style={s.errorMsg}>{errors.vehicle_type}</p>}
                                    </Field>

                                    <Field label="Plate Number" required error={errors.vehicle_plate}>
                                        <Input
                                            value={data.vehicle_plate}
                                            onChange={e => setData('vehicle_plate', e.target.value.toUpperCase())}
                                            placeholder="ABC 1234"
                                            hasError={!!errors.vehicle_plate}
                                            style={{ textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 600 }}
                                            required
                                        />
                                    </Field>

                                    <Field label="License Number" error={errors.vehicle_license_number}>
                                        <Input
                                            value={data.vehicle_license_number}
                                            onChange={e => setData('vehicle_license_number', e.target.value.toUpperCase())}
                                            placeholder="N01-23-456789"
                                            hasError={!!errors.vehicle_license_number}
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
                                    <Field label="Type of Violation" required error={errors.violation_type_id}>
                                        <Select
                                            value={data.violation_type_id}
                                            onChange={e => setData('violation_type_id', e.target.value)}
                                            hasError={!!errors.violation_type_id}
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

                                    <Field label="Violation Date" required error={errors.violation_date}>
                                        <Input
                                            type="date"
                                            value={data.violation_date}
                                            onChange={e => setData('violation_date', e.target.value)}
                                            hasError={!!errors.violation_date}
                                            required
                                        />
                                    </Field>
                                </div>

                                {/* Live fine calculator */}
                                {selectedType && (
                                    <div style={s.fineCalc}>
                                        <div style={s.fineCalcTitle}>💰 Fine Breakdown</div>
                                        <div style={s.fineCalcGrid}>
                                            {[1, 2, 3].map(n => (
                                                <div key={n} style={{
                                                    ...s.fineTier,
                                                    ...(n === offenseCount ? s.fineTierActive : {}),
                                                }}>
                                                    <span style={{ fontSize: '11px', color: n === offenseCount ? '#1d64c8' : '#6b7280', fontWeight: n === offenseCount ? 600 : 400 }}>
                                                        {ordinal(n)} offense
                                                        {n === offenseCount && ' ← current'}
                                                    </span>
                                                    <span style={{ fontSize: '13px', fontWeight: 700, color: n === offenseCount ? '#dc2626' : '#374151' }}>
                                                        {fmt(calcFine(selectedType.base_fine, selectedType.multiplier || 1, n))}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* GPS Location */}
                                <div style={{ marginTop: '14px' }}>
                                    <Field label="Location / Address" error={errors.location}>
                                        <Input
                                            value={data.location}
                                            onChange={e => setData('location', e.target.value)}
                                            placeholder="Enter location or use GPS"
                                            hasError={!!errors.location}
                                        />
                                    </Field>

                                    <div style={s.gpsRow}>
                                        <button
                                            type="button"
                                            onClick={handleGetGPS}
                                            disabled={gpsStatus === 'loading'}
                                            style={{ ...s.gpsBtn, opacity: gpsStatus === 'loading' ? 0.7 : 1, cursor: gpsStatus === 'loading' ? 'not-allowed' : 'pointer' }}
                                        >
                                            {gpsStatus === 'loading' ? '⏳ Getting location...' : '📍 Re-capture GPS'}
                                        </button>
                                        {gpsStatus === 'success' && <span style={s.gpsSuccess}>✓ GPS captured ({data.latitude}, {data.longitude})</span>}
                                        {gpsStatus === 'error'   && <span style={s.gpsError}>✗ GPS unavailable — enter manually</span>}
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

                                <Field label="Description / Remarks" style={{ marginTop: '14px' }} error={errors.description}>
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

                                {/* Show new preview if uploaded */}
                                {photoPreview ? (
                                    <div style={s.previewWrap}>
                                        <img src={photoPreview} alt="New evidence" style={s.previewImg} />
                                        <div style={s.previewActions}>
                                            <span style={s.previewLabel}>✓ New photo selected</span>
                                            <button type="button" onClick={removeNewPhoto} style={s.removeBtn}>✕ Remove</button>
                                        </div>
                                    </div>
                                ) : keepExisting && existingPhotoUrl ? (
                                    /* Show existing photo */
                                    <div style={s.previewWrap}>
                                        <img src={existingPhotoUrl} alt="Existing evidence" style={s.previewImg} />
                                        <div style={s.previewActions}>
                                            <span style={s.previewLabel}>📎 Current photo (kept)</span>
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button type="button" onClick={() => fileInputRef.current?.click()} style={s.replaceBtn}>
                                                    🔄 Replace
                                                </button>
                                                <button type="button" onClick={removeExistingPhoto} style={s.removeBtn}>
                                                    ✕ Remove
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    /* No photo — upload area */
                                    <div style={s.uploadArea}>
                                        <span style={s.uploadIcon}>📷</span>
                                        <p style={s.uploadTitle}>
                                            {existingPhotoUrl ? 'Previous photo removed — upload a new one' : 'Capture or Upload Evidence Photo'}
                                        </p>
                                        <p style={s.uploadSub}>JPG, PNG up to 10MB</p>
                                        <div style={s.uploadBtnRow}>
                                            <button type="button" onClick={() => cameraInputRef.current?.click()} style={s.camBtn}>📷 Take Photo</button>
                                            <button type="button" onClick={() => fileInputRef.current?.click()}   style={s.uploadBtn}>📁 Choose File</button>
                                        </div>
                                        {existingPhotoUrl && (
                                            <button type="button" onClick={() => setKeepExisting(true)} style={{ ...s.uploadBtn, marginTop: '6px', color: '#15803d', borderColor: '#86efac' }}>
                                                ↩ Restore original photo
                                            </button>
                                        )}
                                    </div>
                                )}

                                {/* Hidden file inputs */}
                                <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" onChange={handlePhotoChange} style={{ display: 'none' }} />
                                <input ref={fileInputRef}   type="file" accept="image/*"                        onChange={handlePhotoChange} style={{ display: 'none' }} />
                                {errors.photo_evidence && <p style={{ ...s.errorMsg, padding: '0 24px' }}>{errors.photo_evidence}</p>}

                                {/* Summary review */}
                                <div style={s.summaryBox}>
                                    <p style={s.summaryTitle}>📝 Review Before Saving</p>
                                    <div style={s.summaryGrid}>
                                        <SummaryItem label="Violator" value={data.violator_name || '—'} />
                                        <SummaryItem label="Contact"  value={data.violator_contact || '—'} />
                                        <SummaryItem label="Vehicle"  value={data.vehicle_type ? `${data.vehicle_type} — ${data.vehicle_plate || 'No plate'}` : '—'} />
                                        <SummaryItem label="Violation" value={
                                            violationTypes.find(v => String(v.id) === String(data.violation_type_id))?.name || '—'
                                        } />
                                        <SummaryItem label="Fine" value={selectedType ? fmt(currentFine) : '—'} />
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
                                            <><span style={s.spinner} /> Saving changes...</>
                                        ) : '✓ Save Changes'}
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

// ─── Small helpers ────────────────────────────────────────────────────────────
function Field({ label, required, error, children, style: extraStyle }) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', ...extraStyle }}>
            <label style={s.label}>
                {label}{required && <span style={{ color: '#dc2626', marginLeft: '3px' }}>*</span>}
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
        <select style={{ ...s.input, borderColor: hasError ? '#dc2626' : '#d1d5db', color: props.value ? '#111827' : '#9ca3af' }} {...props}>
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
    pageSub:    { fontSize: '13px', color: '#6b7280', marginTop: '2px', lineHeight: 1.5 },
    backBtn: {
        display: 'inline-flex', alignItems: 'center', gap: '6px',
        padding: '7px 14px', background: '#f3f4f6', border: '1px solid #e5e7eb',
        borderRadius: '8px', fontSize: '13px', color: '#374151', textDecoration: 'none',
        fontWeight: 500,
    },

    // Fine banner
    fineBanner: {
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 18px', background: '#eff6ff', border: '1.5px solid #bfdbfe',
        borderRadius: '10px', flexWrap: 'wrap', gap: '10px',
    },
    fineBannerLeft:   { display: 'flex', alignItems: 'center', gap: '12px' },
    fineBannerLabel:  { fontSize: '12px', fontWeight: 600, color: '#1d64c8', textTransform: 'uppercase', letterSpacing: '0.05em' },
    fineBannerAmount: { fontSize: '22px', fontWeight: 800, color: '#dc2626', letterSpacing: '-0.5px' },
    fineBannerRight:  { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' },

    // Tabs
    tabRow: { display: 'flex', gap: '6px', flexWrap: 'wrap' },
    tab: {
        display: 'flex', alignItems: 'center', gap: '6px',
        padding: '8px 14px', background: '#ffffff', border: '1.5px solid #e5e7eb',
        borderRadius: '8px', fontSize: '12.5px', fontWeight: 500, color: '#6b7280',
        cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'Inter, sans-serif',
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
        transition: 'all 0.15s', display: 'block',
    },
    errorMsg: { fontSize: '11.5px', color: '#dc2626', marginTop: '2px' },

    vehicleGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' },
    vehicleBtn: {
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
        padding: '10px 6px', background: '#f9fafb', border: '1.5px solid #e5e7eb',
        borderRadius: '9px', cursor: 'pointer', transition: 'all 0.15s',
        fontFamily: 'Inter, sans-serif',
    },
    vehicleBtnActive: { background: '#eff6ff', borderColor: '#2e7ed6', boxShadow: '0 0 0 2px rgba(46,126,214,0.12)' },
    vehicleIcon:      { fontSize: '22px' },
    vehicleLabel:     { fontSize: '11px', fontWeight: 600, textAlign: 'center' },

    // Fine calculator in section 3
    fineCalc: {
        background: '#f8fafc', border: '1px solid #e2e8f0',
        borderRadius: '10px', padding: '14px', marginTop: '16px',
    },
    fineCalcTitle: { fontSize: '12.5px', fontWeight: 700, color: '#374151', marginBottom: '10px' },
    fineCalcGrid:  { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' },
    fineTier: {
        display: 'flex', flexDirection: 'column', gap: '3px',
        padding: '8px 10px', borderRadius: '8px',
        background: '#ffffff', border: '1.5px solid #f3f4f6',
    },
    fineTierActive: { background: '#eff6ff', borderColor: '#2e7ed6', boxShadow: '0 0 0 2px rgba(46,126,214,0.1)' },

    // GPS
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
        transition: 'all 0.15s', display: 'block', minHeight: '80px',
    },

    // Photo
    uploadArea: {
        border: '2px dashed #d1d5db', borderRadius: '12px', padding: '36px 24px',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px',
        background: '#fafafa', textAlign: 'center',
    },
    uploadIcon:  { fontSize: '36px' },
    uploadTitle: { fontSize: '14px', fontWeight: 600, color: '#374151' },
    uploadSub:   { fontSize: '12px', color: '#9ca3af' },
    uploadBtnRow:{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' },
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
    replaceBtn: {
        padding: '5px 12px', background: '#eff6ff', border: '1px solid #bfdbfe',
        borderRadius: '6px', color: '#1d64c8', fontSize: '12px', fontWeight: 600,
        cursor: 'pointer', fontFamily: 'Inter, sans-serif',
    },
    previewWrap:    { border: '1px solid #e5e7eb', borderRadius: '10px', overflow: 'hidden', margin: '0 0 16px' },
    previewImg:     { width: '100%', maxHeight: '280px', objectFit: 'cover', display: 'block' },
    previewActions: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: '#f9fafb' },
    previewLabel:   { fontSize: '13px', fontWeight: 500, color: '#374151' },
    removeBtn: {
        padding: '5px 12px', background: '#fef2f2', border: '1px solid #fecaca',
        borderRadius: '6px', color: '#dc2626', fontSize: '12px', fontWeight: 600,
        cursor: 'pointer', fontFamily: 'Inter, sans-serif',
    },

    // Summary
    summaryBox: {
        background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px',
        padding: '16px', marginTop: '20px',
    },
    summaryTitle: { fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '12px' },
    summaryGrid:  { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px' },
    summaryItem:  { display: 'flex', flexDirection: 'column', gap: '2px' },
    summaryLabel: { fontSize: '10.5px', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' },
    summaryValue: { fontSize: '13px', color: '#111827', fontWeight: 500 },

    // Nav buttons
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
        display: 'inline-flex', alignItems: 'center', gap: '8px',
    },
    spinner: {
        display: 'inline-block', width: '13px', height: '13px',
        border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff',
        borderRadius: '50%', animation: 'spin 0.7s linear infinite', flexShrink: 0,
    },
};