import { useState } from 'react';
import { X } from 'lucide-react';
import { DEPARTMENTS } from '../../data/adminMockData';

const RULE_TRIGGERS = [
  'New ticket created',
  'Duplicate similarity > 90%',
  'SLA reaches 75% elapsed',
  'After-hours emergency keyword',
];

/**
 * Modal dialog for creating a new AI automation rule locally with form validation.
 */
export default function AdminNewRuleModal({ isOpen, onClose, onCreateRule }) {
  const [name, setName] = useState('');
  const [trigger, setTrigger] = useState(RULE_TRIGGERS[0]);
  const [department, setDepartment] = useState('All departments');
  const [description, setDescription] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [errors, setErrors] = useState({});

  if (!isOpen) return null;

  const resetAndClose = () => {
    setName('');
    setTrigger(RULE_TRIGGERS[0]);
    setDepartment('All departments');
    setDescription('');
    setEnabled(true);
    setErrors({});
    onClose();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};

    if (!name.trim()) {
      nextErrors.name = 'Rule name is required.';
    } else if (name.trim().length < 3) {
      nextErrors.name = 'Rule name must be at least 3 characters.';
    }

    if (!description.trim()) {
      nextErrors.description = 'Rule description is required.';
    } else if (description.trim().length < 10) {
      nextErrors.description = 'Description must be at least 10 characters.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onCreateRule({
      id: `rule-${Date.now()}`,
      name: name.trim(),
      description: `${description.trim()} (${trigger} · ${department})`,
      enabled,
    });
    resetAndClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-rule-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-midnight-navy/60 backdrop-blur-sm"
    >
      <div className="w-full max-w-lg bg-surface border border-outline rounded-lg shadow-lg p-6 flex flex-col gap-5">
        <div className="flex items-start justify-between gap-4 pb-3 border-b border-outline">
          <div className="flex flex-col gap-0.5">
            <h3 id="new-rule-modal-title" className="font-headline text-headline-md text-midnight-navy">
              Create automation rule
            </h3>
            <p className="font-body text-body-sm text-slate-grey">
              Define an AI triage, routing, or SLA escalation rule for your workspace.
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close modal"
            className="p-1.5 rounded text-slate-grey hover:text-midnight-navy hover:bg-surface-subtle transition-colors duration-state-change"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="rule-name" className="font-label text-label-md text-midnight-navy">
              Rule name
            </label>
            <input
              id="rule-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
              }}
              placeholder="e.g., Auto-escalate lab power outages"
              aria-invalid={Boolean(errors.name)}
              className={`w-full px-3.5 py-2 rounded border bg-surface text-on-surface font-body text-body-md focus:outline-none focus:ring-1 ${
                errors.name
                  ? 'border-error focus:border-error focus:ring-error'
                  : 'border-outline-strong focus:border-electric-blue focus:ring-electric-blue'
              }`}
            />
            {errors.name && (
              <p role="alert" className="font-body text-body-sm text-error">
                {errors.name}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="rule-trigger" className="font-label text-label-md text-midnight-navy">
                Trigger condition
              </label>
              <select
                id="rule-trigger"
                value={trigger}
                onChange={(e) => setTrigger(e.target.value)}
                className="w-full px-3 py-2 rounded border border-outline-strong bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
              >
                {RULE_TRIGGERS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="rule-dept" className="font-label text-label-md text-midnight-navy">
                Target department
              </label>
              <select
                id="rule-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 rounded border border-outline-strong bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
              >
                <option value="All departments">All departments</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="rule-desc" className="font-label text-label-md text-midnight-navy">
              Action description
            </label>
            <textarea
              id="rule-desc"
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) setErrors((prev) => ({ ...prev, description: '' }));
              }}
              placeholder="Describe what ResolveX should do automatically when triggered..."
              aria-invalid={Boolean(errors.description)}
              className={`w-full px-3.5 py-2 rounded border bg-surface text-on-surface font-body text-body-md focus:outline-none focus:ring-1 ${
                errors.description
                  ? 'border-error focus:border-error focus:ring-error'
                  : 'border-outline-strong focus:border-electric-blue focus:ring-electric-blue'
              }`}
            />
            {errors.description && (
              <p role="alert" className="font-body text-body-sm text-error">
                {errors.description}
              </p>
            )}
          </div>

          <label className="inline-flex items-center gap-2 font-body text-body-sm text-on-surface-subtle cursor-pointer">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              className="w-4 h-4 rounded border-outline-strong accent-electric-blue focus:ring-electric-blue"
            />
            <span>Enable this automation rule immediately</span>
          </label>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-outline">
            <button
              type="button"
              onClick={resetAndClose}
              className="px-4 py-2 rounded border border-outline bg-surface text-on-surface font-label text-label-lg hover:bg-surface-subtle transition-colors duration-state-change"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-electric-blue text-on-electric-blue font-label text-label-lg hover:bg-electric-blue-hover transition-colors duration-state-change"
            >
              Save rule
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
