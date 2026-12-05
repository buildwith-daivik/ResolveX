import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { UserPortalProvider } from '../context/UserPortalContext';
import RootLayout from '../layouts/RootLayout';
import UserPortalLayout from '../layouts/UserPortalLayout';
import HomePage from '../pages/HomePage';
import NotFoundPage from '../pages/NotFoundPage';
import PlaceholderPage from '../pages/PlaceholderPage';
import ComplaintDetails from '../pages/portal/ComplaintDetails';
import MyComplaints from '../pages/portal/MyComplaints';
import Notifications from '../pages/portal/Notifications';
import SubmitComplaint from '../pages/portal/SubmitComplaint';
import UserDashboard from '../pages/portal/UserDashboard';
import UserProfile from '../pages/portal/UserProfile';

/**
 * Central application router.
 */
export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/auth"
          element={
            <PlaceholderPage
              title="Authentication"
              description="The Sign-in, Sign-up, and Password Reset screen will be built in the next step."
            />
          }
        />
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

        {/* ResolveX User Portal Routes */}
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

        <Route element={<RootLayout />}>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
