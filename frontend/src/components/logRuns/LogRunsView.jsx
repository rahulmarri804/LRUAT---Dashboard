import React, { useEffect, useState } from "react";
import { apiFetch } from "../../api/client.js";
import LogRunDetail from "./LogRunDetail"; 

function LogRunsView() {
  const [runs, setRuns] = useState([]);
  const [selectedRun, setSelectedRun] = useState(null);
  const [loadingRuns, setLoadingRuns] = useState(false);
  const [error, setError] = useState("");
  const [uploadName, setUploadName] = useState("");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const fetchRuns = async () => {
    setLoadingRuns(true);
    setError("");
    try {
      const data = await apiFetch("/log-runs");
      setRuns(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message || "Failed to load log runs");
    } finally {
      setLoadingRuns(false);
    }
  };

  useEffect(() => {
    fetchRuns();
  }, []);

  const handleFileChange = (e) => {
    setFile(e.target.files?.[0] || null);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setError("");

    if (!uploadName.trim()) {
      setError("Please provide a run name.");
      return;
    }
    if (!file) {
      setError("Please select a CSV file.");
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("name", uploadName.trim());

      const res = await apiFetch("/log-runs", {
        method: "POST",
        body: fd,
      });
      
      const createdRun = res?.run || res || null;

      setUploadName("");
      setFile(null);
      // Reset file input visually if needed
      document.querySelector('input[type="file"]').value = "";

      // Refresh list
      await fetchRuns();
      
      // Auto-open the new run
      if (createdRun && createdRun._id) {
        setSelectedRun(createdRun);
      }
      
      // Notify alerts view to refresh if needed
      window.dispatchEvent(new CustomEvent("alerts:refresh"));
    } catch (e2) {
      setError(e2.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  if (selectedRun) {
    return (
      <LogRunDetail 
        run={selectedRun} 
        onBack={() => setSelectedRun(null)} 
      />
    );
  }

  return (
    <div className="grid-2">
      <div className="card">
        <div className="card-header">
          <h2>Log Runs</h2>
          <button className="btn ghost-btn small" onClick={fetchRuns}>
            Refresh
          </button>
        </div>
        {error && <p className="error-text">{error}</p>}

        <form className="form upload-form" onSubmit={handleUpload}>
          <label className="form-label">
            Run Name
            <input
              className="input"
              value={uploadName}
              onChange={(e) => setUploadName(e.target.value)}
              placeholder="e.g., Oct 10 – Printer logs"
            />
          </label>
          <label className="form-label">
            CSV File
            <input type="file" accept=".csv" onChange={handleFileChange} />
          </label>
          <p className="helper-text">
            Expected columns:{" "}
            <span className="code">ts,resource_type,resource_id,amount</span>
          </p>
          <button
            type="submit"
            className="btn primary-btn"
            disabled={uploading}
          >
            {uploading ? "Uploading…" : "Upload & Analyze"}
          </button>
        </form>

        {loadingRuns ? (
          <p>Loading runs…</p>
        ) : runs.length === 0 ? (
          <p className="muted-text">No runs yet. Upload a CSV to create one.</p>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Status</th>
                  <th>Events</th>
                  <th>Alerts</th>
                  <th>Alert rate/1k</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((r) => (
                  <tr
                    key={r._id}
                    className="cursor-pointer hover:bg-white/5"
                    onClick={() => setSelectedRun(r)}
                  >
                    <td>{r.name}</td>
                    <td>{r.status}</td>
                    <td>{r.numEvents}</td>
                    <td>{r.numAlerts}</td>
                    <td>
                      {r.summary?.alertRatePer1k
                        ? r.summary.alertRatePer1k.toFixed(1)
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Run Analysis</h2>
        </div>
        <div className="p-4 text-center">
            <div className="mb-4 text-gray-400">
               <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mx-auto"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
            </div>
            <p className="muted-text">
              Select a run from the list on the left to view the interactive 
              <strong> Anomaly Dashboard</strong>.
            </p>
            <p className="helper-text mt-2">
              The dashboard includes timeline visualization, resource breakdown, and extensive metadata inspection.
            </p>
        </div>
      </div>
    </div>
  );
}

export default LogRunsView;