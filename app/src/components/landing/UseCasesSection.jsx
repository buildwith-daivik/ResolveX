import { Building, Building2, GraduationCap } from 'lucide-react';

const USE_CASES = [
  {
    title: 'Colleges & Universities',
    description:
      'Handle dorm maintenance, lab equipment faults, and campus Wi-Fi outages across dozens of buildings without bogging down helpdesks.',
    metricLabel: 'Avg triage time',
    metricValue: '< 15 sec',
    icon: GraduationCap,
  },
  {
    title: 'Residential Apartments',
    description:
      'Give tenants a transparent portal for plumbing, elevator, and security requests while dispatching external contractors automatically.',
    metricLabel: 'Resident CSAT',
    metricValue: '4.8 / 5.0',
    icon: Building2,
  },
  {
    title: 'Corporate Offices',
    description:
      'Unify workplace facilities, AV room support, and badge access requests in one intelligent queue with full audit trails.',
    metricLabel: 'Manual routing cut',
    metricValue: '86%',
    icon: Building,
  },
];

/**
 * Industry use-case cards with key benchmark metrics (#use-cases).
 */
export default function UseCasesSection() {
  return (
    <section
      id="use-cases"
      className="scroll-mt-16 py-16 lg:py-20 px-6 lg:px-8 bg-surface border-t border-outline"
    >
      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        <div className="max-w-2xl flex flex-col gap-3">
          <h2 className="font-headline text-headline-lg text-midnight-navy text-balance">
            Designed for complex spaces—ready to scale across your organization
          </h2>
          <p className="font-body text-body-lg text-on-surface-subtle text-pretty">
            Start with facility and maintenance workflows, then expand into IT, HR, and operational
            approvals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {USE_CASES.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="bg-cloud-white border border-outline rounded-md p-6 flex flex-col justify-between gap-6 h-full"
              >
                <div className="flex flex-col gap-3">
                  <Icon className="w-7 h-7 text-electric-blue" aria-hidden="true" />
                  <h3 className="font-title text-title-lg text-midnight-navy">{item.title}</h3>
                  <p className="font-body text-body-md text-on-surface-subtle">
                    {item.description}
                  </p>
                </div>
                <div className="pt-4 border-t border-outline flex items-center justify-between">
                  <span className="font-label text-label-md text-slate-grey">
                    {item.metricLabel}
                  </span>
                  <span className="font-mono text-mono-md text-midnight-navy tabular-nums">
                    {item.metricValue}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
