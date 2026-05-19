import { useState, useEffect, useRef } from "react";
import { Head, Link, useForm, router } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";

const formatMoney = (v) =>
    `₱${parseFloat(v || 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

const formatDate = (d) => {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("en-PH", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
};

const STATUS_COLORS = {
    issued:    { color: "#1d4ed8", bg: "#eff6ff" },
    delivered: { color: "#7c3aed", bg: "#f5f3ff" },
    overdue:   { color: "#dc2626", bg: "#fef2f2" },
    disputed:  { color: "#d97706", bg: "#fffbeb" },
    dismissed: { color: "#6b7280", bg: "#f9fafb" },
};

export default function PaymentsCreate({ eticket: preloadedEticket, receipt: initialReceipt }) {
    const [search, setSearch]               = useState(preloadedEticket?.ticket_number || "");
    const [results, setResults]             = useState([]);
    const [searching, setSearching]         = useState(false);
    const [dropdownOpen, setDropdownOpen]   = useState(false);
    const [selectedEticket, setSelectedEticket] = useState(preloadedEticket || null);
    const [receiptData, setReceiptData]     = useState(initialReceipt || null);
    const dropdownRef  = useRef(null);
    const searchTimer  = useRef(null);

    const { data, setData, post, processing, errors } = useForm({
        eticket_id:       preloadedEticket?.id || "",
        amount_paid:      preloadedEticket?.fine_amount || "",
        payment_method:   "cash",
        payment_date:     new Date().toISOString().split("T")[0],
        reference_number: "",
        notes:            "",
    });

    const eticket      = selectedEticket;
    const fineAmount   = parseFloat(eticket?.fine_amount || 0);
    const amountPaying = parseFloat(data.amount_paid || 0);
    const isOverpaying = eticket && amountPaying > fineAmount;
    const isFullyPaid  = eticket && amountPaying >= fineAmount;
    const remaining    = Math.max(0, fineAmount - amountPaying);

    // Close dropdown on outside click
    useEffect(() => {
        const handler = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target))
                setDropdownOpen(false);
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    // Sync receipt prop when Inertia re-renders after POST
    useEffect(() => {
        if (initialReceipt) {
            setReceiptData(initialReceipt);
        }
    }, [initialReceipt]);

    // Debounced search
    useEffect(() => {
        if (selectedEticket) return;
        if (search.length < 2) { setResults([]); setDropdownOpen(false); return; }
        clearTimeout(searchTimer.current);
        searchTimer.current = setTimeout(() => {
            setSearching(true);
            fetch(`/etickets/search?q=${encodeURIComponent(search)}`)
                .then((r) => r.json())
                .then((d) => { setResults(d); setDropdownOpen(true); setSearching(false); })
                .catch(() => setSearching(false));
        }, 300);
    }, [search, selectedEticket]);

    const selectEticket = (et) => {
        setSelectedEticket(et);
        setSearch(et.ticket_number);
        setDropdownOpen(false);
        setData((prev) => ({ ...prev, eticket_id: et.id, amount_paid: et.fine_amount }));
    };

    const clearSelection = () => {
        setSelectedEticket(null);
        setSearch("");
        setResults([]);
        setData((prev) => ({ ...prev, eticket_id: "", amount_paid: "" }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route("payments.store"));
    };

    const inputStyle = (hasError) => ({
        width: "100%", padding: "10px 14px",
        border: `1.5px solid ${hasError ? "#dc2626" : "#d1d5db"}`,
        borderRadius: 8, fontSize: 14, color: "#111827",
        background: "#fff", outline: "none",
        fontFamily: "Inter, sans-serif", transition: "all 0.15s ease",
        boxSizing: "border-box",
    });

    const labelStyle = {
        display: "block", fontSize: 12, fontWeight: 600,
        color: "#374151", marginBottom: 6,
        textTransform: "uppercase", letterSpacing: ".5px",
    };

    return (
        <AuthenticatedLayout title="Record Payment">
            <Head title="Record Payment" />

            <div style={{ fontFamily: "Inter, sans-serif" }}>

                {/* ── Header ── */}
                <div style={{
                    display: "flex", alignItems: "flex-start",
                    justifyContent: "space-between", marginBottom: 24,
                    flexWrap: "wrap", gap: 12,
                }}>
                    <div>
                        <h1 style={{ fontSize: 24, fontWeight: 700, color: "#111827", margin: 0 }}>
                            Record Payment
                        </h1>
                        <p style={{ fontSize: 14, color: "#6b7280", margin: "4px 0 0" }}>
                            Record a cash payment for an issued e-ticket
                        </p>
                    </div>
                    <Link href={route("payments.index")} style={{
                        padding: "8px 16px", borderRadius: 8,
                        border: "1px solid #e5e7eb", background: "#fff",
                        color: "#374151", fontSize: 13, fontWeight: 500,
                        textDecoration: "none", display: "inline-flex", alignItems: "center",
                    }}>
                        ← Back to Payments
                    </Link>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20, alignItems: "start" }}>

                    {/* ── Left: Form ── */}
                    <form onSubmit={handleSubmit}>
                        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

                            {/* ── E-Ticket Lookup ── */}
                            <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: "20px" }}>
                                <div style={{ fontSize: 14, fontWeight: 700, color: "#111827", marginBottom: 16, paddingBottom: 12, borderBottom: "1px solid #f1f5f9" }}>
                                    🎫 E-Ticket Lookup
                                </div>

                                <div style={{ marginBottom: selectedEticket ? 16 : 0 }}>
                                    <label style={labelStyle}>Search by Ticket No. or Violator Name</label>
                                    <div style={{ position: "relative" }} ref={dropdownRef}>
                                        <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2"
                                                style={{ position: "absolute", left: 12, pointerEvents: "none", flexShrink: 0 }}>
                                                <circle cx="11" cy="11" r="8" />
                                                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                            </svg>
                                            <input
                                                type="text"
                                                placeholder="e.g. TKT-2026-000001 or Juan dela Cruz…"
                                                value={search}
                                                onChange={(e) => {
                                                    if (selectedEticket) clearSelection();
                                                    setSearch(e.target.value);
                                                }}
                                                style={{
                                                    ...inputStyle(!!errors.eticket_id),
                                                    paddingLeft: 36,
                                                    paddingRight: selectedEticket || searching ? 36 : 14,
                                                }}
                                                autoComplete="off"
                                            />
                                            {searching && (
                                                <span style={{
                                                    position: "absolute", right: 12, width: 14, height: 14,
                                                    border: "2px solid #e5e7eb", borderTopColor: "#2e7ed6",
                                                    borderRadius: "50%", animation: "spin 0.6s linear infinite",
                                                    display: "inline-block",
                                                }} />
                                            )}
                                            {selectedEticket && !searching && (
                                                <button type="button" onClick={clearSelection} style={{
                                                    position: "absolute", right: 10, background: "none",
                                                    border: "none", color: "#9ca3af", cursor: "pointer",
                                                    padding: 2, display: "flex", alignItems: "center",
                                                }}>
                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                        <line x1="18" y1="6" x2="6" y2="18" />
                                                        <line x1="6" y1="6" x2="18" y2="18" />
                                                    </svg>
                                                </button>
                                            )}
                                        </div>

                                        {/* Dropdown */}
                                        {dropdownOpen && (
                                            <div style={{
                                                position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0,
                                                background: "#fff", border: "1px solid #e5e7eb", borderRadius: 10,
                                                boxShadow: "0 8px 24px rgba(0,0,0,0.1)", zIndex: 200, maxHeight: 300, overflowY: "auto",
                                            }}>
                                                {results.length === 0 ? (
                                                    <div style={{ padding: 16, textAlign: "center", fontSize: 13, color: "#9ca3af" }}>
                                                        No unpaid e-tickets found for "{search}"
                                                    </div>
                                                ) : results.map((et, i) => {
                                                    const sc = STATUS_COLORS[et.status] || STATUS_COLORS.dismissed;
                                                    return (
                                                        <button key={et.id} type="button" onClick={() => selectEticket(et)}
                                                            style={{
                                                                display: "flex", justifyContent: "space-between",
                                                                alignItems: "flex-start", width: "100%",
                                                                padding: "12px 14px", background: "#fff", border: "none",
                                                                borderBottom: i < results.length - 1 ? "1px solid #f3f4f6" : "none",
                                                                cursor: "pointer", textAlign: "left",
                                                                fontFamily: "Inter, sans-serif", gap: 12, transition: "background 0.1s ease",
                                                            }}
                                                            onMouseEnter={(e) => (e.currentTarget.style.background = "#f9fafb")}
                                                            onMouseLeave={(e) => (e.currentTarget.style.background = "#fff")}
                                                        >
                                                            <div style={{ flex: 1 }}>
                                                                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                                                                    <span style={{ fontSize: 13, fontWeight: 700, color: "#111827", fontFamily: "monospace" }}>
                                                                        {et.ticket_number}
                                                                    </span>
                                                                    <span style={{
                                                                        padding: "2px 8px", borderRadius: 20, fontSize: 11,
                                                                        fontWeight: 600, textTransform: "capitalize",
                                                                        background: sc.bg, color: sc.color,
                                                                    }}>
                                                                        {et.status}
                                                                    </span>
                                                                </div>
                                                                <div style={{ fontSize: 13, fontWeight: 500, color: "#374151" }}>{et.violator_name}</div>
                                                                {et.violator_phone && (
                                                                    <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 2 }}>{et.violator_phone}</div>
                                                                )}
                                                            </div>
                                                            <div style={{ textAlign: "right", flexShrink: 0 }}>
                                                                <div style={{ fontSize: 13, fontWeight: 700, color: "#15803d" }}>{formatMoney(et.fine_amount)}</div>
                                                                <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 3 }}>Due: {formatDate(et.due_date)}</div>
                                                            </div>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                    {errors.eticket_id && (
                                        <p style={{ fontSize: 11.5, color: "#dc2626", marginTop: 4 }}>{errors.eticket_id}</p>
                                    )}
                                    {!selectedEticket && (
                                        <p style={{ fontSize: 11.5, color: "#9ca3af", marginTop: 6 }}>
                                            Type at least 2 characters to search unpaid e-tickets
                                        </p>
                                    )}
                                </div>

                                {/* Selected eticket detail panel */}
                                {selectedEticket && (() => {
                                    const sc = STATUS_COLORS[selectedEticket.status] || STATUS_COLORS.dismissed;
                                    const isEticketOverdue = new Date(selectedEticket.due_date) < new Date();
                                    return (
                                        <div style={{ background: "#f0f9ff", border: "1px solid #bae6fd", borderRadius: 10, padding: "14px 16px" }}>
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                                                <div>
                                                    <div style={{ fontSize: 15, fontWeight: 700, color: "#111827", fontFamily: "monospace" }}>
                                                        {selectedEticket.ticket_number}
                                                    </div>
                                                    {selectedEticket.violation?.violation_type?.name && (
                                                        <div style={{ fontSize: 12, color: "#0369a1", marginTop: 2 }}>
                                                            {selectedEticket.violation.violation_type.name}
                                                        </div>
                                                    )}
                                                </div>
                                                <span style={{
                                                    padding: "3px 10px", borderRadius: 20, fontSize: 11,
                                                    fontWeight: 600, textTransform: "capitalize",
                                                    background: sc.bg, color: sc.color,
                                                }}>
                                                    {selectedEticket.status}
                                                </span>
                                            </div>
                                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "8px 16px" }}>
                                                {[
                                                    { label: "Violator",    value: selectedEticket.violator_name },
                                                    selectedEticket.violator_email && { label: "Email",   value: selectedEticket.violator_email },
                                                    selectedEticket.violator_phone && { label: "Phone",   value: selectedEticket.violator_phone },
                                                    selectedEticket.violation?.vehicle_plate && { label: "Plate No.", value: selectedEticket.violation.vehicle_plate, mono: true },
                                                    selectedEticket.violation?.vehicle_type  && { label: "Vehicle",   value: selectedEticket.violation.vehicle_type },
                                                    { label: "Due Date",    value: formatDate(selectedEticket.due_date), danger: isEticketOverdue },
                                                    { label: "Fine Amount", value: formatMoney(selectedEticket.fine_amount), green: true },
                                                ].filter(Boolean).map(({ label, value, mono, danger, green }) => (
                                                    <div key={label}>
                                                        <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".5px" }}>
                                                            {label}
                                                        </div>
                                                        <div style={{
                                                            fontSize: 13, fontWeight: 600, marginTop: 2,
                                                            color: danger ? "#dc2626" : green ? "#15803d" : "#111827",
                                                            fontFamily: mono ? "monospace" : "inherit",
                                                        }}>
                                                            {danger && "⚠ "}{value}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })()}
                            </div>

                            {/* ── Cash Only Notice ── */}
                            <div style={{
                                background: "#f0fdf4", border: "1px solid #bbf7d0",
                                borderRadius: 12, padding: "16px 20px",
                                display: "flex", alignItems: "center", gap: 14,
                            }}>
                                <div>
                                    <div style={{ fontSize: 14, fontWeight: 700, color: "#15803d" }}>Cash Payment Only</div>
                                    <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2, lineHeight: 1.5 }}>
                                        This office only accepts walk-in cash payments. Please ensure the exact amount is collected before recording.
                                    </div>
                                </div>
                            </div>

                            {/* ── Amount & Date ── */}
                            <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: "20px" }}>
                                <div style={{ fontSize: 14, fontWeight: 700, color: "#111827", marginBottom: 16, paddingBottom: 12, borderBottom: "1px solid #f1f5f9" }}>
                                    Payment Details
                                </div>
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                                    <div>
                                        <label style={labelStyle}>Amount Paid (₱)</label>
                                        <input
                                            type="number" min="0.01" step="0.01"
                                            value={data.amount_paid}
                                            onChange={(e) => setData("amount_paid", e.target.value)}
                                            placeholder="0.00"
                                            style={inputStyle(!!errors.amount_paid)}
                                            required
                                        />
                                        {errors.amount_paid && (
                                            <p style={{ fontSize: 11.5, color: "#dc2626", marginTop: 4 }}>{errors.amount_paid}</p>
                                        )}
                                        {isOverpaying && (
                                            <p style={{ fontSize: 11.5, color: "#d97706", marginTop: 4 }}>
                                                ⚠️ Amount exceeds fine ({formatMoney(fineAmount)})
                                            </p>
                                        )}
                                        {!isOverpaying && amountPaying > 0 && !isFullyPaid && (
                                            <p style={{ fontSize: 11.5, color: "#6b7280", marginTop: 4 }}>
                                                Partial payment — ticket stays unpaid
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Payment Date</label>
                                        <input
                                            type="date" value={data.payment_date}
                                            onChange={(e) => setData("payment_date", e.target.value)}
                                            style={inputStyle(!!errors.payment_date)}
                                            required
                                        />
                                        {errors.payment_date && (
                                            <p style={{ fontSize: 11.5, color: "#dc2626", marginTop: 4 }}>{errors.payment_date}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* ── Reference & Notes ── */}
                            <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: "20px" }}>
                                <div style={{ fontSize: 14, fontWeight: 700, color: "#111827", marginBottom: 16, paddingBottom: 12, borderBottom: "1px solid #f1f5f9" }}>
                                    Additional Info
                                </div>
                                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                                    <div>
                                        <label style={labelStyle}>
                                            Official Receipt Number{" "}
                                            <span style={{ fontWeight: 400, color: "#9ca3af", textTransform: "none" }}>(optional)</span>
                                        </label>
                                        <input
                                            type="text" value={data.reference_number}
                                            onChange={(e) => setData("reference_number", e.target.value)}
                                            placeholder="e.g. OR-2026-001234"
                                            style={inputStyle(false)}
                                        />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>
                                            Notes{" "}
                                            <span style={{ fontWeight: 400, color: "#9ca3af", textTransform: "none" }}>(optional)</span>
                                        </label>
                                        <textarea
                                            value={data.notes}
                                            onChange={(e) => setData("notes", e.target.value)}
                                            placeholder="Any additional notes about this payment..."
                                            rows={3}
                                            style={{ ...inputStyle(false), resize: "vertical", minHeight: 80 }}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* ── Submit Buttons ── */}
                            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", paddingBottom: 24 }}>
                                <Link href={route("payments.index")} style={{
                                    padding: "10px 20px", borderRadius: 8,
                                    border: "1px solid #e5e7eb", background: "#fff",
                                    color: "#374151", fontSize: 14, fontWeight: 600,
                                    textDecoration: "none", display: "inline-flex",
                                    alignItems: "center", fontFamily: "Inter, sans-serif",
                                }}>
                                    Cancel
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing || !data.eticket_id}
                                    style={{
                                        padding: "10px 24px", borderRadius: 8, border: "none",
                                        background: processing || !data.eticket_id ? "#93c5fd" : "#1d64c8",
                                        color: "#fff", fontSize: 14, fontWeight: 700,
                                        cursor: processing || !data.eticket_id ? "not-allowed" : "pointer",
                                        display: "inline-flex", alignItems: "center", gap: 8,
                                        fontFamily: "Inter, sans-serif", transition: "background 0.15s ease",
                                    }}
                                >
                                    {processing ? (
                                        <>
                                            <span style={{
                                                display: "inline-block", width: 13, height: 13,
                                                border: "2px solid rgba(255,255,255,0.3)",
                                                borderTopColor: "#fff", borderRadius: "50%",
                                                animation: "spin 0.7s linear infinite",
                                            }} />
                                            Saving...
                                        </>
                                    ) : "Record Payment"}
                                </button>
                            </div>
                        </div>
                    </form>

                    {/* ── Right: Summary Card ── */}
                    <div style={{ position: "sticky", top: 24 }}>
                        <div style={{
                            background: "#fff", border: "1px solid #e5e7eb",
                            borderRadius: 12, overflow: "hidden",
                            boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
                        }}>
                            <div style={{ background: "linear-gradient(135deg, #0a2d6e, #1554a0)", padding: "16px 20px" }}>
                                <div style={{ fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.6)", textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 4 }}>
                                    Payment Summary
                                </div>
                                <div style={{ fontSize: 28, fontWeight: 700, color: "#fff" }}>
                                    {amountPaying > 0 ? formatMoney(amountPaying) : "₱0.00"}
                                </div>
                            </div>

                            <div style={{ padding: "16px 20px" }}>
                                {[
                                    { label: "Method", value: "💵 Cash (Walk-in)" },
                                    { label: "Date",   value: data.payment_date ? formatDate(data.payment_date) : "—" },
                                    { label: "OR #",   value: data.reference_number || "Not provided" },
                                ].map(({ label, value }) => (
                                    <div key={label} style={{
                                        display: "flex", justifyContent: "space-between",
                                        alignItems: "center", padding: "9px 0", borderBottom: "1px solid #f1f5f9",
                                    }}>
                                        <span style={{ fontSize: 12, color: "#6b7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".5px" }}>{label}</span>
                                        <span style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>{value}</span>
                                    </div>
                                ))}

                                {eticket && (
                                    <div style={{ marginTop: 14 }}>
                                        <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 8 }}>
                                            Fine Breakdown
                                        </div>
                                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                                            <span style={{ fontSize: 13, color: "#6b7280" }}>Original Fine</span>
                                            <span style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>{formatMoney(fineAmount)}</span>
                                        </div>
                                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                                            <span style={{ fontSize: 13, color: "#6b7280" }}>Amount Paying</span>
                                            <span style={{ fontSize: 13, fontWeight: 600, color: "#15803d" }}>{formatMoney(amountPaying)}</span>
                                        </div>
                                        {amountPaying > 0 && (
                                            <div style={{
                                                display: "flex", justifyContent: "space-between", alignItems: "center",
                                                padding: "8px 12px", borderRadius: 8, marginTop: 6,
                                                background: isOverpaying ? "#fef3c7" : isFullyPaid ? "#f0fdf4" : "#f9fafb",
                                            }}>
                                                <span style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>
                                                    {isOverpaying ? "Overpayment" : isFullyPaid ? "✅ Fully Paid" : "Remaining"}
                                                </span>
                                                <span style={{ fontSize: 13, fontWeight: 700, color: isOverpaying ? "#d97706" : isFullyPaid ? "#15803d" : "#dc2626" }}>
                                                    {isOverpaying ? formatMoney(amountPaying - fineAmount) : formatMoney(remaining)}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                )}

                                <div style={{
                                    marginTop: 16, padding: "10px 12px", background: "#f8fafc",
                                    borderRadius: 8, border: "1px solid #e2e8f0",
                                    fontSize: 12, color: "#6b7280", lineHeight: 1.6,
                                }}>
                                    ℹ️ The e-ticket will be marked as <strong>Paid</strong> automatically when the amount paid meets or exceeds the fine amount.
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            {/* ── Receipt Modal ── */}
            {receiptData && (
                <div style={{
                    position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    zIndex: 1000, padding: "20px",
                }}>
                    <div id="payment-receipt" style={{
                        background: "#fff", borderRadius: 14, width: 380,
                        maxHeight: "90vh", overflowY: "auto",
                        padding: "28px 28px 24px", fontFamily: "Inter, sans-serif",
                        boxShadow: "0 24px 64px rgba(0,0,0,0.22)",
                    }}>
                        {/* Receipt Header */}
                        <div style={{ textAlign: "center", borderBottom: "1px dashed #e5e7eb", paddingBottom: 16, marginBottom: 16 }}>
                            <p style={{ fontSize: 10, color: "#6b7280", margin: "0 0 1px", textTransform: "uppercase", letterSpacing: ".1em" }}>
                                Republic of the Philippines
                            </p>
                            <p style={{ fontSize: 10, color: "#6b7280", margin: "0 0 10px", textTransform: "uppercase", letterSpacing: ".1em" }}>
                                Traffic Enforcement Unit
                            </p>
                            <h2 style={{ fontSize: 20, fontWeight: 700, color: "#111827", margin: "0 0 2px" }}>Official Receipt</h2>
                            <p style={{ fontSize: 12, color: "#6b7280", margin: 0 }}>Payment Confirmation</p>
                        </div>

                        {/* Amount */}
                        <div style={{ textAlign: "center", padding: "12px 0 16px", borderBottom: "1px dashed #e5e7eb", marginBottom: 16 }}>
                            <div style={{ fontSize: 11, color: "#6b7280", textTransform: "uppercase", letterSpacing: ".06em" }}>Amount Paid</div>
                            <div style={{ fontSize: 34, fontWeight: 700, color: "#15803d", marginTop: 4 }}>
                                {formatMoney(receiptData.amount_paid)}
                            </div>
                        </div>

                        {/* ── Payment info rows ── */}
                        {[
                            { label: "OR Number",     value: receiptData.or_number || "—", mono: true },
                            { label: "Payment Date",  value: formatDate(receiptData.payment_date) },
                            { label: "Method",        value: receiptData.payment_method },
                        ].map(({ label, value, mono }) => (
                            <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "5px 0", fontSize: 13 }}>
                                <span style={{ color: "#6b7280" }}>{label}</span>
                                <span style={{ fontWeight: 600, fontFamily: mono ? "monospace" : "inherit" }}>{value}</span>
                            </div>
                        ))}

                        <hr style={{ border: "none", borderTop: "1px dashed #e5e7eb", margin: "12px 0" }} />

                        {/* ── Ticket / violation info rows ── */}
                        {[
                            { label: "Ticket No.",     value: receiptData.ticket_number  || "—", mono: true },
                            { label: "Violator",       value: receiptData.violator_name  || "—" },
                            // Violation name now populated from eager-loaded violationType
                            { label: "Violation",      value: receiptData.violation_name || "—" },
                            // Offense date shown separately from payment date
                            { label: "Offense Date",   value: formatDate(receiptData.violation_date) },
                            { label: "Plate No.",      value: receiptData.vehicle_plate  || "—", mono: true },
                            { label: "Fine Amount",    value: formatMoney(receiptData.fine_amount) },
                        ].map(({ label, value, mono }) => (
                            <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "5px 0", fontSize: 13 }}>
                                <span style={{ color: "#6b7280" }}>{label}</span>
                                <span style={{ fontWeight: 600, fontFamily: mono ? "monospace" : "inherit", textAlign: "right", maxWidth: "60%" }}>{value}</span>
                            </div>
                        ))}

                        {/* Paid badge */}
                        <div style={{ textAlign: "center", marginTop: 16, paddingTop: 16, borderTop: "1px dashed #e5e7eb" }}>
                            <span style={{
                                background: "#f0fdf4", color: "#15803d", border: "1px solid #86efac",
                                borderRadius: 20, padding: "5px 22px", fontSize: 12, fontWeight: 700, letterSpacing: ".1em",
                            }}>
                                PAID
                            </span>
                        </div>

                        {/* Footer note */}
                        <p style={{ textAlign: "center", fontSize: 11, color: "#9ca3af", lineHeight: 1.7, margin: "12px 0 16px" }}>
                            This is an official receipt issued by the<br />
                            PNP–LGU Traffic Enforcement System.<br />
                            Keep this receipt for your records.
                        </p>

                        {/* Action buttons */}
                        <button onClick={() => window.print()} style={{
                            width: "100%", padding: "10px", borderRadius: 8,
                            background: "#1d64c8", border: "none", color: "#fff",
                            fontSize: 14, fontWeight: 700, cursor: "pointer",
                            marginBottom: 8, fontFamily: "Inter, sans-serif",
                        }}>
                            🖨️ Print Receipt
                        </button>
                        <button onClick={() => { setReceiptData(null); router.get(route("payments.index")); }} style={{
                            width: "100%", padding: "10px", borderRadius: 8,
                            background: "#fff", border: "1px solid #e5e7eb",
                            color: "#374151", fontSize: 14, fontWeight: 600,
                            cursor: "pointer", fontFamily: "Inter, sans-serif",
                        }}>
                            Done
                        </button>
                    </div>
                </div>
            )}

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
                input:focus, textarea:focus {
                    outline: none !important;
                    border-color: #2e7ed6 !important;
                    box-shadow: 0 0 0 3px rgba(46,126,214,0.12) !important;
                }
                @keyframes spin { to { transform: rotate(360deg); } }
                @media print {
                    body > * { display: none !important; }
                    #payment-receipt {
                        display: block !important;
                        position: static !important;
                        box-shadow: none !important;
                        width: 100% !important;
                        max-height: none !important;
                        overflow: visible !important;
                        border-radius: 0 !important;
                        padding: 20px !important;
                    }
                    #payment-receipt button { display: none !important; }
                }
            `}</style>
        </AuthenticatedLayout>
    );
}