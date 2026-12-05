import { BrowserRouter, Route, Routes } from 'react-router-dom';
import RootLayout from '../layouts/RootLayout';
import AdminLayout from '../layouts/AdminLayout';
import HomePage from '../pages/HomePage';
import AuthPage from '../pages/AuthPage';
import AdminOverviewPage from '../pages/admin/AdminOverviewPage';
import AdminComplaintsPage from '../pages/admin/AdminComplaintsPage';
import AdminAnalyticsPage from '../pages/admin/AdminAnalyticsPage';
import AdminAutomationPage from '../pages/admin/AdminAutomationPage';
import AdminPlaceholderSubpage from '../pages/admin/AdminPlaceholderSubpage';
import PlaceholderPage from '../pages/PlaceholderPage';
import NotFoundPage from '../pages/NotFoundPage';

/**
 * Central application router.
 */
export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/auth" element={<AuthPage />} />

        {/* Isolated Admin Portal Routes */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminOverviewPage />} />
          <Route path="complaints" element={<AdminComplaintsPage />} />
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
        <Route element={<RootLayout />}>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
