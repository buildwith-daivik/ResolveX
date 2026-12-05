/**
 * Reusable dual-bar trend chart preserving the exact Stitch bar styling and legend.
 */
export default function AdminGroupedBarChart({
  title,
  subtitle,
  data,
  primaryLabel,
  secondaryLabel,
  primaryBarClass = 'bg-electric-blue',
  secondaryBarClass = 'bg-violet',
}) {
  return (
    <section className="bg-surface border border-outline rounded-md p-6 shadow-sm flex flex-col justify-between gap-6 h-full">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-headline text-title-lg text-midnight-navy">{title}</h2>
          <p className="font-body text-body-sm text-slate-grey">{subtitle}</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-subtle">
            <span className={`w-2.5 h-2.5 rounded-sm ${primaryBarClass}`} />
            {primaryLabel}
          </span>
          <span className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-subtle">
            <span className={`w-2.5 h-2.5 rounded-sm ${secondaryBarClass}`} />
            {secondaryLabel}
          </span>
        </div>
      </div>

      <div
        className="grid gap-3 items-end h-52 pt-4 border-b border-outline pb-3"
        style={{ gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))` }}
      >
        {data.map((item) => (
          <div key={item.label} className="flex flex-col items-center gap-2 h-full justify-end">
            <div className="w-full flex items-end justify-center gap-1.5 h-40">
              <div
                className={`w-3.5 ${primaryBarClass} rounded-t transition-all duration-state-change`}
                style={{ height: `${item.primaryPct}%` }}
                title={`${item.label} ${primaryLabel}: ${item.primaryCount}`}
              />
              <div
                className={`w-3.5 ${secondaryBarClass} rounded-t transition-all duration-state-change`}
                style={{ height: `${item.secondaryPct}%` }}
                title={`${item.label} ${secondaryLabel}: ${item.secondaryCount}`}
              />
            </div>
            <span className="font-label text-label-md text-slate-grey">{item.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
