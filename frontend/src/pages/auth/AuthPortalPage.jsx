import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, Sparkles, Star } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getDashboardPathByRole } from '../../utils/validators';
import BrandLogo from '../../components/common/BrandLogo';
import RoleAvatar from '../../components/common/RoleAvatar';
import LoginForm from '../../components/auth/LoginForm';
import RegisterForm from '../../components/auth/RegisterForm';

const REGISTER_HIGHLIGHTS = [
  'Search registered stores by name or street address',
  'Submit and update verified 1–5 star store ratings',
  'Track every rating you have submitted in My Ratings',
];

export default function AuthPortalPage() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isRegister = location.pathname === '/register';

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getDashboardPathByRole(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-canvas lg:overflow-hidden">
      {/* Sliding & Morphing Showcase / Content Panel
          Login: sits on Left (translate-x-0) | Register: slides to Right (translate-x-full) */}
      <aside
        className={`relative hidden flex-col justify-between overflow-hidden bg-sand p-10 text-ink transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] lg:fixed lg:inset-y-0 lg:left-0 lg:z-20 lg:flex lg:w-1/2 xl:p-12 ${
          isRegister
            ? 'border-l border-border lg:translate-x-full'
            : 'border-r border-border lg:translate-x-0'
        }`}
      >
        {/* Morphing ambient wine/amber radial glows */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -top-24 h-96 w-96 rounded-full blur-3xl transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isRegister ? 'right-0 scale-110 opacity-45' : '-left-20 scale-100 opacity-35'
          }`}
          style={{
            background: 'radial-gradient(circle, rgba(166,52,80,0.44) 0%, transparent 70%)',
          }}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -bottom-24 h-80 w-80 rounded-full blur-3xl transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isRegister ? '-left-12 scale-110 opacity-40' : 'right-0 scale-100 opacity-35'
          }`}
          style={{
            background: 'radial-gradient(circle, rgba(217,119,6,0.34) 0%, transparent 70%)',
          }}
        />

        <div className="relative flex items-center justify-between gap-4">
          <Link to="/" aria-label="Back to StorePulse Home" className="inline-block w-fit">
            <BrandLogo size="lg" />
          </Link>

          {/* Interactive mode switch pill */}
          <div className="inline-flex rounded-xl border border-border bg-surface/85 p-1 shadow-sm backdrop-blur-md">
            <Link
              to="/login"
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all duration-300 ${
                !isRegister ? 'bg-primary text-white shadow-sm' : 'text-muted hover:text-navy'
              }`}
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all duration-300 ${
                isRegister ? 'bg-primary text-white shadow-sm' : 'text-muted hover:text-navy'
              }`}
            >
              Register
            </Link>
          </div>
        </div>

        {/* Morphing Editorial Content Stack */}
        <div className="relative my-auto grid max-w-lg grid-cols-1 grid-rows-1 py-8">
          {/* Login Showcase Content */}
          <div
            aria-hidden={isRegister}
            className={`col-start-1 row-start-1 space-y-6 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isRegister
                ? 'pointer-events-none -translate-x-8 scale-95 opacity-0 blur-[2px]'
                : 'translate-x-0 scale-100 opacity-100 blur-0'
            }`}
          >
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-widest text-primary">
                Unified Access Portal
              </p>
              <h2 className="text-2xl font-extrabold leading-snug tracking-tight text-navy xl:text-3xl">
                Structured Store Ratings &amp; Role-Based Operations
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                Sign in once to access your Customer, Store Owner, or Administrator dashboard with
                HTTP-only JWT security.
              </p>
            </div>

            <div className="glass-wine divide-y divide-white/15 rounded-2xl text-white">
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

          {/* Register Showcase Content */}
          <div
            aria-hidden={!isRegister}
            className={`col-start-1 row-start-1 space-y-6 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isRegister
                ? 'translate-x-0 scale-100 opacity-100 blur-0'
                : 'pointer-events-none translate-x-8 scale-95 opacity-0 blur-[2px]'
            }`}
          >
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-surface/90 px-3 py-1 text-xs font-bold text-primary shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-star" />
                <span>Customer Onboarding</span>
              </div>
              <h2 className="text-2xl font-extrabold leading-snug tracking-tight text-navy xl:text-3xl">
                Join StorePulse &amp; Share Verified Ratings
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                Create your personal customer profile in seconds to explore local storefronts and
                rate every visit from 1 to 5 stars.
              </p>
            </div>

            <div className="glass-wine space-y-4 rounded-2xl p-6 text-white">
              <div className="flex items-center gap-3.5 border-b border-white/15 pb-4">
                <RoleAvatar role="USER" size="lg" />
                <div>
                  <p className="text-sm font-bold text-white">Customer Account Benefits</p>
                  <div className="mt-1 flex items-center gap-1 text-amber-300">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                    ))}
                    <span className="ml-1.5 text-xs font-medium text-rose-100">
                      Instant live averages
                    </span>
                  </div>
                </div>
              </div>

              <ul className="space-y-3">
                {REGISTER_HIGHLIGHTS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-xs text-rose-100/90">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <p className="relative text-xs font-medium text-muted">
          StorePulse &middot; Role-Based Store Rating &amp; Management System
        </p>
      </aside>

      {/* Sliding & Morphing Form Panel
          Login: sits on Right (translate-x-0) | Register: slides to Left (-translate-x-full) */}
      <main
        className={`relative flex min-h-screen flex-col overflow-y-auto bg-canvas px-4 py-10 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-6 lg:absolute lg:inset-y-0 lg:left-1/2 lg:z-10 lg:w-1/2 lg:px-10 xl:px-14 ${
          isRegister ? 'lg:-translate-x-full' : 'lg:translate-x-0'
        }`}
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 h-80 w-80 rounded-full blur-3xl transition-all duration-700 ${
            isRegister ? 'left-0 opacity-30' : 'right-0 opacity-25'
          }`}
          style={{
            background: 'radial-gradient(circle, rgba(166,52,80,0.3) 0%, transparent 70%)',
          }}
        />

        <div
          className={`relative mx-auto my-auto w-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isRegister ? 'max-w-lg' : 'max-w-md'
          }`}
        >
          {/* Compact mobile header & quick toggle */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 lg:hidden">
            <Link to="/" aria-label="Back to StorePulse Home">
              <BrandLogo />
            </Link>
            <div className="inline-flex rounded-lg border border-border bg-surface p-1 shadow-sm">
              <Link
                to="/login"
                className={`rounded-md px-3 py-1 text-xs font-bold transition-colors ${
                  !isRegister ? 'bg-primary text-white' : 'text-muted hover:text-navy'
                }`}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className={`rounded-md px-3 py-1 text-xs font-bold transition-colors ${
                  isRegister ? 'bg-primary text-white' : 'text-muted hover:text-navy'
                }`}
              >
                Register
              </Link>
            </div>
          </div>

          <div
            key={isRegister ? 'register-morph' : 'login-morph'}
            className={isRegister ? 'animate-auth-morph-left' : 'animate-auth-morph-right'}
          >
            {isRegister ? <RegisterForm /> : <LoginForm />}
          </div>
        </div>
      </main>
    </div>
  );
}
