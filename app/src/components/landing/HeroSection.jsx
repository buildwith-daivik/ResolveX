import { ArrowRight, Building2, CheckCircle2, Sparkles, Tag } from 'lucide-react';

const HERO_STATS = [
  { value: '94.8%', label: 'Auto-routing accuracy' },
  { value: '3.4x', label: 'Faster ticket triage' },
  { value: '24/7', label: 'SLA escalation watch' },
];

const PREVIEW_METRICS = [
  { label: 'Open Issues', value: '42', valueClass: 'text-midnight-navy' },
  { label: 'AI Auto-Routed', value: '39', valueClass: 'text-electric-blue' },
  { label: 'Avg Resolution', value: '3h 42m', valueClass: 'text-midnight-navy' },
];

const QUEUE_ITEMS = [
  {
    id: 'RX-2043',
    title: 'Main Gate keycard reader offline',
    badge: 'Security',
    badgeClass: 'text-on-warning-container bg-warning-container',
  },
  {
    id: 'RX-2041',
    title: 'North Dorm Wi-Fi packet loss',
    badge: 'IT Support',
    badgeClass: 'text-on-electric-blue-container bg-electric-blue-container',
  },
];

/**
 * Hero section with primary value proposition, key metrics, and live triage preview.
 */
export default function HeroSection() {
  return (
    <section className="pt-16 pb-20 lg:pt-24 lg:pb-24 px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 flex flex-col gap-6">
          <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-violet-container text-on-violet-container">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="font-label text-label-md">AI Workflow Automation Platform</span>
          </div>

          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-midnight-navy text-balance">
            Less manual work. More intelligent action.
          </h1>

          <p className="font-body text-body-lg text-on-surface-subtle text-pretty max-w-prose">
            ResolveX turns everyday facility and operational complaints into automated, trackable
            workflows. AI classifies incoming issues, assigns the right department, and keeps every
            stakeholder aligned from report to resolution.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="#cta"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-electric-blue text-on-electric-blue font-label hover:bg-electric-blue-hover transition-colors duration-state-change"
            >
              <span className="text-label-lg">Get Started</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>

            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-surface text-on-surface border border-outline font-label hover:bg-surface-subtle hover:border-outline-strong transition-colors duration-state-change"
            >
              <span className="text-label-lg">Explore Platform</span>
            </a>
          </div>

          <div className="grid grid-cols-3 gap-6 pt-6 border-t border-outline">
            {HERO_STATS.map((stat) => (
              <div key={stat.label} className="flex flex-col gap-0.5">
                <span className="font-headline text-headline-md text-midnight-navy tabular-nums">
                  {stat.value}
                </span>
                <span className="font-body text-body-sm text-slate-grey">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Live Triage Dashboard Preview */}
        <div className="lg:col-span-6">
          <div className="bg-surface border border-outline rounded-lg shadow-lg overflow-hidden">
            <div className="bg-midnight-navy px-5 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-error" />
                <span className="w-2.5 h-2.5 rounded-full bg-warning-amber" />
                <span className="w-2.5 h-2.5 rounded-full bg-success-green" />
                <span className="font-mono text-mono-md text-midnight-navy-muted ml-2">
                  ResolveX · Live Triage
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-violet-container text-on-violet-container font-label text-label-md shrink-0">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                AI Active
              </span>
            </div>

            <div className="p-6 flex flex-col gap-5 bg-cloud-white">
              <div className="grid grid-cols-3 gap-3">
                {PREVIEW_METRICS.map((metric) => (
                  <div key={metric.label} className="bg-surface border border-outline rounded-md p-3.5">
                    <p className="font-label text-label-md text-slate-grey">{metric.label}</p>
                    <p
                      className={`font-headline text-headline-md tabular-nums mt-1 ${metric.valueClass}`}
                    >
                      {metric.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Live AI Workflow Card */}
              <div className="bg-surface border border-outline rounded-md p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-mono-md text-slate-grey tabular-nums">
                      RX-2044
                    </span>
                    <span className="font-title text-title-md text-midnight-navy">
                      HVAC unit failure in Lab 3B
                    </span>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container font-label text-label-md">
                    High priority
                  </span>
                </div>

                <p className="font-body text-body-sm text-on-surface-subtle">
                  &ldquo;Temperature in Chemistry Lab 3B has climbed above 29°C and the main vent
                  is silent.&rdquo;
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-outline">
                  <div className="flex items-center gap-2 bg-violet-container/60 rounded px-2.5 py-1.5">
                    <Tag className="w-4 h-4 text-violet-strong shrink-0" aria-hidden="true" />
                    <span className="font-label text-label-md text-on-violet-container">
                      HVAC &amp; Thermal
                    </span>
                  </div>
                  <div className="flex items-center gap-2 bg-electric-blue-container rounded px-2.5 py-1.5">
                    <Building2 className="w-4 h-4 text-electric-blue shrink-0" aria-hidden="true" />
                    <span className="font-label text-label-md text-on-electric-blue-container">
                      Facilities Team
                    </span>
                  </div>
                  <div className="flex items-center gap-2 bg-success-container rounded px-2.5 py-1.5">
                    <CheckCircle2
                      className="w-4 h-4 text-on-success-container shrink-0"
                      aria-hidden="true"
                    />
                    <span className="font-label text-label-md text-on-success-container">
                      Tech Dispatched
                    </span>
                  </div>
                </div>
              </div>

              {/* Mini Queue Preview */}
              <div className="bg-surface border border-outline rounded-md divide-y divide-outline">
                {QUEUE_ITEMS.map((item) => (
                  <div key={item.id} className="px-4 py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono text-mono-md text-slate-grey tabular-nums shrink-0">
                        {item.id}
                      </span>
                      <span className="font-body text-body-sm text-midnight-navy truncate">
                        {item.title}
                      </span>
                    </div>
                    <span
                      className={`font-label text-label-md px-2 py-0.5 rounded-full shrink-0 ${item.badgeClass}`}
                    >
                      {item.badge}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
