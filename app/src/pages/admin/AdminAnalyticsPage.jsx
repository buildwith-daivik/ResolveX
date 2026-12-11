import { useEffect, useMemo, useState } from 'react';
import AdminKpiCard from '../../components/admin/AdminKpiCard';
import AdminGroupedBarChart from '../../components/admin/AdminGroupedBarChart';
import AdminProgressList from '../../components/admin/AdminProgressList';
import { supabase } from '../../supabaseClient';

export default function AdminAnalyticsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [monthAnchor] = useState(() => new Date());
  useEffect(() => {
    supabase.from('complaints').select('category,priority,status,created_at')
      .order('created_at', { ascending: false }).then(({ data, error: queryError }) => {
        if (queryError) setError(queryError.message); else setRows(data || []);
        setLoading(false);
      });
  }, []);
  const stats = useMemo(() => {
    const resolved = rows.filter((row) => row.status === 'Resolved').length;
    const now = monthAnchor;
    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
      const records = rows.filter((row) => {
        const created = new Date(row.created_at);
        return created.getFullYear() === date.getFullYear() && created.getMonth() === date.getMonth();
      });
      return { label: date.toLocaleDateString(undefined, { month: 'short' }), primaryCount: records.length,
        secondaryCount: records.filter((row) => row.status === 'Resolved').length };
    });
    const max = Math.max(1, ...months.map((item) => item.primaryCount));
    months.forEach((item) => { item.primaryPct = item.primaryCount ? Math.max(8, item.primaryCount / max * 100) : 0; item.secondaryPct = item.secondaryCount ? Math.max(6, item.secondaryCount / max * 100) : 0; });
    const groups = (key) => Object.entries(rows.reduce((acc, row) => { const label = row[key] || 'Unspecified'; acc[label] = (acc[label] || 0) + 1; return acc; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const toItems = (pairs) => { const peak = Math.max(1, ...pairs.map(([, n]) => n)); return pairs.map(([name, n], i) => ({ name, meta: `${n} complaints`, percent: Math.round(n / peak * 100), barColor: ['bg-electric-blue', 'bg-violet', 'bg-warning-amber', 'bg-success-green'][i % 4] })); };
    return { resolved, rate: rows.length ? Math.round(resolved / rows.length * 100) : 0, months, categories: toItems(groups('category')), priorities: toItems(groups('priority')) };
  }, [rows, monthAnchor]);
  return <>
    {error && <p role="alert" className="text-error">Unable to load analytics: {error}</p>}
    {loading ? <p role="status">Loading analytics…</p> : <>
      <section aria-label="Complaint metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <AdminKpiCard label="Total complaints" value={rows.length} subtitle="All records" iconName="analytics" />
        <AdminKpiCard label="Resolved" value={stats.resolved} subtitle="Marked resolved" iconName="resolved" iconColor="text-success-green" />
        <AdminKpiCard label="Resolution rate" value={`${stats.rate}%`} subtitle="Resolved / total" iconName="verified" iconColor="text-violet-strong" />
        <AdminKpiCard label="Average resolution" value="Unavailable" subtitle="No resolution timestamp field" iconName="schedule" iconColor="text-violet-strong" />
      </section>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7"><AdminGroupedBarChart title="Complaints over time (6 months)" subtitle="Monthly volume vs. currently resolved records" data={stats.months} primaryLabel="Reported" secondaryLabel="Resolved" primaryBarClass="bg-electric-blue" secondaryBarClass="bg-success-green" /></div>
        <div className="lg:col-span-5"><AdminProgressList title="Common issue categories" items={stats.categories} /></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5"><AdminProgressList title="Priority distribution" items={stats.priorities} /></div>
      </div>
    </>}
  </>;
}
