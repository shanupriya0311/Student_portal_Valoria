import React, { useState } from "react";

export default function MyCasesSection({ cases = [], onOpenRaiseCase }) {
  const [expandedCaseId, setExpandedCaseId] = useState(null);

  function toggleExpand(id) {
    setExpandedCaseId((prev) => (prev === id ? null : id));
  }

  function getStageNumber(status) {
    if (!status) return 1;
    const s = status.toLowerCase();
    if (s.includes("updated") || s.includes("resolved") || s.includes("approved")) return 3;
    if (s.includes("review")) return 2;
    return 1;
  }

  function getStatusBadgeClass(status) {
    if (!status) return "status-pill";
    const s = status.toLowerCase();
    if (s.includes("updated") || s.includes("approved") || s.includes("resolved")) return "status-pill pill-success";
    if (s.includes("review")) return "status-pill pill-amber";
    if (s.includes("reject")) return "status-pill pill-danger";
    return "status-pill pill-pending";
  }

  return (
    <section className="my-cases-section content-card" aria-label="My Cases Tracking">
      <div className="card-header-simple cases-header">
        <div>
          <div className="header-title-flex">
            <h3 className="card-title">My Cases</h3>
            <span className="case-count-tag">
              {cases.length === 0 ? "0 Active" : `${cases.length} Total`}
            </span>
          </div>
          <p className="card-desc">
            Track change requests raised for your applicant details and monitor their verification progress.
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onOpenRaiseCase}
          >
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>Raise a Case</span>
          </button>
        </div>
      </div>

      {cases.length === 0 ? (
        /* Empty State: Exactly "No cases" as requested */
        <div className="empty-cases-card">
          <div className="empty-cases-icon">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="9" y1="15" x2="15" y2="15" />
            </svg>
          </div>
          <div className="empty-cases-content">
            <h4 className="empty-title">No cases</h4>
            <p className="empty-desc">
              You have not raised any change requests for your applicant details. If any information requires correction, raise a case anytime.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-outline-sm"
            onClick={onOpenRaiseCase}
          >
            Raise a Case
          </button>
        </div>
      ) : (
        /* Case List Tracking View */
        <div className="cases-list-container">
          {cases.map((c) => {
            const isExpanded = expandedCaseId === c.id;
            const stage = c.progressStage || getStageNumber(c.status);
            const isRejected = (c.status || "").toLowerCase().includes("reject");

            // Extract diff items
            let diffItems = [];
            if (c.changesList && Array.isArray(c.changesList) && c.changesList.length > 0) {
              diffItems = c.changesList;
            } else if (c.changesJson) {
              try {
                const parsed = JSON.parse(c.changesJson);
                diffItems = Object.entries(parsed).map(([k, v]) => ({
                  fieldName: k,
                  current: v.current,
                  requested: v.requested,
                }));
              } catch (e) {
                // ignore
              }
            }

            if (diffItems.length === 0 && (c.field || c.changedFields)) {
              diffItems = [
                {
                  fieldName: c.field || c.changedFields,
                  current: c.currentValue || "In Record",
                  requested: c.requestedValue || "See request notes",
                },
              ];
            }

            return (
              <article key={c.id} className="case-item-card">
                {/* Primary Case Row */}
                <div
                  className="case-item-header"
                  onClick={() => toggleExpand(c.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && toggleExpand(c.id)}
                >
                  <div className="case-id-col">
                    <span className="case-id-badge font-mono">{c.id}</span>
                    <span className="case-date">{c.createdAt}</span>
                  </div>

                  <div className="case-subject-col">
                    <div className="field-tags-wrapper">
                      {(c.field || c.changedFields || "Applicant Details")
                        .split(",")
                        .map((f, i) => (
                          <span key={i} className="case-field-tag">
                            {f.trim()}
                          </span>
                        ))}
                    </div>
                    <span className="case-change-preview">
                      {diffItems.length > 1
                        ? `${diffItems.length} fields requested for change`
                        : `Requested: ${diffItems[0]?.requested || c.requestedValue}`}
                    </span>
                  </div>

                  <div className="case-meta-col">
                    <span className={getStatusBadgeClass(c.status)}>
                      {c.status || "Submitted"}
                    </span>
                    <span className="case-priority-tag">{c.priority || "Standard"}</span>
                    <span className="expand-chevron">
                      {isExpanded ? "▲" : "▼"}
                    </span>
                  </div>
                </div>

                {/* Progress Tracking Steps */}
                <div className="case-progress-bar-wrap">
                  <div className="case-track-steps">
                    {/* Step 1: Submitted */}
                    <div className="case-track-node is-done">
                      <span className="track-dot">✓</span>
                      <span className="track-node-label">Submitted</span>
                    </div>

                    <div className={`case-track-line ${stage >= 2 ? "is-done" : ""}`} />

                    {/* Step 2: In Review */}
                    <div className={`case-track-node ${stage >= 2 ? (stage === 2 && !isRejected ? "is-active" : "is-done") : ""}`}>
                      <span className="track-dot">{stage > 2 ? "✓" : "2"}</span>
                      <span className="track-node-label">In Review</span>
                    </div>

                    <div className={`case-track-line ${stage >= 3 ? "is-done" : ""}`} />

                    {/* Step 3: Record Updated or Rejected */}
                    <div className={`case-track-node ${stage >= 3 ? "is-done" : isRejected ? "is-rejected" : ""}`}>
                      <span className="track-dot">{stage >= 3 ? "✓" : isRejected ? "✕" : "3"}</span>
                      <span className="track-node-label">{isRejected ? "Rejected" : "Record Updated"}</span>
                    </div>
                  </div>
                </div>

                {/* Expandable Case Details */}
                {isExpanded && (
                  <div className="case-expanded-body">
                    {/* Multi-field diff comparison table */}
                    <div className="case-diff-section">
                      <span className="diff-heading">Requested Changes Breakdown</span>
                      <div className="case-diff-table-wrap">
                        <table className="case-diff-table">
                          <thead>
                            <tr>
                              <th>Field</th>
                              <th>Current Value</th>
                              <th>Requested Value</th>
                            </tr>
                          </thead>
                          <tbody>
                            {diffItems.map((item, idx) => (
                              <tr key={idx}>
                                <td className="font-semibold text-white">{item.fieldName}</td>
                                <td className="text-muted">{item.current || "—"}</td>
                                <td className="text-gold font-semibold">{item.requested}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {c.reason && (
                      <div className="case-remark-box">
                        <span className="remark-lbl">Reason for Request:</span>
                        <p className="remark-text">"{c.reason}"</p>
                      </div>
                    )}

                    {c.deskRemark && (
                      <div className="case-desk-update">
                        <span className="desk-dot" />
                        <div>
                          <strong>Latest Progress Note:</strong>
                          <p>{c.deskRemark}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
