import { CheckCircle2, PenLine, Sparkles } from 'lucide-react';

const STEPS = [
  {
    title: '1. Capture in seconds',
    description:
      'Students, residents, or employees report issues via text, photo upload, or voice note with automatic location tagging.',
    icon: PenLine,
    iconBg: 'bg-electric-blue-container text-electric-blue',
  },
  {
    title: '2. AI classifies & routes',
    description:
      'ResolveX detects category, scores urgency, checks for duplicate reports nearby, and assigns the right department instantly.',
    icon: Sparkles,
    iconBg: 'bg-violet-container text-violet-strong',
  },
  {
    title: '3. Tracked to resolution',
    description:
      'Automated reminders and SLA escalations keep staff accountable while reporters see live status updates in one place.',
    icon: CheckCircle2,
    iconBg: 'bg-success-container text-on-success-container',
  },
];

/**
 * Three-step workflow overview section (#how-it-works).
 */
export default function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-16 py-16 lg:py-20 px-6 lg:px-8 bg-surface border-y border-outline"
    >
      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        <div className="max-w-2xl flex flex-col gap-3">
          <h2 className="font-headline text-headline-lg text-midnight-navy text-balance">
            From raw report to resolved ticket in three automated steps
          </h2>
          <p className="font-body text-body-lg text-on-surface-subtle text-pretty">
            No manual inbox sorting, no lost emails, and no guessing which team owns the fix.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <article
                key={step.title}
                className="bg-cloud-white border border-outline rounded-md p-6 flex flex-col gap-4 h-full"
              >
                <div className={`w-10 h-10 rounded flex items-center justify-center ${step.iconBg}`}>
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-title text-title-lg text-midnight-navy">{step.title}</h3>
                <p className="font-body text-body-md text-on-surface-subtle">{step.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
