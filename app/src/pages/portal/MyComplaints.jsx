import { useEffect, useMemo, useState } from 'react';
import { ClipboardList, PlusCircle, RotateCcw, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatusBadge from '../../components/portal/StatusBadge';
import { useUserPortal } from '../../context/UserPortalContext';

const STATUS_OPTIONS = ['All', 'Pending', 'In progress', 'Resolved'];

/**
 * My Complaints directory (/complaints) with search by title/ID and filters for status and category.
 */
export default function MyComplaints() {
  const { complaints, kpis, complaintsLoading, complaintsError, refreshComplaints } = useUserPortal();
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 60000);

    return () => clearInterval(timer);
  }, []);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const categoryOptions = useMemo(() => {
    const unique = Array.from(new Set(complaints.map((item) => item.category))).sort();
    return ['All', ...unique];
  }, [complaints]);

  const filteredComplaints = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return complaints.filter((item) => {
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
      const matchesQuery =
        !query ||
        item.id.toLowerCase().includes(query) ||
        item.title.toLowerCase().includes(query) ||
        (item.shortTitle && item.shortTitle.toLowerCase().includes(query));

      return matchesStatus && matchesCategory && matchesQuery;
    });
  }, [complaints, searchQuery, statusFilter, categoryFilter]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || statusFilter !== 'All' || categoryFilter !== 'All';

  const resetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setCategoryFilter('All');
  };

  return (
    <>
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-headline-md text-midnight-navy">My complaints</h2>
          <p className="font-body text-body-md text-slate-grey tabular-nums">
            {complaints.length} total tickets · {kpis.activeCount} active
          </p>
        </div>

        <Link
          to="/complaints/new"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-electric-blue text-on-electric-blue font-label hover:bg-electric-blue-hover transition-colors duration-state-change shrink-0 whitespace-nowrap"
        >
          <PlusCircle className="w-4 h-4" aria-hidden="true" />
          <span className="text-label-lg">Report an Issue</span>
        </Link>
      </section>
      {complaintsError && <div role="alert" className="flex items-center justify-between gap-3 text-error"><span>{complaintsError}</span><button type="button" onClick={refreshComplaints}>Retry</button></div>}
      {complaintsLoading && <p role="status">Loading complaints…</p>}

      {/* Search & Filter Controls */}
      <section
        aria-label="Filter complaints"
        className="bg-surface border border-outline rounded-md p-4 shadow-sm flex flex-col lg:flex-row lg:items-center gap-3"
      >
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-slate-grey absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search complaints by title or ID"
            placeholder="Search by complaint ID (e.g., RX-2041) or title..."
            className="w-full pl-9 pr-3 py-2 rounded border border-outline-strong bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex items-center gap-3">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded border border-outline-strong bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status === 'All' ? 'All statuses' : status}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded border border-outline-strong bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
          >
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All categories' : cat}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-outline bg-surface text-on-surface-subtle font-label text-label-md hover:bg-surface-subtle transition-colors duration-state-change whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </section>

      {/* Complaints List */}
      <section className="bg-surface border border-outline rounded-md shadow-sm overflow-x-auto">
        {complaints.length === 0 ? (
          <div className="p-10 text-center flex flex-col items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-surface-subtle text-slate-grey flex items-center justify-center">
              <ClipboardList className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="font-title text-title-lg text-midnight-navy">
              No complaints submitted yet
            </h3>
            <p className="font-body text-body-md text-slate-grey max-w-md">
              Report a maintenance, IT, or campus security issue and track its progress here.
            </p>
            <Link
              to="/complaints/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-electric-blue text-on-electric-blue font-label text-label-lg hover:bg-electric-blue-hover transition-colors duration-state-change"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              <span>Report an Issue</span>
            </Link>
          </div>
        ) : filteredComplaints.length === 0 ? (
          <div className="p-10 text-center flex flex-col items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-surface-subtle text-slate-grey flex items-center justify-center">
              <Search className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="font-title text-title-lg text-midnight-navy">
              No matching complaints found
            </h3>
            <p className="font-body text-body-md text-slate-grey max-w-md">
              Try clearing your search query or adjusting the status and category filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-2 px-4 py-2 rounded border border-outline bg-surface text-midnight-navy font-label text-label-lg hover:bg-surface-subtle transition-colors duration-state-change"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-subtle border-b border-outline">
              <tr>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-subtle">
                  ID
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-subtle">
                  Issue
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-subtle">
                  Category
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-subtle">
                  Department
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-subtle">
                  Priority
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-subtle">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-subtle text-right">
                  Details
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-subtle">
                  SLA
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline">
              {filteredComplaints.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-cloud-white transition-colors duration-state-change"
                >
                  <td className="px-4 py-3.5 font-mono text-mono-md tabular-nums whitespace-nowrap">
                    <Link
                      to={`/complaints/${item.id}`}
                      className="text-electric-blue hover:underline"
                    >
                      {item.id}
                    </Link>
                  </td>
                  <td className="px-4 py-3.5 min-w-[220px]">
                    <Link to={`/complaints/${item.id}`} className="flex flex-col group">
                      <span className="font-body text-body-md font-medium text-midnight-navy group-hover:text-electric-blue transition-colors duration-state-change">
                        {item.title}
                      </span>
                      <span className="font-body text-body-sm text-slate-grey">
                        {item.reportedMeta}
                      </span>
                    </Link>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="font-body text-body-sm text-on-surface-subtle">
                      {item.category}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="font-body text-body-sm text-on-surface-subtle">
                      {item.department}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <StatusBadge label={item.priority} />
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <StatusBadge label={item.status} />
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <Link
                      to={`/complaints/${item.id}`}
                      className="font-label text-label-md text-electric-blue hover:text-electric-blue-hover"
                    >
                      Track
                    </Link>
                  </td>
                
                  <td className="px-4 py-3 whitespace-nowrap">
                    <StatusBadge
                      label={
                        item.status === 'Resolved'
                          ? 'Met'
                          : !item.slaDeadline
                            ? 'Unknown'
                            : new Date(item.slaDeadline).getTime() <= currentTime
                              ? 'Overdue'
                              : new Date(item.slaDeadline).getTime() - currentTime <= 60 * 60 * 1000
                                ? 'Due Soon'
                                : 'On Track'
                      }
                    />
                  </td>
                 </tr> 
                
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
