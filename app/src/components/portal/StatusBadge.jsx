import { Sparkles } from 'lucide-react';

const BADGE_STYLES = {
  // Complaint statuses
  'In progress': 'bg-electric-blue-container text-on-electric-blue-container',
  Pending: 'bg-warning-container text-on-warning-container',
  Resolved: 'bg-success-container text-on-success-container',
  // Priority levels
  'High priority': 'bg-error-container text-on-error-container',
  'Medium priority': 'bg-warning-container text-on-warning-container',
  'Low priority': 'bg-surface-subtle text-on-surface-subtle',
  // SLA statuses
  Overdue: 'bg-error-container text-on-error-container',
  'Due Soon': 'bg-warning-container text-on-warning-container',
  'On Track': 'bg-success-container text-on-success-container',
  Met: 'bg-success-container text-on-success-container',
  Unknown: 'bg-surface-subtle text-on-surface-subtle',
  // AI intelligence tags
  ai: 'bg-violet-container text-on-violet-container',
};

/**
 * Semantic status, priority, and AI indicator pill matching ResolveX design tokens.
 */
export default function StatusBadge({ label, variant, showAiIcon = false, className = '' }) {
  const colorClasses =
    BADGE_STYLES[variant] ?? BADGE_STYLES[label] ?? 'bg-surface-subtle text-on-surface-subtle';
  const renderIcon = showAiIcon || variant === 'ai';

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-label-md whitespace-nowrap shrink-0 ${colorClasses} ${className}`.trim()}
    >
      {renderIcon && <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      <span className="tabular-nums">{label}</span>
    </span>
  );
}
