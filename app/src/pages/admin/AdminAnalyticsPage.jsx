import AdminKpiCard from '../../components/admin/AdminKpiCard';
import AdminGroupedBarChart from '../../components/admin/AdminGroupedBarChart';
import AdminProgressList from '../../components/admin/AdminProgressList';
import AdminResolutionLineChart from '../../components/admin/AdminResolutionLineChart';
import {
  ANALYTICS_KPIS,
  COMMON_ISSUE_CATEGORIES,
  DEPARTMENT_SLA_PERFORMANCE,
  PRIORITY_DISTRIBUTION,
  SIX_MONTH_VOLUME_DATA,
} from '../../data/adminMockData';

/**
 * Analytics Dashboard (/admin/analytics) matching Stitch analytics_dashboard/code.html.
 */
export default function AdminAnalyticsPage() {
  return (
    <>
      {/* Top Performance Metrics */}
      <section
        aria-label="Resolution performance"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch"
      >
        {ANALYTICS_KPIS.map((kpi) => (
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

      {/* Row 1: Complaints Over Time + Resolution Time Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7">
          <AdminGroupedBarChart
            title="Complaints over time (6 months)"
            subtitle="Monthly volume vs. resolved tickets"
            data={SIX_MONTH_VOLUME_DATA}
            primaryLabel="Reported"
            secondaryLabel="Resolved"
            primaryBarClass="bg-electric-blue"
            secondaryBarClass="bg-success-green"
          />
        </div>

        <AdminResolutionLineChart />
      </div>

      {/* Row 2: Department Performance + Category & Priority Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Department Performance */}
        <section className="lg:col-span-5 bg-surface border border-outline rounded-md p-6 shadow-sm flex flex-col gap-4">
          <h2 className="font-headline text-title-lg text-midnight-navy">Department performance</h2>
          <div className="flex flex-col gap-4">
            {DEPARTMENT_SLA_PERFORMANCE.map((dept, index) => {
              const isLast = index === DEPARTMENT_SLA_PERFORMANCE.length - 1;
              return (
                <div
                  key={dept.name}
                  className={`flex items-center justify-between gap-2 ${
                    isLast ? '' : 'border-b border-outline pb-3'
                  }`}
                >
                  <div className="flex flex-col">
                    <span className="font-title text-title-md text-midnight-navy">{dept.name}</span>
                    <span className="font-body text-body-sm text-slate-grey tabular-nums">
                      {dept.stats}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-md tabular-nums shrink-0 ${dept.badgeClass}`}
                  >
                    {dept.sla}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Category Distribution */}
        <div className="lg:col-span-4">
          <AdminProgressList
            title="Common issue categories"
            items={COMMON_ISSUE_CATEGORIES}
          />
        </div>

        {/* Priority Distribution */}
        <section className="lg:col-span-3 bg-surface border border-outline rounded-md p-6 shadow-sm flex flex-col justify-between gap-4">
          <h2 className="font-headline text-title-lg text-midnight-navy">Priority distribution</h2>
          <div className="flex flex-col gap-3">
            {PRIORITY_DISTRIBUTION.map((item) => (
              <div
                key={item.label}
                className={`flex items-center justify-between p-3 rounded ${item.cardClass}`}
              >
                <span className="font-label text-label-lg">{item.label}</span>
                <span className="font-mono text-mono-md tabular-nums">{item.value}</span>
              </div>
            ))}
          </div>
          <p className="font-body text-body-sm text-slate-grey">
            AI priority scoring calibrated across 1,284 total tickets.
          </p>
        </section>
      </div>
    </>
  );
}
