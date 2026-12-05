import { Brain, Copy, GitFork, Zap } from 'lucide-react';

const CAPABILITIES = [
  {
    title: 'Semantic issue classification',
    description:
      'Understands natural language descriptions and attached photos to tag exact subcategories like Plumbing, HVAC, Network, or Access Control.',
    icon: Brain,
    iconBg: 'bg-violet-container text-violet-strong',
  },
  {
    title: 'Dynamic priority scoring',
    description:
      'Detects safety hazards, utility outages, and high-impact locations automatically so critical issues jump to the front of the queue.',
    icon: Zap,
    iconBg: 'bg-electric-blue-container text-electric-blue',
  },
  {
    title: 'Duplicate complaint detection',
    description:
      'Groups multiple reports about the same Wi-Fi outage or water leak into a single parent ticket, notifying all affected reporters together.',
    icon: Copy,
    iconBg: 'bg-warning-container text-on-warning-container',
  },
  {
    title: 'Automated SLA escalations',
    description:
      'Triggers Slack alerts, technician reminders, and supervisor escalations whenever a high-priority ticket nears its response deadline.',
    icon: GitFork,
    iconBg: 'bg-success-container text-on-success-container',
  },
];

/**
 * Four-card AI capabilities grid (#ai-capabilities).
 */
export default function CapabilitiesSection() {
  return (
    <section id="ai-capabilities" className="scroll-mt-16 py-16 lg:py-20 px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        <div className="max-w-2xl flex flex-col gap-3">
          <h2 className="font-headline text-headline-lg text-midnight-navy text-balance">
            Built-in intelligence that eliminates manual triage
          </h2>
          <p className="font-body text-body-lg text-on-surface-subtle text-pretty">
            Every incoming request passes through four deterministic and AI checks before hitting a
            human queue.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <article
                key={cap.title}
                className="bg-surface border border-outline rounded-md p-6 shadow-sm flex items-start gap-4"
              >
                <div
                  className={`w-11 h-11 shrink-0 rounded-md flex items-center justify-center ${cap.iconBg}`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-title text-title-lg text-midnight-navy">{cap.title}</h3>
                  <p className="font-body text-body-md text-on-surface-subtle">
                    {cap.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
