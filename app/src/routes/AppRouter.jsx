import { BrowserRouter, Route, Routes } from 'react-router-dom';
import RootLayout from '../layouts/RootLayout';
import HomePage from '../pages/HomePage';
import AuthPage from '../pages/AuthPage';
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
