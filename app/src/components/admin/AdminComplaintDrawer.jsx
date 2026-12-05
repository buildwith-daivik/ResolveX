import { useEffect, useState } from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import AdminStatusBadge from './AdminStatusBadge';
import { DEPARTMENTS, STAFF_MEMBERS } from '../../data/adminMockData';

const STATUS_OPTIONS = ['Open', 'In progress', 'Resolved'];

/**
 * Detail and assignment drawer for Complaint Management.
 */
export default function AdminComplaintDrawer({ complaint, onUpdateComplaint }) {
  const [status, setStatus] = useState(complaint?.status || 'Open');
  const [department, setDepartment] = useState(complaint?.department || DEPARTMENTS[0]);
  const [assignee, setAssignee] = useState(complaint?.assignee || STAFF_MEMBERS[0].name);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!complaint) return;
    setStatus(complaint.status);
    setDepartment(complaint.department);
    setAssignee(complaint.assignee);
    setSavedNotice(false);
  }, [complaint]);

  if (!complaint) {
    return (
      <aside className="xl:col-span-4 bg-surface border border-outline rounded-md p-6 shadow-sm flex flex-col gap-3">
        <h2 className="font-headline text-title-md text-midnight-navy">No complaint selected</h2>
        <p className="font-body text-body-sm text-slate-grey">
          Select a complaint row from the table to inspect AI classification details and update its
          assignment.
        </p>
      </aside>
    );
  }

  const handleSave = () => {
    onUpdateComplaint(complaint.id, { status, department, assignee });
    setSavedNotice(true);
  };

  return (
    <aside className="xl:col-span-4 bg-surface border border-outline rounded-md p-6 shadow-sm flex flex-col gap-5">
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-outline">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-mono-md text-electric-blue tabular-nums">
            {complaint.id}
          </span>
          <h2 className="font-headline text-title-md text-midnight-navy">{complaint.title}</h2>
          <span className="font-body text-body-sm text-slate-grey">
            Reported by {complaint.reporter} · {complaint.reportedAt}
          </span>
        </div>
        <AdminStatusBadge label={complaint.priority} />
      </div>

      <div className="bg-violet-container/50 border border-outline rounded-md p-3.5 flex items-start gap-2.5">
        <Sparkles className="w-4 h-4 text-violet-strong shrink-0 mt-0.5" aria-hidden="true" />
        <p className="font-body text-body-sm text-on-violet-container">{complaint.aiSummary}</p>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="drawer-status" className="font-label text-label-md text-slate-grey">
            Status
          </label>
          <select
            id="drawer-status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setSavedNotice(false);
            }}
            className="w-full px-3 py-2 rounded border border-outline-strong bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="drawer-dept" className="font-label text-label-md text-slate-grey">
            Department assignment
          </label>
          <select
            id="drawer-dept"
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setSavedNotice(false);
            }}
            className="w-full px-3 py-2 rounded border border-outline-strong bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
          >
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="drawer-staff" className="font-label text-label-md text-slate-grey">
            Staff assignment
          </label>
          <select
            id="drawer-staff"
            value={assignee}
            onChange={(e) => {
              setAssignee(e.target.value);
              setSavedNotice(false);
            }}
            className="w-full px-3 py-2 rounded border border-outline-strong bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
          >
            {STAFF_MEMBERS.map((staff) => (
              <option key={staff.name} value={staff.name}>
                {staff.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-outline">
        <button
          type="button"
          onClick={handleSave}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-electric-blue text-on-electric-blue font-label text-label-lg hover:bg-electric-blue-hover transition-colors duration-state-change"
        >
          Update complaint
        </button>
      </div>

      {savedNotice && (
        <div
          role="status"
          className="rounded bg-success-container text-on-success-container px-3.5 py-2.5 font-body text-body-sm flex items-start gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>Assignment and status saved. Reporter notified automatically.</span>
        </div>
      )}
    </aside>
  );
}
