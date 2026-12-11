import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminKpiCard from '../../components/admin/AdminKpiCard';
import AdminStatusBadge from '../../components/admin/AdminStatusBadge';
import AdminGroupedBarChart from '../../components/admin/AdminGroupedBarChart';
import AdminProgressList from '../../components/admin/AdminProgressList';
import { supabase } from '../../supabaseClient';

export default function AdminOverviewPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    supabase.from('complaints').select('id,ticket_code,title,description,department,priority,status,created_at')
      .order('created_at', { ascending: false }).then(({ data, error: queryError }) => {
        if (queryError) setError(queryError.message);
        else setRows(data || []);
        setLoading(false);
      });
  }, []);

  const metrics = useMemo(() => {
    const open = rows.filter((row) => ['Open', 'In progress'].includes(row.status)).length;
    const resolved = rows.filter((row) => row.status === 'Resolved').length;
    const high = rows.filter((row) => ['High', 'Urgent', 'Critical'].includes(row.priority)).length;
    const cards = [
      ['Total complaints', rows.length, 'All records', 'analytics', 'text-electric-blue'],
      ['Open complaints', open, 'Open or in progress', 'pending', 'text-warning-amber'],
      ['High-priority', high, 'High or urgent priority', 'priority', 'text-error'],
      ['Resolved', resolved, 'Marked resolved', 'resolved', 'text-success-green'],
    ];
    const departmentCounts = Object.entries(rows.reduce((acc, row) => {
      if (['Open', 'In progress'].includes(row.status)) acc[row.department || 'Unassigned'] = (acc[row.department || 'Unassigned'] || 0) + 1;
      return acc;
    }, {})).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const maxDept = Math.max(1, ...departmentCounts.map(([, count]) => count));
    const departments = departmentCounts.map(([name, count], index) => ({ name,
      meta: `${count} active`, percent: Math.round((count / maxDept) * 100),
      barColor: ['bg-electric-blue', 'bg-violet', 'bg-warning-amber', 'bg-success-green'][index % 4],
    }));
    const week = Array.from({ length: 7 }, (_, offset) => {
      const date = new Date(); date.setDate(date.getDate() - (6 - offset));
      const key = date.toLocaleDateString();
      const daily = rows.filter((row) => new Date(row.created_at).toLocaleDateString() === key);
      const reported = daily.length;
      const done = daily.filter((row) => row.status === 'Resolved').length;
      return { label: date.toLocaleDateString(undefined, { weekday: 'short' }), primaryCount: reported,
        secondaryCount: done, primaryPct: reported ? Math.min(100, Math.max(8, reported * 20)) : 0,
        secondaryPct: done ? Math.min(100, Math.max(6, done * 20)) : 0 };
    });
    return { cards, departments, week };
  }, [rows]);

  return <>
    {error && <p role="alert" className="text-error">Unable to load admin metrics: {error}</p>}
    {loading ? <p role="status">Loading dashboard data…</p> : <>
      <section aria-label="Operations metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
        {metrics.cards.map(([label, value, subtitle, iconName, iconColor]) => <AdminKpiCard key={label} label={label} value={value} subtitle={subtitle} iconName={iconName} iconColor={iconColor} />)}
      </section>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7"><AdminGroupedBarChart title="Complaint trends (7 days)" subtitle="Incoming reports vs. resolved tickets" data={metrics.week} primaryLabel="Incoming" secondaryLabel="Resolved" primaryBarClass="bg-electric-blue" secondaryBarClass="bg-violet" /></div>
        <div className="lg:col-span-5"><AdminProgressList title="Active complaints by department" headerRight="Active load" items={metrics.departments} /></div>
      </div>
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between"><h2 className="font-headline text-title-lg text-midnight-navy">Recent complaints</h2><Link to="/admin/complaints" className="font-label text-label-lg text-electric-blue">Open queue</Link></div>
        <div className="bg-surface border border-outline rounded-md overflow-x-auto shadow-sm">
          <table className="w-full text-left"><thead className="bg-surface-subtle"><tr><th className="p-3">ID</th><th className="p-3">Complaint</th><th className="p-3">Priority</th><th className="p-3">Status</th></tr></thead>
          <tbody className="divide-y divide-outline">{rows.slice(0, 5).map((row) => <tr key={row.id}><td className="p-3 font-mono">{row.ticket_code || row.id}</td><td className="p-3"><div>{row.title}</div><div className="text-sm text-slate-grey">{row.description}</div></td><td className="p-3"><AdminStatusBadge label={row.priority || 'Medium'} /></td><td className="p-3"><AdminStatusBadge label={row.status} /></td></tr>)}
          {!rows.length && <tr><td colSpan="4" className="p-6 text-center text-slate-grey">No complaints found.</td></tr>}</tbody></table>
        </div>
      </section>
    </>}
  </>;
}
