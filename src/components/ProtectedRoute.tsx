// =============================================================================
// ProtectedRoute - Guard Pattern
// Wraps authenticated routes, redirects to /login if not authenticated
// =============================================================================

import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0F172A]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-[#334155] border-t-[#EF4444] rounded-full animate-spin" />
          <p className="text-[#94A3B8] text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
