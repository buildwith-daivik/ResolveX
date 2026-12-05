import { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';

/**
 * Lightweight static demo booking modal (no backend submission).
 */
export default function DemoModal({ isOpen, onClose }) {
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleClose = () => {
    setSubmitted(false);
    onClose();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-midnight-navy/60 backdrop-blur-sm"
    >
      <div className="w-full max-w-md bg-surface border border-outline rounded-lg shadow-lg p-6 flex flex-col gap-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h3 id="demo-modal-title" className="font-headline text-headline-md text-midnight-navy">
              Book a ResolveX demo
            </h3>
            <p className="font-body text-body-sm text-slate-grey">
              Preview how AI triage fits your campus, apartment, or office team.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close demo dialog"
            className="p-1.5 rounded text-slate-grey hover:text-midnight-navy hover:bg-surface-subtle transition-colors duration-state-change"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="flex flex-col gap-4">
            <div className="rounded-md bg-success-container text-on-success-container p-4 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="flex flex-col gap-1">
                <p className="font-label text-label-lg">Demo request previewed</p>
                <p className="font-body text-body-sm">
                  This is a frontend UI preview. Backend scheduling will be connected in a later
                  step.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="w-full px-4 py-2.5 rounded bg-electric-blue text-on-electric-blue font-label text-label-lg hover:bg-electric-blue-hover transition-colors duration-state-change"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="demo-email" className="font-label text-label-md text-midnight-navy">
                Work or campus email
              </label>
              <input
                id="demo-email"
                type="email"
                required
                placeholder="you@organization.edu"
                className="w-full px-3 py-2 rounded border border-outline-strong bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="demo-space" className="font-label text-label-md text-midnight-navy">
                Workspace type
              </label>
              <select
                id="demo-space"
                className="w-full px-3 py-2 rounded border border-outline-strong bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
              >
                <option>Colleges &amp; Universities</option>
                <option>Residential Apartments</option>
                <option>Corporate Offices</option>
              </select>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 rounded border border-outline bg-surface text-on-surface font-label text-label-lg hover:bg-surface-subtle transition-colors duration-state-change"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-electric-blue text-on-electric-blue font-label text-label-lg hover:bg-electric-blue-hover transition-colors duration-state-change"
              >
                Request demo
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
