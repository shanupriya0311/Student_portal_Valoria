import React from "react";
import { formatINR, paymentPricing } from "../payment-pricing.js";

export default function PaymentView({ student, onOpenRazorpayModal }) {
  const isPaid = (student?.paymentStatus || "Pending").toLowerCase() === "completed";

  return (
    <div className="view-container payment-view">
      <header className="view-header">
        <div className="header-title-row">
          <div>
            <h1 className="view-title">Workforce Learning & Development (L&D) Charges</h1>
            <p className="view-subtitle">
              Review your Workforce Learning & Development (L&D) Charges breakdown, sponsorship grants, and complete your seat reservation via Razorpay.
            </p>
          </div>

        </div>
      </header>

      {/* Payment Status Notification Banner */}
      <section className={`payment-banner ${isPaid ? "banner-paid" : "banner-pending"}`}>
        <div className="banner-text">
          <h3>
            {student?.course || "Registered Course"}
          </h3>
        </div>
        {isPaid && (
          <div className="banner-btn-wrap">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => alert("Downloading official GST tax invoice PDF...")}
            >
              Download GST Invoice
            </button>
          </div>
        )}
      </section>

      {/* Main Two Column Layout */}
      <div className="payment-grid-layout">
        {/* Left Column: L&D Charges Tax Invoice Breakdown */}
        <section className="payment-invoice-card">
          <div className="invoice-header">
            <div>
              <h3>Workforce L&D Charges & Tax Invoice</h3>
              <p className="invoice-sub">Invoice Reference: VAL-INV-2026-9042</p>
            </div>
            <span className="phase-pill">Academic 2026</span>
          </div>

          <div className="invoice-table">
            <div className="invoice-row">
              <div className="row-desc">
                <strong>Base L&D Program</strong>
                <span>Registered course: {student?.course || "SDE"}</span>
              </div>
              <div className="row-amount font-mono">{formatINR(paymentPricing.baseAmount)}</div>
            </div>

            <div className="invoice-row row-discount">
              <div className="row-desc">
                <strong>Early Merit Grant</strong>
                <span>Applied via Academic Application Assessment</span>
              </div>
              <div className="row-amount font-mono">- {formatINR(paymentPricing.earlyMeritGrant)}</div>
            </div>

            <div className="invoice-row row-discount">
              <div className="row-desc">
                <strong>Additional Merit Concession</strong>
                <span>Applied to reach the requested GST-inclusive total</span>
              </div>
              <div className="row-amount font-mono">- {formatINR(paymentPricing.additionalConcession)}</div>
            </div>

            <div className="invoice-row">
              <div className="row-desc">
                <strong>Net Workforce L&D Charges</strong>
                <span>Taxable base</span>
              </div>
              <div className="row-amount font-mono">{formatINR(paymentPricing.taxableAmount)}</div>
            </div>

            <div className="invoice-row">
              <div className="row-desc">
                <strong>GST ({paymentPricing.gstRate}%)</strong>
                <span>CGST (9%) + SGST (9%)</span>
              </div>
              <div className="row-amount font-mono">{formatINR(paymentPricing.gstAmount)}</div>
            </div>

            <div className="invoice-total-row">
              <div className="total-label">
                <strong>Total Amount Payable</strong>
                <span>Inclusive of all statutory taxes</span>
              </div>
              <div className="total-amount font-mono">{formatINR(paymentPricing.totalAmount)}</div>
            </div>
          </div>

          <div className="invoice-footer-meta">
            <div className="meta-item">
              <span className="meta-key">Payment Recipient:</span>
              <span className="meta-val">Valoria Technologies Pvt. Ltd.</span>
            </div>
            <div className="meta-item">
              <span className="meta-key">Student Name:</span>
              <span className="meta-val">{student?.fullname || "Student Name"}</span>
            </div>
            <div className="meta-item">
              <span className="meta-key">Registered Email:</span>
              <span className="meta-val font-mono">{student?.email}</span>
            </div>
          </div>
        </section>

        {/* Right Column: Razorpay Gateway Configuration & Security */}
        <section className="razorpay-info-card">
          <div className="rzp-card-header">
            <div>
              <h3>Razorpay Payment Integration</h3>
              <p>Direct Gateway & Webhook Infrastructure</p>
            </div>
          </div>

          <p className="rzp-explanation">
            Workforce Learning & Development (L&D) Charges are securely processed via <strong>Razorpay</strong> with automatic reconciliation against your application record.
          </p>

          <div className="rzp-features-list">
            <div className="feature-item">
              <span className="feat-check">✓</span>
              <div>
                <strong>Supported Payment Instruments</strong>
                <p>Instant UPI (GPay, PhonePe, Paytm), Credit & Debit cards, NetBanking (50+ banks), and No-Cost EMI.</p>
              </div>
            </div>

            <div className="feature-item">
              <span className="feat-check">✓</span>
              <div>
                <strong>Instant Reconciliation</strong>
                <p>Upon payment completion, your profile is marked as verified and your onboarding is confirmed.</p>
              </div>
            </div>

            <div className="feature-item">
              <span className="feat-check">✓</span>
              <div>
                <strong>Bank-Grade Encryption</strong>
                <p>PCI-DSS Level 1 compliant gateway with 256-bit TLS encryption.</p>
              </div>
            </div>
          </div>

          <div className="rzp-action-box">
            <button
              type="button"
              className="btn btn-razorpay-large"
              onClick={onOpenRazorpayModal}
            >
              <span>{isPaid ? "View Razorpay Confirmation" : "Launch Razorpay Checkout"}</span>
              <span className="rzp-btn-tag">{formatINR(paymentPricing.totalAmount)}</span>
            </button>
            <p className="rzp-disclaimer">
              Transactions processed in INR. No platform convenience charges.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
