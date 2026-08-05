import { useState, useRef } from 'react';
import { FiUser, FiMail, FiLock, FiCamera, FiSave } from 'react-icons/fi';
import PageHeader from '../components/shared/PageHeader';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Textarea from '../components/ui/Textarea';
import Avatar from '../components/ui/Avatar';
import { usersApi } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../api/client';
import { formatDate } from '../utils/helpers';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function ProfilePage() {
  useDocumentTitle('My profile');
  const { user, refreshProfile } = useAuth();
  const toast = useToast();
  const fileRef = useRef(null);

  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [password, setPassword] = useState({
    current_password: '',
    new_password: '',
    new_password_confirmation: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);

  const [uploading, setUploading] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await usersApi.updateProfile({ name, bio });
      await refreshProfile();
      toast.success('Profile updated');
    } catch (err) {
      toast.error(getErrorMessage(err), 'Could not save profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (password.new_password !== password.new_password_confirmation) {
      setPasswordErrors({ new_password_confirmation: 'Passwords do not match.' });
      return;
    }
    setSavingPassword(true);
    setPasswordErrors({});
    try {
      await usersApi.changePassword({
        current_password: password.current_password,
        new_password: password.new_password,
      });
      setPassword({ current_password: '', new_password: '', new_password_confirmation: '' });
      toast.success('Password changed');
    } catch (err) {
      setPasswordErrors({ form: getErrorMessage(err) });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleAvatar = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { data } = await usersApi.uploadAvatar(file);
      await refreshProfile();
      toast.success('Avatar updated');
    } catch (err) {
      toast.error(getErrorMessage(err), 'Could not upload avatar');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div>
      <PageHeader title="My profile" subtitle="Manage your account details" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <div className="card p-6 flex flex-col items-center text-center">
            <div className="relative mb-4">
              <Avatar name={user?.name} src={user?.avatar} size={96} />
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-brand-500 text-white flex items-center justify-center shadow-soft hover:bg-brand-600 transition-colors disabled:opacity-60"
                aria-label="Upload avatar"
              >
                <FiCamera className="text-sm" />
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatar} />
            </div>
            {uploading && <p className="text-xs text-slate-400 mb-2">Uploading…</p>}
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{user?.name}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
            <span className="inline-flex mt-2 px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wide bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
              {user?.role}
            </span>
            <div className="w-full mt-5 pt-4 border-t border-slate-100 dark:border-slate-700/60 text-left space-y-2 text-sm">
              <p className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Member since</span>
                <span className="font-medium text-slate-800 dark:text-slate-100">{formatDate(user?.created_at)}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={saveProfile} className="card p-6 space-y-4">
            <h3 className="font-semibold text-slate-900 dark:text-white">Profile details</h3>
            <Input
              label="Full name"
              name="name"
              icon={FiUser}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input label="Email" type="email" icon={FiMail} value={user?.email || ''} disabled hint="Email cannot be changed." />
            <Textarea
              label="Bio"
              name="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="A short bio…"
              rows={3}
              maxLength={500}
            />
            <div className="flex justify-end">
              <Button type="submit" loading={savingProfile} icon={FiSave}>
                Save profile
              </Button>
            </div>
          </form>

          <form onSubmit={savePassword} className="card p-6 space-y-4">
            <h3 className="font-semibold text-slate-900 dark:text-white">Change password</h3>
            <Input
              label="Current password"
              type="password"
              name="current_password"
              icon={FiLock}
              value={password.current_password}
              onChange={(e) => setPassword((p) => ({ ...p, current_password: e.target.value }))}
              required
              autoComplete="current-password"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="New password"
                type="password"
                name="new_password"
                icon={FiLock}
                value={password.new_password}
                onChange={(e) => setPassword((p) => ({ ...p, new_password: e.target.value }))}
                error={passwordErrors.new_password}
                required
                autoComplete="new-password"
              />
              <Input
                label="Confirm new password"
                type="password"
                name="new_password_confirmation"
                icon={FiLock}
                value={password.new_password_confirmation}
                onChange={(e) => setPassword((p) => ({ ...p, new_password_confirmation: e.target.value }))}
                error={passwordErrors.new_password_confirmation}
                required
                autoComplete="new-password"
              />
            </div>
            {passwordErrors.form && (
              <p className="text-sm text-red-500 bg-red-50 dark:bg-red-500/10 rounded-lg px-3 py-2.5">
                {passwordErrors.form}
              </p>
            )}
            <div className="flex justify-end">
              <Button type="submit" loading={savingPassword} icon={FiSave}>
                Change password
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
