// Import navigation and outlet helpers from React Router.
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Render a loading state, redirect signed-out users, or show protected pages.
export default function ProtectedRoute() {
  const { token, checking } = useAuth();

  // Wait until the app has checked any saved token with the backend.
  if (checking) return <div className="screen-center">Checking your session…</div>;

  // Send unauthenticated visitors to the login page.
  if (!token) return <Navigate to="/login" replace />;

  // Render the nested protected route after authentication succeeds.
  return <Outlet />;
}
