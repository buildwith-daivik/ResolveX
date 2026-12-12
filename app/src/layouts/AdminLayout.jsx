import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Building2,
  Inbox,
  LayoutDashboard,
  Menu,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useUserPortal } from '../context/UserPortalContext';

const ADMIN_NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/complaints', label: 'All Complaints', icon: Inbox },
  { to: '/admin/departments', label: 'Departments', icon: Building2 },
  { to: '/admin/automation', label: 'AI Automation', icon: Sparkles },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

const ROUTE_TITLES = {
  '/admin': 'Operations Overview',
  '/admin/complaints': 'Complaint Management',
  '/admin/departments': 'Departments',
  '/admin/automation': 'AI Automation Center',
  '/admin/analytics': 'Analytics Dashboard',
  '/admin/settings': 'Settings',
};

/**
 * Isolated Admin Portal shell with persistent Midnight Navy sidebar and top app bar.
 */
export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const { user, profile } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { kpis, notifications, unreadNotificationCount, markNotificationRead } = useUserPortal();

  const adminNavItems = ADMIN_NAV_ITEMS.map((item) =>
    item.to === '/admin/complaints' && kpis.activeCount > 0
      ? { ...item, badge: kpis.activeCount }
      : item
  );
  const recentNotifications = notifications.slice(0, 5);

  const normalizedPath =
    pathname.endsWith('/') && pathname.length > 1 ? pathname.slice(0, -1) : pathname;
  const pageTitle = ROUTE_TITLES[normalizedPath] || 'Admin Portal';

  const closeSidebar = () => setSidebarOpen(false);
  const staffName = user?.user_metadata?.full_name || user?.email || 'Staff user';
  const staffInitials = staffName
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'RX';

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-cloud-white text-on-cloud-white">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          onClick={closeSidebar}
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-midnight-navy/50 lg:hidden"
        />
      )}

      {/* Persistent Midnight Navy Sidebar */}
      <aside
        id="admin-sidebar"
        className={`${
          sidebarOpen ? 'fixed inset-y-0 left-0 z-50 flex w-64' : 'hidden'
        } lg:static lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-midnight-navy text-on-midnight-navy min-h-screen flex-col justify-between border-r border-midnight-navy-surface`}
      >
        <div className="flex flex-col gap-6 p-5">
          <div className="flex items-center justify-between gap-2 px-2">
            <div className="flex items-center gap-2">
              <BrandLogo to="/admin" compact theme="dark" onClick={closeSidebar} />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded bg-midnight-navy-surface text-on-midnight-navy-surface font-label text-label-sm">
                Admin
              </span>
              <button
                type="button"
                onClick={closeSidebar}
                aria-label="Close navigation"
                className="lg:hidden p-1 rounded text-midnight-navy-muted hover:text-on-midnight-navy"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <nav className="flex flex-col gap-1" aria-label="Admin navigation">
            {adminNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={closeSidebar}
                  className={({ isActive }) =>
                    `flex items-center justify-between gap-3 px-3 py-2.5 rounded font-label text-label-lg transition-colors duration-state-change ${
                      isActive
                        ? 'bg-electric-blue text-on-electric-blue'
                        : 'text-on-midnight-navy-surface hover:bg-midnight-navy-surface'
                    }`
                  }
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>

                  {typeof item.badge === 'number' && (
                    <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-midnight-navy-surface text-on-midnight-navy tabular-nums text-label-sm">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-midnight-navy-surface">
          <div className="flex items-center gap-3 px-2 py-1.5">
            <div className="w-9 h-9 rounded-full bg-violet-strong flex items-center justify-center text-on-violet-strong font-label text-label-md shrink-0">
              {staffInitials}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-title text-title-md text-on-midnight-navy truncate">
                {staffName}
              </span>
              <span className="font-body text-body-sm text-midnight-navy-muted truncate capitalize">
                {profile?.role || 'Staff'}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-surface border-b border-outline px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-expanded={sidebarOpen}
              aria-label="Toggle navigation"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-outline text-midnight-navy hover:bg-surface-subtle transition-colors duration-state-change"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <h1 className="font-headline text-title-lg text-midnight-navy">{pageTitle}</h1>
          </div>

          <div className="flex items-center gap-3 relative">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-container text-on-violet-container">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="font-label text-label-md">AI Auto-Triage: Active</span>
            </span>

            <button
              type="button"
              onClick={() => setNotificationsOpen((prev) => !prev)}
              aria-expanded={notificationsOpen}
              aria-label="Notifications"
              className="relative inline-flex items-center justify-center w-9 h-9 rounded bg-surface text-on-surface-subtle border border-outline hover:bg-surface-subtle transition-colors duration-state-change"
            >
              <Bell className="w-5 h-5" aria-hidden="true" />
              {unreadNotificationCount > 0 && (
                <span
                  className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-electric-blue"
                  aria-hidden="true"
                />
              )}
            </button>

            {notificationsOpen && (
              <div
                role="region"
                aria-label="Recent admin notifications"
                className="absolute right-0 top-12 w-80 bg-surface border border-outline rounded-md shadow-lg p-3 flex flex-col gap-2 z-30"
              >
                <div className="flex items-center justify-between pb-2 border-b border-outline">
                  <span className="font-label text-label-md text-midnight-navy">
                    Notifications ({unreadNotificationCount} unread)
                  </span>
                  <button
                    type="button"
                    onClick={() => setNotificationsOpen(false)}
                    className="font-label text-label-sm text-electric-blue hover:text-electric-blue-hover"
                  >
                    Close
                  </button>
                </div>
                {recentNotifications.length === 0 ? (
                  <p className="font-body text-body-sm text-slate-grey py-2">
                    No notifications yet.
                  </p>
                ) : (
                  recentNotifications.map((notif) => (
                    <button
                      key={notif.id}
                      type="button"
                      onClick={() => {
                        if (!notif.read) {
                          Promise.resolve(markNotificationRead(notif.id)).catch(() => {});
                        }
                        setNotificationsOpen(false);
                        navigate('/admin/complaints');
                      }}
                      className={`p-2 rounded text-left flex flex-col gap-0.5 transition-colors duration-state-change ${
                        notif.read
                          ? 'bg-cloud-white hover:bg-surface-subtle'
                          : 'bg-electric-blue-container/40 hover:bg-electric-blue-container/70'
                      }`}
                    >
                      <span className="font-body text-body-sm text-midnight-navy font-medium">
                        {notif.title}
                      </span>
                      <span className="font-body text-body-sm text-slate-grey">
                        {notif.timestamp} · {notif.detail}
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8 max-w-[1360px] w-full mx-auto flex flex-col gap-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
