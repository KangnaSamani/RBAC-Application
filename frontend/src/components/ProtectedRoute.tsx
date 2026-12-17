
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

interface ProtectedRouteProps {
  children: React.ReactNode;
  pageName?: string;
}

function ProtectedRoute({ children, pageName }: ProtectedRouteProps) {
  const { isAuthenticated, loading, hasPermission } = useAuth();

  // Wait until authentication is checked
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg text-gray-600">
          Checking authentication...
        </p>
      </div>
    );
  }

  // Redirect if the user is not logged in
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check whether the user can view this page
  if (pageName && !hasPermission(pageName, "view")) {

    // Redirect to Dashboard if the user has Dashboard access
    if (pageName !== "Dashboard" && hasPermission("Dashboard", "view")) {
      return <Navigate to="/dashboard" replace />;
    }

    // Display access denied if Dashboard access is also unavailable
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-red-600">
            Access Denied
          </h1>
          <p className="mt-3 text-gray-600">
            You do not have permission to access this page.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export default ProtectedRoute;
