
import React, { useState, useEffect } from "react";

import {
  supabasePublishableKey,
  supabaseUrl,
} from "./supabase-config.js";

import Sidebar from "./components/Sidebar.jsx";
import StarsBackground from "./components/StarsBackground.jsx";
import DashboardView from "./components/DashboardView.jsx";
import StudentDetailsView from "./components/StudentDetailsView.jsx";
import ProgramDetailsView from "./components/ProgramDetailsView.jsx";
import PolicyView from "./components/PolicyView.jsx";
import PaymentView from "./components/PaymentView.jsx";
import RazorpayModal from "./components/RazorpayModal.jsx";
import RaiseCaseModal from "./components/RaiseCaseModal.jsx";

import "./student-profile.css";

// --------------------------------------------------
// SUPABASE CASE TABLE CONFIGURATION
// Change these values to match your actual table.
// --------------------------------------------------

const CASES_TABLE = "Cases";
const CASE_EMAIL_COLUMN = "applicant_email";

const getSupabaseHeaders = () => ({
  apikey: supabasePublishableKey,
  Authorization: `Bearer ${supabasePublishableKey}`,
  "Content-Type": "application/json",
});

const getSupabaseRestUrl = (table) =>
  `${supabaseUrl.replace(/\/+$/, "")}/rest/v1/${encodeURIComponent(table)}`;

 
function getStudentEmail(studentData) {
  return (studentData?.email || "").trim().toLowerCase();
   }

function isPaidStatus(status) {
  return ["paid", "completed", "captured"].includes(
    String(status || "").trim().toLowerCase()
  );
}

function mapSupabaseCase(c) {
  const status = c.status || "Submitted";
  const createdDate = c.created_at || c.CreatedDate || Date.now();

  return {
    id: c.case_number || c.id || c.Name || "Case",
    sfId: c.id || c.Id || null,
    field: c.changed_fields || c.Changed_Fields__c || "",
    changesJson: c.changes_json || c.Changes_JSON__c || "",
    reason: c.reason || c.Reason_for_Change__c || "",
    priority: c.priority || c.Priority__c || "Standard",
    status,
    deskRemark:
      c.reviewer_remarks ||
      c.Reviewer_Remarks__c ||
      (status === "Submitted"
        ? "Case registered at Admissions Desk. Initial document verification underway."
        : ""),
    createdAt: new Date(createdDate).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    progressStage:
      status === "Record Updated" || status === "Approved"
        ? 3
        : status === "In Review"
          ? 2
          : 1,
  };
}

