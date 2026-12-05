import {
  AlertCircle,
  BarChart3,
  BellRing,
  Brain,
  CheckCircle2,
  Clock,
  Copy,
  GitBranch,
  ShieldCheck,
  Star,
  Timer,
  Zap,
} from 'lucide-react';

const ICON_MAP = {
  analytics: BarChart3,
  pending: Clock,
  priority: AlertCircle,
  resolved: CheckCircle2,
  schedule: Timer,
  verified: ShieldCheck,
  bolt: Zap,
  star: Star,
  psychology: Brain,
  alt_route: GitBranch,
  content_copy: Copy,
  notifications_active: BellRing,
};

const SUBTITLE_TONE_CLASSES = {
  success: 'text-on-success-container',
  error: 'text-on-error-container',
  neutral: 'text-slate-grey',
};

/**
 * Reusable elevated KPI card matching the Stitch Admin design system.
 */
export default function AdminKpiCard({
  label,
  value,
  subtitle,
  subtitleTone = 'neutral',
  iconName = 'analytics',
  iconColor = 'text-electric-blue',
}) {
  const Icon = ICON_MAP[iconName] || BarChart3;
  const subtitleClass = SUBTITLE_TONE_CLASSES[subtitleTone] || SUBTITLE_TONE_CLASSES.neutral;

  return (
    <article className="bg-surface text-on-surface border border-outline rounded-md p-5 shadow-sm flex flex-col gap-2 h-full">
      <header className="flex items-center justify-between gap-2">
        <h2 className="font-label text-label-md text-slate-grey">{label}</h2>
        <Icon className={`w-5 h-5 shrink-0 ${iconColor}`} aria-hidden="true" />
      </header>
      <p className="font-headline text-headline-lg text-midnight-navy tabular-nums">{value}</p>
      <p className={`font-body text-body-sm ${subtitleClass}`}>{subtitle}</p>
    </article>
  );
}
