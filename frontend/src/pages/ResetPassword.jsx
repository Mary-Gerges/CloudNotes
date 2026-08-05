import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FiMail, FiKey, FiLock, FiCheckCircle, FiEye, FiEyeOff } from 'react-icons/fi';
import AuthLayout from '../components/auth/AuthLayout';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { authApi } from '../api/auth';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../api/client';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function ResetPassword() {
  useDocumentTitle('Set new password');
  const [params] = useSearchParams();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: params.get('email') || '',
    token: params.get('token') || '',
    password: '',
    password_confirmation: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.password_confirmation) {
      setErrors({ password_confirmation: 'Passwords do not match.' });
      return;
    }
    setLoading(true);
    setErrors({});
    try {
      await authApi.resetPassword(form);
      setDone(true);
      setTimeout(() => navigate('/login'), 1800);
    } catch (err) {
      setErrors({ form: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <AuthLayout title="Password updated" subtitle="Redirecting you to sign in…">
        <div className="flex flex-col items-center text-center gap-3 py-4">
          <span className="w-14 h-14 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
            <FiCheckCircle className="text-3xl" />
          </span>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Your password has been reset. You can now sign in with your new password.
          </p>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Enter the token from your email and a new password"
      footer={
        <Link to="/login" className="font-medium text-brand-600 dark:text-brand-400 hover:underline">
          Back to sign in
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="Email address"
          type="email"
          name="email"
          icon={FiMail}
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          required
          autoComplete="email"
        />
        <Input
          label="Reset token"
          name="token"
          icon={FiKey}
          placeholder="Token from your email"
          value={form.token}
          onChange={handleChange}
          error={errors.token}
          hint="The reset token is returned in the API response for development."
          required
        />
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            {showPassword ? <FiEyeOff /> : <FiEye />}
            {showPassword ? 'Hide' : 'Show'} password
          </button>
        </div>
        <Input
          label="New password"
          type={showPassword ? 'text' : 'password'}
          name="password"
          icon={FiLock}
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          required
          autoComplete="new-password"
        />
        <Input
          label="Confirm password"
          type={showPassword ? 'text' : 'password'}
          name="password_confirmation"
          icon={FiLock}
          value={form.password_confirmation}
          onChange={handleChange}
          error={errors.password_confirmation}
          required
          autoComplete="new-password"
        />

        {errors.form && (
          <p className="text-sm text-red-500 bg-red-50 dark:bg-red-500/10 rounded-lg px-3 py-2.5">
            {errors.form}
          </p>
        )}

        <Button type="submit" loading={loading} className="w-full" size="lg">
          Reset password
        </Button>
      </form>
    </AuthLayout>
  );
}
