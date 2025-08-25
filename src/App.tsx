import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Toaster } from '@/components/ui/sonner';
import { LoginPage } from '@/pages/LoginPage';
import { SignupPage } from '@/pages/SignupPage';
import { RequestPasswordResetPage } from '@/pages/RequestPasswordResetPage';
import { ResetPasswordPage } from '@/pages/ResetPasswordPage';
import { VerifyEmailPage } from '@/pages/VerifyEmailPage';
import { EmailSentPage } from '@/pages/EmailSentPage';
import { DashboardOverview } from '@/pages/DashboardOverview';
import { AdminsPage } from '@/pages/AdminsPage';
import { AdminDetailPage } from '@/pages/AdminDetailPage';
import { EmailsPage } from '@/pages/EmailsPage';
import { TeachersPage } from '@/pages/TeachersPage';
import { StudentsPage } from '@/pages/StudentsPage';
import { SuperAdminDashboard } from '@/pages/SuperAdminDashboard';
import { AnnouncementsPage } from '@/pages/AnnouncementsPage';
import { AuditLogsPage } from '@/pages/AuditLogsPage';
import { SettingsPage } from '@/pages/SettingsPage';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/request-password-reset" element={<RequestPasswordResetPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/super-admin/verify/:token" element={<VerifyEmailPage />} />
            <Route path="/email-sent" element={<EmailSentPage />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <SuperAdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/overview"
              element={
                <ProtectedRoute>
                  <DashboardOverview />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/admins"
              element={
                <ProtectedRoute>
                  <AdminsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/admins/:id"
              element={
                <ProtectedRoute>
                  <AdminDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/emails"
              element={
                <ProtectedRoute>
                  <EmailsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/teachers"
              element={
                <ProtectedRoute>
                  <TeachersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/students"
              element={
                <ProtectedRoute>
                  <StudentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/ads"
              element={
                <ProtectedRoute>
                  <AnnouncementsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/logs"
              element={
                <ProtectedRoute>
                  <AuditLogsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/settings"
              element={
                <ProtectedRoute>
                  <SettingsPage />
                </ProtectedRoute>
              }
            />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Routes>
          <Toaster />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;