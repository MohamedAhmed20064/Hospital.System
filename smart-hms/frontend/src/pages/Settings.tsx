import { useState, type FormEvent } from 'react';
import Card from '../components/ui/Card';
import SectionTitle from '../components/ui/SectionTitle';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuthStore } from '../store/authStore';
import { useToast } from '../hooks/useToast';
import api from '../services/api';
import { getApiErrorMessage } from '../lib/appError';

/* ─────────────────── types ─────────────────── */
interface ProfileForm {
  name: string;
  email: string;
  phone: string;
}

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface NotifPrefs {
  emailAlerts: boolean;
  smsAlerts: boolean;
  appointmentReminders: boolean;
  reportReady: boolean;
  systemUpdates: boolean;
}

/* ─────────────────── component ─────────────────── */
export default function Settings() {
  const user = useAuthStore((s) => s.user);
  const { showToast } = useToast();

  /* ── Profile ── */
  const [profile, setProfile] = useState<ProfileForm>({
    name: user?.email?.split('@')[0] || '',
    email: user?.email || '',
    phone: '',
  });
  const [profileSaving, setProfileSaving] = useState(false);

  /* ── Password ── */
  const [password, setPassword] = useState<PasswordForm>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordSaving, setPasswordSaving] = useState(false);

  /* ── Notification preferences ── */
  const [notif, setNotif] = useState<NotifPrefs>({
    emailAlerts: true,
    smsAlerts: false,
    appointmentReminders: true,
    reportReady: true,
    systemUpdates: false,
  });

  /* ── Appearance ── */
  const [language, setLanguage] = useState('en');
  const [timezone, setTimezone] = useState('UTC+03:00');

  /* ── handlers ── */
  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    try {
      // When a real endpoint exists, replace with: await api.put('/auth/profile', profile);
      await new Promise((r) => setTimeout(r, 600));
      showToast('Profile updated successfully', 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update profile'), 'error');
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    if (password.newPassword !== password.confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }
    if (password.newPassword.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }
    setPasswordSaving(true);
    try {
      await api.post('/auth/change-password', {
        currentPassword: password.currentPassword,
        newPassword: password.newPassword,
      });
      showToast('Password changed successfully', 'success');
      setPassword({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to change password'), 'error');
    } finally {
      setPasswordSaving(false);
    }
  };

  /* ── toggle helper ── */
  const Toggle = ({
    checked,
    onChange,
    label,
    description,
  }: {
    checked: boolean;
    onChange: () => void;
    label: string;
    description: string;
  }) => (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</p>
        <p className="text-xs text-slate-400">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onChange}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
          checked ? 'bg-primary-600' : 'bg-slate-300 dark:bg-slate-600'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition-transform duration-200 ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Settings"
        subtitle="Manage your account preferences and system configuration"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* ════════ Profile Information ════════ */}
        <Card title="Profile Information" subtitle="Update your personal details">
          <form onSubmit={handleProfileSave} className="space-y-4">
            <Input
              label="Full Name"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              placeholder="Your full name"
            />
            <Input
              label="Email Address"
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              placeholder="you@hospital.com"
            />
            <Input
              label="Phone Number"
              type="tel"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              placeholder="+20 100 000 0000"
            />
            <div className="flex items-center gap-3 pt-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-100 text-lg font-bold text-primary-700">
                {(profile.name?.[0] || user?.email?.[0] || 'U').toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">{profile.name || user?.email}</p>
                <span className="inline-block rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-700">
                  {user?.role || 'USER'}
                </span>
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <Button type="submit" loading={profileSaving}>
                Save Changes
              </Button>
            </div>
          </form>
        </Card>

        {/* ════════ Change Password ════════ */}
        <Card title="Change Password" subtitle="Ensure your account stays secure">
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <Input
              label="Current Password"
              type="password"
              value={password.currentPassword}
              onChange={(e) => setPassword({ ...password, currentPassword: e.target.value })}
              required
              placeholder="••••••••"
            />
            <Input
              label="New Password"
              type="password"
              value={password.newPassword}
              onChange={(e) => setPassword({ ...password, newPassword: e.target.value })}
              required
              placeholder="Min 6 characters"
            />
            <Input
              label="Confirm New Password"
              type="password"
              value={password.confirmPassword}
              onChange={(e) => setPassword({ ...password, confirmPassword: e.target.value })}
              required
              placeholder="••••••••"
            />
            <div className="flex justify-end pt-2">
              <Button type="submit" loading={passwordSaving}>
                Update Password
              </Button>
            </div>
          </form>
        </Card>

        {/* ════════ Notification Preferences ════════ */}
        <Card title="Notification Preferences" subtitle="Choose how you receive alerts">
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            <Toggle
              checked={notif.emailAlerts}
              onChange={() => setNotif({ ...notif, emailAlerts: !notif.emailAlerts })}
              label="Email Alerts"
              description="Receive important notifications via email"
            />
            <Toggle
              checked={notif.smsAlerts}
              onChange={() => setNotif({ ...notif, smsAlerts: !notif.smsAlerts })}
              label="SMS Alerts"
              description="Get text messages for urgent updates"
            />
            <Toggle
              checked={notif.appointmentReminders}
              onChange={() => setNotif({ ...notif, appointmentReminders: !notif.appointmentReminders })}
              label="Appointment Reminders"
              description="Notify before upcoming appointments"
            />
            <Toggle
              checked={notif.reportReady}
              onChange={() => setNotif({ ...notif, reportReady: !notif.reportReady })}
              label="Report Ready"
              description="Alert when a medical report is generated"
            />
            <Toggle
              checked={notif.systemUpdates}
              onChange={() => setNotif({ ...notif, systemUpdates: !notif.systemUpdates })}
              label="System Updates"
              description="Receive notifications about new features"
            />
          </div>
          <div className="flex justify-end pt-4">
            <Button onClick={() => showToast('Notification preferences saved', 'success')}>
              Save Preferences
            </Button>
          </div>
        </Card>

        {/* ════════ General / Appearance ════════ */}
        <Card title="General" subtitle="Language, timezone, and display preferences">
          <div className="space-y-5">
            {/* Language */}
            <div className="space-y-1.5">
              <label htmlFor="lang" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Language
              </label>
              <select
                id="lang"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-2xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
              >
                <option value="en">English</option>
                <option value="ar">العربية</option>
                <option value="fr">Français</option>
              </select>
            </div>

            {/* Timezone */}
            <div className="space-y-1.5">
              <label htmlFor="tz" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Timezone
              </label>
              <select
                id="tz"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full rounded-2xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
              >
                <option value="UTC+00:00">UTC+00:00 — London</option>
                <option value="UTC+02:00">UTC+02:00 — Cairo</option>
                <option value="UTC+03:00">UTC+03:00 — Riyadh</option>
                <option value="UTC+04:00">UTC+04:00 — Dubai</option>
                <option value="UTC+05:30">UTC+05:30 — Mumbai</option>
                <option value="UTC-05:00">UTC-05:00 — New York</option>
                <option value="UTC-08:00">UTC-08:00 — Los Angeles</option>
              </select>
            </div>

            {/* System info */}
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-700/40">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">System Info</h4>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-500">Version</dt>
                  <dd className="font-medium text-slate-900 dark:text-white">2.4.0</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Environment</dt>
                  <dd className="font-medium text-slate-900 dark:text-white">Production</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Last Updated</dt>
                  <dd className="font-medium text-slate-900 dark:text-white">Feb 18, 2026</dd>
                </div>
              </dl>
            </div>
          </div>
          <div className="flex justify-end pt-4">
            <Button onClick={() => showToast('Settings saved', 'success')}>
              Save Settings
            </Button>
          </div>
        </Card>
      </div>

      {/* ════════ Danger Zone ════════ */}
      <Card className="border-red-200 dark:border-red-800/40">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-red-600">Danger Zone</h3>
            <p className="mt-1 text-sm text-slate-500">
              Permanently delete your account and all associated data. This action cannot be undone.
            </p>
          </div>
          <Button
            variant="danger"
            onClick={() => showToast('Account deletion is disabled in demo mode', 'error')}
          >
            Delete Account
          </Button>
        </div>
      </Card>
    </div>
  );
}
