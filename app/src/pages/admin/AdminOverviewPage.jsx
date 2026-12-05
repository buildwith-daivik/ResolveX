import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import AdminKpiCard from '../../components/admin/AdminKpiCard';
import AdminStatusBadge from '../../components/admin/AdminStatusBadge';
import AdminGroupedBarChart from '../../components/admin/AdminGroupedBarChart';
import AdminProgressList from '../../components/admin/AdminProgressList';
import {
  DEPARTMENT_LOAD_DATA,
  OVERVIEW_KPIS,
  PENDING_ACTIONS,
  RECENT_COMPLAINTS,
  WEEKLY_TRENDS_DATA,
} from '../../data/adminMockData';

/**
 * Operations Overview screen faithfully matching Stitch admin_dashboard/code.html.
 */
export default function AdminOverviewPage() {
  const [completedActions, setCompletedActions] = useState({});

  const handleActionComplete = (actionId) => {
    setCompletedActions((prev) => ({ ...prev, [actionId]: true }));
  };

  return (
    <>
      {/* 5 Admin KPI Cards */}
      <section
        aria-label="Operations metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4 items-stretch"
      >
        {OVERVIEW_KPIS.map((kpi) => (
          <AdminKpiCard
            key={kpi.id}
            label={kpi.label}
            value={kpi.value}
            subtitle={kpi.subtitle}
            subtitleTone={kpi.subtitleTone}
            iconName={kpi.iconName}
            iconColor={kpi.iconColor}
          />
        ))}
      </section>

      {/* Middle Row: Complaint Trends Chart + Department Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7">
          <AdminGroupedBarChart
            title="Complaint trends (7 days)"
            subtitle="Incoming reports vs. AI-assisted resolutions"
            data={WEEKLY_TRENDS_DATA}
            primaryLabel="Incoming"
            secondaryLabel="Resolved"
            primaryBarClass="bg-electric-blue"
            secondaryBarClass="bg-violet"
          />
        </div>

        <div className="lg:col-span-5">
          <AdminProgressList
            title="Department-wise statistics"
            headerRight="Active load"
            items={DEPARTMENT_LOAD_DATA}
          />
        </div>
      </div>

      {/* Bottom Row: Recent Complaints + Pending Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recent Complaints */}
        <section className="lg:col-span-7 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-title-lg text-midnight-navy">Recent complaints</h2>
            <Link
              to="/admin/complaints"
              className="font-label text-label-lg text-electric-blue hover:text-electric-blue-hover transition-colors duration-state-change"
            >
              Open queue
            </Link>
          </div>

          <div className="bg-surface border border-outline rounded-md overflow-x-auto shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-subtle border-b border-outline">
                <tr>
                  <th scope="col" className="px-4 py-3 text-on-surface-subtle font-label text-label-md">
                    ID
                  </th>
                  <th scope="col" className="px-4 py-3 text-on-surface-subtle font-label text-label-md">
                    Complaint
                  </th>
                  <th scope="col" className="px-4 py-3 text-on-surface-subtle font-label text-label-md">
                    Priority
                  </th>
                  <th scope="col" className="px-4 py-3 text-on-surface-subtle font-label text-label-md">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline">
                {RECENT_COMPLAINTS.map((ticket) => (
                  <tr
                    key={ticket.id}
                    className="hover:bg-cloud-white transition-colors duration-state-change"
                  >
                    <td className="px-4 py-3.5 font-mono text-mono-md text-slate-grey tabular-nums whitespace-nowrap">
                      {ticket.id}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col">
                        <span className="text-body-md text-midnight-navy font-medium">
                          {ticket.title}
                        </span>
                        <span className="font-body text-body-sm text-slate-grey">
                          {ticket.subtitle}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <AdminStatusBadge label={ticket.priority} />
                    </td>
                    <td className="px-4 py-3.5">
                      <AdminStatusBadge label={ticket.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Pending Actions */}
        <section className="lg:col-span-5 flex flex-col gap-3">
          <h2 className="font-headline text-title-lg text-midnight-navy">Pending actions</h2>
          <div className="flex flex-col gap-3">
            {PENDING_ACTIONS.map((action) => {
              const isDone = Boolean(completedActions[action.id]);
              return (
                <article
                  key={action.id}
                  className="bg-surface text-on-surface border border-outline rounded-md p-4 shadow-sm flex flex-col gap-3"
                >
                  <header className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-title text-title-md text-midnight-navy">
                        {action.title}
                      </h3>
                      <p className="font-body text-body-sm text-slate-grey">{action.description}</p>
                    </div>
                    <AdminStatusBadge
                      label={action.badgeLabel}
                      variant={action.badgeVariant}
                      size="sm"
                    />
                  </header>

                  <footer className="flex items-center justify-end gap-2">
                    {isDone ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-success-container text-on-success-container font-label text-label-md">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        {action.completedText}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleActionComplete(action.id)}
                        className={
                          action.buttonVariant === 'primary'
                            ? 'px-3 py-1.5 rounded bg-electric-blue text-on-electric-blue font-label text-label-md hover:bg-electric-blue-hover transition-colors duration-state-change'
                            : 'px-3 py-1.5 rounded bg-surface text-midnight-navy border border-outline font-label text-label-md hover:bg-surface-subtle transition-colors duration-state-change'
                        }
                      >
                        {action.buttonLabel}
                      </button>
                    )}
                  </footer>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
