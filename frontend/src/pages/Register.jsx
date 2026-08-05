import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import AuthLayout from '../components/auth/AuthLayout';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../api/client';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function Register() {
  useDocumentTitle('Create account');
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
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
      await register(form);
      toast.success('Account created. Welcome!');
      navigate('/');
    } catch (err) {
      setErrors({ form: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start taking cloud notes in seconds"
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-brand-600 dark:text-brand-400 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="Full name"
          name="name"
          placeholder="Jane Doe"
          icon={FiUser}
          value={form.name}
          onChange={handleChange}
          error={errors.name}
          required
          autoComplete="name"
        />
        <Input
          label="Email address"
          type="email"
          name="email"
          placeholder="you@example.com"
          icon={FiMail}
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          required
          autoComplete="email"
        />
        <div className="relative">
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            name="password"
            placeholder="Min 8 chars, letters & numbers"
            icon={FiLock}
            value={form.password}
            onChange={handleChange}
            error={errors.password}
            hint="At least 8 characters with letters and numbers."
            required
            autoComplete="new-password"
          />
        </div>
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
          label="Confirm password"
          type={showPassword ? 'text' : 'password'}
          name="password_confirmation"
          placeholder="Repeat your password"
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
          Create account
        </Button>
      </form>
    </AuthLayout>
  );
}
