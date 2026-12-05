import { useState } from 'react';
import AuthInput from './AuthInput';
import AuthStatusBanner from './AuthStatusBanner';
import { validateForgotPassword } from '../../utils/authValidation';

/**
 * Password reset request view matching the Stitch ResolveX authentication design.
 */
export default function ForgotPasswordForm({ onSwitchMode }) {
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateForgotPassword({ email });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatus({
        variant: 'error',
        message: 'Please enter a valid email address to receive a reset link.',
      });
      return;
    }

    setErrors({});
    setStatus({
      variant: 'success',
      message: `Reset link sent to ${email.trim()}. Check your inbox within the next 15 minutes.`,
    });
  };

  return (
    <section className="flex flex-col gap-5" aria-labelledby="forgot-heading">
      <div className="flex flex-col gap-1">
        <h2 id="forgot-heading" className="font-headline text-headline-md text-midnight-navy">
          Reset your password
        </h2>
        <p className="font-body text-body-md text-slate-grey">
          Enter the email associated with your account and we&rsquo;ll send a secure reset link.
        </p>
      </div>

      <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        <AuthInput
          id="forgot-email"
          label="Email address"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors({});
            if (status?.variant === 'error') setStatus(null);
          }}
          placeholder="maya.lin@northcampus.edu"
          autoComplete="email"
          error={errors.email}
        />

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-electric-blue text-on-electric-blue font-label text-label-lg hover:bg-electric-blue-hover transition-colors duration-state-change"
        >
          Send reset link
        </button>

        <AuthStatusBanner variant={status?.variant} message={status?.message} />
      </form>

      <p className="text-center font-body text-body-sm text-slate-grey">
        Remembered your password?{' '}
        <button
          type="button"
          onClick={() => onSwitchMode('signin')}
          className="font-label text-label-md text-electric-blue hover:text-electric-blue-hover"
        >
          Back to sign in
        </button>
      </p>
    </section>
  );
}
