import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import AdminStatusBadge from './AdminStatusBadge';
import { getSlaStatus } from '../../context/UserPortalContext';
import { DEPARTMENTS } from '../../data/adminMockData';
import { PORTAL_DEPARTMENTS } from '../../data/userPortalData';
import { supabase } from '../../supabaseClient';

const STATUS_OPTIONS = ['Open', 'In progress', 'Resolved', 'Rejected'];

/**
 * Detail and assignment drawer for Complaint Management backed by Supabase.
 */
export default function AdminComplaintDrawer({ complaint, onUpdateComplaint, saving = false }) {
  const [status, setStatus] = useState(complaint?.status || 'Open');
  const [department, setDepartment] = useState(complaint?.department || DEPARTMENTS[0]);
  const [savedNotice, setSavedNotice] = useState(false);
  const [comments, setComments] = useState([]);
  const [history, setHistory] = useState([]);
  const [commentBody, setCommentBody] = useState('');
  const [detailError, setDetailError] = useState('');
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    if (!complaint) return;
    setStatus(complaint.status);
    setDepartment(complaint.department);
    setSavedNotice(false);
    setDetailError('');

    if (!complaint.databaseId) return undefined;

    let active = true;
    Promise.all([
      supabase
        .from('complaint_comments')
        .select('*')
        .eq('complaint_id', complaint.databaseId)
        .order('created_at', { ascending: true }),
      supabase
        .from('complaint_status_history')
        .select('*')
        .eq('complaint_id', complaint.databaseId)
        .order('created_at', { ascending: true }),
    ]).then(([commentResult, historyResult]) => {
      if (!active) return;
      if (commentResult.error || historyResult.error) {
        setDetailError((commentResult.error || historyResult.error).message);
      } else {
        setComments(commentResult.data || []);
        setHistory(historyResult.data || []);
      }
    });

    return () => {
      active = false;
    };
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

  const departmentOptions = Array.from(
    new Set([complaint.department, ...PORTAL_DEPARTMENTS, ...DEPARTMENTS].filter(Boolean))
  );
  const slaStatus = getSlaStatus(complaint.slaDeadline, complaint.status);
  const aiSummary =
    complaint.aiSummary ||
    `AI classified as ${complaint.category || 'General'} and routed to ${
      complaint.department
    } (${complaint.aiConfidence ?? 90}% confidence).`;

  const handleSave = async () => {
    try {
      await onUpdateComplaint(complaint.id, { status, department });
      setSavedNotice(true);
    } catch {
      setSavedNotice(false);
    }
  };

  const handleComment = async (event) => {
    event.preventDefault();
    const body = commentBody.trim();
    if (!body || !complaint.databaseId) return;

    setPosting(true);
    setDetailError('');
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;

      const { data, error } = await supabase
        .from('complaint_comments')
        .insert({
          complaint_id: complaint.databaseId,
          author_id: authData.user.id,
          body,
        })
        .select('*')
        .single();

      if (error) throw error;
      setComments((previous) => [...previous, data]);
      setCommentBody('');
    } catch (error) {
      setDetailError(error.message || 'Unable to post comment.');
    } finally {
      setPosting(false);
    }
  };

  return (
    <aside className="xl:col-span-4 bg-surface border border-outline rounded-md p-6 shadow-sm flex flex-col gap-5">
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-outline">
        <div className="flex flex-col gap-1 min-w-0">
          <span className="font-mono text-mono-md text-electric-blue tabular-nums">
            {complaint.id}
          </span>
          <h2 className="font-headline text-title-md text-midnight-navy">{complaint.title}</h2>
          <span className="font-body text-body-sm text-slate-grey">
            {complaint.reportedMeta || complaint.reportedAt || complaint.location}
          </span>
        </div>
        <AdminStatusBadge label={complaint.priority} />
      </div>

      <div className="flex items-center justify-between gap-2 bg-cloud-white border border-outline rounded-md px-3.5 py-2.5">
        <span className="inline-flex items-center gap-1.5 font-label text-label-md text-slate-grey">
          <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
          SLA: {complaint.slaRemaining || 'Not set'}
        </span>
        <AdminStatusBadge label={slaStatus} size="sm" />
      </div>

      <div className="bg-violet-container/50 border border-outline rounded-md p-3.5 flex items-start gap-2.5">
        <Sparkles className="w-4 h-4 text-violet-strong shrink-0 mt-0.5" aria-hidden="true" />
        <p className="font-body text-body-sm text-on-violet-container">{aiSummary}</p>
      </div>

      {complaint.description && (
        <p className="font-body text-body-sm text-on-surface-subtle">{complaint.description}</p>
      )}

      {complaint.hasPotentialDuplicate && (
        <div className="bg-warning-container/60 border border-outline rounded-md p-3.5 flex items-start gap-2.5">
          <AlertTriangle
            className="w-4 h-4 text-on-warning-container shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="font-body text-body-sm text-on-warning-container">
            Flagged as potential duplicate
            {complaint.relatedComplaintId ? ` of ${complaint.relatedComplaintId}` : ''}.
          </p>
        </div>
      )}

      {history.length > 0 && (
        <div className="text-sm text-slate-grey flex flex-col gap-1">
          <strong className="font-label text-label-md text-midnight-navy">Status history</strong>
          {history.map((row) => (
            <p key={row.id} className="font-body text-body-sm">
              {row.old_status || 'Created'} → {row.new_status} ·{' '}
              {new Date(row.created_at).toLocaleString()}
            </p>
          ))}
        </div>
      )}

      <section className="flex flex-col gap-2 border-t border-outline pt-3">
        <h3 className="font-label text-label-md text-midnight-navy">Complaint comments</h3>
        {comments.map((comment) => (
          <p key={comment.id} className="text-sm text-on-surface-subtle">
            {comment.body}
            <span className="block text-xs text-slate-grey">
              {new Date(comment.created_at).toLocaleString()}
            </span>
          </p>
        ))}
        {!comments.length && <p className="text-sm text-slate-grey">No comments yet.</p>}
        {detailError && (
          <p role="alert" className="text-sm text-error">
            {detailError}
          </p>
        )}
        <form onSubmit={handleComment} className="flex flex-col gap-2">
          <textarea
            aria-label="Add staff comment"
            value={commentBody}
            onChange={(event) => setCommentBody(event.target.value)}
            rows={2}
            maxLength={5000}
            className="w-full rounded border border-outline p-2 font-body text-body-sm focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
            placeholder="Add an update for the reporter"
          />
          <button
            type="submit"
            disabled={posting || !commentBody.trim()}
            className="self-end rounded border border-outline px-3 py-1.5 text-sm font-label text-midnight-navy hover:bg-surface-subtle disabled:opacity-50"
          >
            {posting ? 'Posting…' : 'Post update'}
          </button>
        </form>
      </section>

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
            {!STATUS_OPTIONS.includes(status) && <option value={status}>{status}</option>}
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
            {departmentOptions.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        <p className="font-body text-body-sm text-slate-grey">
          Staff assignment is unavailable until the database has an assignment field and staff
          directory.
        </p>
      </div>

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-outline">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-electric-blue text-on-electric-blue font-label text-label-lg hover:bg-electric-blue-hover disabled:opacity-60 transition-colors duration-state-change"
        >
          {saving ? 'Saving…' : 'Update complaint'}
        </button>
      </div>

      {savedNotice && (
        <div
          role="status"
          className="rounded bg-success-container text-on-success-container px-3.5 py-2.5 font-body text-body-sm flex items-start gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>Status and department saved. Reporter notified automatically.</span>
        </div>
      )}
    </aside>
  );
}
