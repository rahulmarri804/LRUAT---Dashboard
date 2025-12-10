import React, { useEffect, useState } from "react";
import LoginPage from "./pages/auth/LoginPage.jsx";
import RegisterPage from "./pages/auth/RegisterPage.jsx";
import DashboardPage from "./pages/dashbaord/DashboardPage.jsx";
import { apiFetch, getToken, setToken } from "./api/client";

const CURRENT_USER_KEY = "currentUser";

function loadCurrentUser() {
  try {
    const raw = window.localStorage.getItem(CURRENT_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [page, setPage] = useState("login"); 

  useEffect(() => {
    (async () => {
      if (!getToken()) return;
      try {
        const me = await apiFetch("/auth/me");
        if (me?.user) {
          setCurrentUser(me.user);
          window.localStorage.setItem("currentUser", JSON.stringify(me.user));
          setPage("dashboard");
        } else {
          setToken("");
        }
      } catch {
        setToken("");
      }
    })();
  }, []);

  useEffect(() => {
    const u = loadCurrentUser();
    if (u) {
      setCurrentUser(u);
      setPage("dashboard");
    }
  }, []);

  if (page === "register") {
    return (
      <RegisterPage
        onGoToLogin={() => {
          setPage("login");
        }}
      />
    );
  }

  if (page === "login" && !currentUser) {
    return (
      <LoginPage
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setPage("dashboard");
        }}
        onGoToRegister={() => setPage("register")}
      />
    );
  }

  return (
    <DashboardPage
      user={currentUser}
      onLogout={() => {
        setToken("");
        window.localStorage.removeItem("currentUser");
        setCurrentUser(null);
        setPage("login");
      }}
    />
  );
}

export default App;
