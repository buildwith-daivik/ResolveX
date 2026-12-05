import { CheckCircle2, Clock, MessageSquare, Sparkles, UserCheck } from 'lucide-react';

const ACTIVITY_VISUALS = {
  ai: {
    icon: Sparkles,
    badgeClass: 'bg-violet-container text-violet-strong',
  },
  assignment: {
    icon: UserCheck,
    badgeClass: 'bg-electric-blue-container text-electric-blue',
  },
  sla: {
    icon: Clock,
    badgeClass: 'bg-warning-container text-on-warning-container',
  },
  resolved: {
    icon: CheckCircle2,
    badgeClass: 'bg-success-container text-on-success-container',
  },
  comment: {
    icon: MessageSquare,
    badgeClass: 'bg-surface-subtle text-on-surface-subtle',
  },
};

function renderFormattedMessage(message) {
  const parts = String(message).split(/(RX-\d+)/g);
  return parts.map((part, index) =>
    /^RX-\d+$/.test(part) ? (
      <span key={`${part}-${index}`} className="font-mono text-mono-md">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/**
 * Recent activity timeline card displaying AI routing, assignments, SLA alerts, and updates.
 */
export default function ActivityFeed({ activities = [], maxItems = 4, heading = 'Recent activity' }) {
  const visibleActivities = activities.slice(0, maxItems);

  return (
    <section className="flex flex-col gap-3">
      {heading && <h2 className="font-headline text-title-lg text-midnight-navy">{heading}</h2>}
      <div className="bg-surface border border-outline rounded-md p-5 shadow-sm flex flex-col gap-5">
        {visibleActivities.length === 0 ? (
          <p className="font-body text-body-md text-slate-grey">No recent activity yet.</p>
        ) : (
          visibleActivities.map((activity) => {
            const visual = ACTIVITY_VISUALS[activity.type] ?? ACTIVITY_VISUALS.comment;
            const Icon = visual.icon;

            return (
              <div key={activity.id} className="flex items-start gap-3">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${visual.badgeClass}`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <p className="font-body text-body-md text-midnight-navy">
                    {renderFormattedMessage(activity.message)}
                  </p>
                  <span className="font-body text-body-sm text-slate-grey">{activity.meta}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
