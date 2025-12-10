import React, { useEffect, useState } from "react";
import { apiFetch } from "../../api/client.js";
import { riskLevel } from "../../utils/risk.js";

function normalizeAlerts(raw) {
  const list = Array.isArray(raw) ? raw : (raw?.alerts || []);
  return list.map((a) => {
    const evt = a.event || {};
    return {
      _id: a._id || a.id || evt._id || `${(evt.resource_id || "res")}-${a.ts || evt.ts || ""}`,
      createdAt: a.createdAt || a.ts || evt.ts || null,
      resource_type: a.resource_type || a.resourceType || evt.resource_type || "-",
      resource_id: a.resource_id || a.resourceId || evt.resource_id || "",
      risk: (typeof a.risk === "number" ? a.risk : (typeof a.score === "number" ? a.score : 0)),
      reasons: Array.isArray(a.reasons) ? a.reasons : (Array.isArray(a.hits) ? a.hits : (a.reason ? [a.reason] : [])),
      status: a.status || "open",
    };
  }).sort((x, y) => {
    const tx = x.createdAt ? new Date(x.createdAt).getTime() : 0;
    const ty = y.createdAt ? new Date(y.createdAt).getTime() : 0;
    return ty - tx;
  });
}

function AlertsView() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const [resourceType, setResourceType] = useState("printer");
  const [resourceId, setResourceId] = useState("PRN-1");
  const [amount, setAmount] = useState(50);
  const [ts, setTs] = useState(new Date().toISOString().slice(0, 16));

  const fetchAlerts = async () => {
    setLoading(true);
    setErr("");
    try {
      const data = await apiFetch("/alerts?limit=100");
      const normalized = normalizeAlerts(data);
      setAlerts(normalized);
    } catch (e) {
      setErr(e.message || "Failed to load alerts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
    const onRefresh = () => fetchAlerts();
    window.addEventListener("alerts:refresh", onRefresh);
    return () => window.removeEventListener("alerts:refresh", onRefresh);
  }, []);

  const handleSendTestEvent = async (e) => {
    e.preventDefault();
    setErr("");

    try {
      const isoTs = ts ? new Date(ts).toISOString() : new Date().toISOString();

      await apiFetch("/events", {
        method: "POST",
        body: JSON.stringify({
          resource_type: resourceType,
          resource_id: resourceId,
          amount: Number(amount),
          ts: isoTs,
        }),
      });

      await fetchAlerts();
    } catch (e2) {
      setErr(e2.message || "Failed to send test event");
    }
  };

  return (
    <div className="grid-2">
      <div className="card">
        <div className="card-header">
          <h2>Alerts</h2>
          <button className="btn ghost-btn small" onClick={fetchAlerts}>
            Refresh
          </button>
        </div>
        {err && <p className="error-text">{err}</p>}
        {loading ? (
          <p>Loading alerts…</p>
        ) : alerts.length === 0 ? (
          <p className="muted-text">No alerts yet.</p>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Resource</th>
                  <th>Risk</th>
                  <th>Reasons</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {alerts.map((a) => (
                  <tr key={a._id}>
                    <td>
                      {a.createdAt
                        ? new Date(a.createdAt).toLocaleString()
                        : "-"}
                    </td>
                    <td>
                      {a.resource_type || a.resourceType || "-"}
                      <br />
                      <span className="muted-text">
                        {a.resource_id || a.resourceId || ""}
                      </span>
                    </td>
                    <td>
                      <span className={`risk-badge risk-${riskLevel(a.risk)}`}>
                        {a.risk?.toFixed ? a.risk.toFixed(2) : a.risk}
                      </span>
                    </td>
                    <td className="reasons-cell">
                      {Array.isArray(a.reasons)
                        ? a.reasons.join("; ")
                        : a.reason || "-"}
                    </td>
                    <td>{a.status || "open"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Send Test Event</h2>
        </div>
        <form className="form" onSubmit={handleSendTestEvent}>
          <label className="form-label">
            Resource Type
            <select
              className="input"
              value={resourceType}
              onChange={(e) => setResourceType(e.target.value)}
            >
              <option value="printer">Printer</option>
              <option value="room">Study Room</option>
              <option value="workstation">Workstation</option>
              <option value="equipment_rental">Equipment Rental</option>
              <option value="gate_access">Gate Access</option>
              <option value="book_checkout">Book Checkout</option>
              <option value="kiosk_login">Kiosk Login</option>
            </select>
          </label>
          <label className="form-label">
            Resource ID
            <input
              className="input"
              value={resourceId}
              onChange={(e) => setResourceId(e.target.value)}
            />
          </label>
          <label className="form-label">
            Amount (pages/mins)
            <input
              type="number"
              className="input"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min={1}
            />
          </label>
          <label className="form-label">
            Timestamp
            <input
              type="datetime-local"
              className="input"
              value={ts}
              onChange={(e) => setTs(e.target.value)}
            />
          </label>
          <button type="submit" className="btn primary-btn">
            Submit Event
          </button>
          <p className="helper-text">
            Use a large amount or after-hours time to trigger anomalies.
          </p>
        </form>
      </div>
    </div>
  );
}

export default AlertsView;