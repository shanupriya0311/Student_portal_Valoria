
import React from "react";
import MyCasesSection from "./MyCasesSection.jsx";

export default function DashboardView({
  student,
  isDetailsConfirmed,
  internshipStarted = false,
  policyAcknowledged = false,
  verificationLoading = false,
  paymentLoading = false,
  cases = [],
  onOpenRaiseCase,
  onNavigate,
  onOpenPayment,
}) {
  function isPaidStatusForDashboard(status) {
    return ["paid", "completed", "captured"].includes(
      String(status || "").trim().toLowerCase()
    );
  }

  const isPaymentPaid = isPaidStatusForDashboard(student?.paymentStatus);
  const isPaymentPending = !isPaymentPaid;

  const canMakePayment =
    isDetailsConfirmed && !verificationLoading && !paymentLoading && isPaymentPending;

  // Current onboarding phase
  let currentPhaseLabel = "Phase 2: Details Verification";
  let primaryAction = null;

  if (verificationLoading) {
    currentPhaseLabel = "Checking Verification Status";
  } else if (!isDetailsConfirmed) {
    currentPhaseLabel = "Phase 2: Details Verification";
  } else if (paymentLoading) {
    currentPhaseLabel = "Checking Payment Status";
  } else if (isPaymentPending) {
    currentPhaseLabel = "Phase 3: L&D Charges";

    primaryAction = (
      <button
        type="button"
        className="btn btn-primary"
        onClick={onOpenPayment}
      >
        <span>Pay L&D Charges</span>
        <svg
          viewBox="0 0 24 24"
          width="15"
          height="15"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </button>
    );
  } else {
    currentPhaseLabel = "Phase 4: Onboarding Confirmed";

    primaryAction = (
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => onNavigate("program")}
      >
        <span>View Program Curriculum</span>
        <svg
          viewBox="0 0 24 24"
          width="15"
          height="15"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </button>
    );
  }

  const verificationStatus = verificationLoading
    ? "Checking..."
    : isDetailsConfirmed
      ? "Verified"
      : "Pending Check";

  const paymentStatus = paymentLoading
    ? "Checking..."
    : isPaymentPaid
      ? "Confirmed"
      : isDetailsConfirmed
        ? "Payment Required"
        : "Verification Required";

  return (
    <div className="view-container dashboard-view">

      {/* 1. Welcome Header */}
      <header className="view-header">
        <div className="header-title-row">
          <div>
            <h1 className="view-title">
              Welcome back,{" "}
              <span className="highlight-text">
                {student?.fullname || "Student"}
              </span>
            </h1>

            <p className="view-subtitle">
              Track the Progress of your Internship OnBoarding process.
            </p>
          </div>

          {primaryAction && (
            <div className="header-actions">{primaryAction}</div>
          )}
        </div>
      </header>

      {/* 2. Onboarding Roadmap */}
      <section
        className="content-card progress-card"
        aria-label="Onboarding Progress"
      >
        <div className="card-header-simple">
          <div>
            <h3 className="card-title">
              Admission Onboarding Roadmap
            </h3>

            <p className="card-desc">
              Follow these 5 steps to complete your Valoria admission lifecycle.
            </p>
          </div>

          <span className="phase-pill">{currentPhaseLabel}</span>
        </div>

        <div className="milestone-track">

          {/* Step 1: Application Form */}
          <div className="milestone-step step-done">
            <div className="milestone-node">
              <svg
                viewBox="0 0 24 24"
                width="13"
                height="13"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>

            <div className="milestone-info">
              <span className="step-title">1. Application Form</span>
              <span className="step-desc">Submitted</span>
            </div>
          </div>

          <div
            className={`milestone-connector ${
              isDetailsConfirmed && !verificationLoading
                ? "connector-done"
                : ""
            }`}
          />

          {/* Step 2: Details Verification */}
          <div
            className={`milestone-step ${
              verificationLoading
                ? "step-current"
                : isDetailsConfirmed
                  ? "step-done"
                  : "step-current"
            }`}
          >
            <div className="milestone-node">
              {isDetailsConfirmed && !verificationLoading ? (
                <svg
                  viewBox="0 0 24 24"
                  width="13"
                  height="13"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                <span className="node-number">2</span>
              )}
            </div>

            <div className="milestone-info">
              <span className="step-title">
                2. Details Verification
              </span>

              <span className="step-desc">
                {verificationLoading
                  ? "Checking status..."
                  : isDetailsConfirmed
                    ? "Verified"
                    : "Action Required"}
              </span>
            </div>
          </div>

          <div
            className={`milestone-connector ${
              isPaymentPaid
                ? "connector-done"
                : ""
            }`}
          />

          {/* Step 3: Workforce L&D Charges */}
          <div
            className={`milestone-step ${
              isPaymentPaid
                ? "step-done"
                : paymentLoading
                  ? "step-pending"
                  : isDetailsConfirmed
                    ? "step-current"
                    : "step-pending"
            }`}
          >
            <div className="milestone-node">
              {isPaymentPaid ? (
                <svg
                  viewBox="0 0 24 24"
                  width="13"
                  height="13"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                <span className="node-number">3</span>
              )}
            </div>

            <div className="milestone-info">
              <span className="step-title">
                3. Workforce L&D Charges
              </span>

              <span className="step-desc">
                {isPaymentPaid
                  ? "Completed"
                  : paymentLoading
                    ? "Checking payment..."
                    : isDetailsConfirmed
                      ? "Pending via Razorpay"
                      : "Awaiting verification"}
              </span>
            </div>
          </div>

          <div className="milestone-connector" />

          {/* Step 4: Policy & Code of Conduct */}
          <div
            className={`milestone-step ${
              policyAcknowledged ? "step-done" : "step-pending"
            }`}
          >
            <div className="milestone-node">
              {policyAcknowledged ? (
                <svg
                  viewBox="0 0 24 24"
                  width="13"
                  height="13"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                <span className="node-number">4</span>
              )}
            </div>

            <div className="milestone-info">
              <span className="step-title">
                4. Policy Agreement
              </span>

              <span className="step-desc">
                {policyAcknowledged ? "Signed" : "Code of Conduct"}
              </span>
            </div>
          </div>

          <div
            className={`milestone-connector ${
              policyAcknowledged ? "connector-done" : ""
            }`}
          />

          {/* Step 5: Internship Kickoff */}
          <div
            className={`milestone-step ${
              internshipStarted ? "step-done" : "step-pending"
            }`}
          >
            <div className="milestone-node">
              {internshipStarted ? (
                <svg
                  viewBox="0 0 24 24"
                  width="13"
                  height="13"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                <span className="node-number">5</span>
              )}
            </div>

            <div className="milestone-info">
              <span className="step-title">
                5. Internship Kickoff
              </span>

              <span className="step-desc">
                {internshipStarted
                  ? "Started"
                  : student?.programStartDateStatus === "loading"
                    ? "Loading start date..."
                    : student?.programStartDateStatus === "loaded"
                      ? student.programStartDate
                      : "Start date unavailable"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Enrollment and Verification Snapshot */}
      <section className="snapshot-grid">

        <div className="stat-card">
          <div className="stat-label">
            Enrolled Internship Track
          </div>

          <div className="stat-value">
            {student?.course || "SDE"}
          </div>
        </div>

        <div className="stat-card verification-stat-card">
          <div className="verification-stat-content">
            <div className="stat-label">
              Verification Status
            </div>

            <div
              className={`stat-value ${
                verificationLoading
                  ? ""
                  : isDetailsConfirmed
                    ? "text-success"
                    : "text-warn"
              }`}
            >
              {verificationStatus}
            </div>

            <div className="stat-sub">
              {verificationLoading
                ? "Loading your verification status"
                : isDetailsConfirmed
                  ? "Details Confirmed by Student"
                  : "12 Fields to Verify"}
            </div>
          </div>

          {!verificationLoading && !isDetailsConfirmed && (
            <button
              type="button"
              className="btn liquid-metal-button stat-action-button"
              onClick={() => onNavigate("details")}
            >
              <span>Verify My Details</span>

              <svg
                viewBox="0 0 24 24"
                width="17"
                height="17"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M5 12h14m-7-7 7 7-7 7" />
              </svg>
            </button>
          )}
        </div>
      </section>

      {/* 4. Notifications */}
      <section
        className="notifications-grid"
        aria-label="Important Notifications"
      >

        {/* Program Starting Date */}
        <article className="alert-card start-date-alert">
          <div className="alert-icon-col">
            <div className="alert-icon-box date-box">
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </div>
          </div>

          <div className="alert-content-col">
            <div className="alert-tagline">
              <span className="tag-quiet">
                PROGRAM START DATE
              </span>

              {student?.programStartDateStatus === "loaded" && (
                <span className="days-tag">
                  {student.programStartDateDaysRemaining === 0
                    ? "Starts today"
                    : student.programStartDateDaysRemaining > 0
                      ? `Starts in ${
                          student.programStartDateDaysRemaining
                        } ${
                          student.programStartDateDaysRemaining === 1
                            ? "day"
                            : "days"
                        }`
                      : `Started ${
                          Math.abs(
                            student.programStartDateDaysRemaining
                          )
                        } ${
                          Math.abs(
                            student.programStartDateDaysRemaining
                          ) === 1
                            ? "day"
                            : "days"
                        } ago`}
                </span>
              )}
            </div>

            <h3 className="alert-headline">
              {student?.programStartDateStatus === "loaded" ? (
                <>
                  Orientation begins on{" "}
                  <span className="gold-text">
                    {student.programStartDate}
                  </span>
                </>
              ) : student?.programStartDateStatus === "loading" ? (
                "Loading program start date..."
              ) : (
                "Program start date unavailable"
              )}
            </h3>

            <p className="alert-body">
              {student?.programStartDateStatus === "loaded" ? (
                <>
                  Your cohort orientation for the{" "}
                  <strong>{student?.course || "selected"}</strong> track
                  starts at 10:00 AM IST. Please verify your details
                  before orientation.
                </>
              ) : student?.programStartDateStatus === "loading" ? (
                `Loading commencement date for the ${
                  student?.course || "selected"
                } track.`
              ) : (
                student?.programStartDateError ||
                "Please check your program schedule."
              )}
            </p>

            <div className="alert-action-row">
              <button
                type="button"
                className="link-button"
                onClick={() => onNavigate("program")}
              >
                View Program Roadmap & Schedule →
              </button>
            </div>
          </div>
        </article>

        {/* Workforce L&D Charges */}
        <article
          className={`alert-card ${
            isPaymentPaid ? "is-paid" : "is-pending"
          }`}
        >
          <div className="alert-icon-col">
            <div className="alert-icon-box payment-box">
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <line x1="2" y1="10" x2="22" y2="10" />
              </svg>
            </div>
          </div>

          <div className="alert-content-col">
            <div className="alert-tagline">
              <span className="tag-quiet">
                WORKFORCE LEARNING & DEVELOPMENT (L&D) CHARGES
              </span>

              <span
                className={`status-pill ${
                  isPaymentPaid
                    ? "pill-success"
                    : "pill-pending"
                }`}
              >
                {paymentStatus}
              </span>
            </div>

            <h3 className="alert-headline">
              {paymentLoading
                ? "Checking L&D Payment Status"
                : isPaymentPaid
                  ? "Workforce L&D Charges Confirmed"
                  : "Workforce Learning & Development (L&D) Charges"}
            </h3>

            <p className="alert-body">
              {paymentLoading
                ? "Please wait while we verify your payment information."
                : isPaymentPaid
                  ? "Your Workforce Learning & Development (L&D) Charges have been verified and your internship seat is confirmed."
                  : !isDetailsConfirmed
                    ? "Please verify your personal details before proceeding with the L&D payment."
                    : "Complete your Workforce Learning & Development (L&D) Charges via Razorpay to confirm your internship onboarding."}
            </p>

            <div className="alert-action-row">
              <button
                type="button"
                className={`btn btn-sm ${
                  isPaymentPaid
                    ? "btn-secondary"
                    : "liquid-metal-button"
                }`}
                onClick={onOpenPayment}
                disabled={
                  paymentLoading ||
                  verificationLoading ||
                  (!isDetailsConfirmed && !isPaymentPaid)
                }
              >
                <span>
                  {paymentLoading
                    ? "Checking..."
                    : isPaymentPaid
                      ? "View Payment Receipt"
                      : !isDetailsConfirmed
                        ? "Verify Details First"
                        : "Pay via Razorpay"}
                </span>

                {!isPaymentPaid && (
                  <svg
                    viewBox="0 0 24 24"
                    width="17"
                    height="17"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M5 12h14m-7-7 7 7-7 7" />
                  </svg>
                )}
              </button>

              <button
                type="button"
                className="link-button"
                onClick={() => onNavigate("payment")}
              >
                Charges Breakdown & Invoice →
              </button>
            </div>
          </div>
        </article>
      </section>

      {/* 5. My Cases */}
      <MyCasesSection
        cases={cases}
        onOpenRaiseCase={onOpenRaiseCase}
      />
    </div>
  );
}
