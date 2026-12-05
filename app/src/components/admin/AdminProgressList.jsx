/**
 * Reusable progress bar list for department load and category breakdowns.
 */
export default function AdminProgressList({ title, headerRight, items }) {
  return (
    <section className="bg-surface border border-outline rounded-md p-6 shadow-sm flex flex-col gap-5 h-full">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-headline text-title-lg text-midnight-navy">{title}</h2>
        {headerRight && (
          <span className="font-label text-label-md text-slate-grey">{headerRight}</span>
        )}
      </div>

      <div className="flex flex-col gap-4">
        {items.map((item) => (
          <div key={item.name} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-title text-title-md text-midnight-navy">{item.name}</span>
              <span className="font-mono text-mono-md text-slate-grey tabular-nums">
                {item.meta}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-surface-subtle overflow-hidden">
              <div
                className={`h-full rounded-full ${item.barColor}`}
                style={{ width: `${item.percent}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
