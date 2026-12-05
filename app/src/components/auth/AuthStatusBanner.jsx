import { AlertCircle, CheckCircle2 } from 'lucide-react';

/**
 * Feedback banner for authentication success or form-level error messages.
 */
export default function AuthStatusBanner({ variant = 'success', message }) {
  if (!message) return null;

  const isError = variant === 'error';
  const containerClass = isError
    ? 'bg-error-container text-on-error-container'
    : 'bg-success-container text-on-success-container';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`rounded px-4 py-3 flex items-start gap-2.5 font-body text-body-sm ${containerClass}`}
    >
      {isError ? (
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
      )}
      <span>{message}</span>
    </div>
  );
}
