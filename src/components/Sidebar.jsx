import React from "react";

function ValoriaLogo() {
  return (
    <div className="sidebar-brand-wrapper">
      <svg
        aria-hidden="true"
        className="brand-symbol sidebar-symbol"
        viewBox="0 0 64 64"
      >
        <path d="M10 48V29a22 22 0 0 1 44 0v19H43c-7 0-10-4-11-12-1 8-4 12-11 12H10Z" />
        <circle cx="32" cy="27" r="8" />
        <path d="M10 48h11c7 0 10 4 11 12 1-8 4-12 11-12h11" />
      </svg>
      <div className="brand-text-group">
        <span className="brand-name">VALORIA</span>
      </div>
    </div>
  );
}

export default function Sidebar({
  activeTab,
  onSelectTab,
  student,
  onSignOut,
}) {
  const initials = student?.fullname
    ? student.fullname
        .split(" ")
        .filter(Boolean)
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "ST";

  const navItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7" rx="2" />
          <rect x="14" y="3" width="7" height="7" rx="2" />
          <rect x="14" y="14" width="7" height="7" rx="2" />
          <rect x="3" y="14" width="7" height="7" rx="2" />
        </svg>
      ),
    },
    {
      id: "details",
      label: "Applicant Details",
      icon: (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
          <polyline points="10 9 9 9 8 9" />
        </svg>
      ),
    },
    {
      id: "program",
      label: "Program Details",
      icon: (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
          <path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
      ),
    },
    {
      id: "policy",
      label: "Policy & Guidelines",
      icon: (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      ),
    },
    {
      id: "payment",
      label: "Workforce L&D Charges",
      icon: (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
          <line x1="1" y1="10" x2="23" y2="10" />
        </svg>
      ),
    },
  ];

  return (
    <aside className="portal-sidebar">
      <div className="sidebar-header">
        <ValoriaLogo />
      </div>

      <nav className="sidebar-nav" aria-label="Portal Navigation">
        <ul className="nav-list">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <li key={item.id} className="nav-item">
                <button
                  type="button"
                  className={`nav-button ${isActive ? "is-active" : ""}`}
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? "page" : undefined}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-label">{item.label}</span>
                  {isActive && <span className="active-glow-pill" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="sidebar-footer">
        <div className="user-profile-widget">
          <div className="user-avatar-frame">
            <span className="user-initials">{initials}</span>
            <span className="avatar-status-dot" title="Authenticated student" />
          </div>
          <div className="user-meta">
            <div className="user-name">{student?.fullname || "Student Name"}</div>
            <div className="user-email" title={student?.email}>
              {student?.email || "student@valoria.tech"}
            </div>
          </div>
        </div>

        <button
          type="button"
          className="sidebar-signout-btn"
          onClick={onSignOut}
          title="Sign out of student portal"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
