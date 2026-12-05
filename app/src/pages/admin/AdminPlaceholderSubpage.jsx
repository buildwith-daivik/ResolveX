import { Link } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';

/**
 * Clean Admin subpage placeholder so every sidebar navigation link resolves cleanly during Phase 1.
 */
export default function AdminPlaceholderSubpage({ title, description }) {
  return (
    <section className="bg-surface border border-outline rounded-md p-8 shadow-sm flex flex-col items-start gap-4 max-w-2xl">
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-container text-on-violet-container font-label text-label-md">
        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
        Admin Phase 2 Screen
      </span>
      <h2 className="font-headline text-headline-md text-midnight-navy">{title}</h2>
      <p className="font-body text-body-md text-slate-grey">{description}</p>
      <Link
        to="/admin"
        className="inline-flex items-center gap-2 px-4 py-2 rounded bg-electric-blue text-on-electric-blue font-label text-label-lg hover:bg-electric-blue-hover transition-colors duration-state-change"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Back to Operations Overview
      </Link>
    </section>
  );
}
