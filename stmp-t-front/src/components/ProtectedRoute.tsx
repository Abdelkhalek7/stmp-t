import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

interface ProtectedRouteProps {
  allowedRoles?: string[];
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to their appropriate dashboard if they try to access an unauthorized route
    switch (user.role) {
      case "admin":
        return <Navigate to="/admin" replace />;
      case "teacher":
        return <Navigate to="/teacher" replace />;
      case "student":
        return <Navigate to="/student" replace />;
      default:
        return <Navigate to="/login" replace />;
    }
  }

  // If the user is authenticated, has the role, but there's no nested component to render
  // (e.g., they hit the root `/` path which has the ProtectedRoute but no explicit children)
  // we should default to their dashboard to avoid a blank white page.
  // We use standard Outlet but check if we're exactly at the root to force a redirect.
  if (window.location.pathname === "/") {
      switch (user.role) {
        case "admin": return <Navigate to="/admin" replace />;
        case "teacher": return <Navigate to="/teacher" replace />;
        case "student": return <Navigate to="/student" replace />;
      }
  }

  return <Outlet />;
}
