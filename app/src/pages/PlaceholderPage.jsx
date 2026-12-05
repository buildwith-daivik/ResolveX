import { Link } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';

/**
 * Clean placeholder route for upcoming screens linked from the landing page.
 */
export default function PlaceholderPage({ title, description }) {
  return (
    <div className="min-h-screen flex flex-col bg-cloud-white text-on-cloud-white">
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur border-b border-outline">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
          <BrandLogo />
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded font-label text-label-lg text-on-surface-subtle hover:text-midnight-navy hover:bg-surface-subtle transition-colors duration-state-change"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to home
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="max-w-lg w-full bg-surface border border-outline rounded-lg p-8 shadow-sm text-center flex flex-col items-center gap-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-container text-on-violet-container font-label text-label-md">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            Upcoming ResolveX Screen
          </span>
          <h1 className="font-headline text-headline-md text-midnight-navy">{title}</h1>
          <p className="font-body text-body-md text-slate-grey">{description}</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-electric-blue text-on-electric-blue font-label text-label-lg hover:bg-electric-blue-hover transition-colors duration-state-change"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Return to landing page
          </Link>
        </div>
      </main>
    </div>
  );
}
