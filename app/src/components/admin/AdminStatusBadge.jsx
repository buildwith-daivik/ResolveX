const BADGE_STYLES = {
  // Priority variants
  High: 'bg-error-container text-on-error-container',
  'High priority': 'bg-error-container text-on-error-container',
  Medium: 'bg-warning-container text-on-warning-container',
  'Medium priority': 'bg-warning-container text-on-warning-container',
  Low: 'bg-surface-subtle text-on-surface-subtle',
  'Low priority': 'bg-surface-subtle text-on-surface-subtle',

  // Status variants
  Open: 'bg-warning-container text-on-warning-container',
  Pending: 'bg-warning-container text-on-warning-container',
  'In progress': 'bg-electric-blue-container text-on-electric-blue-container',
  Resolved: 'bg-success-container text-on-success-container',

  // SLA variants
  Overdue: 'bg-error-container text-on-error-container',
  'Due Soon': 'bg-warning-container text-on-warning-container',
  'On Track': 'bg-success-container text-on-success-container',
  Met: 'bg-success-container text-on-success-container',
  Unknown: 'bg-surface-subtle text-on-surface-subtle',

  // Action & AI variants
  ai: 'bg-violet-container text-on-violet-container',
  duplicate: 'bg-warning-container text-on-warning-container',
  Executed: 'bg-success-container text-on-success-container',
  Merged: 'bg-violet-container text-on-violet-container',
  Reminded: 'bg-warning-container text-on-warning-container',
  Enabled: 'bg-success-container text-on-success-container',
  Disabled: 'bg-surface-subtle text-on-surface-subtle',
};

/**
 * Consistent pill badge for complaint priorities, statuses, and AI action labels.
 */
export default function AdminStatusBadge({ label, variant, size = 'md' }) {
  const styleKey = variant || label;
  const colorClass = BADGE_STYLES[styleKey] || 'bg-surface-subtle text-on-surface-subtle';
  const sizeClass =
    size === 'sm' ? 'px-2 py-0.5 text-label-sm' : 'px-2.5 py-0.5 text-label-md';

  return (
    <span
      className={`inline-flex items-center rounded-full font-label whitespace-nowrap ${sizeClass} ${colorClass}`}
    >
      {label}
    </span>
  );
}
