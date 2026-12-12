import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import StatusBadge from '../../components/portal/StatusBadge';
import { getSlaStatus, useUserPortal } from '../../context/UserPortalContext';
import { supabase } from '../../supabaseClient';
import { analyzeComplaintText } from '../../utils/aiTriage';

function getTimelineNodeVisual(step) {
  if (step.state === 'completed' && step.kind === 'ai') {
    return {
      icon: Sparkles,
      circleClass: 'bg-violet-container text-violet-strong',
      titleClass: 'text-midnight-navy',
    };
  }
  if (step.state === 'completed' && step.kind === 'assigned') {
    return {
      icon: UserCheck,
      circleClass: 'bg-success-container text-on-success-container',
      titleClass: 'text-midnight-navy',
    };
  }
  if (step.state === 'completed') {
    return {
      icon: Check,
      circleClass: 'bg-success-container text-on-success-container',
      titleClass: 'text-midnight-navy',
    };
  }
  if (step.state === 'active') {
    return {
      icon: RefreshCw,
      circleClass: 'bg-electric-blue text-on-electric-blue',
      titleClass: 'text-midnight-navy',
    };
  }
  return {
    icon: CheckCircle2,
    circleClass: 'bg-surface-subtle text-slate-grey border border-outline',
    titleClass: 'text-slate-grey',
  };
}

/**
 * Complaint Tracking / Detail page (/complaints/:id) matching the Stitch
 * complaint_tracking screen with timeline, resolution info, and comments.
 */
