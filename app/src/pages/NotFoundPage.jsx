import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

/**
 * Fallback view for unmatched routes.
 */
export default function NotFoundPage() {
  return (
    <section className="flex-1 flex items-center justify-center px-6 py-16">
      <div className="max-w-md w-full bg-surface border border-outline rounded-lg p-8 text-center flex flex-col items-center gap-4">
        <span className="font-mono text-mono-md text-electric-blue">404</span>
        <h1 className="font-headline text-headline-md text-midnight-navy">Page not found</h1>
        <p className="font-body text-body-md text-slate-grey">
          The route you requested does not exist yet.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-electric-blue text-on-electric-blue font-label text-label-lg hover:bg-electric-blue-hover transition-colors duration-state-change"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to home
        </Link>
      </div>
    </section>
  );
}
