import { Link } from 'react-router-dom';

/**
 * Midnight Navy final call-to-action banner (#cta).
 */
export default function CtaSection({ onBookDemo }) {
  return (
    <section id="cta" className="scroll-mt-16 py-16 lg:py-20 px-6 lg:px-8">
      <div className="max-w-5xl mx-auto bg-midnight-navy text-on-midnight-navy rounded-lg p-8 lg:p-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
        <div className="flex flex-col gap-3 max-w-xl">
          <h2 className="font-headline text-headline-lg text-on-midnight-navy text-balance">
            Ready to automate your operational workflows?
          </h2>
          <p className="font-body text-body-lg text-on-midnight-navy-surface text-pretty">
            Launch ResolveX for your campus, property, or workplace in under 10 minutes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Link
            to="/auth?mode=signup"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-electric-blue text-on-electric-blue font-label hover:bg-electric-blue-hover transition-colors duration-state-change"
          >
            <span className="text-label-lg">Start free workspace</span>
          </Link>
          <button
            type="button"
            onClick={onBookDemo}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-midnight-navy-surface text-on-midnight-navy-surface border border-slate-grey hover:text-on-midnight-navy transition-colors duration-state-change"
          >
            <span className="font-label text-label-lg">Book a demo</span>
          </button>
        </div>
      </div>
    </section>
  );
}
