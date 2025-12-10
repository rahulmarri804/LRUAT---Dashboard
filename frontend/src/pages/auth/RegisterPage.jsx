import React, { useState } from "react";
import { apiFetch } from "../../api/client";

function RegisterPage({ onGoToLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [pwd2, setPwd2] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setDone(false);

    if (!name.trim() || !email.trim() || !pwd.trim() || !pwd2.trim()) {
      setError("All fields are required.");
      return;
    }
    if (pwd !== pwd2) {
      setError("Passwords do not match.");
      return;
    }

    try {
      await apiFetch("/auth/register", {
        method: "POST",
        auth: false,
        body: { name: name.trim(), email: email.trim(), password: pwd },
      });

      setDone(true);
      setName("");
      setEmail("");
      setPwd("");
      setPwd2("");
    } catch (err) {
      setError(err?.message || "Registration failed.");
    }
  };

  return (
    <div className="app-shell">
      <div className="auth-card">
        <h1 className="app-title">Create Account</h1>
        <p className="app-subtitle">
          This account is for the dashboard UI only.
        </p>

        <form onSubmit={handleSubmit} className="form">
          <label className="form-label">
            Name
            <input
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
          </label>
          <label className="form-label">
            Email
            <input
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>
          <label className="form-label">
            Password
            <input
              type="password"
              className="input"
              value={pwd}
              onChange={(e) => setPwd(e.target.value)}
            />
          </label>
          <label className="form-label">
            Confirm Password
            <input
              type="password"
              className="input"
              value={pwd2}
              onChange={(e) => setPwd2(e.target.value)}
            />
          </label>

          {error && <p className="error-text">{error}</p>}
          {done && (
            <p className="helper-text">
              Account created. You can now{" "}
              <button
                type="button"
                className="link-btn"
                onClick={onGoToLogin}
              >
                log in
              </button>
              .
            </p>
          )}

          <button type="submit" className="btn primary-btn">
            Register
          </button>
        </form>

        <p className="helper-text" style={{ marginTop: "10px" }}>
          Already have an account?{" "}
          <button type="button" className="link-btn" onClick={onGoToLogin}>
            Go to login
          </button>
        </p>
      </div>
    </div>
  );
}

export default RegisterPage;