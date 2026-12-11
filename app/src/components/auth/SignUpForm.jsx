
import { useState } from 'react';
import AuthInput from './AuthInput';
import AuthStatusBanner from './AuthStatusBanner';
import { validateSignUp } from '../../utils/authValidation';
import { supabase } from '../../supabaseClient';

const WORKSPACE_TYPES = [
  'College / University Campus',
  'Residential Apartment Property',
  'Corporate Office Operations',
];

export default function SignUpForm({ onSwitchMode }) {
  const [fullName, setFullName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [workspaceType, setWorkspaceType] = useState(WORKSPACE_TYPES[0]);
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const clearFieldError = (field) => {
    setErrors((prev) =>
      prev[field] ? { ...prev, [field]: '' } : prev
    );

    if (status?.variant === 'error') {
      setStatus(null);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validateSignUp({
      fullName,
      organization,
      email,
      password,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatus({
        variant: 'error',
        message: 'Please complete all required fields.',
      });
      return;
    }

    setErrors({});
    setStatus(null);
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            organization: organization.trim(),
            workspace_type: workspaceType,
          },
        },
      });

      if (error) {
        throw error;
      }

      if (data.session) {
        setStatus({
          variant: 'success',
          message: 'Your account has been created successfully! You can now sign in.',
        });
      } else {
        setStatus({
          variant: 'success',
          message: 'Account created! Please check your email and confirm your address before signing in.',
        });
      }

      setFullName('');
      setOrganization('');
      setEmail('');
      setPassword('');

    } catch (error) {
      console.error('Signup error:', error);

      let message = error.message || 'Unable to create your account.';

      if (message.toLowerCase().includes('already registered')) {
        message = 'An account with this email already exists.';
      }

      setStatus({
        variant: 'error',
        message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="flex flex-col gap-5" aria-labelledby="signup-heading">

      <div className="flex flex-col gap-1">
        <h2
          id="signup-heading"
          className="font-headline text-headline-md text-midnight-navy"
        >
          Create your ResolveX account
        </h2>

        <p className="font-body text-body-md text-slate-grey">
          Set up automated issue routing for your campus, building, or team.
        </p>
      </div>

      <form
        className="flex flex-col gap-4"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <AuthInput
            id="signup-name"
            label="Full name"
            type="text"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              clearFieldError('fullName');
            }}
            placeholder="Maya Lin"
            autoComplete="name"
            error={errors.fullName}
          />

          <AuthInput
            id="signup-org"
            label="Organization"
            type="text"
            value={organization}
            onChange={(e) => {
              setOrganization(e.target.value);
              clearFieldError('organization');
            }}
            placeholder="North Campus"
            autoComplete="organization"
            error={errors.organization}
          />
        </div>

        <AuthInput
          id="signup-email"
          label="Work or campus email"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            clearFieldError('email');
          }}
          placeholder="you@organization.edu"
          autoComplete="email"
          error={errors.email}
        />

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="signup-role"
            className="font-label text-label-lg text-midnight-navy"
          >
            Workspace type
          </label>

          <select
            id="signup-role"
            value={workspaceType}
            onChange={(e) => setWorkspaceType(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded border border-outline-strong bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue transition-colors duration-state-change"
          >
            {WORKSPACE_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <AuthInput
          id="signup-password"
          label="Password"
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            clearFieldError('password');
          }}
          placeholder="At least 8 characters"
          autoComplete="new-password"
          error={errors.password}
        />

        <AuthStatusBanner
          variant={status?.variant}
          message={status?.message}
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-electric-blue text-on-electric-blue font-label text-label-lg hover:bg-electric-blue-hover disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-state-change"
        >
          {loading ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="text-center font-body text-body-sm text-slate-grey">
        Already have an account?{' '}
        <button
          type="button"
          onClick={() => onSwitchMode('signin')}
          className="font-label text-label-md text-electric-blue hover:text-electric-blue-hover"
        >
          Sign in
        </button>
      </p>

    </section>
  );
}
