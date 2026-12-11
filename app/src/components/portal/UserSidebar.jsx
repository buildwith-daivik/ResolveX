

import {
  Bell,
  ClipboardList,
  LayoutDashboard,
  PlusCircle,
  User,
  X,
  LogOut,
} from 'lucide-react';

import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';

import BrandLogo from '../BrandLogo';
import { useUserPortal } from '../../context/UserPortalContext';
import { useAuth } from '../../context/AuthContext';

function isNavItemActive(pathname, target) {
  if (target === '/dashboard') {
    return pathname === '/dashboard';
  }

  if (target === '/complaints') {
    return (
      pathname === '/complaints' ||
      (pathname.startsWith('/complaints/') &&
        pathname !== '/complaints/new')
    );
  }

  return pathname === target;
}

export default function UserSidebar({ isOpen = false, onClose }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const {
    userProfile,
    kpis,
    unreadNotificationCount,
  } = useUserPortal();

  const { signOut, profile, user } = useAuth();

  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  // Get the real logged-in user's name
  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email ||
    userProfile.name ||
    'User';

  const displayLocation =
    profile?.location_label ||
    profile?.organization ||
    userProfile.locationLabel ||
    'ResolveX User';

  const displayInitials = displayName
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      setLogoutError('');

      await signOut();

      onClose?.();
      navigate('/auth', { replace: true });
    } catch (error) {
      console.error('Logout failed:', error);
      setLogoutError('Unable to log out. Please try again.');
    } finally {
      setLoggingOut(false);
    }
  };

  const navItems = [
    { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
    {
      label: 'My Complaints',
      to: '/complaints',
      icon: ClipboardList,
      badge: kpis.activeCount,
    },
    {
      label: 'Report an Issue',
      to: '/complaints/new',
      icon: PlusCircle,
    },
    {
      label: 'Notifications',
      to: '/notifications',
      icon: Bell,
      badge:
        unreadNotificationCount > 0
          ? unreadNotificationCount
          : null,
    },
    { label: 'Profile', to: '/profile', icon: User },
  ];

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-midnight-navy/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        id="user-sidebar"
        aria-label="User portal sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex flex-col w-64 shrink-0 bg-midnight-navy text-on-midnight-navy min-h-screen justify-between border-r border-midnight-navy-surface transition-transform duration-surface-enter lg:static lg:translate-x-0 lg:visible ${
          isOpen
            ? 'translate-x-0 visible'
            : '-translate-x-full invisible'
        }`}
      >
        <div className="flex flex-col gap-6 p-5">
          <div className="flex items-center justify-between gap-2 px-2">
            <BrandLogo
              to="/dashboard"
              compact
              variant="dark"
              onClick={onClose}
            />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded text-midnight-navy-muted hover:text-on-midnight-navy hover:bg-midnight-navy-surface transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <nav
            className="flex flex-col gap-1"
            aria-label="User navigation"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isNavItemActive(pathname, item.to);

              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded font-label text-label-lg transition-colors ${
                    active
                      ? 'bg-electric-blue text-on-electric-blue'
                      : 'text-on-midnight-navy-surface hover:bg-midnight-navy-surface'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className="w-[18px] h-[18px] shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </span>

                  {item.badge != null && (
                    <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-midnight-navy-surface text-on-midnight-navy tabular-nums">
                      <span className="text-label-sm">
                        {item.badge}
                      </span>
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-midnight-navy-surface">
          <Link
            to="/profile"
            onClick={onClose}
            className="flex items-center gap-3 px-2 py-1.5 rounded hover:bg-midnight-navy-surface transition-colors"
          >
            <div className="w-9 h-9 rounded-full bg-electric-blue flex items-center justify-center text-on-electric-blue font-label text-label-md shrink-0">
              {displayInitials}
            </div>

            <div className="flex flex-col min-w-0">
              <span className="font-title text-title-md text-on-midnight-navy truncate">
                {displayName}
              </span>

              <span className="font-body text-body-sm text-midnight-navy-muted truncate">
                {displayLocation}
              </span>
            </div>
          </Link>

          {logoutError && (
            <p className="text-red-300 text-xs mt-2 px-2">
              {logoutError}
            </p>
          )}

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="mt-4 w-full flex items-center gap-3 px-3 py-2.5 rounded text-red-300 hover:bg-red-500/10 hover:text-red-200 transition-colors disabled:opacity-50"
          >
            <LogOut className="w-[18px] h-[18px]" />

            <span className="font-label text-label-lg">
              {loggingOut ? 'Logging out...' : 'Logout'}
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
