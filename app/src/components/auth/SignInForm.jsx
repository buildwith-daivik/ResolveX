import { useState } from 'react';
import { KeyRound } from 'lucide-react';
import AuthInput from './AuthInput';
import AuthStatusBanner from './AuthStatusBanner';
import { validateSignIn } from '../../utils/authValidation';

/**
 * Sign-in view matching the Stitch ResolveX authentication design.
 */
export default function SignInForm({ onSwitchMode }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);

  const clearFieldError = (field) => {
    setErrors((prev) => (prev[field] ? { ...prev, [field]: '' } : prev));
    if (status?.variant === 'error') setStatus(null);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateSignIn({ email, password });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatus({
        variant: 'error',
        message: 'Please fix the highlighted fields before signing in.',
      });
      return;
    }

    setErrors({});
    setStatus({
      variant: 'success',
      message: `Signed in as ${email.trim()} (frontend preview — backend authentication will be connected next).`,
    });
  };

  const handleSsoClick = () => {
    setErrors({});
    setStatus({
      variant: 'success',
      message:
        'Organization SSO is a frontend preview right now. SAML/OIDC provider login will be wired in a later step.',
    });
  };

  return (
    <section className="flex flex-col gap-5" aria-labelledby="signin-heading">
      <div className="flex flex-col gap-1">
        <h2 id="signin-heading" className="font-headline text-headline-md text-midnight-navy">
          Sign in to ResolveX
        </h2>
        <p className="font-body text-body-md text-slate-grey">
          Enter your work or campus email to access your workspace.
        </p>
      </div>

      <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        <AuthInput
          id="login-email"
          label="Email address"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            clearFieldError('email');
          }}
          placeholder="maya.lin@northcampus.edu"
          autoComplete="email"
          error={errors.email}
        />

        <AuthInput
          id="login-password"
          label="Password"
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            clearFieldError('password');
          }}
          placeholder="Enter your password"
          autoComplete="current-password"
          error={errors.password}
          labelAction={
            <button
              type="button"
              onClick={() => onSwitchMode('forgot')}
              className="font-label text-label-md text-electric-blue hover:text-electric-blue-hover transition-colors duration-state-change"
            >
              Forgot password?
            </button>
          }
        />

        <div className="flex items-center justify-between">
          <label className="inline-flex items-center gap-2 font-body text-body-sm text-on-surface-subtle cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-outline-strong text-electric-blue accent-electric-blue focus:ring-electric-blue"
            />
            <span>Keep me signed in for 30 days</span>
          </label>
        </div>

        <AuthStatusBanner variant={status?.variant} message={status?.message} />

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-electric-blue text-on-electric-blue font-label text-label-lg hover:bg-electric-blue-hover transition-colors duration-state-change"
        >
          Sign in
        </button>
      </form>

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-outline" />
        <span className="px-3 font-label text-label-md text-slate-grey">or continue with</span>
        <div className="flex-grow border-t border-outline" />
      </div>

      <button
        type="button"
        onClick={handleSsoClick}
        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-surface text-midnight-navy border border-outline font-label text-label-lg hover:bg-surface-subtle transition-colors duration-state-change"
      >
        <KeyRound className="w-4 h-4 text-electric-blue" aria-hidden="true" />
        <span>Sign in with Organization SSO</span>
      </button>

      <p className="text-center font-body text-body-sm text-slate-grey">
        New to ResolveX?{' '}
        <button
          type="button"
          onClick={() => onSwitchMode('signup')}
          className="font-label text-label-md text-electric-blue hover:text-electric-blue-hover"
        >
          Create an account
        </button>
      </p>
    </section>
  );
}
