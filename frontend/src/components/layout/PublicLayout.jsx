import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getDashboardPathByRole } from '../../utils/validators';
import BrandLogo from '../common/BrandLogo';
import Button from '../common/Button';
import { Skeleton } from '../common/Skeleton';

export default function PublicLayout({ children }) {
  const { user, isAuthenticated, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dashboardPath = user ? getDashboardPathByRole(user.role) : '/login';

  useEffect(() => {
    if (location.pathname === '/' && location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location.pathname, location.hash]);

  const handleSectionClick = (sectionId) => (e) => {
    e.preventDefault();
    setMobileOpen(false);
    if (location.pathname === '/') {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate(`/#${sectionId}`);
    }
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors ${
      isActive ? 'text-primary' : 'text-muted hover:text-primary'
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      {/* Frosted Warm Beige Sticky Header with right-aligned navigation */}
      <header className="sticky top-0 z-40 border-b border-border bg-canvas/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label="StorePulse Home" className="shrink-0">
            <BrandLogo />
          </Link>

          {/* Right-aligned Nav Links + Auth Buttons */}
          <div className="hidden items-center gap-6 md:flex">
            <nav className="flex items-center gap-6" aria-label="Public navigation">
              <a
                href="/#workflow"
                onClick={handleSectionClick('workflow')}
                className="text-sm font-semibold text-muted transition-colors hover:text-primary"
              >
                Workflow
              </a>
              <a
                href="/#roles"
                onClick={handleSectionClick('roles')}
                className="text-sm font-semibold text-muted transition-colors hover:text-primary"
              >
                User Roles
              </a>
              <NavLink to="/about" className={navLinkClass}>
                About Us
              </NavLink>
              <NavLink to="/contact" className={navLinkClass}>
                Contact Us
              </NavLink>
            </nav>

            <span className="h-5 w-px bg-border" aria-hidden="true" />

            <div className="flex items-center gap-2.5">
              {loading ? (
                <div className="flex items-center gap-2.5">
                  <Skeleton className="h-9 w-20 rounded-lg" />
                  <Skeleton className="h-9 w-28 rounded-lg" />
                </div>
              ) : isAuthenticated && user ? (
                <Link to={dashboardPath}>
                  <Button size="md">
                    Go to Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/login">
                    <Button variant="secondary" size="md">
                      Sign In
                    </Button>
                  </Link>
                  <Link to="/register">
                    <Button size="md" className="shadow-md shadow-primary/20">
                      Get Started
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="rounded-lg border border-border bg-surface p-2 text-ink hover:bg-sand md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-border bg-surface/95 px-4 py-4 backdrop-blur-xl md:hidden">
            <nav className="flex flex-col space-y-2.5">
              <a
                href="/#workflow"
                onClick={handleSectionClick('workflow')}
                className="rounded-md px-3 py-2 text-sm font-semibold text-ink hover:bg-sand"
              >
                Workflow
              </a>
              <a
                href="/#roles"
                onClick={handleSectionClick('roles')}
                className="rounded-md px-3 py-2 text-sm font-semibold text-ink hover:bg-sand"
              >
                User Roles
              </a>
              <NavLink
                to="/about"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2 text-sm font-semibold ${
                    isActive ? 'bg-primary text-white' : 'text-ink hover:bg-sand'
                  }`
                }
              >
                About Us
              </NavLink>
              <NavLink
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2 text-sm font-semibold ${
                    isActive ? 'bg-primary text-white' : 'text-ink hover:bg-sand'
                  }`
                }
              >
                Contact Us
              </NavLink>
              <div className="flex flex-col gap-2 border-t border-border pt-3">
                {!loading && isAuthenticated && user ? (
                  <Link to={dashboardPath} onClick={() => setMobileOpen(false)}>
                    <Button className="w-full">Go to Dashboard</Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setMobileOpen(false)}>
                      <Button variant="secondary" className="w-full">
                        Sign In
                      </Button>
                    </Link>
                    <Link to="/register" onClick={() => setMobileOpen(false)}>
                      <Button className="w-full">Get Started</Button>
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t border-border bg-surface py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <Link to="/" aria-label="StorePulse Home">
            <BrandLogo />
          </Link>
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-muted">
            <Link to="/about" className="transition-colors hover:text-primary">
              About Us
            </Link>
            <Link to="/contact" className="transition-colors hover:text-primary">
              Contact Us
            </Link>
            <Link to="/login" className="transition-colors hover:text-primary">
              Sign In
            </Link>
            <Link to="/register" className="transition-colors hover:text-primary">
              Register
            </Link>
            <span>StorePulse &middot; Emicon Full Stack Coding Challenge</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
