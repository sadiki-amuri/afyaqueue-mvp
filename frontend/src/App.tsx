import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Navbar } from "./components/Navbar";
import { AuthPage } from "./pages/AuthPage";
import { SlotsPage } from "./pages/SlotsPage";
import { MyAppointmentsPage } from "./pages/MyAppointmentsPage";
import { StaffDashboardPage } from "./pages/StaffDashboardPage";

function Protected({ children }: { children: React.ReactNode }) {
  const { token } = useAuth();
  return token ? <>{children}</> : <Navigate to="/auth" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/slots" element={<Protected><SlotsPage /></Protected>} />
          <Route path="/my-visits" element={<Protected><MyAppointmentsPage /></Protected>} />
          <Route path="/staff" element={<Protected><StaffDashboardPage /></Protected>} />
          <Route path="*" element={<Navigate to="/slots" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