export default function StudentProfile({ student, onSignOut }) {
 
const [activeTab, setActiveTab] = useState("dashboard");
const [showRazorpayModal, setShowRazorpayModal] = useState(false);
const [showRaiseCaseModal, setShowRaiseCaseModal] = useState(false);
const [toastMessage, setToastMessage] = useState(null);

// Verification and payment status loaded from Supabase
const [isDetailsConfirmed, setIsDetailsConfirmed] = useState(false);
const [verificationLoading, setVerificationLoading] = useState(true);
const [verificationSaving, setVerificationSaving] = useState(false);
const [policyAcknowledged, setPolicyAcknowledged] = useState(
  student?.Policy_verified === true
);
const [policyAcknowledgementSaving, setPolicyAcknowledgementSaving] =
  useState(false);
const [paymentLoading, setPaymentLoading] = useState(true);
  // --------------------------------------------------
  // CASES STATE
  // --------------------------------------------------

  const [cases, setCases] = useState(() => {
    try {
      const saved = localStorage.getItem("valoria_student_cases");
      if (saved) return JSON.parse(saved);
    } catch (error) {
      console.warn("Could not read saved cases:", error);
    }

    return [];
  });

  // --------------------------------------------------
  // STUDENT DATA
  // --------------------------------------------------

  const [studentData, setStudentData] = useState(() => {
    const firstName =
      student?.Firstname || student?.firstName || "shanu";

    const lastName =
      student?.Lastname || student?.lastName || "priha";

    return {
      id: student?.id || "VAL-2026-084",
      firstName,
      lastName,
      fullname:
        student?.fullname || `${firstName} ${lastName}`.trim(),
      email: student?.email || "shanu@valoria.dev",
      phone: student?.Phone || student?.phone || "+91 7200366298",
      password: student?.password || "shanuorrrr",

      college:
        student?.College ||
        student?.college ||
        student?.college_name ||
        "Karpagam College of Engineering",

      degree: student?.Degree || student?.degree || "B.E",

      track:
        student?.Track ||
        student?.track ||
        student?.Department ||
        student?.department ||
        "Computer Science & Engineering",

      state: student?.State || student?.state || "Tamil Nadu",
      district: student?.District || student?.district || "Coimbatore",
      yog: student?.YOG || student?.yog || "2027",
      course: student?.Course || student?.course || "SDE",

      programName:
        student?.Course === "Salesforce"
          ? "Salesforce Cloud & CRM Engineering"
          : student?.Course === "AI PE"
            ? "AI Prompt Engineering & Generative Systems"
            : "Software Development Engineering (SDE)",

      programStartDate: null,
      programStartDateStatus: "loading",
      programStartDateError: null,
      programStartDateDaysRemaining: null,

      paymentStatus: student?.paymentStatus || "Pending",
    };
  });

  // --------------------------------------------------
  // COMMENCEMENT DATE FROM SUPABASE
  // --------------------------------------------------


useEffect(() => {
  const controller = new AbortController();

  const loadPaymentStatus = async () => {
    const email = getStudentEmail(studentData);

    if (!email) {
      setStudentData((prev) => ({
        ...prev,
        paymentStatus: "Pending",
        paymentDetails: null,
      }));
      setPaymentLoading(false);
      return;
    }

    setPaymentLoading(true);

    try {
      const params = new URLSearchParams({
        select:
          "student_email,payment_status,razorpay_payment_id,razorpay_order_id,amount,created_at",
        student_email: `ilike.${email}`,
        order: "created_at.desc",
        limit: "50",
      });

      const response = await fetch(
        `${getSupabaseRestUrl("payments")}?${params.toString()}`,
        {
          method: "GET",
          headers: getSupabaseHeaders(),
          signal: controller.signal,
        }
      );

      console.log("Payment API response:", response.status);
      console.log("Logged-in student email:", email);

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const payments = await response.json();

      console.log("Payments received:", payments);

      const successfulPayment = payments.find((payment) =>
        isPaidStatus(payment.payment_status)
      );

      console.log("Successful payment:", successfulPayment);

      setStudentData((prev) => ({
        ...prev,
        paymentStatus: successfulPayment ? "Paid" : "Pending",
        paymentDetails: successfulPayment || null,
      }));
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Payment status fetch error:", error);
      }
    } finally {
      if (!controller.signal.aborted) {
        setPaymentLoading(false);
      }
    }
  };

  loadPaymentStatus();

  return () => controller.abort();
}, [studentData.email]);

