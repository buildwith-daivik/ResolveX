import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import AdminStatusBadge from '../../components/admin/AdminStatusBadge';
import AdminComplaintDrawer from '../../components/admin/AdminComplaintDrawer';
import { DEPARTMENTS } from '../../data/adminMockData';
import { supabase } from '../../supabaseClient';

/**
 * Complaint Management workspace (/admin/complaints) matching Stitch complaint_management/code.html.
 */
export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadComplaints = async () => {
    setLoading(true);
    setError('');
    const { data, error: fetchError } = await supabase.from('complaints').select('*').order('created_at', { ascending: false });
    if (fetchError) setError(fetchError.message);
    else {
      const rows = (data || []).map((row) => ({
        id: row.ticket_code || row.id, databaseId: row.id, title: row.title,
        description: row.description, reporter: 'Reporter', reportedAt: new Date(row.created_at).toLocaleString(),
        priority: row.priority || 'Medium', department: row.department || 'Unassigned',
        assignee: 'Unassigned', status: row.status, aiSummary: row.ai_summary || 'No AI summary available.',
      }));
      setComplaints(rows);
      setSelectedId((current) => current && rows.some((row) => row.id === current) ? current : rows[0]?.id || '');
    }
    setLoading(false);
  };

  useEffect(() => { loadComplaints(); }, []);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [priorityFilter, setPriorityFilter] = useState('All priorities');
  const [departmentFilter, setDepartmentFilter] = useState('All departments');

  const filteredComplaints = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return complaints.filter((item) => {
      const matchesQuery =
        !query ||
        item.id.toLowerCase().includes(query) ||
        item.title.toLowerCase().includes(query) ||
        item.reporter.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === 'All statuses' || item.status === statusFilter;
      const matchesPriority =
        priorityFilter === 'All priorities' || item.priority === priorityFilter;
      const matchesDepartment =
        departmentFilter === 'All departments' || item.department === departmentFilter;

      return matchesQuery && matchesStatus && matchesPriority && matchesDepartment;
    });
  }, [complaints, searchQuery, statusFilter, priorityFilter, departmentFilter]);

  const selectedComplaint = useMemo(
    () => complaints.find((item) => item.id === selectedId) || null,
    [complaints, selectedId]
  );

  const handleUpdateComplaint = async (ticketId, updates) => {
    const target = complaints.find((item) => item.id === ticketId);
    if (!target) return;
    setSaving(true); setError('');
    const { error: updateError } = await supabase.from('complaints').update({
      status: updates.status, department: updates.department,
    }).eq('id', target.databaseId).select('id').single();
    setSaving(false);
    if (updateError) { setError(updateError.message); throw updateError; }
    await loadComplaints();
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All statuses');
    setPriorityFilter('All priorities');
    setDepartmentFilter('All departments');
  };

  return (
    <>
      {error && <p role="alert" className="rounded border border-error bg-error-container p-3 text-error">{error}</p>}
      {/* Search & Filter Bar */}
      <section className="bg-surface border border-outline rounded-md p-4 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-slate-grey absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search complaints"
            placeholder="Search by ID, issue, or reporter..."
            className="w-full pl-9 pr-3 py-2 rounded border border-outline-strong bg-cloud-white text-on-surface font-body text-body-md focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded border border-outline-strong bg-surface text-on-surface font-label text-label-md py-2 pl-3 pr-8 focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
          >
            <option>All statuses</option>
            <option>Open</option>
            <option>In progress</option>
            <option>Resolved</option>
          </select>

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded border border-outline-strong bg-surface text-on-surface font-label text-label-md py-2 pl-3 pr-8 focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
          >
            <option>All priorities</option>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>

          <select
            aria-label="Filter by department"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="rounded border border-outline-strong bg-surface text-on-surface font-label text-label-md py-2 pl-3 pr-8 focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
          >
            <option>All departments</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Split Workspace: Complaint Table + Detail Drawer */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {loading ? <p role="status" className="xl:col-span-12 p-6">Loading complaints…</p> : null}
        {!loading && complaints.length === 0 && <p className="xl:col-span-12 p-6">No complaints found.</p>}
        {!loading && complaints.length > 0 && <>
        <section className="xl:col-span-8 flex flex-col gap-3">
          <div className="bg-surface border border-outline rounded-md overflow-x-auto shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-subtle border-b border-outline">
                <tr>
                  <th scope="col" className="px-4 py-3 text-on-surface-subtle font-label text-label-md">
                    ID
                  </th>
                  <th scope="col" className="px-4 py-3 text-on-surface-subtle font-label text-label-md">
                    Issue &amp; Reporter
                  </th>
                  <th scope="col" className="px-4 py-3 text-on-surface-subtle font-label text-label-md">
                    Priority
                  </th>
                  <th scope="col" className="px-4 py-3 text-on-surface-subtle font-label text-label-md">
                    Department
                  </th>
                  <th scope="col" className="px-4 py-3 text-on-surface-subtle font-label text-label-md">
                    Assignee
                  </th>
                  <th scope="col" className="px-4 py-3 text-midnight-navy font-label text-label-md">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-outline">
                {filteredComplaints.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <p className="font-body text-body-md text-slate-grey">
                          No complaints match the active search or filters.
                        </p>
                        <button
                          type="button"
                          onClick={handleResetFilters}
                          className="px-3.5 py-1.5 rounded border border-outline bg-surface text-midnight-navy font-label text-label-md hover:bg-surface-subtle transition-colors duration-state-change"
                        >
                          Reset filters
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredComplaints.map((ticket) => {
                    const isSelected = ticket.id === selectedId;
                    return (
                      <tr
                        key={ticket.id}
                        aria-selected={isSelected}
                        onClick={() => setSelectedId(ticket.id)}
                        className={`cursor-pointer transition-colors duration-state-change ${
                          isSelected ? 'bg-electric-blue-container/40' : 'hover:bg-cloud-white'
                        }`}
                      >
                        <td
                          className={`px-4 py-3.5 font-mono text-mono-md tabular-nums whitespace-nowrap ${
                            isSelected ? 'text-midnight-navy' : 'text-slate-grey'
                          }`}
                        >
                          {ticket.id}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-col">
                            <span className="text-body-md text-midnight-navy font-medium">
                              {ticket.title}
                            </span>
                            <span className="font-body text-body-sm text-slate-grey">
                              {ticket.reporter} · {ticket.reportedAt}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <AdminStatusBadge label={ticket.priority} />
                        </td>
                        <td className="px-4 py-3.5 font-body text-body-sm text-on-surface-subtle whitespace-nowrap">
                          {ticket.department}
                        </td>
                        <td className="px-4 py-3.5 font-body text-body-sm text-midnight-navy whitespace-nowrap">
                          {ticket.assignee}
                        </td>
                        <td className="px-4 py-3.5">
                          <AdminStatusBadge label={ticket.status} />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        <AdminComplaintDrawer
          complaint={selectedComplaint}
          onUpdateComplaint={handleUpdateComplaint}
          saving={saving}
        />
        </>}
      </div>
    </>
  );
}
