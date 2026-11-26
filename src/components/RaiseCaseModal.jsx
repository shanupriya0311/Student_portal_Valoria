import React, { useState } from "react";

const EDITABLE_FIELDS = [
  { id: "college", label: "College / University Name", key: "college" },
  { id: "track", label: "Engineering Track (Dept)", key: "track" },
  { id: "degree", label: "Degree (B.E / B.Tech)", key: "degree" },
  { id: "yog", label: "Graduation Year (YOG)", key: "yog" },
  { id: "firstName", label: "First Name", key: "firstName" },
  { id: "lastName", label: "Last Name", key: "lastName" },
  { id: "phone", label: "Phone Number", key: "phone" },
  { id: "email", label: "Email Address", key: "email" },
  { id: "password", label: "Password", key: "password" },
  { id: "state", label: "Location State", key: "state" },
  { id: "district", label: "Location District", key: "district" },
];

export default function RaiseCaseModal({ onClose, onSubmitCase, student }) {
  // Track selected field IDs (multi-field support)
  const [selectedFieldIds, setSelectedFieldIds] = useState(["college"]);
  // Track requested values for each field ID: { [fieldId]: string }
  const [requestedValues, setRequestedValues] = useState({});
  const [reason, setReason] = useState("");
  const [priority, setPriority] = useState("Standard");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function getCurrentValue(fieldKey) {
    if (!student) return "";
    switch (fieldKey) {
      case "college":
        return student.college || student.College || "Karpagam College of Engineering";
      case "track":
        return student.track || student.Track || student.Department || "Computer Science & Engineering";
      case "degree":
        return student.degree || student.Degree || "B.E";
      case "yog":
        return student.yog || student.YOG || "2027";
      case "firstName":
        return student.firstName || student.Firstname || "shanu";
      case "lastName":
        return student.lastName || student.Lastname || "priha";
      case "phone":
        return student.phone || student.Phone || "+91 7200366298";
      case "email":
        return student.email || "student@valoria.tech";
      case "password":
        return student.password ? "••••••••" : "••••••••";
      case "state":
        return student.state || student.State || "Tamil Nadu";
      case "district":
        return student.district || student.District || "Coimbatore";
      default:
        return "";
    }
  }

  function toggleFieldSelection(fieldId) {
    setSelectedFieldIds((prev) => {
      if (prev.includes(fieldId)) {
        // Keep at least one selected or allow deselecting
        return prev.filter((id) => id !== fieldId);
      } else {
        return [...prev, fieldId];
      }
    });
  }

  function handleRequestedValueChange(fieldId, value) {
    setRequestedValues((prev) => ({
      ...prev,
      [fieldId]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage("");

    if (selectedFieldIds.length === 0) {
      setErrorMessage("Please select at least one applicant detail field to modify.");
      return;
    }

    // Validate that each selected field has a requested value
    for (const id of selectedFieldIds) {
      const val = requestedValues[id];
      if (!val || !val.trim()) {
        const fieldMeta = EDITABLE_FIELDS.find((f) => f.id === id);
        setErrorMessage(`Please provide a corrected value for "${fieldMeta?.label || id}".`);
        return;
      }
    }

    setIsSubmitting(true);

    // Build changes dictionary & labels
    const changes = {};
    const changedFieldLabels = [];

    selectedFieldIds.forEach((id) => {
      const fieldMeta = EDITABLE_FIELDS.find((f) => f.id === id);
      const label = fieldMeta?.label || id;
      changedFieldLabels.push(label);
      changes[label] = {
        current: getCurrentValue(fieldMeta?.key),
        requested: requestedValues[id].trim(),
      };
    });

    const primaryField = changedFieldLabels.join(", ");
    const primaryReqVal = selectedFieldIds
      .map((id) => requestedValues[id].trim())
      .join(", ");
    const primaryCurVal = selectedFieldIds
      .map((id) => {
        const fieldMeta = EDITABLE_FIELDS.find((f) => f.id === id);
        return getCurrentValue(fieldMeta?.key);
      })
      .join(", ");

    const courseCode =
      (student?.course || "").toUpperCase().includes("SALESFORCE") || (student?.course || "").toUpperCase().includes("SF")
        ? "7178SF"
        : (student?.course || "").toUpperCase().includes("AI") || (student?.course || "").toUpperCase().includes("PE")
          ? "7178FS"
          : "7178SD";

    const newCase = {
      id: `${courseCode}${String(Math.floor(100 + Math.random() * 900))}`,
      field: primaryField,
      currentValue: primaryCurVal,
      requestedValue: primaryReqVal,
      changesJson: JSON.stringify(changes),
      changesList: Object.entries(changes).map(([k, v]) => ({
        fieldName: k,
        current: v.current,
        requested: v.requested,
      })),
      reason: reason.trim() || "Applicant requested details correction",
      priority,
      createdAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      status: "Submitted",
      progressStage: 1, // 1: Submitted, 2: In Review, 3: Completed
      deskRemark: "Case registered at Admissions Desk. Initial document verification underway.",
      applicantName: student?.fullname || `${student?.firstName || ""} ${student?.lastName || ""}`.trim() || "Applicant",
      applicantEmail: student?.email || "student@valoria.tech",
      programTrack: student?.course || "SDE",
    };

    try {
      await onSubmitCase(newCase);
      onClose();
    } catch (err) {
      setErrorMessage(err.message || "Failed to submit case.");
      setIsSubmitting(false);
    }
  }

  const enrolledTrack = student?.course === "Salesforce"
    ? "Salesforce Cloud & CRM Engineering"
    : student?.course === "AI PE"
      ? "AI Prompt Engineering & Generative Systems"
      : "Software Development Engineering (SDE)";

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card case-modal-card-multi" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header">
          <div>
            <h3>Raise a Case</h3>
            <p className="modal-header-sub">
              Select one or multiple applicant detail fields to request corrections from the Admissions Desk.
            </p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            title="Close modal"
          >
            ✕
          </button>
        </div>

        {/* Immutable Internship Track Notice */}
        <div className="immutable-track-banner">
          <div className="banner-icon">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <div className="banner-content">
            <span className="banner-title">Enrolled Internship Track (Non-Modifiable)</span>
            <span className="banner-value">{enrolledTrack} ({student?.course || "SDE"})</span>
          </div>
          <span className="locked-badge">Fixed Allocation</span>
        </div>

        {errorMessage && (
          <div className="case-error-banner" role="alert">
            <span>⚠</span>
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Step 1: Select Field(s) */}
          <div className="multi-fields-select-section">
            <label className="ticket-label">
              Choose Fields to Change ({selectedFieldIds.length} of {EDITABLE_FIELDS.length} selected)
            </label>
            <div className="fields-chip-grid">
              {EDITABLE_FIELDS.map((f) => {
                const isSelected = selectedFieldIds.includes(f.id);
                return (
                  <button
                    key={f.id}
                    type="button"
                    className={`field-select-chip ${isSelected ? "is-selected" : ""}`}
                    onClick={() => toggleFieldSelection(f.id)}
                  >
                    <span className="chip-check">{isSelected ? "✓" : "+"}</span>
                    <span className="chip-label">{f.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Per-field Current vs. Requested Inputs */}
          <div className="field-inputs-stack">
            {selectedFieldIds.length === 0 ? (
              <div className="no-fields-selected-hint">
                Please select at least one field above to configure requested changes.
              </div>
            ) : (
              selectedFieldIds.map((fieldId) => {
                const meta = EDITABLE_FIELDS.find((f) => f.id === fieldId);
                const currentVal = getCurrentValue(meta?.key);
                return (
                  <div key={fieldId} className="field-input-row-card">
                    <div className="row-card-header">
                      <span className="field-badge-name">{meta?.label}</span>
                      <button
                        type="button"
                        className="remove-field-btn"
                        onClick={() => toggleFieldSelection(fieldId)}
                        title="Remove field from request"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="row-card-grid">
                      <div className="form-group mb-0">
                        <label className="sub-label">Current in Record</label>
                        <input
                          type="text"
                          className="ticket-input read-only-input"
                          value={currentVal}
                          readOnly
                        />
                      </div>

                      <div className="form-group mb-0">
                        <label className="sub-label">Requested Correction *</label>
                        <input
                          type="text"
                          className="ticket-input"
                          placeholder={`Enter corrected ${meta?.label.toLowerCase()}...`}
                          value={requestedValues[fieldId] || ""}
                          onChange={(e) => handleRequestedValueChange(fieldId, e.target.value)}
                          required
                        />
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Step 3: Reason & Priority */}
          <div className="ticket-form pt-3">
            <div className="form-group">
              <label className="ticket-label">Reason for Change Request *</label>
              <textarea
                className="ticket-textarea"
                placeholder="Explain the reason for these corrections (e.g., college transfer certificate update, spelling correction, updated contact)..."
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="ticket-label">Urgency Priority</label>
              <div className="priority-pill-row">
                {["Standard", "High", "Urgent"].map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`priority-pill ${priority === p ? "is-selected" : ""}`}
                    onClick={() => setPriority(p)}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting || selectedFieldIds.length === 0}
            >
              {isSubmitting ? (
                <span>Registering Case...</span>
              ) : (
                <span>
                  Submit Case ({selectedFieldIds.length} {selectedFieldIds.length === 1 ? "Field" : "Fields"})
                </span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
