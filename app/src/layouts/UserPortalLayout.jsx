import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import PortalTopBar from '../components/portal/PortalTopBar';
import UserSidebar from '../components/portal/UserSidebar';

const ROUTE_TITLES = {
  '/dashboard': 'Overview',
  '/complaints': 'My Complaints',
  '/complaints/new': 'Report an Issue',
  '/notifications': 'Notifications',
  '/profile': 'Profile',
};

function getDefaultTopBarProps(pathname) {
  if (pathname.startsWith('/complaints/') && pathname !== '/complaints/new') {
    const ticketId = pathname.slice('/complaints/'.length);
    return {
      title: ticketId || 'Complaint Details',
      backTo: '/complaints',
      backLabel: 'My Complaints',
      breadcrumbId: ticketId,
    };
  }
  return {
    title: ROUTE_TITLES[pathname] ?? 'User Portal',
  };
}

/**
 * Shared User Portal shell combining the Midnight Navy sidebar, top app bar,
 * and Cloud White main workspace container.
 */
export default function UserPortalLayout({ children, topBarProps }) {
  const { pathname } = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [topBarConfig, setTopBarConfig] = useState(null);

  useEffect(() => {
    setSidebarOpen(false);
    setTopBarConfig(null);
  }, [pathname]);

  useEffect(() => {
    if (!sidebarOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSidebarOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [sidebarOpen]);

  const defaultTopBarProps = getDefaultTopBarProps(pathname);
  const resolvedTopBarProps = {
    ...defaultTopBarProps,
    ...topBarConfig,
    ...topBarProps,
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-cloud-white text-on-cloud-white">
      <UserSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <PortalTopBar
          {...resolvedTopBarProps}
          isSidebarOpen={sidebarOpen}
          onMenuClick={() => setSidebarOpen((prev) => !prev)}
        />

        <main className="flex-1 p-6 lg:p-8 max-w-[1360px] w-full mx-auto flex flex-col gap-6">
          {children ?? <Outlet context={{ setTopBarConfig }} />}
        </main>
      </div>
    </div>
  );
}
