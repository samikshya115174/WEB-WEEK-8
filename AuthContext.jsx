// Import React context utilities and the API client plus token setter.
import { createContext, useContext, useMemo, useState } from "react";
import api, { setAccessToken } from "../services/api";

// Create a context that shares authentication state across the app.
const AuthContext = createContext(null);

// Provide login, signup, logout, and current-user state to child components.
export function AuthProvider({ children }) {
  // Keep the JWT only in memory; refreshing the page requires signing in again.
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);

  // Save the JWT in the API client's memory and update the React session state.
  function saveSession(data) {
    setAccessToken(data.token);
    setToken(data.token);
    setUser(data.user);
  }

  // Register an account and establish the returned in-memory session.
  async function signup(formData) {
    const response = await api.post("/auth/signup", formData);
    saveSession(response.data);
    return response.data;
  }

  // Authenticate an existing account and establish the returned in-memory session.
  async function login(formData) {
    const response = await api.post("/auth/login", formData);
    saveSession(response.data);
    return response.data;
  }

  // Notify the API and discard the in-memory token and profile.
  async function logout() {
    try {
      if (token) await api.post("/auth/logout");
    } finally {
      setAccessToken(null);
      setToken(null);
      setUser(null);
    }
  }

  // Memoize context values to avoid unnecessary consumer renders.
  const value = useMemo(
    () => ({ token, user, checking: false, signup, login, logout }),
    [token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Provide a small hook so components can access authentication state.
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
