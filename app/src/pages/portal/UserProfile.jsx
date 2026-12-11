import { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { useUserPortal } from '../../context/UserPortalContext';

function computeInitials(name) {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'RX';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * User Profile page (/profile) allowing inspection and editing of existing
 * UserPortalContext profile fields.
 */
export default function UserProfile() {
  const { userProfile, updateUserProfile } = useUserPortal();

  const [formState, setFormState] = useState({
    name: userProfile.name,
    email: userProfile.email,
    phone: userProfile.phone,
    organization: userProfile.organization,
    building: userProfile.building,
    unit: userProfile.unit,
  });
  useEffect(() => {
    setFormState({ name: userProfile.name, email: userProfile.email, phone: userProfile.phone,
      organization: userProfile.organization, building: userProfile.building, unit: userProfile.unit });
  }, [userProfile]);
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [emailChangePending, setEmailChangePending] = useState(false);

  const handleChange = (field, value) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleReset = () => {
    setFormState({
      name: userProfile.name,
      email: userProfile.email,
      phone: userProfile.phone,
      organization: userProfile.organization,
      building: userProfile.building,
      unit: userProfile.unit,
    });
    setErrors({});
    setSaved(false);
  };

  const validate = () => {
    const nextErrors = {};
    if (!formState.name.trim()) {
      nextErrors.name = 'Full name is required.';
    }
    if (!formState.email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!formState.phone.trim()) {
      nextErrors.phone = 'Phone number is required.';
    }
    if (!formState.organization.trim()) {
      nextErrors.organization = 'Organization is required.';
    }
    if (!formState.building.trim()) {
      nextErrors.building = 'Building is required.';
    }
    if (!formState.unit.trim()) {
      nextErrors.unit = 'Unit is required.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const trimmedName = formState.name.trim();
    const trimmedBuilding = formState.building.trim();
    const trimmedUnit = formState.unit.trim();

    setSaving(true);
    setSaveError('');
    setEmailChangePending(formState.email.trim() !== userProfile.email);
    try {
    await updateUserProfile({
      name: trimmedName,
      firstName: trimmedName.split(/\s+/)[0],
      initials: computeInitials(trimmedName),
      email: formState.email.trim(),
      phone: formState.phone.trim(),
      organization: formState.organization.trim(),
      building: trimmedBuilding,
      unit: trimmedUnit,
      locationLabel: `${trimmedBuilding} · ${trimmedUnit}`,
    });

    setSaved(true);
    } catch (error) {
      setSaveError(error.message || 'Unable to save profile changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {saveError && <p role="alert" className="text-error">{saveError}</p>}
      <div className="flex flex-col gap-1">
        <h2 className="font-headline text-headline-md text-midnight-navy">Profile</h2>
        <p className="font-body text-body-md text-slate-grey">
          Review and update your resident contact details and residence location.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Account Identity Summary */}
        <aside className="lg:col-span-4 bg-surface border border-outline rounded-md p-6 shadow-sm flex flex-col gap-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-electric-blue text-on-electric-blue flex items-center justify-center font-headline text-headline-md shrink-0">
              {userProfile.initials}
            </div>
            <div className="flex flex-col min-w-0">
              <h3 className="font-headline text-title-lg text-midnight-navy truncate">
                {userProfile.name}
              </h3>
              <span className="font-body text-body-sm text-slate-grey truncate">
                {userProfile.locationLabel}
              </span>
            </div>
          </div>

          <dl className="pt-4 border-t border-outline flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <dt className="font-label text-label-md text-slate-grey">Role</dt>
              <dd className="font-body text-body-sm text-midnight-navy">{userProfile.role}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="font-label text-label-md text-slate-grey">Organization</dt>
              <dd className="font-body text-body-sm text-midnight-navy text-right">
                {userProfile.organization}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="font-label text-label-md text-slate-grey">Member since</dt>
              <dd className="font-body text-body-sm text-midnight-navy">
                {userProfile.memberSince}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="font-label text-label-md text-slate-grey">Account ID</dt>
              <dd className="font-mono text-mono-md text-slate-grey">{userProfile.id}</dd>
            </div>
          </dl>
        </aside>

        {/* Editable Profile Form */}
        <form
          noValidate
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-surface border border-outline rounded-md p-6 shadow-sm flex flex-col gap-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="profile-name" className="font-label text-label-lg text-midnight-navy">
                Full name <span className="text-error">*</span>
              </label>
              <input
                id="profile-name"
                type="text"
                required
                value={formState.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="w-full px-3 py-2 rounded border border-outline-strong bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
              />
              {errors.name && <p className="font-body text-body-sm text-error">{errors.name}</p>}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="profile-email"
                className="font-label text-label-lg text-midnight-navy"
              >
                Email address <span className="text-error">*</span>
              </label>
              <input
                id="profile-email"
                type="email"
                required
                value={formState.email}
                onChange={(e) => handleChange('email', e.target.value)}
                className="w-full px-3 py-2 rounded border border-outline-strong bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
              />
              {errors.email && <p className="font-body text-body-sm text-error">{errors.email}</p>}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="profile-phone"
                className="font-label text-label-lg text-midnight-navy"
              >
                Phone number <span className="text-error">*</span>
              </label>
              <input
                id="profile-phone"
                type="tel"
                required
                value={formState.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                className="w-full px-3 py-2 rounded border border-outline-strong bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
              />
              {errors.phone && <p className="font-body text-body-sm text-error">{errors.phone}</p>}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="profile-org"
                className="font-label text-label-lg text-midnight-navy"
              >
                Organization <span className="text-error">*</span>
              </label>
              <input
                id="profile-org"
                type="text"
                required
                value={formState.organization}
                onChange={(e) => handleChange('organization', e.target.value)}
                className="w-full px-3 py-2 rounded border border-outline-strong bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
              />
              {errors.organization && (
                <p className="font-body text-body-sm text-error">{errors.organization}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="profile-building"
                className="font-label text-label-lg text-midnight-navy"
              >
                Building <span className="text-error">*</span>
              </label>
              <input
                id="profile-building"
                type="text"
                required
                value={formState.building}
                onChange={(e) => handleChange('building', e.target.value)}
                className="w-full px-3 py-2 rounded border border-outline-strong bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
              />
              {errors.building && (
                <p className="font-body text-body-sm text-error">{errors.building}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="profile-unit" className="font-label text-label-lg text-midnight-navy">
                Unit <span className="text-error">*</span>
              </label>
              <input
                id="profile-unit"
                type="text"
                required
                value={formState.unit}
                onChange={(e) => handleChange('unit', e.target.value)}
                className="w-full px-3 py-2 rounded border border-outline-strong bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
              />
              {errors.unit && <p className="font-body text-body-sm text-error">{errors.unit}</p>}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-outline">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-4 py-2 rounded border border-outline bg-surface text-on-surface-subtle font-label text-label-lg hover:text-midnight-navy hover:bg-surface-subtle transition-colors duration-state-change"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset</span>
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-electric-blue text-on-electric-blue font-label text-label-lg hover:bg-electric-blue-hover transition-colors duration-state-change"
            >
              <span>{saving ? 'Saving…' : 'Save profile'}</span>
            </button>
          </div>

          {saved && (
            <div
              role="status"
              className="rounded-md bg-success-container text-on-success-container px-4 py-3 flex items-center gap-2 font-body text-body-sm"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{emailChangePending ? 'Profile saved. Confirm the email change using the message sent by Supabase.' : 'Profile saved to your account.'}</span>
            </div>
          )}
        </form>
      </div>
    </>
  );
}
