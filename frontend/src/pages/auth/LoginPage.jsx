import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractApiError } from '../../services/api';
import { getDashboardPathByRole, validateEmail } from '../../utils/validators';
import BrandLogo from '../../components/common/BrandLogo';
import RoleAvatar from '../../components/common/RoleAvatar';
import Input from '../../components/common/Input';
import PasswordInput from '../../components/common/PasswordInput';
import Button from '../../components/common/Button';

const DEMO_ACCOUNTS = [
  {
    roleKey: 'ADMIN',
    role: 'Administrator',
    email: 'admin@storepulse.example',
    password: 'Admin@123',
  },
  {
    roleKey: 'USER',
    role: 'Normal User',
    email: 'user@storepulse.example',
    password: 'User@123',
  },
  {
    roleKey: 'STORE_OWNER',
    role: 'Store Owner',
    email: 'owner@storepulse.example',
    password: 'Owner@123',
  },
];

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

  const fillDemoAccount = (account) => {
    setForm({ email: account.email, password: account.password });
    setErrors({});
    setFormError('');
  };

  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-12">
      {/* Left warm beige & wine architectural showcase */}
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-border bg-sand p-10 text-ink lg:col-span-5 lg:flex xl:p-12">
        <div
          aria-hidden="true"
          className="animate-float-slow pointer-events-none absolute -left-20 -top-20 h-80 w-80 rounded-full opacity-35 blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(166,52,80,0.42) 0%, transparent 70%)',
          }}
        />
        <div
          aria-hidden="true"
          className="animate-float-reverse pointer-events-none absolute -bottom-20 right-0 h-72 w-72 rounded-full opacity-35 blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(217,119,6,0.32) 0%, transparent 70%)',
          }}
        />

        <Link to="/" aria-label="Back to StorePulse Home" className="relative inline-block w-fit">
          <BrandLogo size="lg" />
        </Link>

        <div className="relative my-auto max-w-md space-y-6 py-8">
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest text-primary">
              Unified Access Portal
            </p>
            <h2 className="text-2xl font-extrabold leading-snug tracking-tight text-navy">
              Structured Store Ratings &amp; Role-Based Operations
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              Sign in once to access your Customer, Store Owner, or Administrator dashboard with
              HTTP-only JWT security.
            </p>
          </div>

          <div className="glass-wine divide-y divide-white/15 rounded-xl text-white">
            <div className="flex items-center gap-3.5 p-4 transition-colors hover:bg-white/5">
              <RoleAvatar role="USER" size="md" />
              <div>
                <p className="text-sm font-semibold text-white">Customer Portal</p>
                <p className="mt-0.5 text-xs text-rose-100/85">
                  Discover stores by name or address and submit or refine 1–5 star ratings.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3.5 p-4 transition-colors hover:bg-white/5">
              <RoleAvatar role="STORE_OWNER" size="md" />
              <div>
                <p className="text-sm font-semibold text-white">Store Owner Workspace</p>
                <p className="mt-0.5 text-xs text-rose-100/85">
                  Monitor live average rating metrics and review customer rating history.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3.5 p-4 transition-colors hover:bg-white/5">
              <RoleAvatar role="ADMIN" size="md" />
              <div>
                <p className="text-sm font-semibold text-white">System Administration</p>
                <p className="mt-0.5 text-xs text-rose-100/85">
                  Manage multi-role accounts, store registrations, and platform-wide metrics.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative text-xs font-medium text-muted">
          StorePulse &middot; Role-Based Store Rating &amp; Management System
        </p>
      </div>

      {/* Right authentication column */}
      <div className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-canvas px-4 py-10 sm:px-6 lg:col-span-7 lg:px-14">
        <div
          aria-hidden="true"
          className="animate-float-slow pointer-events-none absolute right-0 top-0 h-80 w-80 rounded-full opacity-25 blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(166,52,80,0.3) 0%, transparent 70%)',
          }}
        />

        <div className="relative mx-auto w-full max-w-md space-y-5">
          {/* Compact mobile wordmark */}
          <div className="flex justify-center lg:hidden">
            <Link to="/" aria-label="Back to StorePulse Home">
              <BrandLogo size="lg" />
            </Link>
          </div>

          <div className="glass-light rounded-xl p-6 sm:p-8">
            <div className="border-b border-border pb-5">
              <h1 className="text-xl font-bold tracking-tight text-navy">Sign in to your account</h1>
              <p className="mt-1 text-sm text-muted">
                Use your registered credentials to access your assigned workspace.
              </p>
            </div>

            {registrationSuccess && (
              <div
                className="mt-5 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-success"
                role="status"
              >
                {registrationSuccess}
              </div>
            )}

            {formError && (
              <div
                className="mt-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-danger"
                role="alert"
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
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

              <div className="pt-1">
                <Button type="submit" loading={submitting} className="w-full" size="lg">
                  {submitting ? 'Signing in...' : 'Sign In'}
                  {!submitting && <ArrowRight className="h-4 w-4" />}
                </Button>
              </div>
            </form>

            <div className="mt-6 border-t border-border pt-5 text-center text-sm text-muted">
              New customer account?{' '}
              <Link to="/register" className="font-bold text-primary hover:underline">
                Create a customer account
              </Link>
            </div>
          </div>

          <details className="glass-light rounded-xl px-5 py-3.5 text-xs">
            <summary className="cursor-pointer select-none font-bold text-navy">
              Development-Only Demo Credentials
            </summary>
            <p className="mt-1.5 text-muted">
              Available after seeding the local database. Select an account to populate the login
              form:
            </p>
            <div className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface/90">
              {DEMO_ACCOUNTS.map((acct) => (
                <div
                  key={acct.role}
                  className="flex items-center justify-between gap-2.5 px-3 py-2.5 transition-colors hover:bg-sand/50"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <RoleAvatar role={acct.roleKey} size="xs" />
                    <div className="min-w-0">
                      <p className="font-bold text-navy">{acct.role}</p>
                      <p className="truncate text-[11px] text-muted">
                        {acct.email} &middot; {acct.password}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => fillDemoAccount(acct)}
                    className="shrink-0 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-primary transition-colors hover:bg-primary hover:text-white"
                  >
                    Fill
                  </button>
                </div>
              ))}
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}
