import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { FullscreenLoader } from './components/ui/FullscreenLoader';

const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/auth/ResetPasswordPage'));
const VerifyEmailPage = lazy(() => import('./pages/auth/VerifyEmailPage'));
const DashboardPage = lazy(() => import('./pages/dashboard/DashboardPage'));
const ProfilePage = lazy(() => import('./pages/dashboard/ProfilePage'));
const JobsPage = lazy(() => import('./pages/candidate/JobsPage'));
const SavedJobsPage = lazy(() => import('./pages/candidate/SavedJobsPage'));
const ApplicationsPage = lazy(() => import('./pages/candidate/ApplicationsPage'));
const ResumesPage = lazy(() => import('./pages/candidate/ResumesPage'));
const NotificationsPage = lazy(() => import('./pages/candidate/NotificationsPage'));
const EmployerProfilePage = lazy(() => import('./pages/candidate/EmployerProfilePage'));
const EmployerJobsPage = lazy(() => import('./pages/employer/EmployerJobsPage'));
const EmployerApplicationsPage = lazy(() => import('./pages/employer/EmployerApplicationsPage'));
const EmployerInterviewsPage = lazy(() => import('./pages/employer/EmployerInterviewsPage'));
const EmployerNotificationsPage = lazy(() => import('./pages/employer/EmployerNotificationsPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

export default function App() {
  return (
    <Suspense fallback={<FullscreenLoader />}>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/saved-jobs" element={<SavedJobsPage />} />
          <Route path="/applications" element={<ApplicationsPage />} />
          <Route path="/resumes" element={<ResumesPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/employers/:userId" element={<EmployerProfilePage />} />
          <Route path="/employer/jobs" element={<EmployerJobsPage />} />
          <Route path="/employer/applications" element={<EmployerApplicationsPage />} />
          <Route path="/employer/interviews" element={<EmployerInterviewsPage />} />
          <Route path="/employer/notifications" element={<EmployerNotificationsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
