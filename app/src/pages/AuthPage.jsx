import { useSearchParams } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import AuthBrandPanel from '../components/auth/AuthBrandPanel';
import SignInForm from '../components/auth/SignInForm';
import SignUpForm from '../components/auth/SignUpForm';
import ForgotPasswordForm from '../components/auth/ForgotPasswordForm';

const AUTH_TABS = [
  { id: 'signin', label: 'Sign in' },
  { id: 'signup', label: 'Create account' },
  { id: 'forgot', label: 'Reset password' },
];

function normalizeMode(rawMode) {
  if (rawMode === 'signup') return 'signup';
  if (rawMode === 'forgot' || rawMode === 'reset') return 'forgot';
  return 'signin';
}

/**
 * Split-screen ResolveX authentication page supporting ?mode=signin, ?mode=signup, and ?mode=forgot.
 */
export default function AuthPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeMode = normalizeMode(searchParams.get('mode'));

  const handleSwitchMode = (nextMode) => {
    setSearchParams({ mode: nextMode });
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-cloud-white text-on-cloud-white">
      <AuthBrandPanel />

      <main className="lg:col-span-7 flex flex-col items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md flex flex-col gap-6">
          {/* Mobile / Tablet Logo */}
          <div className="flex lg:hidden items-center justify-center">
            <BrandLogo compact />
          </div>

          {/* View Switcher Tabs */}
          <div
            role="tablist"
            aria-label="Authentication views"
            className="grid grid-cols-3 gap-1 p-1 rounded-md bg-surface-subtle border border-outline"
          >
            {AUTH_TABS.map((tab) => {
              const isSelected = activeMode === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSwitchMode(tab.id)}
                  className={`px-3 py-2 rounded font-label text-label-md transition-colors duration-state-change ${
                    isSelected
                      ? 'bg-surface text-midnight-navy shadow-sm'
                      : 'text-on-surface-subtle hover:text-midnight-navy'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Active Auth Card */}
          <div className="bg-surface border border-outline rounded-md p-6 sm:p-8 shadow-sm">
            {activeMode === 'signin' && <SignInForm onSwitchMode={handleSwitchMode} />}
            {activeMode === 'signup' && <SignUpForm onSwitchMode={handleSwitchMode} />}
            {activeMode === 'forgot' && <ForgotPasswordForm onSwitchMode={handleSwitchMode} />}
          </div>
        </div>
      </main>
    </div>
  );
}
