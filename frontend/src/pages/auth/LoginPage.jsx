import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Star, ShieldCheck, Store, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractApiError } from '../../services/api';
import { getDashboardPathByRole, validateEmail } from '../../utils/validators';
import Input from '../../components/common/Input';
import PasswordInput from '../../components/common/PasswordInput';
import Button from '../../components/common/Button';

export default function LoginPage() {
  const { user, isAuthenticated, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const registrationSuccess = location.state?.registeredMessage || '';

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getDashboardPathByRole(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const validate = () => {
    const nextErrors = {};
    const emailErr = validateEmail(form.email);
    if (emailErr) nextErrors.email = emailErr;
    if (!form.password) nextErrors.password = 'Password is required.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const authenticatedUser = await login({
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });
      showToast(`Welcome back, ${authenticatedUser.name.split(' ')[0]}!`, 'success');
      navigate(getDashboardPathByRole(authenticatedUser.role), { replace: true });
    } catch (err) {
      const parsed = extractApiError(err, 'Invalid email or password.');
      setFormError(parsed.message);
      if (Object.keys(parsed.fieldErrors).length > 0) {
        setErrors(parsed.fieldErrors);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-2">
      {/* Left branding panel on desktop */}
      <div className="hidden flex-col justify-between bg-navy p-10 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
            <Star className="h-5 w-5 fill-star text-star" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight">StorePulse</span>
            <p className="text-xs text-slate-300">Rate. Discover. Improve.</p>
          </div>
        </div>

        <div className="max-w-md space-y-6">
          <h2 className="text-2xl font-semibold leading-snug">
            Role-Based Store Rating &amp; Management Platform
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Centralized rating workflows for customers, real-time customer feedback visibility for
            store owners, and structured administration tools in one secure workspace.
          </p>

          <div className="space-y-3 border-t border-slate-800 pt-6 text-sm text-slate-300">
            <div className="flex items-center gap-3">
              <Users className="h-4 w-4 text-primary" />
              <span>Customers discover stores and submit verified 1–5 star ratings</span>
            </div>
            <div className="flex items-center gap-3">
              <Store className="h-4 w-4 text-star" />
              <span>Store owners monitor average ratings and customer feedback</span>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Administrators manage accounts, roles, and store assignments</span>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-400">
          StorePulse &middot; Emicon Full Stack Coding Challenge
        </p>
      </div>

      {/* Right login form */}
      <div className="flex min-h-screen flex-col justify-center px-4 py-10 sm:px-6 lg:px-12">
        <div className="mx-auto w-full max-w-md">
          {/* Compact mobile brand header */}
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-navy">
              <Star className="h-5 w-5 fill-star text-star" />
            </div>
            <div>
              <span className="text-lg font-bold text-navy">StorePulse</span>
              <p className="text-xs text-muted">Rate. Discover. Improve.</p>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6">
              <h1 className="text-xl font-bold text-navy">Sign in to StorePulse</h1>
              <p className="mt-1 text-sm text-muted">
                Enter your credentials to access your role dashboard.
              </p>
            </div>

            {registrationSuccess && (
              <div
                className="mb-5 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-success"
                role="status"
              >
                {registrationSuccess}
              </div>
            )}

            {formError && (
              <div
                className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-danger"
                role="alert"
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <Input
                name="email"
                type="email"
                label="Email Address"
                placeholder="you@storepulse.example"
                value={form.email}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, email: e.target.value }));
                  if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                }}
                error={errors.email}
                autoComplete="email"
                required
              />

              <PasswordInput
                name="password"
                label="Password"
                placeholder="Enter your password"
                value={form.password}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, password: e.target.value }));
                  if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                }}
                error={errors.password}
                autoComplete="current-password"
                required
              />

              <Button type="submit" loading={submitting} className="w-full" size="lg">
                {submitting ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted">
              New customer account?{' '}
              <Link to="/register" className="font-medium text-primary hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
