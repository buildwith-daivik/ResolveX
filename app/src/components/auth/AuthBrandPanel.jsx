import { Sparkles } from 'lucide-react';
import BrandLogo from '../BrandLogo';

/**
 * Left Midnight Navy brand panel displayed on large screens in the authentication layout.
 */
export default function AuthBrandPanel() {
  return (
    <aside className="hidden lg:flex lg:col-span-5 bg-midnight-navy text-on-midnight-navy p-12 flex-col justify-between min-h-screen">
      <div>
        <BrandLogo theme="dark" />
      </div>

      <div className="flex flex-col gap-6 max-w-md">
        <span className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-midnight-navy-surface text-on-midnight-navy-surface font-label text-label-md">
          <Sparkles className="w-3.5 h-3.5 text-violet" aria-hidden="true" />
          AI Workflow Automation
        </span>

        <h1 className="font-display text-display-lg-mobile text-on-midnight-navy text-balance">
          Less manual work. More intelligent action.
        </h1>

        <p className="font-body text-body-lg text-on-midnight-navy-surface text-pretty">
          One unified workspace for reporting issues, automating AI triage, and tracking resolution
          SLAs across campuses, residential properties, and offices.
        </p>

        <div className="bg-midnight-navy-surface rounded-md p-5 flex flex-col gap-3 border border-slate-grey/30">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-midnight-navy-muted">
              Live Workspace Metric
            </span>
            <span className="font-mono text-mono-md px-2.5 py-0.5 rounded-full bg-violet-container text-on-violet-container tabular-nums">
              94.8% accuracy
            </span>
          </div>
          <p className="font-body text-body-sm text-on-midnight-navy-surface">
            &ldquo;ResolveX cut our average facility routing time from 4 hours to under 15
            seconds.&rdquo;
          </p>
          <span className="font-label text-label-md text-midnight-navy-muted">
            Elena Rostova · Operations Lead
          </span>
        </div>
      </div>

      <p className="font-body text-body-sm text-midnight-navy-muted">
        © 2026 ResolveX Inc. · Enterprise-ready security &amp; SSO
      </p>
    </aside>
  );
}
