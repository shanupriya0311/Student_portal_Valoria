import React, { useState } from "react";

export default function PolicyView({
  hasAcknowledged = false,
  isSaving = false,
  onAcknowledge,
}) {
  const [activeCategory, setActiveCategory] = useState("all");

  const policies = [
    {
      id: "code-of-conduct",
      category: "conduct",
      title: "1. Academic Honor Code & Integrity",
      tag: "Mandatory",
      content:
        "Valoria champions uncompromising technical craftsmanship and intellectual honesty. All submitted project code, pull requests, and capstone submissions must be authored by the enrolled student. AI copilot tools are encouraged for learning, but presenting non-understood or plagiarized logic is strictly prohibited and subject to immediate disciplinary dismissal.",
    },
    {
      id: "attendance-policy",
      category: "academic",
      title: "2. Attendance & Live Workshop Benchmarks",
      tag: "85% Minimum",
      content:
        "Students are expected to attend a minimum of 85% of scheduled live mentoring sessions, architecture workshops, and peer reviews. In instances of documented medical or college examination conflicts, students may submit an absence notification to their assigned mentor and review session recordings within 48 hours.",
    },
    {
      id: "certification-criteria",
      category: "certification",
      title: "3. Valoria Engineering Certification Criteria",
      tag: "Evaluation",
      content:
        "To earn the accredited Valoria Graduate Certificate and referral to hiring partners, students must: (a) complete all four modular deliverables with passing grades (>80%), (b) successfully present a defense of their production capstone to industry panelists, and (c) demonstrate professional engineering etiquette throughout the cohort.",
    },
    {
      id: "refund-deferral",
      category: "financial",
      title: "4. Seat Reservation, Deferral & No-Refund Policy",
      tag: "No Refunds",
      content:
        "All payments are final and non-refundable. Valoria does not issue refunds for cancellations, withdrawal, non-attendance, or unused program services. Deferral requests to the subsequent cohort must be submitted in writing at least 7 calendar days before orientation and are subject to approval.",
    },
    {
      id: "ip-ownership",
      category: "conduct",
      title: "5. Intellectual Property & Code Ownership",
      tag: "Student Ownership",
      content:
        "Students retain 100% intellectual property ownership of all original software, apps, and repositories built during their participation in Valoria programs. Valoria retains no claims over student commercial spin-offs or patents developed during capstones.",
    },
    {
      id: "nda-conduct",
      category: "conduct",
      title: "6. Community Discord & Professional Conduct",
      tag: "Community",
      content:
        "The Valoria Discord and peer communication channels are safe, respectful learning environments. Harassment, discrimination, aggressive behavior, or unauthorized dissemination of proprietary training materials will result in permanent expulsion without refund.",
    },
  ];

  const filtered =
    activeCategory === "all"
      ? policies
      : policies.filter((p) => p.category === activeCategory);

  return (
    <div className="view-container policy-view">
      <header className="view-header">
        <div className="header-badge-row">
          <span className="badge-pill badge-primary">Institutional Policy</span>
          <span className="badge-pill badge-outline">Charter 2026</span>
          {hasAcknowledged && (
            <span className="badge-pill badge-success">✓ Charter Acknowledged</span>
          )}
        </div>
        <div className="header-title-row">
          <div>
            <h1 className="view-title">Student Policy & Academic Guidelines</h1>
            <p className="view-subtitle">
              Review the academic honor code, attendance standards, certification benchmarks, and enrollment and payment policies governing your enrollment at Valoria.
            </p>
          </div>
        </div>
      </header>

      {/* Policy Category Filter */}
      <div className="category-filter-pills">
        <button
          type="button"
          className={`filter-pill ${activeCategory === "all" ? "active" : ""}`}
          onClick={() => setActiveCategory("all")}
        >
          All Policies
        </button>
        <button
          type="button"
          className={`filter-pill ${activeCategory === "academic" ? "active" : ""}`}
          onClick={() => setActiveCategory("academic")}
        >
          Attendance & Academics
        </button>
        <button
          type="button"
          className={`filter-pill ${activeCategory === "conduct" ? "active" : ""}`}
          onClick={() => setActiveCategory("conduct")}
        >
          Honor Code & IP
        </button>
        <button
          type="button"
          className={`filter-pill ${activeCategory === "certification" ? "active" : ""}`}
          onClick={() => setActiveCategory("certification")}
        >
          Certification
        </button>
        <button
          type="button"
          className={`filter-pill ${activeCategory === "financial" ? "active" : ""}`}
          onClick={() => setActiveCategory("financial")}
        >
          No Refunds & Deferral
        </button>
      </div>

      {/* Policy Accordion Cards */}
      <div className="policies-stack">
        {filtered.map((item) => (
          <article key={item.id} className="policy-card">
            <div className="policy-card-header">
              <h3 className="policy-title">{item.title}</h3>
              <span className="badge-pill badge-outline">{item.tag}</span>
            </div>
            <p className="policy-content">{item.content}</p>
          </article>
        ))}
      </div>

      {/* Policy Agreement Confirmation Box */}
      <footer className="verification-pledge-card">
        <div className="pledge-content">
          <div className="pledge-badge">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 11l3 3L22 4" />
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
            </svg>
          </div>
          <div>
            <h4>Acknowledge & Sign Guidelines</h4>
            <p>
              I confirm that I have reviewed the Valoria Student Policy, Academic Honor Code, attendance minimums, and non-refundable payment policy. I agree to uphold these standards throughout my tenure.
            </p>
          </div>
        </div>
        <div className="pledge-action">
          <button
            type="button"
            className={`btn ${hasAcknowledged ? "btn-verified" : "btn-primary"}`}
            disabled={hasAcknowledged || isSaving}
            onClick={onAcknowledge}
          >
            {hasAcknowledged
              ? "✓ Policy Signed & Acknowledged"
              : isSaving
                ? "Saving..."
                : "Sign & Accept Policy"}
          </button>
        </div>
      </footer>
    </div>
  );
}

