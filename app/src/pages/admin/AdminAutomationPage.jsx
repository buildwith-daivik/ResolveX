import { useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import AdminKpiCard from '../../components/admin/AdminKpiCard';
import AdminStatusBadge from '../../components/admin/AdminStatusBadge';
import AdminNewRuleModal from '../../components/admin/AdminNewRuleModal';
import { useUserPortal } from '../../context/UserPortalContext';
import { INITIAL_AUTOMATION_RULES } from '../../data/adminMockData';

const AUTOMATION_RULES_STORAGE_KEY = 'resolvex_admin_automation_rules';

function isValidRule(item) {
  return (
    item !== null &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    item.id.trim().length > 0 &&
    typeof item.name === 'string' &&
    item.name.trim().length > 0 &&
    typeof item.description === 'string' &&
    typeof item.enabled === 'boolean'
  );
}

function loadSavedRules() {
  try {
    const raw = window.localStorage.getItem(AUTOMATION_RULES_STORAGE_KEY);
    if (!raw) return INITIAL_AUTOMATION_RULES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0 || !parsed.every(isValidRule)) {
      return INITIAL_AUTOMATION_RULES;
    }
    return parsed;
  } catch {
    return INITIAL_AUTOMATION_RULES;
  }
}

function persistRules(nextRules) {
  try {
    window.localStorage.setItem(AUTOMATION_RULES_STORAGE_KEY, JSON.stringify(nextRules));
  } catch {
    // Ignore storage quota or restricted-mode errors safely.
  }
}

const OUTCOME_BY_ACTIVITY_TYPE = {
  ai: { label: 'Executed', variant: 'Executed' },
  sla: { label: 'Reminded', variant: 'Reminded' },
  assignment: { label: 'Assigned', variant: 'In progress' },
  resolved: { label: 'Resolved', variant: 'Resolved' },
  comment: { label: 'Updated', variant: 'Low' },
};

/**
 * AI Automation Center (/admin/automation) matching Stitch ai_automation_center/code.html.
 */
