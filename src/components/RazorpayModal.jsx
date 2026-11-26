
import React, { useState } from "react";
import { formatINR, paymentPricing } from "../payment-pricing.js";
import {
  supabaseUrl,
  supabasePublishableKey,
  supabaseCheckTable,
} from "../supabase-config.js";

const PAYMENT_API_URL = "https://valoria-payment-worker.shanupriya0311.workers.dev";

export default function RazorpayModal({
  student,
  onClose,
  onPaymentSuccess,
}) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");

  async function handleRazorpayPayment() {
    if (isProcessing) return;

    if (!PAYMENT_API_URL) {
      setError("Payment service is not configured.");
      return;
    }

    if (!supabaseUrl || !supabasePublishableKey) {
      setError("Supabase configuration is missing.");
      return;
    }

    const email = student?.email || student?.Email;

    if (!email) {
      setError("Student email is missing. Please sign in again.");
      return;
    }

    setIsProcessing(true);
    setError("");

    try {
      // 1. Fetch the actual student record from Supabase.
     const params = new URLSearchParams({
  select: "Firstname,Lastname,email,Phone,Course",
  email: `eq.${email}`,
  limit: "1",
});

      const supabaseResponse = await fetch(
        `${supabaseUrl.replace(/\/+$/, "")}/rest/v1/${encodeURIComponent(
          supabaseCheckTable
        )}?${params.toString()}`,
        {
          method: "GET",
          headers: {
            apikey: supabasePublishableKey,
            Authorization: `Bearer ${supabasePublishableKey}`,
            Accept: "application/json",
          },
        }
      );

      if (!supabaseResponse.ok) {
        const details = await supabaseResponse.text();
        throw new Error(
          `Unable to fetch student details from Supabase: ${details}`
        );
      }

      const students = await supabaseResponse.json();
      const dbStudent = students?.[0];

      if (!dbStudent) {
        throw new Error(
          "No student record found in Supabase for this email address."
        );
      }

      // 2. Extract details from the database.
      const firstName = dbStudent.Firstname || "";
      const lastName = dbStudent.Lastname || "";

      const studentName =
        `${firstName} ${lastName}`.trim();

      const studentEmail = dbStudent.email;
      const studentPhone = dbStudent.Phone || "";
      const studentCourse = dbStudent.Course || "SDE";

      if (!studentName || !studentEmail) {
        throw new Error(
          "Student name or email is missing in the Supabase record."
        );
      }

      console.log("Student record retrieved from Supabase:", {
  
        name: studentName,
        email: studentEmail,
        course: studentCourse,
        phoneAvailable: Boolean(studentPhone),
      });

      // 3. Send database details to Cloudflare Worker.
      const paymentResponse = await fetch(
        `${PAYMENT_API_URL.replace(/\/+$/, "")}/api/create-payment-link`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            student: {
              id: dbStudent.id,
              name: studentName,
              email: studentEmail,
              phone: studentPhone,
              course: studentCourse,
            },
          }),
        }
      );

      const result = await paymentResponse.json();

      if (!paymentResponse.ok || !result.short_url) {
        throw new Error(
          result.error || "Unable to create Razorpay payment link."
        );
      }

      // 4. Redirect to Razorpay hosted checkout.
      window.location.assign(result.short_url);

    } catch (err) {
      console.error("Razorpay payment error:", err);
      setError(
        err.message || "Unable to connect to the payment service."
      );
      setIsProcessing(false);
    }
  }

  return (
    <div
      className="modal-overlay"
      onClick={isProcessing ? undefined : onClose}
    >
      <div
        className="razorpay-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="razorpay-header">
          <div className="rzp-brand-row">
            <div className="rzp-brand-badge">
              <span className="rzp-shield-icon">⚡</span>
              <span className="rzp-name">Razorpay</span>
              <span className="rzp-secured">SECURE CHECKOUT</span>
            </div>

            <button
              type="button"
              className="rzp-close-btn"
              onClick={onClose}
              disabled={isProcessing}
              title="Close payment window"
            >
              ✕
            </button>
          </div>

          <div className="rzp-merchant-info">
            <div className="rzp-merchant-logo">V</div>

            <div className="rzp-merchant-details">
              <h4>Valoria Technology Institute</h4>
              <p>
                Workforce L&D Charges •{" "}
                {student?.course || student?.Course || "SDE"} Track
              </p>
            </div>

            <div className="rzp-amount-badge">
              <span className="amount-currency">₹</span>
              <span className="amount-val">
                {formatINR(paymentPricing.totalAmount)
                  .replace("₹", "")
                  .trim()}
              </span>
            </div>
          </div>
        </div>

        <div className="razorpay-body">
          <div className="rzp-method-content">
            <h3>Complete your payment securely</h3>

            <p className="input-hint">
              Your student details will be retrieved from our database.
              You will then be redirected to Razorpay's secure checkout.
            </p>

            <div className="upi-apps-row">
              <span className="app-badge">UPI</span>
              <span className="app-badge">Cards</span>
              <span className="app-badge">NetBanking</span>
              <span className="app-badge">Wallets</span>
            </div>

            <div className="rzp-security-note">
              <span>
                Payment details are entered only on Razorpay's secure checkout.
              </span>
            </div>

            {error && (
              <p className="form-message is-error" role="alert">
                {error}
              </p>
            )}
          </div>

          <div className="rzp-footer-action">
            <button
              type="button"
              className="btn-razorpay-pay"
              disabled={isProcessing}
              onClick={handleRazorpayPayment}
            >
              {isProcessing ? (
                <span className="spinner-text">
                  <span className="rzp-spinner" />
                  Fetching details and connecting...
                </span>
              ) : (
                <span>
                  Pay {formatINR(paymentPricing.totalAmount)} via Razorpay
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
