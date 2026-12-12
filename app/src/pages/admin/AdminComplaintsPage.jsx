import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, GitMerge, Search, Sparkles } from 'lucide-react';
import AdminStatusBadge from '../../components/admin/AdminStatusBadge';
import AdminComplaintDrawer from '../../components/admin/AdminComplaintDrawer';
import {
  calculateSlaDeadline,
  formatSlaRemaining,
  getSlaStatus,
  getSlaTargetForPriority,
} from '../../context/UserPortalContext';
import { DEPARTMENTS } from '../../data/adminMockData';
import { PORTAL_DEPARTMENTS } from '../../data/userPortalData';
import { supabase } from '../../supabaseClient';
import { analyzeComplaintText } from '../../utils/aiTriage';

/**
 * Complaint Management workspace (/admin/complaints) backed by Supabase with
 * AI duplicate detection, search/filters, SLA badges, and live detail drawer.
 */
export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [priorityFilter, setPriorityFilter] = useState('All priorities');
  const [departmentFilter, setDepartmentFilter] = useState('All departments');

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    setError('');

    const { data, error: fetchError } = await supabase
      .from('complaints')
      .select('*')
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      const rows = (data || []).map((row) => {
        const slaTarget = getSlaTargetForPriority(row.priority);
        const slaDeadline = calculateSlaDeadline(slaTarget, row.created_at);
        const reportedAt = new Date(row.created_at).toLocaleString();
        return {
          id: row.ticket_code || row.id,
          databaseId: row.id,
          title: row.title,
          shortTitle: row.title,
          description: row.description,
          category: row.category || 'General Facility Issue',
          location: row.location || 'Not specified',
          reportedAt,
          reportedMeta: row.location ? `${reportedAt} · ${row.location}` : reportedAt,
          priority: row.priority || 'Medium',
          department: row.department || 'Unassigned',
          assignee: row.assigned_staff || 'Unassigned',
          status: row.status,
          aiConfidence: row.ai_confidence || 0,
          aiSummary: row.ai_summary || 'No AI summary available.',
          slaTarget,
          slaDeadline,
          slaRemaining: formatSlaRemaining(slaDeadline, row.status),
        };
      });

      setComplaints(rows);
      setSelectedId((current) =>
        current && rows.some((row) => row.id === current) ? current : rows[0]?.id || ''
      );
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  const departmentOptions = useMemo(() => {
    const unique = new Set([...PORTAL_DEPARTMENTS, ...DEPARTMENTS]);
    complaints.forEach((item) => {
      if (item.department) unique.add(item.department);
    });
    return Array.from(unique);
  }, [complaints]);

  const filteredComplaints = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return complaints.filter((item) => {
      const matchesQuery =
        !query ||
        String(item.id).toLowerCase().includes(query) ||
        item.title.toLowerCase().includes(query) ||
        (item.description && item.description.toLowerCase().includes(query)) ||
        (item.location && item.location.toLowerCase().includes(query)) ||
        (item.department && item.department.toLowerCase().includes(query));

      const matchesStatus = statusFilter === 'All statuses' || item.status === statusFilter;
      const matchesPriority =
        priorityFilter === 'All priorities' ||
        String(item.priority).toLowerCase().includes(priorityFilter.toLowerCase());
      const matchesDepartment =
        departmentFilter === 'All departments' || item.department === departmentFilter;

      return matchesQuery && matchesStatus && matchesPriority && matchesDepartment;
    });
  }, [complaints, searchQuery, statusFilter, priorityFilter, departmentFilter]);

  const duplicateAlerts = useMemo(() => {
    const alerts = [];
    const seen = new Set();

    complaints.forEach((ticket) => {
      if (['Resolved', 'Rejected', 'Closed'].includes(ticket.status)) return;

      const otherComplaints = complaints.filter((item) => item.id !== ticket.id);
      const text = ticket.description ? `${ticket.title}. ${ticket.description}` : ticket.title;

      const analysis = analyzeComplaintText(
        text || '',
        'auto',
        otherComplaints,
        ticket.location || ''
      );

      analysis.duplicateCheck.matches?.forEach((match) => {
        const pair = [String(ticket.id), String(match.id)].sort();
        const key = pair.join('::');

        if (!seen.has(key)) {
          seen.add(key);

          alerts.push({
            id: key,
            complaintId: ticket.id,
            matchedId: match.id,
            title: ticket.title,
            matchedTitle: match.title,
            similarity: match.similarity,
          });
        }
      });
    });

    return alerts.sort((a, b) => b.similarity - a.similarity).slice(0, 4);
  }, [complaints]);

  const duplicateTicketIds = useMemo(() => {
    const ids = new Set();
    duplicateAlerts.forEach((alert) => {
      ids.add(alert.complaintId);
      ids.add(alert.matchedId);
    });
    return ids;
  }, [duplicateAlerts]);

  const selectedComplaint = useMemo(() => {
    const found = complaints.find((item) => item.id === selectedId) || complaints[0] || null;
    if (!found) return null;
    const related = duplicateAlerts.find(
      (alert) => alert.complaintId === found.id || alert.matchedId === found.id
    );
    return {
      ...found,
      hasPotentialDuplicate: duplicateTicketIds.has(found.id),
      relatedComplaintId: related
        ? related.complaintId === found.id
          ? related.matchedId
          : related.complaintId
        : null,
    };
  }, [complaints, duplicateAlerts, duplicateTicketIds, selectedId]);

  const handleUpdateComplaint = async (ticketId, updates) => {
    const target = complaints.find((item) => item.id === ticketId);
    if (!target) return;

    setSaving(true);
    setError('');
    const { error: updateError } = await supabase
      .from('complaints')
      .update({
        status: updates.status,
        department: updates.department,
      })
      .eq('id', target.databaseId)
      .select('id')
      .single();

    setSaving(false);
    if (updateError) {
      setError(updateError.message);
      throw updateError;
    }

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
      {error && (
        <p role="alert" className="rounded border border-error bg-error-container p-3 text-error">
          {error}
        </p>
      )}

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
            placeholder="Search by ID, issue, location, or department..."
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
            <option>Rejected</option>
          </select>

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded border border-outline-strong bg-surface text-on-surface font-label text-label-md py-2 pl-3 pr-8 focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
          >
            <option>All priorities</option>
            <option>Urgent</option>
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
            {departmentOptions.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* AI Duplicate Detection */}
      <section className="bg-surface border border-outline rounded-md p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-electric-blue-container">
              <Sparkles className="w-5 h-5 text-electric-blue" aria-hidden="true" />
            </div>

            <div>
              <h2 className="font-semibold text-midnight-navy text-base">
                AI Duplicate Detection
              </h2>
              <p className="text-sm text-slate-grey">
                Automatically identifying similar active complaints
              </p>
            </div>
          </div>

          <span className="text-sm font-medium text-slate-grey tabular-nums">
            {duplicateAlerts.length} potential matches
          </span>
        </div>

        {duplicateAlerts.length === 0 ? (
          <div className="flex items-center gap-2 rounded-md bg-success-container/60 p-4 text-sm text-on-success-container">
            <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            No potential duplicate complaints detected.
          </div>
        ) : (
          <div className="space-y-3">
            {duplicateAlerts.map((alert) => (
              <div
                key={alert.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-md border border-outline p-3"
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle
                    className="w-5 h-5 text-warning-amber mt-0.5 shrink-0"
                    aria-hidden="true"
                  />

                  <div>
                    <p className="text-sm font-medium text-midnight-navy">
                      <span className="font-mono text-mono-md text-electric-blue mr-1.5">
                        {alert.complaintId}
                      </span>
                      {alert.title}
                    </p>

                    <p className="text-xs text-slate-grey mt-1">
                      Similar to {alert.matchedId}: {alert.matchedTitle}
                    </p>

                    <p className="text-xs text-slate-grey mt-1 tabular-nums">
                      Similarity: {alert.similarity}%
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedId(alert.complaintId)}
                  className="inline-flex items-center justify-center gap-2 rounded border border-outline px-3 py-2 text-sm font-medium text-midnight-navy hover:bg-surface-subtle shrink-0"
                >
                  <GitMerge className="w-4 h-4" aria-hidden="true" />
                  Review
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Split Workspace: Complaint Table + Detail Drawer */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {loading && (
          <p role="status" className="xl:col-span-12 p-6 text-slate-grey">
            Loading complaints…
          </p>
        )}
        {!loading && complaints.length === 0 && (
          <p className="xl:col-span-12 p-6 text-slate-grey">No complaints found.</p>
        )}
        {!loading && complaints.length > 0 && (
          <>
            <section className="xl:col-span-8 flex flex-col gap-3">
              <div className="bg-surface border border-outline rounded-md overflow-x-auto shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-surface-subtle border-b border-outline">
                    <tr>
                      <th scope="col" className="px-4 py-3 text-on-surface-subtle font-label text-label-md">
                        ID
                      </th>
                      <th scope="col" className="px-4 py-3 text-on-surface-subtle font-label text-label-md">
                        Issue &amp; Location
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
                      <th scope="col" className="px-4 py-3 text-on-surface-subtle font-label text-label-md">
                        SLA
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-outline">
                    {filteredComplaints.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-10 text-center">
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
                        const isSelected = selectedComplaint?.id === ticket.id;
                        const slaStatus = getSlaStatus(ticket.slaDeadline, ticket.status);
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
                            <td className="px-4 py-3.5 min-w-[200px]">
                              <div className="flex flex-col">
                                <span className="text-body-md text-midnight-navy font-medium">
                                  {ticket.shortTitle || ticket.title}
                                </span>
                                <span className="font-body text-body-sm text-slate-grey">
                                  {ticket.reportedMeta || ticket.location}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <AdminStatusBadge label={ticket.priority} />
                            </td>
                            <td className="px-4 py-3.5 font-body text-body-sm text-on-surface-subtle whitespace-nowrap">
                              {ticket.department}
                            </td>
                            <td className="px-4 py-3.5 font-body text-body-sm text-midnight-navy whitespace-nowrap">
                              {ticket.assignee}
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <AdminStatusBadge label={ticket.status} />
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <AdminStatusBadge label={slaStatus} />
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
          </>
        )}
      </div>
    </>
  );
}
