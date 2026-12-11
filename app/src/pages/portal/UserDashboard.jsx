import { CheckCircle2, FolderOpen, Hourglass, PlusCircle, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import ActivityFeed from '../../components/portal/ActivityFeed';
import KpiStatCard from '../../components/portal/KpiStatCard';
import StatusBadge from '../../components/portal/StatusBadge';
import { useUserPortal } from '../../context/UserPortalContext';

/**
 * User Dashboard Overview (/dashboard) matching the Stitch user_dashboard screen.
 */
export default function UserDashboard() {
  const { userProfile, complaints, activities, kpis, complaintsLoading, complaintsError } = useUserPortal();
  const recentComplaints = complaints.slice(0, 4);

  return (
    <>
      {/* Welcome Banner + Prominent CTA */}
      <section className="bg-surface border border-outline rounded-md p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-headline-md text-midnight-navy">
            Welcome back, {userProfile.firstName}
          </h2>
          <p className="font-body text-body-md text-slate-grey">
            Track your submitted issues or report a new maintenance or IT problem—AI routes it in
            seconds.
          </p>
        </div>

        <Link
          to="/complaints/new"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-electric-blue text-on-electric-blue font-label hover:bg-electric-blue-hover transition-colors duration-state-change shrink-0 whitespace-nowrap"
        >
          <PlusCircle className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="text-label-lg">Report an Issue</span>
        </Link>
      </section>
      {complaintsError && <p role="alert" className="text-error">Unable to load your complaints: {complaintsError}</p>}

      {/* 4 Summary KPI Cards */}
      <section
        aria-label="Complaint summary metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch"
      >
        <KpiStatCard
          label="Total complaints"
          value={kpis.total}
          helperText={`Submitted since ${userProfile.memberSince}`}
          icon={FolderOpen}
          iconClassName="text-electric-blue"
        />
        <KpiStatCard
          label="Pending complaints"
          value={kpis.pending}
          helperText="Awaiting technician pickup"
          icon={Hourglass}
          iconClassName="text-warning-amber"
        />
        <KpiStatCard
          label="In-progress"
          value={kpis.inProgress}
          helperText="Currently in progress"
          icon={Wrench}
          iconClassName="text-violet-strong"
        />
        <KpiStatCard
          label="Resolved complaints"
          value={kpis.resolved}
          helperText={`Avg resolution: ${kpis.avgResolution}`}
          icon={CheckCircle2}
          iconClassName="text-success-green"
        />
      </section>

      {/* Main Grid: Status Overview Table + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-headline text-title-lg text-midnight-navy">
              Complaint status overview
            </h2>
            <Link
              to="/complaints"
              className="font-label text-label-lg text-electric-blue hover:text-electric-blue-hover transition-colors duration-state-change"
            >
              View all
            </Link>
          </div>

          <div className="bg-surface border border-outline rounded-md overflow-x-auto shadow-sm">
            {complaintsLoading ? <p role="status" className="p-8 text-center">Loading complaints…</p> : recentComplaints.length === 0 ? (
              <div className="p-8 text-center flex flex-col items-center gap-3">
                <p className="font-body text-body-md text-slate-grey">
                  You have not submitted any complaints yet.
                </p>
                <Link
                  to="/complaints/new"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded bg-electric-blue text-on-electric-blue font-label text-label-lg hover:bg-electric-blue-hover transition-colors duration-state-change"
                >
                  Report an Issue
                </Link>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-subtle border-b border-outline">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-on-surface-subtle font-label">
                      <span className="text-label-md">ID</span>
                    </th>
                    <th scope="col" className="px-4 py-3 text-on-surface-subtle font-label">
                      <span className="text-label-md">Issue</span>
                    </th>
                    <th scope="col" className="px-4 py-3 text-on-surface-subtle font-label">
                      <span className="text-label-md">Department</span>
                    </th>
                    <th scope="col" className="px-4 py-3 text-on-surface-subtle font-label">
                      <span className="text-label-md">Status</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline">
                  {recentComplaints.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-cloud-white transition-colors duration-state-change"
                    >
                      <td className="px-4 py-3.5 font-mono text-slate-grey tabular-nums whitespace-nowrap">
                        <Link
                          to={`/complaints/${item.id}`}
                          className="text-mono-md text-electric-blue hover:underline"
                        >
                          {item.id}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        <Link to={`/complaints/${item.id}`} className="flex flex-col group">
                          <span className="text-body-md text-midnight-navy font-medium group-hover:text-electric-blue transition-colors duration-state-change">
                            {item.shortTitle || item.title}
                          </span>
                          <span className="font-body text-body-sm text-slate-grey">
                            {item.reportedMeta}
                          </span>
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="font-body text-body-sm text-on-surface-subtle">
                          {item.department}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <StatusBadge label={item.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <div className="lg:col-span-4">
          <ActivityFeed activities={activities} maxItems={4} />
        </div>
      </div>
    </>
  );
}
