import { Link } from 'react-router-dom';

/**
 * Reusable ResolveX brand mark and wordmark matching the Stitch design system.
 */
export default function BrandLogo({ to = '/', compact = false, onClick }) {
  const size = compact ? 28 : 32;

  return (
    <Link
      to={to}
      onClick={onClick}
      className="inline-flex items-center gap-2.5 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-electric-blue"
    >
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#101827" />
        <path d="M9 9L23 23" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M23 9L9 23" stroke="#8B5CF6" strokeWidth="2.5" strokeLinecap="round" />
        {!compact && (
          <>
            <circle cx="9" cy="9" r="2.25" fill="#F8FAFC" />
            <circle cx="23" cy="9" r="2.25" fill="#F8FAFC" />
            <circle cx="9" cy="23" r="2.25" fill="#F8FAFC" />
            <circle cx="23" cy="23" r="2.25" fill="#F8FAFC" />
          </>
        )}
        <circle cx="16" cy="16" r="2.75" fill="#2563EB" stroke="#F8FAFC" strokeWidth="1.5" />
      </svg>
      <span className="font-headline text-title-lg text-midnight-navy tracking-tight">
        ResolveX
      </span>
    </Link>
  );
}
