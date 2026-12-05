/**
 * Elevated summary metric card used on the User Dashboard.
 */
export default function KpiStatCard({
  label,
  value,
  helperText,
  icon: Icon,
  iconClassName = 'text-electric-blue',
}) {
  return (
    <article className="bg-surface text-on-surface border border-outline rounded-md p-5 shadow-sm flex flex-col gap-2 h-full">
      <header className="flex items-center justify-between gap-2">
        <h3 className="font-label text-label-lg text-slate-grey">{label}</h3>
        {Icon && <Icon className={`w-5 h-5 shrink-0 ${iconClassName}`} aria-hidden="true" />}
      </header>
      <p className="font-headline text-headline-lg text-midnight-navy tabular-nums">{value}</p>
      {helperText && <p className="font-body text-body-sm text-slate-grey">{helperText}</p>}
    </article>
  );
}
