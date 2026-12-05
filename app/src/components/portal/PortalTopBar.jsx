import { ArrowLeft, Bell, Building2, Menu } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useUserPortal } from '../../context/UserPortalContext';
import StatusBadge from './StatusBadge';

/**
 * Top application bar supporting standard workspace mode and contextual complaint detail mode.
 */
export default function PortalTopBar({
  title = 'Overview',
  isSidebarOpen = false,
  onMenuClick,
  backTo,
  backLabel = 'My Complaints',
  breadcrumbId,
  status,
}) {
  const { userProfile, unreadNotificationCount } = useUserPortal();
  const isDetailMode = Boolean(breadcrumbId);

  return (
    <header className="bg-surface border-b border-outline px-6 lg:px-8 h-16 flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          aria-expanded={isSidebarOpen}
          aria-controls="user-sidebar"
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-outline text-midnight-navy hover:bg-surface-subtle transition-colors duration-state-change shrink-0"
          aria-label="Toggle navigation"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>

        {isDetailMode ? (
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to={backTo || '/complaints'}
              className="inline-flex items-center gap-1.5 font-label text-label-lg text-slate-grey hover:text-midnight-navy transition-colors duration-state-change shrink-0"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{backLabel}</span>
            </Link>
            <span className="text-outline-strong" aria-hidden="true">
              /
            </span>
            <h1 className="font-mono text-mono-md text-midnight-navy tabular-nums truncate">
              {breadcrumbId}
            </h1>
          </div>
        ) : (
          <h1 className="font-headline text-title-lg text-midnight-navy truncate">{title}</h1>
        )}
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {isDetailMode ? (
          status && <StatusBadge label={status} />
        ) : (
          <>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-subtle text-on-surface-subtle font-label text-label-md">
              <Building2 className="w-3.5 h-3.5 text-electric-blue" aria-hidden="true" />
              {userProfile.organization}
            </span>
            <Link
              to="/notifications"
              aria-label="Notifications"
              className="relative inline-flex items-center justify-center w-9 h-9 rounded bg-surface text-on-surface-subtle border border-outline hover:bg-surface-subtle transition-colors duration-state-change"
            >
              <Bell className="w-[18px] h-[18px]" aria-hidden="true" />
              {unreadNotificationCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-electric-blue" />
              )}
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
