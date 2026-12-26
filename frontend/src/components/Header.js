
"use client";

import { Bell, Search, UserCircle } from "lucide-react";

export default function Header() {
  return (
    <header className="dashboard-header">
      <div className="header-search">
        <Search size={18} />
        <input type="text" placeholder="Search projects, tests, reports..." />
      </div>

      <div className="header-actions">
        <button className="notification-button" aria-label="Notifications">
          <Bell size={19} />
          <span></span>
        </button>

        <div className="header-profile">
          <UserCircle size={31} />
          <div>
            <strong>QA Engineer</strong>
            <span>Administrator</span>
          </div>
        </div>
      </div>
    </header>
  );
}
