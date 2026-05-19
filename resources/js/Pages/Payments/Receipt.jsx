import { useEffect } from "react";
import { Head, Link } from "@inertiajs/react";

const formatMoney = (v) =>
    `₱${parseFloat(v || 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

const formatDate = (d) => {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("en-PH", {
        month: "long", day: "numeric", year: "numeric",
    });
};

/**
 * Payments/Receipt
 *
 * Props (passed from PaymentController@receipt):
 *   payment        – Payment model with eticket.violation.violationType + receivedBy loaded
 *   receipt_number – e.g. "RCP-2025-000042"
 */
export default function Receipt({ payment, receipt_number }) {
    const eticket   = payment.eticket;
    const violation = eticket?.violation;
    const receiver  = payment.received_by;

    const fine = parseFloat(eticket?.fine_amount || 0);
    const paid = parseFloat(payment.amount_paid  || 0);
    const diff = paid - fine;

    // Auto-trigger print dialog when the page loads (only in browser, not during SSR)
    useEffect(() => {
        const t = setTimeout(() => window.print(), 400);
        return () => clearTimeout(t);
    }, []);

    return (
        <>
            <Head title={`Receipt ${receipt_number}`} />

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600&family=Source+Serif+4:ital,wght@0,300;0,400;0,600;0,700;1,400&display=swap');

                *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

                :root {
                    --ink:      #1a1a2e;
                    --muted:    #6b7280;
                    --border:   #d1d5db;
                    --green:    #166534;
                    --green-bg: #f0fdf4;
                    --accent:   #1d4ed8;
                    --page-bg:  #f4f4f0;
                }

                body {
                    background: var(--page-bg);
                    font-family: 'Source Serif 4', Georgia, serif;
                    color: var(--ink);
                }

                /* ── Screen wrapper ── */
                .screen-wrapper {
                    min-height: 100vh;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    padding: 32px 16px 48px;
                }

                /* ── Top bar (hidden on print) ── */
                .top-bar {
                    width: 100%;
                    max-width: 480px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 20px;
                    font-family: 'IBM Plex Mono', monospace;
                    font-size: 12px;
                    color: var(--muted);
                }

                .top-bar a {
                    color: var(--accent);
                    text-decoration: none;
                    font-weight: 600;
                }

                .btn-print {
                    padding: 8px 18px;
                    background: var(--ink);
                    color: #fff;
                    border: none;
                    border-radius: 6px;
                    font-family: 'IBM Plex Mono', monospace;
                    font-size: 12px;
                    font-weight: 600;
                    cursor: pointer;
                    letter-spacing: .04em;
                }

                /* ── Receipt card ── */
                .receipt {
                    width: 100%;
                    max-width: 480px;
                    background: #fff;
                    border: 1px solid var(--border);
                    border-radius: 4px;
                    overflow: hidden;
                    box-shadow: 0 2px 24px rgba(0,0,0,0.08);
                }

                /* Letterhead strip */
                .letterhead {
                    background: var(--ink);
                    padding: 24px 28px 20px;
                    color: #fff;
                    text-align: center;
                    position: relative;
                }

                .letterhead::after {
                    content: '';
                    display: block;
                    width: 40px;
                    height: 3px;
                    background: #fbbf24;
                    margin: 12px auto 0;
                    border-radius: 2px;
                }

                .lh-sub {
                    font-size: 9px;
                    letter-spacing: .18em;
                    text-transform: uppercase;
                    color: rgba(255,255,255,0.55);
                    font-family: 'IBM Plex Mono', monospace;
                    line-height: 1.8;
                }

                .lh-title {
                    font-size: 22px;
                    font-weight: 700;
                    margin-top: 6px;
                    letter-spacing: -.02em;
                }

                .lh-subtitle {
                    font-size: 11px;
                    color: rgba(255,255,255,0.5);
                    font-family: 'IBM Plex Mono', monospace;
                    letter-spacing: .06em;
                    margin-top: 3px;
                }

                /* Amount hero */
                .amount-hero {
                    text-align: center;
                    padding: 22px 28px;
                    border-bottom: 1px dashed var(--border);
                    background: var(--green-bg);
                }

                .amount-label {
                    font-size: 10px;
                    letter-spacing: .14em;
                    text-transform: uppercase;
                    color: var(--muted);
                    font-family: 'IBM Plex Mono', monospace;
                    margin-bottom: 4px;
                }

                .amount-value {
                    font-size: 40px;
                    font-weight: 700;
                    color: var(--green);
                    letter-spacing: -.02em;
                    line-height: 1;
                }

                /* Sections */
                .section {
                    padding: 16px 28px;
                    border-bottom: 1px dashed var(--border);
                }

                .section-title {
                    font-size: 9px;
                    letter-spacing: .16em;
                    text-transform: uppercase;
                    color: var(--muted);
                    font-family: 'IBM Plex Mono', monospace;
                    margin-bottom: 10px;
                    font-weight: 600;
                }

                .row {
                    display: flex;
                    justify-content: space-between;
                    align-items: baseline;
                    padding: 4px 0;
                    font-size: 13px;
                    gap: 12px;
                }

                .row-label {
                    color: var(--muted);
                    white-space: nowrap;
                    flex-shrink: 0;
                }

                .row-value {
                    font-weight: 600;
                    text-align: right;
                    word-break: break-word;
                }

                .mono { font-family: 'IBM Plex Mono', monospace; font-size: 12px; }

                /* Balance row */
                .balance-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-top: 8px;
                    padding: 8px 12px;
                    border-radius: 4px;
                    font-size: 13px;
                    font-weight: 700;
                }

                .balance-settled  { background: #f0fdf4; color: var(--green); }
                .balance-over     { background: #fefce8; color: #a16207; }
                .balance-under    { background: #fef2f2; color: #dc2626; }

                /* PAID stamp */
                .stamp-row {
                    text-align: center;
                    padding: 18px 28px;
                    border-bottom: 1px dashed var(--border);
                }

                .paid-stamp {
                    display: inline-block;
                    border: 2.5px solid var(--green);
                    color: var(--green);
                    font-size: 18px;
                    font-weight: 700;
                    letter-spacing: .28em;
                    padding: 5px 22px;
                    border-radius: 3px;
                    font-family: 'IBM Plex Mono', monospace;
                    transform: rotate(-2deg);
                    opacity: .85;
                }

                /* Footer */
                .footer {
                    padding: 16px 28px 20px;
                    text-align: center;
                }

                .footer p {
                    font-size: 10.5px;
                    color: var(--muted);
                    line-height: 1.8;
                    font-style: italic;
                }

                .receipt-no-badge {
                    display: inline-block;
                    margin-top: 10px;
                    font-family: 'IBM Plex Mono', monospace;
                    font-size: 10px;
                    letter-spacing: .08em;
                    color: var(--muted);
                    border: 1px solid var(--border);
                    border-radius: 3px;
                    padding: 3px 10px;
                }

                /* ── Print styles ── */
                @media print {
                    :root { --page-bg: #fff; }

                    body { background: #fff; }

                    .screen-wrapper {
                        padding: 0;
                        display: block;
                    }

                    .top-bar { display: none !important; }

                    .receipt {
                        max-width: 100%;
                        border: none;
                        box-shadow: none;
                        border-radius: 0;
                    }

                    @page {
                        margin: 12mm;
                        size: A5 portrait;
                    }
                }
            `}</style>

            <div className="screen-wrapper">

                {/* Top bar — hidden on print */}
                <div className="top-bar">
                    <Link href={route("payments.show", payment.id)}>← Back to Payment</Link>
                    <button className="btn-print" onClick={() => window.print()}>
                        🖨 Print
                    </button>
                </div>

                {/* ── Receipt ── */}
                <div className="receipt">

                    {/* Letterhead */}
                    <div className="letterhead">
                        <div className="lh-sub">
                            Republic of the Philippines<br />
                            PNP–LGU Traffic Enforcement System
                        </div>
                        <div className="lh-title">Official Receipt</div>
                        <div className="lh-subtitle">Payment Confirmation</div>
                    </div>

                    {/* Amount hero */}
                    <div className="amount-hero">
                        <div className="amount-label">Total Amount Paid</div>
                        <div className="amount-value">{formatMoney(payment.amount_paid)}</div>
                    </div>

                    {/* Payment details */}
                    <div className="section">
                        <div className="section-title">Payment Details</div>

                        <div className="row">
                            <span className="row-label">Receipt No.</span>
                            <span className="row-value mono">{receipt_number}</span>
                        </div>
                        <div className="row">
                            <span className="row-label">OR / Reference No.</span>
                            <span className="row-value mono">{payment.reference_number || "—"}</span>
                        </div>
                        <div className="row">
                            <span className="row-label">Payment Date</span>
                            <span className="row-value">{formatDate(payment.payment_date)}</span>
                        </div>
                        <div className="row">
                            <span className="row-label">Method</span>
                            <span className="row-value">Cash (Walk-in)</span>
                        </div>
                        {receiver && (
                            <div className="row">
                                <span className="row-label">Received By</span>
                                <span className="row-value">{receiver.first_name} {receiver.last_name}</span>
                            </div>
                        )}
                    </div>

                    {/* Ticket / violation details */}
                    <div className="section">
                        <div className="section-title">Ticket &amp; Violation</div>

                        <div className="row">
                            <span className="row-label">Ticket No.</span>
                            <span className="row-value mono">{eticket?.ticket_number || "—"}</span>
                        </div>
                        <div className="row">
                            <span className="row-label">Violator</span>
                            <span className="row-value">{eticket?.violator_name || "—"}</span>
                        </div>
                        <div className="row">
                            <span className="row-label">Violation</span>
                            <span className="row-value">{violation?.violation_type?.name || "—"}</span>
                        </div>
                        <div className="row">
                            <span className="row-label">Offense Date</span>
                            <span className="row-value">{formatDate(violation?.violation_date)}</span>
                        </div>
                        {violation?.vehicle_plate && (
                            <div className="row">
                                <span className="row-label">Plate No.</span>
                                <span className="row-value mono">{violation.vehicle_plate}</span>
                            </div>
                        )}
                        {violation?.vehicle_type && (
                            <div className="row">
                                <span className="row-label">Vehicle Type</span>
                                <span className="row-value">{violation.vehicle_type}</span>
                            </div>
                        )}
                    </div>

                    {/* Fine breakdown */}
                    <div className="section">
                        <div className="section-title">Fine Breakdown</div>

                        <div className="row">
                            <span className="row-label">Original Fine</span>
                            <span className="row-value">{formatMoney(eticket?.fine_amount)}</span>
                        </div>
                        <div className="row">
                            <span className="row-label">Amount Paid</span>
                            <span className="row-value" style={{ color: "var(--green)" }}>{formatMoney(payment.amount_paid)}</span>
                        </div>

                        <div className={`balance-row ${diff > 0 ? "balance-over" : diff === 0 ? "balance-settled" : "balance-under"}`}>
                            <span>{diff > 0 ? "Overpayment" : diff === 0 ? "Fully Settled" : "Remaining Balance"}</span>
                            <span>{diff > 0 ? formatMoney(diff) : diff === 0 ? "✓ Settled" : formatMoney(Math.abs(diff))}</span>
                        </div>
                    </div>

                    {/* PAID stamp */}
                    <div className="stamp-row">
                        <div className="paid-stamp">PAID</div>
                    </div>

                    {/* Footer */}
                    <div className="footer">
                        <p>
                            This is an official receipt issued by the<br />
                            PNP–LGU Traffic Enforcement System.<br />
                            Please keep this receipt for your records.
                        </p>
                        <div className="receipt-no-badge">{receipt_number}</div>
                    </div>

                </div>
            </div>
        </>
    );
}