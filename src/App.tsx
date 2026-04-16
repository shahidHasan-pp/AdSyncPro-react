// =============================================================================
// App - Root Component
// React Router configuration with protected routes
// =============================================================================

import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import CampaignsPage from "./pages/CampaignsPage";
import DashboardPage from "./pages/DashboardPage";
import CreatorAuthorizePage from "./pages/CreatorAuthorizePage";
import CreatorAuthorizedPage from "./pages/CreatorAuthorizedPage";

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/creator/authorize/:videoId" element={<CreatorAuthorizePage />} />
      <Route path="/creator/authorized" element={<CreatorAuthorizedPage />} />

      {/* Protected routes - Guard pattern */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/campaigns" element={<CampaignsPage />} />
          <Route path="/campaigns/:id" element={<DashboardPage />} />
        </Route>
      </Route>

      {/* Default redirect */}
      <Route path="*" element={<Navigate to="/campaigns" replace />} />
    </Routes>
  );
}
