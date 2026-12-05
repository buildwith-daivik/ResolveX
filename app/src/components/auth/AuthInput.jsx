import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/**
 * Reusable form input supporting inline validation errors, label actions, and password visibility toggle.
 */
export default function AuthInput({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  autoComplete,
  error,
  labelAction,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword && showPassword ? 'text' : type;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="font-label text-label-lg text-midnight-navy">
          {label}
        </label>
        {labelAction}
      </div>

      <div className="relative">
        <input
          id={id}
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full px-3.5 py-2.5 rounded border bg-surface text-on-surface font-body text-body-md placeholder:text-slate-grey/70 focus:outline-none focus:ring-1 transition-colors duration-state-change ${
            isPassword ? 'pr-11' : ''
          } ${
            error
              ? 'border-error focus:border-error focus:ring-error'
              : 'border-outline-strong focus:border-electric-blue focus:ring-electric-blue'
          }`}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-grey hover:text-midnight-navy transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-electric-blue rounded-r"
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Eye className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {error && (
        <p id={`${id}-error`} role="alert" className="font-body text-body-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}
