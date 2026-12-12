import { useMemo, useState } from 'react';
import { BellOff, Check, CheckCheck, CheckCircle2, Clock, Sparkles, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useUserPortal } from '../../context/UserPortalContext';

const NOTIFICATION_VISUALS = {
  ai: {
    icon: Sparkles,
    badgeClass: 'bg-violet-container text-violet-strong',
  },
  assignment: {
    icon: UserCheck,
    badgeClass: 'bg-electric-blue-container text-electric-blue',
  },
  sla: {
    icon: Clock,
    badgeClass: 'bg-warning-container text-on-warning-container',
  },
  'due-soon': {
    icon: Clock,
    badgeClass: 'bg-warning-container text-on-warning-container',
  },
  overdue: {
    icon: Clock,
    badgeClass: 'bg-error-container text-on-error-container',
  },
  resolved: {
    icon: CheckCircle2,
    badgeClass: 'bg-success-container text-on-success-container',
  },
};

/**
 * User Notifications page (/notifications) displaying updates, unread indicators, and read actions.
 */
export default function Notifications() {
  const {
    notifications,
    notificationsLoading,
    notificationsError,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useUserPortal();

  const [filter, setFilter] = useState('all');
  const [actionError, setActionError] = useState('');
  const runAction = async (action) => {
    setActionError('');
    try { await action(); } catch (error) { setActionError(error.message || 'Unable to update notification.'); }
  };

  const visibleNotifications = useMemo(() => {
    if (filter === 'unread') {
      return notifications.filter((item) => !item.read);
    }
    return notifications;
  }, [filter, notifications]);

  return (
    <>
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-headline-md text-midnight-navy">Notifications</h2>
          <p className="font-body text-body-md text-slate-grey tabular-nums">
            {unreadNotificationCount === 0
              ? 'All caught up — no unread notifications'
              : `${unreadNotificationCount} unread ${
                  unreadNotificationCount === 1 ? 'notification' : 'notifications'
                }`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Filter notifications"
            className="inline-flex rounded border border-outline bg-surface p-0.5"
          >
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-sm font-label text-label-md transition-colors duration-state-change ${
                filter === 'all'
                  ? 'bg-electric-blue text-on-electric-blue'
                  : 'text-on-surface-subtle hover:text-midnight-navy'
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={`px-3 py-1.5 rounded-sm font-label text-label-md transition-colors duration-state-change ${
                filter === 'unread'
                  ? 'bg-electric-blue text-on-electric-blue'
                  : 'text-on-surface-subtle hover:text-midnight-navy'
              }`}
            >
              Unread ({unreadNotificationCount})
            </button>
          </div>

          {unreadNotificationCount > 0 && (
            <button
              type="button"
              onClick={() => runAction(markAllNotificationsRead)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded border border-outline bg-surface text-midnight-navy font-label text-label-md hover:bg-surface-subtle transition-colors duration-state-change"
            >
              <CheckCheck className="w-4 h-4 text-electric-blue" aria-hidden="true" />
              <span>Mark all as read</span>
            </button>
          )}
        </div>
      </section>

      {(notificationsError || actionError) && <p role="alert" className="text-error">{notificationsError || actionError}</p>}
      <section className="bg-surface border border-outline rounded-md shadow-sm overflow-hidden">
        {notificationsLoading ? <p role="status" className="p-8 text-center">Loading notifications…</p> : visibleNotifications.length === 0 ? (
          <div className="p-10 text-center flex flex-col items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-surface-subtle text-slate-grey flex items-center justify-center">
              <BellOff className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="font-title text-title-lg text-midnight-navy">
              {filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
            </h3>
            <p className="font-body text-body-md text-slate-grey max-w-md">
              {filter === 'unread'
                ? 'You have reviewed all recent ticket routing and status alerts.'
                : 'Updates about your submitted complaints and AI routing will appear here.'}
            </p>
            {filter === 'unread' ? (
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded border border-outline bg-surface text-midnight-navy font-label text-label-lg hover:bg-surface-subtle transition-colors duration-state-change"
              >
                Show all notifications
              </button>
            ) : (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-electric-blue text-on-electric-blue font-label text-label-lg hover:bg-electric-blue-hover transition-colors duration-state-change"
              >
                Return to Overview
              </Link>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-outline">
            {visibleNotifications.map((item) => {
              const visual = NOTIFICATION_VISUALS[item.type] ?? NOTIFICATION_VISUALS.ai;
              const Icon = visual.icon;

              return (
                <li
                  key={item.id}
                  className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors duration-state-change ${
                    item.read ? 'bg-surface' : 'bg-electric-blue-container/25'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${visual.badgeClass}`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {!item.read && (
                          <span
                            className="w-2 h-2 rounded-full bg-electric-blue shrink-0"
                            aria-label="Unread"
                          />
                        )}
                        <span
                          className={`font-body text-body-md ${
                            item.read ? 'text-midnight-navy' : 'text-midnight-navy font-semibold'
                          }`}
                        >
                          {item.title}
                        </span>
                        <span className="font-body text-body-sm text-slate-grey">
                          · {item.timestamp}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-on-surface-subtle">{item.detail}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0 sm:pl-4">
                    {!item.read && (
                      <button
                        type="button"
                        onClick={() => runAction(() => markNotificationRead(item.id))}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-outline bg-surface text-on-surface-subtle font-label text-label-md hover:text-midnight-navy hover:bg-surface-subtle transition-colors duration-state-change"
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Mark read</span>
                      </button>
                    )}
                    {item.complaintId && (
                      <Link
                        to={`/complaints/${item.complaintId}`}
                        onClick={() => {
                          if (!item.read) runAction(() => markNotificationRead(item.id));
                        }}
                        className="inline-flex items-center px-3 py-1.5 rounded bg-electric-blue-container text-on-electric-blue-container font-label text-label-md hover:bg-electric-blue hover:text-on-electric-blue transition-colors duration-state-change"
                      >
                        View {item.complaintId}
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