export default function AdminAutomationPage() {
  const { complaints, activities, notifications } = useUserPortal();
  const [rules, setRules] = useState(loadSavedRules);
  const [isNewRuleOpen, setIsNewRuleOpen] = useState(false);
  const [createdNotice, setCreatedNotice] = useState('');

  const liveAutomationKpis = useMemo(() => {
    const totalComplaints = complaints.length;
    const aiRoutedCount = complaints.filter((item) => item.aiRouted === true).length;
    const aiRoutedPct =
      totalComplaints > 0 ? Math.round((aiRoutedCount / totalComplaints) * 100) : 0;
    const duplicateCount = complaints.filter(
      (item) => item.hasPotentialDuplicate === true
    ).length;
    const enabledRulesCount = rules.filter((rule) => rule.enabled).length;
    const disabledRulesCount = rules.length - enabledRulesCount;
    const slaAlertsCount = notifications.filter((item) =>
      ['sla', 'due-soon', 'overdue'].includes(item.type)
    ).length;

    return [
      {
        id: 'active-rules',
        label: 'Active automation rules',
        value: `${enabledRulesCount} / ${rules.length}`,
        subtitle: `${disabledRulesCount} rule${disabledRulesCount === 1 ? '' : 's'} disabled`,
        subtitleTone: 'success',
        iconName: 'psychology',
        iconColor: 'text-violet-strong',
      },
      {
        id: 'auto-routed',
        label: 'AI-routed complaints',
        value: `${aiRoutedCount}`,
        subtitle:
          totalComplaints > 0
            ? `${aiRoutedPct}% of ${totalComplaints} complaints`
            : 'No complaints submitted yet',
        subtitleTone: 'neutral',
        iconName: 'alt_route',
        iconColor: 'text-electric-blue',
      },
      {
        id: 'duplicates-flagged',
        label: 'Duplicates flagged',
        value: `${duplicateCount}`,
        subtitle: 'Detected across active queue',
        subtitleTone: 'neutral',
        iconName: 'content_copy',
        iconColor: 'text-warning-amber',
      },
      {
        id: 'sla-alerts',
        label: 'SLA alerts triggered',
        value: `${slaAlertsCount}`,
        subtitle: 'Reminders & overdue notices',
        subtitleTone: 'neutral',
        iconName: 'notifications_active',
        iconColor: 'text-success-green',
      },
    ];
  }, [complaints, notifications, rules]);

  const executionRows = useMemo(() => {
    const complaintMap = new Map(complaints.map((item) => [item.id, item]));
    return activities.slice(0, 10).map((activity) => {
      const linked = complaintMap.get(activity.complaintId);
      const outcome = OUTCOME_BY_ACTIVITY_TYPE[activity.type] || {
        label: 'Executed',
        variant: 'Executed',
      };
      return {
        id: activity.id,
        timestamp: activity.meta || 'Just now',
        ticket: activity.complaintId || '—',
        action: activity.message,
        confidence: linked?.aiConfidence ? `${linked.aiConfidence}%` : '—',
        outcome,
      };
    });
  }, [activities, complaints]);

  const handleToggleRule = (ruleId) => {
    const nextRules = rules.map((rule) =>
      rule.id === ruleId ? { ...rule, enabled: !rule.enabled } : rule
    );
    setRules(nextRules);
    persistRules(nextRules);
  };

  const handleCreateRule = (newRule) => {
    const nextRules = [newRule, ...rules];
    setRules(nextRules);
    persistRules(nextRules);
    setCreatedNotice(`Automation rule "${newRule.name}" added.`);
  };

  return (
    <>
      {/* 4 Automation KPI Cards */}
      <section
        aria-label="Automation metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch"
      >
        {liveAutomationKpis.map((kpi) => (
          <AdminKpiCard
            key={kpi.id}
            label={kpi.label}
            value={kpi.value}
            subtitle={kpi.subtitle}
            subtitleTone={kpi.subtitleTone}
            iconName={kpi.iconName}
            iconColor={kpi.iconColor}
          />
        ))}
      </section>

      {/* Automation Rules with Enable/Disable Toggles */}
      <section className="bg-surface border border-outline rounded-md p-6 shadow-sm flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-headline text-title-lg text-midnight-navy">
              Automation rules &amp; workflows
            </h2>
            <p className="font-body text-body-sm text-slate-grey">
              Toggle automated classification, routing, duplicate merging, reminders, and escalation
              policies.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsNewRuleOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-electric-blue text-on-electric-blue font-label text-label-lg hover:bg-electric-blue-hover transition-colors duration-state-change shrink-0"
          >
            New rule
          </button>
        </div>

        {createdNotice && (
          <div
            role="status"
            className="rounded bg-success-container text-on-success-container px-4 py-2.5 font-body text-body-sm flex items-center justify-between gap-3"
          >
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              {createdNotice}
            </span>
            <button
              type="button"
              onClick={() => setCreatedNotice('')}
              className="font-label text-label-sm underline"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rules.map((rule) => (
            <div
              key={rule.id}
              className="border border-outline rounded-md p-4 bg-cloud-white flex items-start justify-between gap-4"
            >
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-title text-title-md text-midnight-navy">{rule.name}</span>
                  <AdminStatusBadge
                    label={rule.enabled ? 'Enabled' : 'Disabled'}
                    size="sm"
                  />
                </div>
                <p className="font-body text-body-sm text-on-surface-subtle">{rule.description}</p>
              </div>

              <label className="inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={rule.enabled}
                  onChange={() => handleToggleRule(rule.id)}
                  aria-label={`Toggle ${rule.name}`}
                  className="sr-only peer"
                />
                <span className="w-11 h-6 bg-outline-strong peer-checked:bg-electric-blue rounded-full relative transition-colors duration-state-change after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-surface after:rounded-full after:h-5 after:w-5 after:transition-transform peer-checked:after:translate-x-5" />
              </label>
            </div>
          ))}
        </div>
      </section>

      {/* Workflow Execution History */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-title-lg text-midnight-navy">
            Workflow execution history
          </h2>
          <span className="font-label text-label-md text-slate-grey">Live stream</span>
        </div>

        <div className="bg-surface border border-outline rounded-md overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-subtle border-b border-outline">
              <tr>
                <th scope="col" className="px-4 py-3 text-on-surface-subtle font-label text-label-md">
                  Timestamp
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-subtle font-label text-label-md">
                  Ticket
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-subtle font-label text-label-md">
                  Workflow Action
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-subtle font-label text-label-md">
                  Confidence
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-subtle font-label text-label-md">
                  Outcome
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline">
              {executionRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center font-body text-body-md text-slate-grey">
                    No workflow execution events recorded yet.
                  </td>
                </tr>
              ) : (
                executionRows.map((entry) => (
                  <tr
                    key={entry.id}
                    className="hover:bg-cloud-white transition-colors duration-state-change"
                  >
                    <td className="px-4 py-3.5 font-mono text-mono-md text-slate-grey tabular-nums whitespace-nowrap">
                      {entry.timestamp}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-mono-md text-electric-blue tabular-nums whitespace-nowrap">
                      {entry.ticket}
                    </td>
                    <td className="px-4 py-3.5 font-body text-body-md text-midnight-navy">
                      {entry.action}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-mono-md text-midnight-navy tabular-nums whitespace-nowrap">
                      {entry.confidence}
                    </td>
                    <td className="px-4 py-3.5">
                      <AdminStatusBadge label={entry.outcome.label} variant={entry.outcome.variant} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <AdminNewRuleModal
        isOpen={isNewRuleOpen}
        onClose={() => setIsNewRuleOpen(false)}
        onCreateRule={handleCreateRule}
      />
    </>
  );
}