export default function ComplaintDetails() {
  const { id } = useParams();
  const outletContext = useOutletContext();
  const setTopBarConfig = outletContext?.setTopBarConfig;

  const { complaints, addComplaintComment } = useUserPortal();
  const complaint = complaints.find((item) => item.id === id || item.databaseId === id);

  const duplicateMatches = useMemo(() => {
    if (!complaint) return [];
    if (complaint.duplicateMatches?.length > 0) return complaint.duplicateMatches;
    if (['Resolved', 'Rejected', 'Closed'].includes(complaint.status)) return [];

    const others = complaints.filter((item) => item.id !== complaint.id);
    const text = complaint.description
      ? `${complaint.title}. ${complaint.description}`
      : complaint.title;
    return (
      analyzeComplaintText(text, 'auto', others, complaint.location || '').duplicateCheck.matches ||
      []
    );
  }, [complaint, complaints]);

  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState('');
  const [commentPosted, setCommentPosted] = useState(false);
  const [comments, setComments] = useState([]);
  const [history, setHistory] = useState([]);
  const [detailError, setDetailError] = useState('');
  const [posting, setPosting] = useState(false);
  const [attachmentUrls, setAttachmentUrls] = useState({});

  useEffect(() => {
    if (!complaint?.databaseId) return;
    let active = true;
    Promise.all((complaint.attachments || []).filter((file) => file.path).map(async (file) => {
      const { data } = await supabase.storage.from('complaint-attachments').createSignedUrl(file.path, 300);
      return [file.path, data?.signedUrl];
    })).then((entries) => { if (active) setAttachmentUrls(Object.fromEntries(entries)); });
    Promise.all([
      supabase.from('complaint_comments').select('*').eq('complaint_id', complaint.databaseId).order('created_at', { ascending: true }),
      supabase.from('complaint_status_history').select('*').eq('complaint_id', complaint.databaseId).order('created_at', { ascending: true }),
    ]).then(([commentResult, historyResult]) => {
      if (!active) return;
      if (commentResult.error || historyResult.error) setDetailError((commentResult.error || historyResult.error).message);
      else {
        setComments((commentResult.data || []).map((row) => ({ id: row.id, author: 'ResolveX user', initials: 'RX', role: 'Reporter', authorType: 'user', timestamp: new Date(row.created_at).toLocaleString(), body: row.body })));
        setHistory((historyResult.data || []).map((row, index) => ({ id: row.id, title: `Status: ${row.new_status}`, detail: [row.old_status && `Changed from ${row.old_status}`, row.detail].filter(Boolean).join(' · '), state: 'completed', kind: 'progress', createdAt: row.created_at, index })));
      }
    });
    return () => { active = false; };
  }, [complaint?.databaseId]);

  useLayoutEffect(() => {
    if (!setTopBarConfig) return;

    if (complaint) {
      setTopBarConfig({
        backTo: '/complaints',
        backLabel: 'My Complaints',
        breadcrumbId: complaint.id,
        status: complaint.status,
      });
    } else {
      setTopBarConfig({
        backTo: '/complaints',
        backLabel: 'My Complaints',
        breadcrumbId: id || 'Unknown',
        status: undefined,
      });
    }
  }, [complaint, id, setTopBarConfig]);

  if (!complaint) {
    return (
      <section className="bg-surface border border-outline rounded-md p-10 shadow-sm max-w-lg mx-auto w-full text-center flex flex-col items-center gap-4 my-8">
        <span className="font-mono text-mono-md text-electric-blue px-2.5 py-1 rounded bg-electric-blue-container">
          {id || 'Not found'}
        </span>
        <h2 className="font-headline text-headline-md text-midnight-navy">Complaint not found</h2>
        <p className="font-body text-body-md text-slate-grey">
          We could not find a complaint record matching ID{' '}
          <span className="font-mono text-mono-md text-midnight-navy">{id}</span>. It may have an
          invalid or outdated link.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link
            to="/complaints"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-electric-blue text-on-electric-blue font-label text-label-lg hover:bg-electric-blue-hover transition-colors duration-state-change"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to My Complaints</span>
          </Link>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-outline bg-surface text-midnight-navy font-label text-label-lg hover:bg-surface-subtle transition-colors duration-state-change"
          >
            <span>Overview</span>
          </Link>
        </div>
      </section>
    );
  }

  const handleCommentSubmit = async (event) => {
    event.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) {
      setCommentError('Please write a message before posting an update.');
      setCommentPosted(false);
      return;
    }

    setPosting(true); setDetailError('');
    try {
    const added = await addComplaintComment(complaint.id, trimmed);
    if (!added) return;
    setComments((previous) => [...previous, added]);

    setCommentText('');
    setCommentError('');
    setCommentPosted(true);
    } catch (error) {
      setDetailError(error.message || 'Unable to post your comment.');
    } finally { setPosting(false); }
  };

  return (
    <>
      {detailError && <p role="alert" className="text-error">{detailError}</p>}
      {/* Title & Key Metadata Banner */}
      <section className="bg-surface border border-outline rounded-md p-6 shadow-sm flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-mono-md text-electric-blue tabular-nums">
                {complaint.id}
              </span>
              {complaint.aiRouted && <StatusBadge label="AI routed" variant="ai" />}
              <StatusBadge label={complaint.priority} />
              <StatusBadge label={complaint.status} />
            </div>
            <h2 className="font-headline text-headline-md text-midnight-navy">{complaint.title}</h2>
          </div>

          <div className="flex flex-col sm:items-end gap-1 shrink-0">
            <span className="font-label text-label-md text-slate-grey">Target SLA</span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-mono-md text-midnight-navy tabular-nums">
                {complaint.slaRemaining}
              </span>
              <StatusBadge label={getSlaStatus(complaint.slaDeadline, complaint.status)} />
            </div>
          </div>
        </div>

        <p className="font-body text-body-md text-on-surface-subtle max-w-prose">
          {complaint.description}
        </p>

        {(complaint.hasPotentialDuplicate ||
          complaint.relatedComplaintId ||
          duplicateMatches.length > 0) && (
          <div
            role="note"
            className="rounded-md bg-warning-container/70 border border-outline p-4 flex items-start gap-3"
          >
            <AlertTriangle
              className="w-5 h-5 text-on-warning-container shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-on-warning-container">
                Potential duplicate complaint detected
              </span>
              {duplicateMatches.length > 0 ? (
                <ul className="flex flex-col gap-1">
                  {duplicateMatches.map((match) => (
                    <li
                      key={match.id}
                      className="font-body text-body-sm text-on-warning-container flex flex-wrap items-center gap-1.5"
                    >
                      <span>Related ticket:</span>
                      <Link
                        to={`/complaints/${match.id}`}
                        className="font-mono text-mono-md underline font-medium"
                      >
                        {match.id}
                      </Link>
                      <span>
                        — {match.title} ({match.similarity}% match)
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                complaint.relatedComplaintId && (
                  <p className="font-body text-body-sm text-on-warning-container">
                    Similar to active ticket{' '}
                    <Link
                      to={`/complaints/${complaint.relatedComplaintId}`}
                      className="font-mono text-mono-md underline font-medium"
                    >
                      {complaint.relatedComplaintId}
                    </Link>
                    .
                  </p>
                )
              )}
            </div>
          </div>
        )}

        {complaint.attachments?.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {complaint.attachments.map((file, index) => (
              <div
                key={`${file.name}-${index}`}
                className="border border-outline rounded-md p-2 bg-cloud-white flex items-center gap-3"
              >
                {(file.previewUrl || attachmentUrls[file.path]) && (
                  <img
                    src={file.previewUrl || attachmentUrls[file.path]}
                    alt={file.name}
                    className="w-16 h-12 object-cover rounded border border-outline"
                  />
                )}
                <span className="font-label text-label-md text-midnight-navy pr-2">
                  {file.name}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-outline">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-md text-slate-grey">Category</span>
            <span className="font-title text-title-md text-midnight-navy">
              {complaint.category}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-md text-slate-grey">Location</span>
            <span className="font-title text-title-md text-midnight-navy">
              {complaint.location}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-md text-slate-grey">Assigned Department</span>
            <span className="font-title text-title-md text-midnight-navy">
              {complaint.department}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-md text-slate-grey">Assigned Staff</span>
            <span className="font-title text-title-md text-midnight-navy">
              {complaint.assignedStaff || 'Unassigned'}
            </span>
          </div>
        </div>
      </section>

      {/* Split Workspace: 5-Stage Timeline & Resolution + Comments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 flex flex-col gap-6">
          <section className="bg-surface border border-outline rounded-md p-6 shadow-sm flex flex-col gap-5">
            <h3 className="font-headline text-title-lg text-midnight-navy">Status timeline</h3>

            <ol className="flex flex-col gap-5">
              {[{ id: 'reported', title: 'Issue reported', detail: complaint.reportedMeta, state: 'completed', kind: 'reported' }, ...history].map((step) => {
                const visual = getTimelineNodeVisual(step);
                const Icon = visual.icon;

                return (
                  <li key={step.id} className="flex items-start gap-3">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${visual.circleClass}`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className={`font-title text-title-md ${visual.titleClass}`}>
                        {step.title}
                      </span>
                      <span className="font-body text-body-sm text-slate-grey tabular-nums">
                        {step.detail}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className="bg-surface border border-outline rounded-md p-6 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-headline text-title-lg text-midnight-navy">Resolution details</h3>
              <span className="font-label text-label-md text-electric-blue">
                {complaint.resolution.stage}
              </span>
            </div>
            <p className="font-body text-body-md text-on-surface-subtle">
              {complaint.resolution.summary}
            </p>
            <div className="pt-3 border-t border-outline flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-slate-grey">
                Estimated full resolution
              </span>
              <span className="font-mono text-mono-md text-midnight-navy tabular-nums">
                {complaint.resolution.estimatedResolution}
              </span>
            </div>
          </section>
        </div>

        {/* Right: Comments & Updates */}
        <section className="lg:col-span-7 bg-surface border border-outline rounded-md p-6 shadow-sm flex flex-col gap-5">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-outline">
            <h3 className="font-headline text-title-lg text-midnight-navy">Comments &amp; updates</h3>
            <span className="font-label text-label-md text-slate-grey tabular-nums">
              {comments.length}{' '}
              {comments.length === 1 ? 'update' : 'updates'}
            </span>
          </div>

          <div className="flex flex-col gap-4">
            {comments.length === 0 ? (
              <p className="font-body text-body-md text-slate-grey">
                No updates posted yet. Add a note below to follow up with the assigned team.
              </p>
            ) : (
              comments.map((comment) => {
                const isAi = comment.authorType === 'ai';
                const isStaff = comment.authorType === 'staff';

                return (
                  <article
                    key={comment.id}
                    className={`border border-outline rounded-md p-4 flex flex-col gap-2 ${
                      isAi ? 'bg-violet-container/40' : 'bg-cloud-white'
                    }`}
                  >
                    <header className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {isAi ? (
                          <span className="w-7 h-7 rounded-full bg-violet-strong text-on-violet-strong flex items-center justify-center shrink-0">
                            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                          </span>
                        ) : (
                          <span
                            className={`w-7 h-7 rounded-full flex items-center justify-center font-label text-label-sm shrink-0 ${
                              isStaff
                                ? 'bg-electric-blue text-on-electric-blue'
                                : 'bg-midnight-navy text-on-midnight-navy'
                            }`}
                          >
                            {comment.initials}
                          </span>
                        )}
                        <span className="font-title text-title-md text-midnight-navy truncate">
                          {comment.author}
                        </span>
                        {isStaff && (
                          <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-electric-blue-container text-on-electric-blue-container shrink-0">
                            {comment.role}
                          </span>
                        )}
                      </div>
                      <span className="font-body text-body-sm text-slate-grey tabular-nums shrink-0">
                        {comment.timestamp}
                      </span>
                    </header>
                    <p className="font-body text-body-md text-on-surface-subtle">{comment.body}</p>
                  </article>
                );
              })
            )}
          </div>

          <form
            noValidate
            onSubmit={handleCommentSubmit}
            className="pt-4 border-t border-outline flex flex-col gap-3"
          >
            <label htmlFor="comment-box" className="font-label text-label-lg text-midnight-navy">
              Add an update or reply
            </label>
            <textarea
              id="comment-box"
              rows={3}
              value={commentText}
              onChange={(e) => {
                setCommentText(e.target.value);
                if (commentError) setCommentError('');
                if (commentPosted) setCommentPosted(false);
              }}
              placeholder="Share a follow-up note with the assigned team..."
              className="w-full px-3 py-2 rounded border border-outline-strong bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
            />
            {commentError && <p className="font-body text-body-sm text-error">{commentError}</p>}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="font-body text-body-sm text-slate-grey">
                Assigned staff is notified immediately
              </span>
            <button
                type="submit"
              disabled={posting}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-electric-blue text-on-electric-blue font-label hover:bg-electric-blue-hover transition-colors duration-state-change shrink-0 whitespace-nowrap"
              >
                <span className="text-label-lg">Post update</span>
              </button>
            </div>

            {commentPosted && (
              <div
                role="status"
                className="rounded bg-success-container text-on-success-container px-3.5 py-2 font-body text-body-sm"
              >
                Update posted to <span className="font-mono text-mono-md">{complaint.id}</span>.
              </div>
            )}
          </form>
        </section>
      </div>
    </>
  );
}