useEffect(() => {
  const controller = new AbortController();

  const loadVerificationStatus = async () => {
    const email = getStudentEmail(studentData);

    if (!email || !supabaseUrl || !supabasePublishableKey) {
      setIsDetailsConfirmed(false);
      setVerificationLoading(false);
      return;
    }

    setVerificationLoading(true);

    try {
      const params = new URLSearchParams({
        select: "details_verified",
        email: `ilike.${email}`,
        limit: "1",
      });

      const response = await fetch(
        `${getSupabaseRestUrl("Students")}?${params.toString()}`,
        {
          method: "GET",
          headers: getSupabaseHeaders(),
          signal: controller.signal,
        }
      );

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const rows = await response.json();

      setIsDetailsConfirmed(rows?.[0]?.details_verified === true);

      console.log("Verification record:", rows);
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Verification status fetch error:", error);
        setIsDetailsConfirmed(false);
      }
    } finally {
      if (!controller.signal.aborted) {
        setVerificationLoading(false);
      }
    }
  };

  loadVerificationStatus();

  return () => controller.abort();
}, [studentData.email]);
  useEffect(() => {
    const course = studentData.course?.trim();
    const controller = new AbortController();

    function setDateState(
      programStartDate,
      programStartDateStatus,
      programStartDateError = null,
      programStartDateDaysRemaining = null
    ) {
      setStudentData((current) => ({
        ...current,
        programStartDate,
        programStartDateStatus,
        programStartDateError,
        programStartDateDaysRemaining,
      }));
    }

    if (!supabaseUrl || !supabasePublishableKey) {
      setDateState(
        null,
        "error",
        "Supabase configuration is missing."
      );

      return () => controller.abort();
    }

    if (!course) {
      setDateState(
        null,
        "error",
        "No internship track is available to look up."
      );

      return () => controller.abort();
    }

    setDateState(null, "loading");

    async function loadCommencementDate() {
      const params = new URLSearchParams({
        select: "Date",
        Courses: `eq.${course}`,
        limit: "1",
      });

      try {
        const response = await fetch(
          `${getSupabaseRestUrl("Commence Date")}?${params.toString()}`,
          {
            method: "GET",
            headers: getSupabaseHeaders(),
            signal: controller.signal,
          }
        );
       
        if (!response.ok) {
          setDateState(
            null,
            "error",
            `Could not read the commencement date for "${course}" (HTTP ${response.status}). Check the table access policy.`
          );

          return;
        }

        const rows = await response.json();
        const dateValue = rows?.[0]?.Date;

        if (!dateValue) {
          setDateState(
            null,
            "error",
            `No commencement date is configured for the "${course}" track.`
          );

          return;
        }

        const dateParts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(
          dateValue
        );

        if (!dateParts) {
          setDateState(
            null,
            "error",
            "The commencement date in Supabase is invalid."
          );

          return;
        }

        const [, yearText, monthText, dayText] = dateParts;

        const year = Number(yearText);
        const month = Number(monthText);
        const day = Number(dayText);

        const commencementDate = new Date(
          year,
          month - 1,
          day
        );

        if (
          commencementDate.getFullYear() !== year ||
          commencementDate.getMonth() !== month - 1 ||
          commencementDate.getDate() !== day
        ) {
          setDateState(
            null,
            "error",
            "The commencement date in Supabase is invalid."
          );

          return;
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const daysRemaining = Math.ceil(
          (commencementDate.getTime() - today.getTime()) /
            86400000
        );

        const formattedDate =
          commencementDate.toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          });

        setDateState(
          formattedDate,
          "loaded",
          null,
          daysRemaining
        );
      } catch (error) {
        if (error.name === "AbortError") return;

        setDateState(
          null,
          "error",
          `Unable to load the commencement date: ${error.message}`
        );
      }
    }

    loadCommencementDate();

    return () => controller.abort();
  }, [studentData.course]);

  // --------------------------------------------------
  // LOAD CASES FROM SUPABASE
  // --------------------------------------------------

  useEffect(() => {
    let isMounted = true;

    async function loadCases() {
      if (!supabaseUrl || !supabasePublishableKey) {
        console.error("Supabase configuration is missing.");
        return;
      }

      if (!studentData.email) {
        console.error("Student email is missing.");
        return;
      }

      try {
        const params = new URLSearchParams({
          select: "*",
          [CASE_EMAIL_COLUMN]: `eq.${studentData.email}`,
          order: "created_at.desc",
        });

        const response = await fetch(
          `${getSupabaseRestUrl(CASES_TABLE)}?${params.toString()}`,
          {
            method: "GET",
            headers: getSupabaseHeaders(),
          }
        );

        const result = await response.json();

        if (!response.ok) {
          console.error("Supabase cases fetch failed:", result);
          return;
        }

        if (!isMounted) return;

        const mappedCases = (result || []).map(mapSupabaseCase);

        setCases(mappedCases);

        try {
          localStorage.setItem(
            "valoria_student_cases",
            JSON.stringify(mappedCases)
          );
        } catch (storageError) {
          console.warn("Could not save cases locally:", storageError);
        }

        console.log("Student cases loaded:", mappedCases);
      } catch (error) {
        console.error("Error loading student cases:", error);
      }
    }

    loadCases();

    return () => {
      isMounted = false;
    };
  }, [studentData.email]);

  // --------------------------------------------------
  // TOAST MESSAGE
  // --------------------------------------------------

  function triggerToast(message) {
    setToastMessage(message);

    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  }

  async function handlePolicyAcknowledge() {
    if (policyAcknowledged) {
      return;
    }

    if (policyAcknowledgementSaving) {
      return;
    }

    const email = getStudentEmail(studentData);

    if (!email) {
      triggerToast("Student email is missing.");
      return;
    }

    if (!supabaseUrl || !supabasePublishableKey) {
      triggerToast("Supabase configuration is missing.");
      return;
    }

    setPolicyAcknowledgementSaving(true);

    try {
      const params = new URLSearchParams({
        email: `eq.${email}`,
      });

      const response = await fetch(
        `${getSupabaseRestUrl("Students")}?${params}`,
        {
          method: "PATCH",
          headers: {
            ...getSupabaseHeaders(),
            Prefer: "return=representation",
          },
          body: JSON.stringify({
            Policy_verified: true,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || result.details || JSON.stringify(result)
        );
      }

      if (!result?.length) {
        throw new Error(
          "No student record was updated. Check the email and Supabase UPDATE policy."
        );
      }

      setPolicyAcknowledged(true);
      triggerToast("Policy acceptance successfully saved.");
    } catch (error) {
      console.error("Policy acceptance failed:", error);
      triggerToast(
        `Unable to save policy acceptance: ${
          error.message || "Please try again."
        }`
      );
    } finally {
      setPolicyAcknowledgementSaving(false);
    }
  }

  // --------------------------------------------------
  // CREATE CASE IN SUPABASE
  // --------------------------------------------------

  async function handleCreateCase(newCase) {
    if (!supabaseUrl || !supabasePublishableKey) {
      triggerToast("Supabase configuration is missing.");
      return;
    }

    if (!studentData.email) {
      triggerToast("Student email is missing.");
      return;
    }

    try {
      const payload = {
        applicant_email: studentData.email,
        applicant_name: studentData.fullname,
        program_track: studentData.course,

        changed_fields: newCase.field,

        changes_json:
          typeof newCase.changesJson === "string"
            ? newCase.changesJson
            : JSON.stringify(newCase.changesJson || {}),

        reason: newCase.reason,
        priority: newCase.priority || "Standard",
        status: "Submitted",
      };

      const response = await fetch(
        getSupabaseRestUrl(CASES_TABLE),
        {
          method: "POST",
          headers: {
            ...getSupabaseHeaders(),
            Prefer: "return=representation",
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        console.error("Supabase case insertion failed:", result);

        triggerToast(
          result.message ||
            result.details ||
            "Unable to save your case. Check Supabase table columns and RLS policies."
        );

        return;
      }

      const savedCase = result?.[0];

      if (!savedCase) {
        triggerToast(
          "Supabase did not return the newly created case."
        );

        return;
      }

      const registeredCase = mapSupabaseCase(savedCase);

      setCases((previous) => {
        const updated = [registeredCase, ...previous];

        try {
          localStorage.setItem(
            "valoria_student_cases",
            JSON.stringify(updated)
          );
        } catch (storageError) {
          console.warn("Could not save cases locally:", storageError);
        }

        return updated;
      });

      triggerToast(
        `Case ${registeredCase.id} raised successfully for ${registeredCase.field}.`
      );
    } catch (error) {
      console.error("Error creating case:", error);
      triggerToast("Unable to submit your case. Please try again.");
    }
  }

  // --------------------------------------------------
  // PAYMENT CALLBACK
  // --------------------------------------------------

function handlePaymentSuccess() {
  triggerToast(
    "Payment submitted. Your verified payment status will appear after Razorpay confirms it."
  );

  // Refresh after the webhook has had time to update Supabase.
  setTimeout(() => {
    window.location.reload();
  }, 3000);
}
  // --------------------------------------------------
  // STUDENT DETAILS CONFIRMATION
  // --------------------------------------------------

  async function handleToggleDetailsConfirm() {
    if (isDetailsConfirmed) {
      triggerToast("Your personal details are already verified.");
      return;
    }

    if (verificationSaving) {
      return;
    }

    const email = getStudentEmail(studentData);

    if (!email) {
      triggerToast("Student email is missing.");
      return;
    }

    if (!supabaseUrl || !supabasePublishableKey) {
      triggerToast("Supabase configuration is missing.");
      return;
    }

    setVerificationSaving(true);

    try {
      const params = new URLSearchParams({
        email: `eq.${email}`,
      });

      const response = await fetch(
        `${getSupabaseRestUrl("Students")}?${params}`,
        {
          method: "PATCH",
          headers: {
            ...getSupabaseHeaders(),
            Prefer: "return=representation",
          },
          body: JSON.stringify({
            details_verified: true,
            details_verified_at: new Date().toISOString(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(JSON.stringify(result));
      }

      if (!result?.length) {
        throw new Error(
          "No student record was updated. Check the email and Supabase UPDATE policy."
        );
      }

      setIsDetailsConfirmed(true);

      triggerToast(
        "Personal details successfully verified and saved."
      );
    } catch (error) {
      console.error("Details verification failed:", error);
      triggerToast("Unable to save verification. Please try again.");
    } finally {
      setVerificationSaving(false);
    }
}
  // --------------------------------------------------
  // MAIN UI
  // --------------------------------------------------

  return (
    <div className="valoria-portal-root">
      <StarsBackground />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          className="portal-toast"
          role="status"
          aria-live="polite"
        >
          <span className="toast-icon">✓</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Two-Panel Layout */}
      <div className="portal-layout">
        {/* Left Side Navigation */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          student={studentData}
          onSignOut={onSignOut}
        />

        {/* Right Main Content Stage */}
        <main className="portal-main-stage">
          {/* Top Stage Bar */}
          <header className="stage-top-bar">
            <div className="stage-breadcrumbs">
              <span className="crumb-root">VALORIA</span>
              <span className="crumb-sep">/</span>
              <span className="crumb-section">PORTAL</span>
              <span className="crumb-sep">/</span>

              <span className="crumb-active">
                {activeTab === "dashboard" && "DASHBOARD"}
                {activeTab === "details" && "APPLICANT DETAILS"}
                {activeTab === "program" && "PROGRAM & CURRICULUM"}
                {activeTab === "policy" && "POLICY & GUIDELINES"}
                {activeTab === "payment" && "WORKFORCE L&D CHARGES"}
              </span>
            </div>

            <div className="stage-utility-row">
              <div
                className="quick-avatar-pill"
                onClick={() => setActiveTab("details")}
              >
                <div className="avatar-mini">
                  {studentData.fullname
                    .slice(0, 1)
                    .toUpperCase()}
                </div>

                <span className="avatar-mini-name">
                  {studentData.fullname}
                </span>
              </div>
            </div>
          </header>

          {/* Dynamic Content Views */}
          <div className="stage-viewport">
            {activeTab === "dashboard" && (
              <DashboardView
  student={studentData}
  isDetailsConfirmed={isDetailsConfirmed}
  internshipStarted={student?.Internship_start === true}
  policyAcknowledged={policyAcknowledged}
  verificationLoading={verificationLoading}
  paymentLoading={paymentLoading}
  cases={cases}
  onOpenRaiseCase={() => setShowRaiseCaseModal(true)}
  onNavigate={setActiveTab}
  onOpenPayment={() => setShowRazorpayModal(true)}
/>
            )}

            {activeTab === "details" && (
              <StudentDetailsView
                student={studentData}
                isConfirmed={isDetailsConfirmed}
                verificationSaving={verificationSaving}
                onToggleConfirm={handleToggleDetailsConfirm}
                onOpenRaiseCase={() =>
                  setShowRaiseCaseModal(true)
                }
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === "program" && (
              <ProgramDetailsView student={studentData} />
            )}

            {activeTab === "policy" && (
              <PolicyView
                hasAcknowledged={policyAcknowledged}
                isSaving={policyAcknowledgementSaving}
                onAcknowledge={handlePolicyAcknowledge}
              />
            )}

            {activeTab === "payment" && (
              <PaymentView
                student={studentData}
                onOpenRazorpayModal={() =>
                  setShowRazorpayModal(true)
                }
              />
            )}
          </div>
        </main>
      </div>

      {/* Razorpay Checkout Modal */}
      {showRazorpayModal && (
        <RazorpayModal
          student={studentData}
          onClose={() => setShowRazorpayModal(false)}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}

      {/* Raise Case Modal */}
      {showRaiseCaseModal && (
        <RaiseCaseModal
          student={studentData}
          onClose={() => setShowRaiseCaseModal(false)}
          onSubmitCase={handleCreateCase}
        />
      )}
    </div>
  );
}
