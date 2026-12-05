const TREND_POINTS = [
  { x: 30, y: 36, label: 'Jul (5.2h)', showAxisLabel: true, textX: 22 },
  { x: 100, y: 48, label: 'Aug (4.9h)', showAxisLabel: false },
  { x: 170, y: 62, label: 'Sep (4.5h)', showAxisLabel: true, textX: 155 },
  { x: 240, y: 84, label: 'Oct (4.1h)', showAxisLabel: false },
  { x: 310, y: 98, label: 'Nov (3.9h)', showAxisLabel: false },
  { x: 370, y: 108, label: 'Dec (3.7h)', showAxisLabel: true, textX: 320 },
];

/**
 * SVG line chart for average resolution time trend (Analytics Dashboard).
 */
export default function AdminResolutionLineChart() {
  const polylinePoints = TREND_POINTS.map((pt) => `${pt.x},${pt.y}`).join(' ');

  return (
    <section className="lg:col-span-5 bg-surface border border-outline rounded-md p-6 shadow-sm flex flex-col justify-between gap-4 h-full">
      <div className="flex flex-col gap-0.5">
        <h2 className="font-headline text-title-lg text-midnight-navy">Resolution time trend</h2>
        <p className="font-body text-body-sm text-slate-grey">
          Average hours to close (Jul–Dec 2026)
        </p>
      </div>

      <div className="w-full h-44 flex items-center justify-center">
        <svg
          viewBox="0 0 400 150"
          className="w-full h-full"
          role="img"
          aria-label="Resolution time trend dropping from 5.2 hours in July to 3.7 hours in December"
        >
          <line x1="20" y1="30" x2="380" y2="30" stroke="#E2E8F0" strokeDasharray="4 4" />
          <line x1="20" y1="75" x2="380" y2="75" stroke="#E2E8F0" strokeDasharray="4 4" />
          <line x1="20" y1="120" x2="380" y2="120" stroke="#E2E8F0" />
          <polyline
            fill="none"
            stroke="#8B5CF6"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylinePoints}
          />
          {TREND_POINTS.map((pt) => (
            <g key={pt.label}>
              <circle cx={pt.x} cy={pt.y} r="4" fill="#2563EB">
                <title>{pt.label}</title>
              </circle>
              {pt.showAxisLabel && (
                <text x={pt.textX} y="140" fill="#64748B" fontSize="11">
                  {pt.label}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
    </section>
  );
}
