import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AuthLayout from '../components/AuthLayout';
import { Spinner } from '../components/Loading';

const SHOW_DEMO_CREDENTIALS =
  import.meta.env.DEV || import.meta.env.VITE_SHOW_DEMO_CREDENTIALS === 'true';

export default function Login() {
  const { user, loading, login } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const from = location.state?.from || '/forum';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedIn = await login({ email: email.trim(), password });
      toast.success(`Salam again, ${loggedIn.username}!`);
    } catch (err) {
      setError(err.message || 'Could not sign you in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = () => {
    setEmail('yassine@devcasbah.ma');
    setPassword('password123');
    setError('');
  };

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Log in to DevCasbah"
      subtitle="Pick up the conversation where you left it."
      footer={
        <p>
          New to DevCasbah?{' '}
          <Link to="/signup" state={{ from: location.state?.from }} className="font-semibold text-majorelle-600 hover:text-majorelle-800">
            Create a free account
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-terracotta-200 bg-terracotta-50 px-4 py-3 text-sm font-medium text-terracotta-800"
          >
            {error}
          </div>
        )}

        <div>
          <label htmlFor="login-email" className="label">
            Email address
          </label>
          <div className="relative">
            <Mail size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="input !pl-10"
              required
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="label">
              Password
            </label>
          </div>
          <div className="relative">
            <Lock size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Your password"
              className="input !px-10"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition hover:bg-majorelle-50 hover:text-majorelle-700"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full !py-3">
          {submitting ? <Spinner size={17} /> : null}
          {submitting ? 'Signing in…' : 'Log in'}
        </button>
      </form>

      {SHOW_DEMO_CREDENTIALS && (
        <div className="mt-6 rounded-2xl border border-dashed border-sand-300 bg-sand-50 p-4">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sand-100 text-sand-700">
              <Sparkles size={17} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-sand-900">Just exploring?</p>
              <p className="mt-0.5 text-xs leading-5 text-sand-800/80">
                Use the seeded demo account: <span className="font-mono">yassine@devcasbah.ma</span> /{' '}
                <span className="font-mono">password123</span>
              </p>
              <button
                type="button"
                onClick={fillDemo}
                className="mt-2 text-xs font-semibold text-majorelle-700 underline decoration-majorelle-200 underline-offset-4 transition hover:text-majorelle-900"
              >
                Fill demo credentials
              </button>
            </div>
          </div>
        </div>
      )}
    </AuthLayout>
  );
}
