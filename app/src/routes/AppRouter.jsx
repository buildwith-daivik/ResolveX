
import {
  BrowserRouter,
  Route,
  Routes,
  Navigate,
  Outlet,
  useLocation,
} from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import { UserPortalProvider } from '../context/UserPortalContext';

import AdminLayout from '../layouts/AdminLayout';
import RootLayout from '../layouts/RootLayout';
import UserPortalLayout from '../layouts/UserPortalLayout';

import AuthPage from '../pages/AuthPage';
import HomePage from '../pages/HomePage';
import NotFoundPage from '../pages/NotFoundPage';
import PlaceholderPage from '../pages/PlaceholderPage';

import AdminAnalyticsPage from '../pages/admin/AdminAnalyticsPage';
import AdminAutomationPage from '../pages/admin/AdminAutomationPage';
import AdminComplaintsPage from '../pages/admin/AdminComplaintsPage';
import AdminOverviewPage from '../pages/admin/AdminOverviewPage';
import AdminPlaceholderSubpage from '../pages/admin/AdminPlaceholderSubpage';

import ComplaintDetails from '../pages/portal/ComplaintDetails';
import MyComplaints from '../pages/portal/MyComplaints';
import Notifications from '../pages/portal/Notifications';
import SubmitComplaint from '../pages/portal/SubmitComplaint';
import UserDashboard from '../pages/portal/UserDashboard';
import UserProfile from '../pages/portal/UserProfile';

// Protect routes that require a signed-in user.
function RequireAuth() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div>Loading ResolveX...</div>;
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/auth?mode=signin"
        replace
        state={{ from: location }}
      />
    );
  }

  return <Outlet />;
}

// Protect routes that require staff or admin access.
function RequireStaff() {
  const { isAuthenticated, profile, loading } = useAuth();

  if (loading) {
    return <div>Loading ResolveX...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth?mode=signin" replace />;
  }

  if (!profile || !['staff', 'admin'].includes(profile.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

/**
 * Central application router.
 */
export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/auth" element={<AuthPage />} />

        {/* Admin Portal - Staff/Admin Only */}
        <Route element={<RequireStaff />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverviewPage />} />

            <Route
              path="complaints"
              element={<AdminComplaintsPage />}
            />

            <Route
              path="departments"
              element={
                <AdminPlaceholderSubpage
                  title="Departments"
                  description="Department directory, staff rosters, and SLA targets will appear here."
                />
              }
            />

            <Route path="automation" element={<AdminAutomationPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />

            <Route
              path="settings"
              element={
                <AdminPlaceholderSubpage
                  title="Admin Settings"
                  description="Workspace configuration, notification thresholds, and escalation policies will appear here."
                />
              }
            />
          </Route>
        </Route>

        {/* Public Information Pages */}
        <Route
          path="/analytics"
          element={
            <PlaceholderPage
              title="Analytics Dashboard"
              description="The Analytics Dashboard screen will be implemented as part of the upcoming admin portal screens."
            />
          }
        />

        <Route
          path="/docs"
          element={
            <PlaceholderPage
              title="Documentation"
              description="ResolveX platform guides and API documentation will appear here."
            />
          }
        />

        <Route
          path="/security"
          element={
            <PlaceholderPage
              title="Security"
              description="Enterprise security, role-based access control, and audit trail details will appear here."
            />
          }
        />

        <Route
          path="/privacy"
          element={
            <PlaceholderPage
              title="Privacy Policy"
              description="ResolveX data handling and privacy policy information will appear here."
            />
          }
        />

        {/* User Portal - Authenticated Users */}
        <Route element={<RequireAuth />}>
          <Route
            element={
              <UserPortalProvider>
                <UserPortalLayout />
              </UserPortalProvider>
            }
          >
            <Route path="/dashboard" element={<UserDashboard />} />
            <Route path="/complaints/new" element={<SubmitComplaint />} />
            <Route path="/complaints" element={<MyComplaints />} />
            <Route path="/complaints/:id" element={<ComplaintDetails />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/profile" element={<UserProfile />} />
          </Route>
        </Route>

        {/* 404 */}
        <Route element={<RootLayout />}>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
