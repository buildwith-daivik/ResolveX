import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import AdminKpiCard from '../../components/admin/AdminKpiCard';
import AdminStatusBadge from '../../components/admin/AdminStatusBadge';
import AdminGroupedBarChart from '../../components/admin/AdminGroupedBarChart';
import AdminProgressList from '../../components/admin/AdminProgressList';
import {
  calculateSlaDeadline,
  getSlaStatus,
  getSlaTargetForPriority,
} from '../../context/UserPortalContext';
import { supabase } from '../../supabaseClient';

const DEPARTMENT_COLORS = [
  'bg-electric-blue',
  'bg-violet',
  'bg-warning-amber',
  'bg-success-green',
];

/**
 * Operations Overview screen (/admin) backed by live Supabase complaint metrics.
 */
export default function AdminOverviewPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [completedActions, setCompletedActions] = useState({});

  const loadOverviewData = useCallback(async () => {
    setLoading(true);
    setError('');
    const { data, error: queryError } = await supabase
      .from('complaints')
      .select('id,ticket_code,title,description,department,location,priority,status,ai_confidence,created_at')
      .order('created_at', { ascending: false });

    if (queryError) {
      setError(queryError.message);
    } else {
      setRows(data || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadOverviewData();
  }, [loadOverviewData]);

  const metrics = useMemo(() => {
    const activeRows = rows.filter((row) => !['Resolved', 'Rejected', 'Closed'].includes(row.status));
    const open = rows.filter((row) => ['Open', 'Pending', 'In progress'].includes(row.status)).length;
    const resolved = rows.filter((row) => row.status === 'Resolved').length;
    const high = activeRows.filter((row) =>
      ['High', 'Urgent', 'Critical'].includes(row.priority)
    ).length;

    const slaTracked = activeRows.map((row) => {
      const target = getSlaTargetForPriority(row.priority);
      const deadline = calculateSlaDeadline(target, row.created_at);
      return { ...row, slaStatus: getSlaStatus(deadline, row.status) };
    });
    const overdueCount = slaTracked.filter((row) => row.slaStatus === 'Overdue').length;
    const dueSoonCount = slaTracked.filter((row) => row.slaStatus === 'Due Soon').length;
    const resolutionRate = rows.length ? Math.round((resolved / rows.length) * 100) : 0;

    const cards = [
      {
        label: 'Total complaints',
        value: rows.length,
        subtitle: 'All database records',
        subtitleTone: 'neutral',
        iconName: 'analytics',
        iconColor: 'text-electric-blue',
      },
      {
        label: 'Open complaints',
        value: open,
        subtitle: 'Open or in progress',
        subtitleTone: 'neutral',
        iconName: 'pending',
        iconColor: 'text-warning-amber',
      },
      {
        label: 'High-priority',
        value: high,
        subtitle: dueSoonCount > 0 ? `${dueSoonCount} due within 1h` : 'Active high or urgent',
        subtitleTone: high > 0 ? 'error' : 'neutral',
        iconName: 'priority',
        iconColor: 'text-error',
      },
      {
        label: 'Resolved',
        value: resolved,
        subtitle: `${resolutionRate}% resolution rate`,
        subtitleTone: 'success',
        iconName: 'resolved',
        iconColor: 'text-success-green',
      },
      {
        label: 'Overdue SLAs',
        value: overdueCount,
        subtitle: overdueCount > 0 ? 'Past target deadline' : 'All active SLAs on track',
        subtitleTone: overdueCount > 0 ? 'error' : 'success',
        iconName: 'schedule',
        iconColor: 'text-violet-strong',
      },
    ];

    const departmentCounts = Object.entries(
      rows.reduce((acc, row) => {
        if (['Open', 'Pending', 'In progress'].includes(row.status)) {
          const dept = row.department || 'Unassigned';
          acc[dept] = (acc[dept] || 0) + 1;
        }
        return acc;
      }, {})
    )
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const maxDept = Math.max(1, ...departmentCounts.map(([, count]) => count));
    const departments = departmentCounts.map(([name, count], index) => ({
      name,
      meta: `${count} active`,
      percent: Math.round((count / maxDept) * 100),
      barColor: DEPARTMENT_COLORS[index % DEPARTMENT_COLORS.length],
    }));

    const week = Array.from({ length: 7 }, (_, offset) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - offset));
      const key = date.toLocaleDateString();
      const daily = rows.filter((row) => new Date(row.created_at).toLocaleDateString() === key);
      const reported = daily.length;
      const done = daily.filter((row) => row.status === 'Resolved').length;
      return {
        label: date.toLocaleDateString(undefined, { weekday: 'short' }),
        primaryCount: reported,
        secondaryCount: done,
        primaryPct: reported ? Math.min(100, Math.max(8, reported * 20)) : 0,
        secondaryPct: done ? Math.min(100, Math.max(6, done * 20)) : 0,
      };
    });

    const pendingActions = slaTracked
      .filter(
        (row) =>
          row.status === 'Open' ||
          row.slaStatus === 'Overdue' ||
          row.slaStatus === 'Due Soon'
      )
      .slice(0, 3)
      .map((row) => ({
        id: row.id,
        ticketCode: row.ticket_code || row.id,
        title:
          row.slaStatus === 'Overdue'
            ? `Escalate overdue ${row.ticket_code || row.id}`
            : `Triage ${row.ticket_code || row.id} (${row.title})`,
        description: `${row.department || 'Unassigned'} · ${row.location || 'No location'}`,
        badgeLabel: row.slaStatus === 'Overdue' ? 'Overdue' : 'AI Flag',
        badgeVariant: row.slaStatus === 'Overdue' ? 'Overdue' : 'ai',
        buttonLabel: row.status === 'Open' ? 'Start progress' : 'Mark resolved',
        nextStatus: row.status === 'Open' ? 'In progress' : 'Resolved',
        completedText:
          row.status === 'Open' ? 'Moved to In progress.' : 'Marked Resolved.',
      }));

    return { cards, departments, week, pendingActions };
  }, [rows]);

  const handleActionComplete = async (action) => {
    try {
      const { error: updateError } = await supabase
        .from('complaints')
        .update({ status: action.nextStatus })
        .eq('id', action.id)
        .select('id')
        .single();

      if (updateError) throw updateError;
      setCompletedActions((prev) => ({ ...prev, [action.id]: action.completedText }));
      await loadOverviewData();
    } catch (updateError) {
      setError(updateError.message || 'Unable to update complaint.');
    }
  };

  return (
    <>
      {error && (
        <p role="alert" className="rounded border border-error bg-error-container p-3 text-error">
          Unable to load admin metrics: {error}
        </p>
      )}
      {loading ? (
        <p role="status" className="text-slate-grey">
          Loading dashboard data…
        </p>
      ) : (
        <>
          <section
            aria-label="Operations metrics"
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4 items-stretch"
          >
            {metrics.cards.map((card) => (
              <AdminKpiCard
                key={card.label}
                label={card.label}
                value={card.value}
                subtitle={card.subtitle}
                subtitleTone={card.subtitleTone}
                iconName={card.iconName}
                iconColor={card.iconColor}
              />
            ))}
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7">
              <AdminGroupedBarChart
                title="Complaint trends (7 days)"
                subtitle="Incoming reports vs. resolved tickets"
                data={metrics.week}
                primaryLabel="Incoming"
                secondaryLabel="Resolved"
                primaryBarClass="bg-electric-blue"
                secondaryBarClass="bg-violet"
              />
            </div>
            <div className="lg:col-span-5">
              <AdminProgressList
                title="Active complaints by department"
                headerRight="Active load"
                items={metrics.departments}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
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
                    {rows.slice(0, 5).map((row) => (
                      <tr
                        key={row.id}
                        className="hover:bg-cloud-white transition-colors duration-state-change"
                      >
                        <td className="px-4 py-3.5 font-mono text-mono-md text-slate-grey tabular-nums whitespace-nowrap">
                          {row.ticket_code || row.id}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-col">
                            <span className="text-body-md text-midnight-navy font-medium">
                              {row.title}
                            </span>
                            <span className="font-body text-body-sm text-slate-grey">
                              {row.department || 'Unassigned'} ·{' '}
                              {new Date(row.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <AdminStatusBadge label={row.priority || 'Medium'} />
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <AdminStatusBadge label={row.status} />
                        </td>
                      </tr>
                    ))}
                    {!rows.length && (
                      <tr>
                        <td colSpan={4} className="p-6 text-center text-slate-grey">
                          No complaints found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="lg:col-span-5 flex flex-col gap-3">
              <h2 className="font-headline text-title-lg text-midnight-navy">Pending actions</h2>
              <div className="flex flex-col gap-3">
                {metrics.pendingActions.length === 0 ? (
                  <div className="bg-surface border border-outline rounded-md p-6 shadow-sm flex items-center gap-3">
                    <CheckCircle2
                      className="w-5 h-5 text-success-green shrink-0"
                      aria-hidden="true"
                    />
                    <span className="font-body text-body-md text-midnight-navy">
                      All urgent and pending complaints are currently handled.
                    </span>
                  </div>
                ) : (
                  metrics.pendingActions.map((action) => {
                    const doneText = completedActions[action.id];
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
                            <p className="font-body text-body-sm text-slate-grey">
                              {action.description}
                            </p>
                          </div>
                          <AdminStatusBadge
                            label={action.badgeLabel}
                            variant={action.badgeVariant}
                            size="sm"
                          />
                        </header>

                        <footer className="flex items-center justify-end gap-2">
                          {doneText ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-success-container text-on-success-container font-label text-label-md">
                              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                              {doneText}
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleActionComplete(action)}
                              className="px-3 py-1.5 rounded bg-electric-blue text-on-electric-blue font-label text-label-md hover:bg-electric-blue-hover transition-colors duration-state-change"
                            >
                              {action.buttonLabel}
                            </button>
                          )}
                        </footer>
                      </article>
                    );
                  })
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </>
  );
}
