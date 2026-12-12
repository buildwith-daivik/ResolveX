
import { useState } from 'react';
import {
  Building2, UserRound, Bell, ShieldCheck, Clock,
  Save, Upload, Mail, Globe, Lock, Smartphone,
  AlertTriangle, CheckCircle2
} from 'lucide-react';

const ADMIN_SETTINGS_STORAGE_KEY = 'resolvex-admin-settings';

const initialSettings = {
  organization: 'ResolveX Campus',
  adminName: 'Workspace Administrator',
  email: 'admin@resolvex.com',
  timezone: 'Asia/Kolkata',
  language: 'English',
  autoRouting: true,
  emailAlerts: true,
  statusAlerts: true,
  escalationAlerts: true,
  twoFactor: false,
  slaWarning: 30,
  escalationAfter: 4,
  autoEscalation: true,
};

function loadSavedSettings() {
  try {
    const raw = window.localStorage.getItem(ADMIN_SETTINGS_STORAGE_KEY);
    if (!raw) return initialSettings;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return initialSettings;
    }
    return { ...initialSettings, ...parsed };
  } catch {
    return initialSettings;
  }
}

const sections = [
  { id: 'workspace', label: 'Workspace', icon: Building2 },
  { id: 'profile', label: 'Admin Profile', icon: UserRound },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'sla', label: 'SLA & Escalation', icon: Clock },
  { id: 'security', label: 'Security', icon: ShieldCheck },
];

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      role="switch"
      aria-checked={checked}
      className={`relative w-11 h-6 rounded-full transition-colors ${
        checked ? 'bg-blue-600' : 'bg-slate-300'
      }`}
    >
      <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
        checked ? 'translate-x-6' : 'translate-x-1'
      }`} />
    </button>
  );
}

function SettingRow({ title, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4 border-b border-slate-100 last:border-0">
      <div>
        <p className="font-medium text-slate-800">{title}</p>
        <p className="text-sm text-slate-500 mt-1">{description}</p>
      </div>
      <Toggle checked={checked} onChange={onChange} />
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = 'text' }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-2">
        {label}
      </label>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </div>
  );
}

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState('workspace');
  const [settings, setSettings] = useState(loadSavedSettings);
  const [saved, setSaved] = useState(false);
  const [actionNotice, setActionNotice] = useState('');

  const update = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
    setActionNotice('');
  };

  const handleSave = () => {
    try {
      window.localStorage.setItem(ADMIN_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
      setSaved(true);
      setActionNotice('');
    } catch {
      setActionNotice('Unable to persist settings in browser storage.');
    }
  };

  const activeSection = sections.find((item) => item.id === activeTab);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">Administration / Settings</p>
          <h1 className="text-2xl font-bold text-midnight-navy mt-1">
            Settings
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage your workspace, preferences and security.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700"
        >
          <Save size={17} /> Save Changes
        </button>
      </div>

      {saved && (
        <div className="flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-emerald-700 text-sm">
          <CheckCircle2 size={18} />
          Settings saved in this browser preview.
        </div>
      )}

      {actionNotice && (
        <div className="flex items-center gap-2 rounded-lg bg-blue-50 border border-blue-200 p-3 text-blue-700 text-sm">
          <CheckCircle2 size={18} />
          {actionNotice}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-3 bg-white border border-outline rounded-xl p-3 h-fit">
          <p className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Settings Menu
          </p>
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <button
                key={section.id}
                onClick={() => setActiveTab(section.id)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === section.id
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon size={18} />
                {section.label}
              </button>
            );
          })}
        </aside>

        <main className="lg:col-span-9 bg-white border border-outline rounded-xl p-5 sm:p-7">
          <div className="flex items-center gap-3 pb-5 border-b border-slate-100">
            <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600">
              {activeSection && <activeSection.icon size={21} />}
            </div>
            <div>
              <h2 className="text-lg font-bold text-midnight-navy">
                {activeSection?.label}
              </h2>
              <p className="text-sm text-slate-500">
                Configure your {activeSection?.label.toLowerCase()} preferences.
              </p>
            </div>
          </div>

          {activeTab === 'workspace' && (
            <div className="space-y-6 pt-6">
              <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                <div className="w-14 h-14 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                  <Building2 size={27} />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-slate-800">{settings.organization}</p>
                  <p className="text-sm text-slate-500">Organization workspace</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setActionNotice('Workspace logo upload is disabled in this frontend preview.')
                  }
                  aria-label="Upload workspace logo"
                  className="text-sm text-blue-600 font-medium hover:text-blue-700"
                >
                  <Upload size={17} />
                </button>
              </div>

              <Field label="Organization name" value={settings.organization}
                onChange={(v) => update('organization', v)} />

              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium mb-2">Timezone</label>
                  <select value={settings.timezone}
                    onChange={(e) => update('timezone', e.target.value)}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 bg-white">
                    <option value="Asia/Kolkata">India (IST)</option>
                    <option value="Asia/Singapore">Singapore</option>
                    <option value="Europe/London">London</option>
                    <option value="America/New_York">New York</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Language</label>
                  <select value={settings.language}
                    onChange={(e) => update('language', e.target.value)}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 bg-white">
                    <option>English</option>
                    <option>Hindi</option>
                    <option>Kannada</option>
                  </select>
                </div>
              </div>

              <SettingRow title="AI automatic routing"
                description="Allow AI to recommend and route incoming complaints."
                checked={settings.autoRouting}
                onChange={(v) => update('autoRouting', v)} />
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="space-y-6 pt-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xl font-bold">
                  AD
                </div>
                <div>
                  <p className="font-semibold text-slate-800">{settings.adminName}</p>
                  <p className="text-sm text-slate-500">Administrator account</p>
                </div>
              </div>
              <Field
                label="Administrator name"
                value={settings.adminName}
                onChange={(v) => update('adminName', v)}
              />
              <Field label="Email address" value={settings.email}
                onChange={(v) => update('email', v)} />
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Mail size={16} /> Account email preferences
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="pt-3">
              <SettingRow title="Email notifications"
                description="Receive important updates through email."
                checked={settings.emailAlerts}
                onChange={(v) => update('emailAlerts', v)} />
              <SettingRow title="Complaint status updates"
                description="Get notified when complaint statuses change."
                checked={settings.statusAlerts}
                onChange={(v) => update('statusAlerts', v)} />
              <SettingRow title="Escalation alerts"
                description="Receive alerts for overdue complaints."
                checked={settings.escalationAlerts}
                onChange={(v) => update('escalationAlerts', v)} />
            </div>
          )}

          {activeTab === 'sla' && (
            <div className="space-y-6 pt-6">
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-100 flex gap-3">
                <AlertTriangle className="text-amber-600 shrink-0" size={20} />
                <p className="text-sm text-amber-800">
                  These settings define when administrators are alerted about approaching or missed resolution deadlines.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  SLA warning before deadline
                </label>
                <select value={settings.slaWarning}
                  onChange={(e) => update('slaWarning', Number(e.target.value))}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2.5 bg-white">
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={60}>1 hour</option>
                  <option value={120}>2 hours</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Escalate unresolved complaints after
                </label>
                <select value={settings.escalationAfter}
                  onChange={(e) => update('escalationAfter', Number(e.target.value))}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2.5 bg-white">
                  <option value={2}>2 hours</option>
                  <option value={4}>4 hours</option>
                  <option value={8}>8 hours</option>
                  <option value={24}>24 hours</option>
                </select>
              </div>

              <SettingRow title="Automatic escalation"
                description="Automatically escalate complaints that exceed the configured deadline."
                checked={settings.autoEscalation}
                onChange={(v) => update('autoEscalation', v)} />
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-5 pt-6">
              <div className="p-4 rounded-xl bg-slate-50 flex gap-3">
                <Lock size={21} className="text-blue-600 shrink-0" />
                <div>
                  <p className="font-medium text-slate-800">Account security</p>
                  <p className="text-sm text-slate-500 mt-1">
                    Manage administrator authentication and account protection.
                  </p>
                </div>
              </div>
              <SettingRow title="Two-factor authentication"
                description="Require an additional verification step when signing in."
                checked={settings.twoFactor}
                onChange={(v) => update('twoFactor', v)} />
              <div className="flex items-center justify-between py-4 border-b border-slate-100">
                <div>
                  <p className="font-medium text-slate-800">Password</p>
                  <p className="text-sm text-slate-500 mt-1">Change your account password.</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setActionNotice(
                      `Password reset instructions previewed for ${settings.email}.`
                    )
                  }
                  className="px-3 py-2 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50"
                >
                  Change password
                </button>
              </div>
              <div className="flex gap-3 text-sm text-slate-500">
                <ShieldCheck size={18} className="text-emerald-600 shrink-0" />
                Access permissions are controlled by administrator roles.
              </div>
            </div>
          )}
        </main>
      </div>

      <div className="flex justify-end">
        <button onClick={handleSave}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700">
          <Save size={17} /> Save Changes
        </button>
      </div>
    </div>
  );
}
