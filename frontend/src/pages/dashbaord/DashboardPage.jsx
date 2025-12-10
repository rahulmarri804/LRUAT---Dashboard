import React, { useState } from "react";
import AlertsView from "../../components/alerts/AlertsView.jsx";
import LogRunsView from "../../components/logRuns/LogRunsView.jsx";
import RulesView from "../../components/rules/RulesView.jsx";   
import { setToken } from "../../api/client";

const CURRENT_USER_KEY = "currentUser";

function loadCurrentUser() {
  try {
    const raw = window.localStorage.getItem(CURRENT_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function clearCurrentUser() {
  window.localStorage.removeItem(CURRENT_USER_KEY);
}

function DashboardPage({ onLogout }) {
  const [activeTab, setActiveTab] = useState("alerts");
  const user = loadCurrentUser();

  function handleLogout() {
    clearCurrentUser();
    setToken("");
    onLogout?.();
  }

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div>
          <h1 className="app-title">LRUAT Dashboard</h1>
          <p className="app-subtitle">
            Real-time and batch anomaly monitoring
          </p>
        </div>
        <div className="top-bar-right">
          <span className="pill">
            {user ? user.name || user.email : "Admin"}
          </span>
          <button className="btn ghost-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="main-layout">
        <nav className="tabs">
          <button
            className={`tab ${activeTab === "alerts" ? "active" : ""}`}
            onClick={() => setActiveTab("alerts")}
          >
            Alerts
          </button>
          <button
            className={`tab ${activeTab === "logRuns" ? "active" : ""}`}
            onClick={() => setActiveTab("logRuns")}
          >
            Log Runs (24h)
          </button>
          <button
            className={`tab ${activeTab === "rules" ? "active" : ""}`}
            onClick={() => setActiveTab("rules")}
          >
            Rules Engine
          </button>
        </nav>

        <section className="tab-content">
          {activeTab === "alerts" && <AlertsView />}
          {activeTab === "logRuns" && <LogRunsView />}
          {activeTab === "rules" && <RulesView />} 
        </section>
      </main>
    </div>
  );
}

export default DashboardPage;