import { useEffect, useMemo, useState } from 'react';
import AdminKpiCard from '../../components/admin/AdminKpiCard';
import AdminGroupedBarChart from '../../components/admin/AdminGroupedBarChart';
import AdminProgressList from '../../components/admin/AdminProgressList';
import {
  calculateSlaDeadline,
  getSlaStatus,
  getSlaTargetForPriority,
} from '../../context/UserPortalContext';
import { supabase } from '../../supabaseClient';

const BAR_COLORS = ['bg-electric-blue', 'bg-violet', 'bg-warning-amber', 'bg-success-green'];

/**
 * Analytics Dashboard (/admin/analytics) backed by live Supabase complaint metrics.
 */
export default function AdminAnalyticsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [monthAnchor] = useState(() => new Date());

  useEffect(() => {
    supabase
      .from('complaints')
      .select('category,department,priority,status,ai_confidence,created_at')
      .order('created_at', { ascending: false })
      .then(({ data, error: queryError }) => {
        if (queryError) setError(queryError.message);
        else setRows(data || []);
        setLoading(false);
      });
  }, []);

  const stats = useMemo(() => {
    const total = rows.length;
    const resolved = rows.filter((row) => row.status === 'Resolved').length;
    const openCount = rows.filter((row) => row.status === 'Open').length;
    const inProgressCount = rows.filter((row) => row.status === 'In progress').length;
    const aiTriagedCount = rows.filter((row) => Number(row.ai_confidence) > 0).length;
    const overdueCount = rows.filter((row) => {
      if (['Resolved', 'Rejected', 'Closed'].includes(row.status)) return false;
      const target = getSlaTargetForPriority(row.priority);
      const deadline = calculateSlaDeadline(target, row.created_at);
      return getSlaStatus(deadline, row.status) === 'Overdue';
    }).length;

    const rate = total ? Math.round((resolved / total) * 100) : 0;
    const aiRate = total ? Math.round((aiTriagedCount / total) * 100) : 0;

    const now = monthAnchor;
    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
      const records = rows.filter((row) => {
        const created = new Date(row.created_at);
        return (
          created.getFullYear() === date.getFullYear() && created.getMonth() === date.getMonth()
        );
      });
      return {
        label: date.toLocaleDateString(undefined, { month: 'short' }),
        primaryCount: records.length,
        secondaryCount: records.filter((row) => row.status === 'Resolved').length,
      };
    });
    const max = Math.max(1, ...months.map((item) => item.primaryCount));
    months.forEach((item) => {
      item.primaryPct = item.primaryCount ? Math.max(8, (item.primaryCount / max) * 100) : 0;
      item.secondaryPct = item.secondaryCount
        ? Math.max(6, (item.secondaryCount / max) * 100)
        : 0;
    });

    const groups = (key) =>
      Object.entries(
        rows.reduce((acc, row) => {
          const label = row[key] || 'Unspecified';
          acc[label] = (acc[label] || 0) + 1;
          return acc;
        }, {})
      )
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6);

    const toItems = (pairs) => {
      const peak = Math.max(1, ...pairs.map(([, n]) => n));
      return pairs.map(([name, n], i) => ({
        name,
        meta: `${n} complaints`,
        percent: Math.round((n / peak) * 100),
        barColor: BAR_COLORS[i % BAR_COLORS.length],
      }));
    };

    const departmentPerformance = Object.entries(
      rows.reduce((acc, row) => {
        const dept = row.department || 'Unassigned';
        if (!acc[dept]) acc[dept] = { total: 0, resolved: 0 };
        acc[dept].total += 1;
        if (row.status === 'Resolved') acc[dept].resolved += 1;
        return acc;
      }, {})
    )
      .sort((a, b) => b[1].total - a[1])
      .map(([name, counts]) => {
        const pct = counts.total ? Math.round((counts.resolved / counts.total) * 100) : 0;
        let badgeClass = 'bg-warning-container text-on-warning-container';
        if (pct >= 80) badgeClass = 'bg-success-container text-on-success-container';
        else if (pct >= 50)
          badgeClass = 'bg-electric-blue-container text-on-electric-blue-container';
        return {
          name,
          stats: `${counts.resolved} resolved · ${counts.total} total`,
          badgeLabel: `${pct}% closed`,
          badgeClass,
        };
      });

    const countPriority = (matches) =>
      rows.filter((row) => matches.includes(String(row.priority || '').toLowerCase())).length;
    const highCount = countPriority(['high', 'urgent', 'critical', 'high priority']);
    const mediumCount = countPriority(['medium', 'medium priority']);
    const lowCount = countPriority(['low', 'low priority']);
    const pct = (count) => (total > 0 ? Math.round((count / total) * 100) : 0);

    const priorityDistribution = [
      {
        label: 'High / Urgent',
        value: `${pct(highCount)}% (${highCount})`,
        cardClass: 'bg-error-container/50 text-on-error-container',
      },
      {
        label: 'Medium priority',
        value: `${pct(mediumCount)}% (${mediumCount})`,
        cardClass: 'bg-warning-container/60 text-on-warning-container',
      },
      {
        label: 'Low priority',
        value: `${pct(lowCount)}% (${lowCount})`,
        cardClass: 'bg-success-container/60 text-on-success-container',
      },
    ];

    return {
      total,
      resolved,
      openCount,
      inProgressCount,
      aiTriagedCount,
      aiRate,
      overdueCount,
      rate,
      months,
      categories: toItems(groups('category')),
      departmentPerformance,
      priorityDistribution,
    };
  }, [rows, monthAnchor]);

  return (
    <>
      {error && (
        <p role="alert" className="rounded border border-error bg-error-container p-3 text-error">
          Unable to load analytics: {error}
        </p>
      )}
      {loading ? (
        <p role="status" className="text-slate-grey">
          Loading analytics…
        </p>
      ) : (
        <>
          <section
            aria-label="Complaint metrics"
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
          >
            <AdminKpiCard
              label="Total complaints"
              value={stats.total}
              subtitle="All records"
              iconName="analytics"
            />
            <AdminKpiCard
              label="Resolved"
              value={stats.resolved}
              subtitle="Marked resolved"
              iconName="resolved"
              iconColor="text-success-green"
            />
            <AdminKpiCard
              label="Resolution rate"
              value={`${stats.rate}%`}
              subtitle="Resolved / total"
              iconName="verified"
              iconColor="text-violet-strong"
            />
            <AdminKpiCard
              label="Overdue active"
              value={stats.overdueCount}
              subtitle={stats.overdueCount > 0 ? 'Past target SLA' : 'No overdue tickets'}
              subtitleTone={stats.overdueCount > 0 ? 'error' : 'success'}
              iconName="schedule"
              iconColor="text-warning-amber"
            />
          </section>

          <section
            aria-label="Live AI automation metrics"
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4"
          >
            {[
              {
                label: 'Open tickets',
                value: stats.openCount,
                description: 'Awaiting pickup',
              },
              {
                label: 'In progress',
                value: stats.inProgressCount,
                description: 'Currently active',
              },
              {
                label: 'AI-triaged tickets',
                value: stats.aiTriagedCount,
                description: `${stats.aiRate}% with AI confidence`,
              },
              {
                label: 'Overdue SLAs',
                value: stats.overdueCount,
                description: 'Past target deadline',
              },
              {
                label: 'Departments active',
                value: stats.departmentPerformance.length,
                description: 'With assigned tickets',
              },
            ].map((metric) => (
              <div
                key={metric.label}
                className="bg-surface border border-outline rounded-md p-5 shadow-sm"
              >
                <p className="font-body text-body-sm text-slate-grey">{metric.label}</p>
                <p className="font-headline text-headline-lg text-midnight-navy mt-2 tabular-nums">
                  {metric.value}
                </p>
                <p className="font-body text-body-sm text-slate-grey mt-1">{metric.description}</p>
              </div>
            ))}
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7">
              <AdminGroupedBarChart
                title="Complaints over time (6 months)"
                subtitle="Monthly volume vs. currently resolved records"
                data={stats.months}
                primaryLabel="Reported"
                secondaryLabel="Resolved"
                primaryBarClass="bg-electric-blue"
                secondaryBarClass="bg-success-green"
              />
            </div>
            <div className="lg:col-span-5">
              <AdminProgressList title="Common issue categories" items={stats.categories} />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <section className="lg:col-span-7 bg-surface border border-outline rounded-md p-6 shadow-sm flex flex-col gap-4">
              <h2 className="font-headline text-title-lg text-midnight-navy">
                Department performance
              </h2>
              {stats.departmentPerformance.length === 0 ? (
                <p className="font-body text-body-sm text-slate-grey">
                  No department records available yet.
                </p>
              ) : (
                <div className="flex flex-col gap-4">
                  {stats.departmentPerformance.map((dept, index) => {
                    const isLast = index === stats.departmentPerformance.length - 1;
                    return (
                      <div
                        key={dept.name}
                        className={`flex items-center justify-between gap-2 ${
                          isLast ? '' : 'border-b border-outline pb-3'
                        }`}
                      >
                        <div className="flex flex-col">
                          <span className="font-title text-title-md text-midnight-navy">
                            {dept.name}
                          </span>
                          <span className="font-body text-body-sm text-slate-grey tabular-nums">
                            {dept.stats}
                          </span>
                        </div>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-md tabular-nums shrink-0 ${dept.badgeClass}`}
                        >
                          {dept.badgeLabel}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="lg:col-span-5 bg-surface border border-outline rounded-md p-6 shadow-sm flex flex-col justify-between gap-4">
              <h2 className="font-headline text-title-lg text-midnight-navy">
                Priority distribution
              </h2>
              <div className="flex flex-col gap-3">
                {stats.priorityDistribution.map((item) => (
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
                AI priority scoring calibrated across {stats.total} total tickets.
              </p>
            </section>
          </div>
        </>
      )}
    </>
  );
}
