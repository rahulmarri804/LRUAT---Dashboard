import React, { useState } from "react";
import { login, setToken, apiFetch } from "../../api/client";

function LoginPage({ onLoginSuccess, onGoToRegister }) {
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !pwd) {
      setError("Email and password are required.");
      return;
    }

    try {
      const res = await login(email.trim(), pwd); 
      if (!res?.token) throw new Error("No token returned");

      setToken(res.token);

      let user = res.user;
      if (!user) {
        try {
          const me = await apiFetch("/auth/me", { method: "GET" });
          user = me?.user || null;
        } catch (_) {
          
        }
      }

      onLoginSuccess(user || { email: email.trim() });
    } catch (err) {
      setError(err?.message || "Login failed.");
    }
  };

  return (
    <div className="app-shell">
      <div className="auth-card">
        <h1 className="app-title">LRUAT Login</h1>
        <p className="app-subtitle">
          Sign in to access the anomaly dashboard.
        </p>

        <form onSubmit={handleSubmit} className="form">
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

          {error && <p className="error-text">{error}</p>}

          <button type="submit" className="btn primary-btn">
            Login
          </button>
        </form>

        <p className="helper-text" style={{ marginTop: "10px" }}>
          Don&apos;t have an account?{" "}
          <button
            type="button"
            className="link-btn"
            onClick={onGoToRegister}
          >
            Create one
          </button>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;