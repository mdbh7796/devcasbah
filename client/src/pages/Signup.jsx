import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { AtSign, Eye, EyeOff, Lock, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AuthLayout from '../components/AuthLayout';
import { Spinner } from '../components/Loading';

export default function Signup() {
  const { user, loading, signup } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const from = location.state?.from || '/forum';

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) {
    return <Navigate to={from} replace />;
  }

  const validate = () => {
    const next = {};
    const cleanUsername = username.trim();
    if (cleanUsername.length < 3 || cleanUsername.length > 24) {
      next.username = 'Username must be 3–24 characters.';
    } else if (!/^[a-zA-Z0-9_]+$/.test(cleanUsername)) {
      next.username = 'Only letters, numbers and underscores are allowed.';
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (password.length < 8) {
      next.password = 'Password must be at least 8 characters.';
    }
    if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const created = await signup({
        username: username.trim(),
        email: email.trim(),
        password,
      });
      toast.success(`Welcome to the Casbah, ${created.username}!`);
    } catch (err) {
      setError(err.message || 'Could not create your account. Please try again.');
      if (err.errors?.length) {
        const mapped = {};
        err.errors.forEach((item) => {
          if (item.field) mapped[item.field] = item.message;
        });
        setErrors((current) => ({ ...current, ...mapped }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Join the community"
      title="Create your DevCasbah account"
      subtitle="Free, fast and built for Moroccan developers. It takes less than a minute."
      footer={
        <p>
          Already have an account?{' '}
          <Link to="/login" state={{ from: location.state?.from }} className="font-semibold text-majorelle-600 hover:text-majorelle-800">
            Log in instead
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-terracotta-200 bg-terracotta-50 px-4 py-3 text-sm font-medium text-terracotta-800"
          >
            {error}
          </div>
        )}

        <div>
          <label htmlFor="signup-username" className="label">
            Username
          </label>
          <div className="relative">
            <UserRound size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="signup-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="e.g. hamza_dev"
              maxLength={24}
              className={`input !pl-10 ${errors.username ? '!border-terracotta-400 !ring-terracotta-100' : ''}`}
              aria-invalid={Boolean(errors.username)}
              required
            />
          </div>
          {errors.username && <p className="mt-1.5 text-xs font-medium text-terracotta-600">{errors.username}</p>}
        </div>

        <div>
          <label htmlFor="signup-email" className="label">
            Email address
          </label>
          <div className="relative">
            <AtSign size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className={`input !pl-10 ${errors.email ? '!border-terracotta-400 !ring-terracotta-100' : ''}`}
              aria-invalid={Boolean(errors.email)}
              required
            />
          </div>
          {errors.email && <p className="mt-1.5 text-xs font-medium text-terracotta-600">{errors.email}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="signup-password" className="label">
              Password
            </label>
            <div className="relative">
              <Lock size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="8+ characters"
                className={`input !pl-10 !pr-10 ${errors.password ? '!border-terracotta-400 !ring-terracotta-100' : ''}`}
                aria-invalid={Boolean(errors.password)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                className="absolute right-2.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition hover:bg-majorelle-50 hover:text-majorelle-700"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {errors.password && <p className="mt-1.5 text-xs font-medium text-terracotta-600">{errors.password}</p>}
          </div>

          <div>
            <label htmlFor="signup-confirm" className="label">
              Confirm password
            </label>
            <div className="relative">
              <Lock size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="signup-confirm"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Repeat password"
                className={`input !pl-10 ${errors.confirmPassword ? '!border-terracotta-400 !ring-terracotta-100' : ''}`}
                aria-invalid={Boolean(errors.confirmPassword)}
                required
              />
            </div>
            {errors.confirmPassword && (
              <p className="mt-1.5 text-xs font-medium text-terracotta-600">{errors.confirmPassword}</p>
            )}
          </div>
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full !py-3">
          {submitting ? <Spinner size={17} /> : null}
          {submitting ? 'Creating your account…' : 'Join the Casbah'}
        </button>

        <p className="text-center text-xs leading-5 text-slate-400">
          By joining you agree to keep the Casbah kind: share context, give useful feedback and
          respect every level of experience.
        </p>
      </form>
    </AuthLayout>
  );
}
