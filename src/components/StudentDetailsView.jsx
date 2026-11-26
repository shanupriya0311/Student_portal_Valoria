import React, { useState } from "react";

export default function StudentDetailsView({
  student,
  isConfirmed = false,
  verificationSaving = false,
  onToggleConfirm,
  onOpenRaiseCase,
  onNavigate,
}) {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [copiedField, setCopiedField] = useState(null);

  function copyToClipboard(text, fieldName) {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => {
      setCopiedField(null);
    }, 2000);
  }

  const fields = {
    firstName: student?.firstName || student?.Firstname || "Student",
    lastName: student?.lastName || student?.Lastname || "Candidate",
    email: student?.email || "student@valoria.tech",
    phone: student?.phone || student?.Phone || "+91 7200366298",
    password: student?.password || "shanuorrrr",
    college: student?.college || student?.College || student?.college_name || "Karpagam College of Engineering",
    degree: student?.degree || student?.Degree || "B.E",
    track: student?.track || student?.Track || student?.department || "Computer Science & Engineering",
    state: student?.state || student?.State || "Tamil Nadu",
    district: student?.district || student?.District || "Coimbatore",
    yog: student?.yog || student?.YOG || "2027",
    programName: student?.programName || student?.course || student?.Course || "SDE",
  };

  const trackKey = (student?.course || student?.Course || fields.programName || "").toUpperCase();
  const trackSubtitle =
    trackKey.includes("SALESFORCE") || trackKey.includes("SF")
      ? "Salesforce Ecosystem & Lightning Web Components"
      : trackKey.includes("AI") || trackKey.includes("PE")
        ? "Full-Stack Architecture & Generative AI"
        : "Algorithms, Data Structures & Systems";

  return (
    <div className="view-container details-view">
      {/* View Header */}
      <header className="view-header">
        <div className="header-title-row details-header-row">
          <div>
            <h1 className="view-title">Applicant Details Verification</h1>
            <p className="view-subtitle">
              Carefully verify the 12 fields submitted in your application form. These details may be used for certificate generation.
            </p>
          </div>
          <button
            type="button"
            className="btn radial-glow-button"
            onClick={() => onNavigate("dashboard")}
          >
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5m7 7-7-7 7-7" />
            </svg>
            <span>Go Back to Dashboard</span>
          </button>
        </div>
      </header>

      {/* 4 Clean Categories with 12 Fields */}
      <div className="details-sections-grid">
        {/* Category 1: Personal & Contact Credentials */}
        <section className="detail-category-card">
          <div className="category-header">
            <div>
              <h3 className="category-title">1. Personal & Contact Information</h3>
              <p className="category-desc">Identity and official contact channels</p>
            </div>
          </div>

          <div className="fields-grid">
            <div className="field-item">
              <span className="field-label">1. First Name</span>
              <div className="field-value-box">
                <span className="field-value">{fields.firstName}</span>
                <span className="field-tag">Given</span>
              </div>
            </div>

            <div className="field-item">
              <span className="field-label">2. Last Name</span>
              <div className="field-value-box">
                <span className="field-value">{fields.lastName}</span>
                <span className="field-tag">Surname</span>
              </div>
            </div>

            <div className="field-item field-full">
              <span className="field-label">3. Registered Email Address</span>
              <div className="field-value-box">
                <span className="field-value font-mono">{fields.email}</span>
                <button
                  type="button"
                  className="copy-btn"
                  onClick={() => copyToClipboard(fields.email, "email")}
                  title="Copy email to clipboard"
                >
                  {copiedField === "email" ? "Copied" : "Copy"}
                </button>
              </div>
            </div>

            <div className="field-item">
              <span className="field-label">4. Phone Number</span>
              <div className="field-value-box">
                <span className="field-value font-mono">{fields.phone}</span>
                <button
                  type="button"
                  className="copy-btn"
                  onClick={() => copyToClipboard(fields.phone, "phone")}
                  title="Copy phone to clipboard"
                >
                  {copiedField === "phone" ? "Copied" : "Copy"}
                </button>
              </div>
            </div>

            <div className="field-item">
              <span className="field-label">5. Portal Password</span>
              <div className="field-value-box">
                <span className="field-value font-mono">
                  {passwordVisible ? fields.password : "••••••••••••"}
                </span>
                <button
                  type="button"
                  className="copy-btn"
                  onClick={() => setPasswordVisible((v) => !v)}
                  title={passwordVisible ? "Hide password" : "Show password"}
                >
                  {passwordVisible ? "Hide" : "Show"}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Category 2: Academic Background */}
        <section className="detail-category-card">
          <div className="category-header">
            <div>
              <h3 className="category-title">2. Academic Background</h3>
              <p className="category-desc">Undergraduate institution and branch</p>
            </div>
          </div>

          <div className="fields-grid">
            <div className="field-item field-full">
              <span className="field-label">6. College / University Name</span>
              <div className="field-value-box">
                <span className="field-value college-name">{fields.college}</span>
                <span className="field-tag">Institution</span>
              </div>
            </div>

            <div className="field-item">
              <span className="field-label">7. Degree</span>
              <div className="field-value-box">
                <span className="field-value degree-badge">{fields.degree}</span>
                <span className="field-tag">Degree</span>
              </div>
            </div>

            <div className="field-item">
              <span className="field-label">8. Engineering Track (Dept)</span>
              <div className="field-value-box">
                <span className="field-value">{fields.track}</span>
                <span className="field-tag">Track</span>
              </div>
            </div>

            <div className="field-item field-full">
              <span className="field-label">11. Graduation Year (YOG)</span>
              <div className="field-value-box">
                <span className="field-value yog-highlight">Class of {fields.yog}</span>
                <span className="field-tag">YOG</span>
              </div>
            </div>
          </div>
        </section>

        {/* Category 3: Geographic Location */}
        <section className="detail-category-card">
          <div className="category-header">
            <div>
              <h3 className="category-title">3. Geographic Location</h3>
              <p className="category-desc">Permanent residence and jurisdiction</p>
            </div>
          </div>

          <div className="fields-grid">
            <div className="field-item">
              <span className="field-label">9. Location State</span>
              <div className="field-value-box">
                <span className="field-value">{fields.state}</span>
                <span className="field-tag">State</span>
              </div>
            </div>

            <div className="field-item">
              <span className="field-label">10. Location District</span>
              <div className="field-value-box">
                <span className="field-value">{fields.district}</span>
                <span className="field-tag">District</span>
              </div>
            </div>
          </div>
        </section>

        {/* Category 4: Enrolled Internship Track (Immutable) */}
        <section className="detail-category-card">
          <div className="category-header">
            <div>
              <h3 className="category-title">4. Enrolled Internship Track</h3>
            </div>
            <span className="locked-badge">Locked Parameter</span>
          </div>

          <div className="fields-grid">
            <div className="field-item field-full">
              <span className="field-label">12. Program Name</span>
              <div className="field-value-box program-box">
                <div className="program-display">
                  <span className="program-name-tag">{fields.programName}</span>
                  <span className="program-desc-sub">
                    {trackSubtitle}
                  </span>
                </div>
                <span className="phase-pill">Enrolled Track</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Confirmation Declaration Footer */}
      <footer className="verification-pledge-card">
        <div className="pledge-content">
          <div>
            <h4>Student Academic Declaration</h4>
            <p>
              By clicking "Confirm My Details", you certify that the 12 fields shown above are accurate and match your college records.
            </p>
          </div>
        </div>

        <div className="pledge-action-group">
          <div className="pledge-buttons-row">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onOpenRaiseCase}
              title="Submit a case request for correcting any detail"
            >
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              <span>Raise a Case for Changes</span>
            </button>

            <button
              type="button"
              className={`btn ${isConfirmed ? "btn-verified" : "btn-primary"}`}
              disabled={verificationSaving}
              onClick={onToggleConfirm}
            >
              {verificationSaving
                ? "Saving..."
                : isConfirmed
                  ? "✓ Details Verified"
                  : "Confirm My Details"}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
