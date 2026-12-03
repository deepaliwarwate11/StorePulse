import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  Sparkles,
  Star,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getDashboardPathByRole } from '../../utils/validators';
import PublicLayout from '../../components/layout/PublicLayout';
import RoleAvatar from '../../components/common/RoleAvatar';
import Button from '../../components/common/Button';
import { Skeleton } from '../../components/common/Skeleton';

const PREVIEW_TABS = [
  { id: 'USER', label: 'Customer' },
  { id: 'STORE_OWNER', label: 'Store Owner' },
  { id: 'ADMIN', label: 'Admin' },
];

const STAR_LABELS = {
  1: 'Needs Improvement',
  2: 'Below Average',
  3: 'Solid Experience',
  4: 'Very Good Store',
  5: 'Exceptional Store',
};

const BASE_DISTRIBUTION = { 5: 12, 4: 6, 3: 2, 2: 1, 1: 0 };

const MARQUEE_ITEMS = [
  'Discover Verified Local Stores',
  'Interactive 1–5 Star Ratings',
  'Instant Average Recalculation',
  'Dedicated Store Owner Insights',
  'Role-Based Customer, Owner & Admin Portals',
  'Search Stores by Name or Address',
  'Update Your Submitted Ratings Anytime',
  'Transparent Community Feedback',
];

const ROLE_CARDS = [
  {
    roleKey: 'USER',
    title: 'Normal Users',
    tag: 'Customer Portal',
    glow: 'hover:border-primary/50',
    topBar: 'from-primary to-roseaccent',
    features: [
      'Self-register with validated profile details',
      'Search registered stores by name or address',
      'Submit and modify 1–5 integer star ratings',
      'Track personal history inside My Ratings',
    ],
    ctaLabel: 'Create Customer Account',
    ctaTo: '/register',
  },
  {
    roleKey: 'STORE_OWNER',
    title: 'Store Owners',
    tag: 'Owner Workspace',
    glow: 'hover:border-amber-400',
    topBar: 'from-amber-500 to-star',
    features: [
      'Monitor assigned store details and live average rating',
      'View total unique ratings received in real time',
      'Search and sort customer ratings by name or date',
      'Dedicated view scoped to your assigned store',
    ],
    ctaLabel: 'Store Owner Sign In',
    ctaTo: '/login',
  },
  {
    roleKey: 'ADMIN',
    title: 'System Administrators',
    tag: 'Governance Console',
    glow: 'hover:border-navy/50',
    topBar: 'from-navy to-wine',
    features: [
      'Live aggregate counters for users, stores, and ratings',
      'Provision Normal User, Store Owner & Admin accounts',
      'Register stores and assign eligible store owners',
      'Multi-filter, sortable, paginated management tables',
    ],
    ctaLabel: 'Administrator Sign In',
    ctaTo: '/login',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Sign In to Your Role',
    description:
      'One unified entry portal automatically routes customers, store owners, and administrators to their dedicated workspace.',
  },
  {
    step: '02',
    title: 'Discover & Rate Stores',
    description:
      'Customers search stores by name or address and submit or update their 1–5 star rating with instant confirmation.',
  },
  {
    step: '03',
    title: 'Monitor Live Feedback',
    description:
      'Store owners review incoming customer ratings while administrators manage stores, users, and platform totals.',
  },
];

export default function LandingPage() {
  const { user, isAuthenticated, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('USER');
  const [previewStar, setPreviewStar] = useState(5);
  const [hoveredStar, setHoveredStar] = useState(0);
  const dashboardPath = user ? getDashboardPathByRole(user.role) : '/login';

  const previewMetrics = useMemo(() => {
    const dist = { ...BASE_DISTRIBUTION, [previewStar]: BASE_DISTRIBUTION[previewStar] + 1 };
    const total = Object.values(dist).reduce((sum, n) => sum + n, 0);
    const weighted = Object.entries(dist).reduce(
      (sum, [star, count]) => sum + Number(star) * count,
      0
    );
    return {
      dist,
      total,
      average: (weighted / total).toFixed(2),
    };
  }, [previewStar]);

  const activeStarDisplay = hoveredStar || previewStar;

  return (
    <PublicLayout>
      {/* Bold Light Beige & Deep Wine Hero with Continuous Ambient Motion */}
      <section className="relative overflow-hidden border-b border-border bg-canvas">
        <div
          aria-hidden="true"
          className="animate-float-slow pointer-events-none absolute -left-24 -top-24 h-[440px] w-[440px] rounded-full opacity-40 blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(166,52,80,0.42) 0%, transparent 70%)',
          }}
        />
        <div
          aria-hidden="true"
          className="animate-float-reverse pointer-events-none absolute -bottom-24 right-0 h-[440px] w-[440px] rounded-full opacity-35 blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(217,119,6,0.32) 0%, transparent 70%)',
          }}
        />
        <div
          aria-hidden="true"
          className="animate-grid-drift pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(124,29,54,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(124,29,54,0.06) 1px, transparent 1px)',
            backgroundSize: '42px 42px',
          }}
        />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8 lg:py-24">
          {/* Left Bold Editorial Copy */}
          <div className="space-y-6 lg:col-span-6">
            <div className="animate-pulse-ring inline-flex items-center gap-2 rounded-full border border-rose-200 bg-surface/90 px-3.5 py-1.5 text-xs font-bold text-primary shadow-sm backdrop-blur-md">
              <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
              <span>StorePulse &middot; Role-Based Store Rating Platform</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-navy sm:text-5xl sm:leading-[1.1]">
              Rate. Discover.{' '}
              <span className="animate-gradient-text bg-gradient-to-r from-primary via-roseaccent to-amber-600 bg-clip-text text-transparent">
                Elevate
              </span>{' '}
              Every Store.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted">
              A bold, modern store rating and management platform uniting customers, store owners,
              and administrators in one clean, responsive experience.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              {loading ? (
                <div className="flex items-center gap-3.5">
                  <Skeleton className="h-11 w-44 rounded-lg" />
                  <Skeleton className="h-11 w-48 rounded-lg" />
                </div>
              ) : isAuthenticated && user ? (
                <Link to={dashboardPath}>
                  <Button size="lg" className="shadow-lg shadow-primary/25">
                    Open Your Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/login">
                    <Button size="lg" className="px-6 shadow-lg shadow-primary/25">
                      Sign In to Workspace
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link to="/register">
                    <Button variant="secondary" size="lg" className="bg-surface/90 backdrop-blur-md">
                      Create Customer Account
                    </Button>
                  </Link>
                </>
              )}
            </div>

            {/* Role Avatar Strip */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <div className="flex -space-x-2.5">
                <RoleAvatar role="USER" size="sm" />
                <RoleAvatar role="STORE_OWNER" size="sm" />
                <RoleAvatar role="ADMIN" size="sm" />
              </div>
              <p className="text-xs font-medium text-muted">
                Built for <span className="font-bold text-navy">Customers</span>,{' '}
                <span className="font-bold text-navy">Store Owners</span> &amp;{' '}
                <span className="font-bold text-navy">Administrators</span>
              </p>
            </div>
          </div>

          {/* Right Contrasting Frosted Wine Interactive Experience Simulator */}
          <div className="lg:col-span-6">
            <div className="glass-wine animate-float-gentle overflow-hidden rounded-2xl text-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 bg-black/15 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 animate-pulse text-amber-300" />
                  <span className="text-xs font-semibold tracking-wide text-amber-100">
                    Interactive Experience Preview
                  </span>
                </div>

                {/* Role Switcher with Avatars */}
                <div className="flex items-center gap-1 rounded-lg border border-white/15 bg-black/25 p-1">
                  {PREVIEW_TABS.map((tab) => {
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-all ${
                          active
                            ? 'bg-canvas text-navy shadow-sm'
                            : 'text-amber-100/80 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <RoleAvatar role={tab.id} size="xs" className="!h-4 !w-4 !ring-0" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-5 sm:p-6">
                {activeTab === 'USER' && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <RoleAvatar role="USER" size="md" />
                        <div>
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/30 bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
                            <Zap className="h-3 w-3" />
                            Interactive Rating Simulator
                          </span>
                          <h3 className="mt-1.5 text-lg font-bold text-white">
                            Green Valley Fresh Organic Market
                          </h3>
                          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-rose-100/80">
                            <MapPin className="h-3.5 w-3.5 text-amber-300" />
                            142 Orchard Lane, Suite 100, Austin, TX
                          </p>
                        </div>
                      </div>

                      <div className="rounded-xl border border-amber-300/30 bg-amber-400/15 px-3.5 py-2 text-right backdrop-blur-md">
                        <div className="tabular-nums flex items-center justify-end gap-1.5 text-lg font-bold text-white">
                          <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
                          {previewMetrics.average}
                        </div>
                        <p className="tabular-nums text-[11px] text-amber-100">
                          {previewMetrics.total} sample ratings
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/15 bg-white/10 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-100/75">
                            Click a Star to Recalculate Average
                          </p>
                          <p className="mt-1 text-sm font-semibold text-white">
                            {activeStarDisplay}/5 &middot;{' '}
                            <span className="text-amber-300">
                              {STAR_LABELS[activeStarDisplay]}
                            </span>
                          </p>
                        </div>

                        <div
                          className="flex items-center gap-1"
                          onMouseLeave={() => setHoveredStar(0)}
                        >
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setPreviewStar(star)}
                              onMouseEnter={() => setHoveredStar(star)}
                              aria-label={`Simulate ${star} star rating`}
                              className="rounded-md p-1.5 transition-transform hover:scale-110"
                            >
                              <Star
                                className={`h-6 w-6 transition-colors ${
                                  star <= activeStarDisplay
                                    ? 'fill-amber-300 text-amber-300'
                                    : 'fill-white/10 text-white/35'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 space-y-1.5 border-t border-white/15 pt-3">
                        {[5, 4, 3, 2, 1].map((star) => {
                          const count = previewMetrics.dist[star];
                          const pct = Math.round((count / previewMetrics.total) * 100);
                          return (
                            <div key={star} className="flex items-center gap-2.5 text-[11px]">
                              <span className="tabular-nums w-6 font-semibold text-rose-100">
                                {star}★
                              </span>
                              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/30">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-amber-300 to-amber-500 transition-all duration-300"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <span className="tabular-nums w-7 text-right text-rose-100/80">
                                {count}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-rose-100/85">
                      <span>Sample interactive preview &middot; Sign in to rate real stores</span>
                      <Link
                        to="/login"
                        className="font-semibold text-amber-300 hover:text-white hover:underline"
                      >
                        Launch Live &rarr;
                      </Link>
                    </div>
                  </div>
                )}

                {activeTab === 'STORE_OWNER' && (
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <RoleAvatar role="STORE_OWNER" size="md" />
                      <div>
                        <span className="inline-block rounded-full border border-amber-300/30 bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
                          Store Owner Portal &middot; Sample View
                        </span>
                        <h3 className="mt-1.5 text-lg font-bold text-white">
                          Metro Tech Electronics Superstore
                        </h3>
                        <p className="text-xs text-rose-100/80">
                          Dedicated view of your store&apos;s average rating and customer feedback
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-white/15 bg-white/10 p-4">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-100/75">
                          Average Rating
                        </p>
                        <p className="tabular-nums mt-1.5 flex items-center gap-1.5 text-2xl font-bold text-white">
                          <Star className="h-5 w-5 fill-amber-300 text-amber-300" />
                          4.33
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/15 bg-white/10 p-4">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-100/75">
                          Ratings Received
                        </p>
                        <p className="tabular-nums mt-1.5 text-2xl font-bold text-white">3</p>
                      </div>
                    </div>

                    <div className="divide-y divide-white/15 overflow-hidden rounded-xl border border-white/15 bg-white/10 text-xs">
                      <div className="flex items-center justify-between bg-black/20 px-4 py-2.5 font-semibold text-amber-100">
                        <span>Customer Name</span>
                        <span>Submitted Rating</span>
                      </div>
                      <div className="flex items-center justify-between px-4 py-3 text-white">
                        <span>Regular Customer Account One</span>
                        <span className="font-semibold text-amber-300">4 / 5 ★</span>
                      </div>
                      <div className="flex items-center justify-between px-4 py-3 text-white">
                        <span>Regular Customer Account Two</span>
                        <span className="font-semibold text-amber-300">5 / 5 ★</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'ADMIN' && (
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <RoleAvatar role="ADMIN" size="md" />
                      <div>
                        <span className="inline-block rounded-full border border-white/25 bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-100">
                          Administrator Console &middot; Sample View
                        </span>
                        <h3 className="mt-1.5 text-lg font-bold text-white">
                          Directory Governance &amp; Store Assignment
                        </h3>
                        <p className="text-xs text-rose-100/80">
                          Manage multi-role accounts, filter tables, and assign store owners
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="rounded-xl border border-white/15 bg-white/10 p-3.5">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-rose-100/75">
                          Users
                        </p>
                        <p className="mt-1 text-sm font-bold text-white">All 3 Roles</p>
                      </div>
                      <div className="rounded-xl border border-white/15 bg-white/10 p-3.5">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-rose-100/75">
                          Stores
                        </p>
                        <p className="mt-1 text-sm font-bold text-white">Owner Linked</p>
                      </div>
                      <div className="rounded-xl border border-white/15 bg-white/10 p-3.5">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-rose-100/75">
                          Ratings
                        </p>
                        <p className="mt-1 text-sm font-bold text-white">Live Totals</p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/15 bg-white/10 p-4 text-xs text-rose-100/85">
                      <p className="font-semibold text-white">Unified Directory Controls</p>
                      <p className="mt-1 leading-relaxed">
                        Search and sort users and stores effortlessly across Name, Email, Address,
                        and Role.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Continuous Smooth Ticker */}
      <div className="overflow-hidden border-b border-border bg-navy py-3 text-xs font-semibold tracking-wide text-amber-100">
        <div className="animate-marquee flex items-center gap-10 whitespace-nowrap">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((label, i) => (
            <span key={i} className="inline-flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              <span>{label}</span>
            </span>
          ))}
        </div>
      </div>

      {/* 3-Step Workflow Strip */}
      <section id="workflow" className="border-b border-border bg-surface py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">How It Works</p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              Seamless End-to-End Rating Lifecycle
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="glass-light group rounded-xl p-6 transition-all duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-lg"
              >
                <span className="tabular-nums inline-flex h-9 w-9 items-center justify-center rounded-lg bg-navy text-xs font-bold text-canvas shadow-sm transition-colors duration-200 group-hover:bg-primary">
                  {item.step}
                </span>
                <h3 className="mt-4 text-base font-bold text-navy">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Role Breakdown Cards with Bespoke Role Avatars */}
      <section id="roles" className="relative overflow-hidden bg-canvas py-16 sm:py-20">
        <div
          aria-hidden="true"
          className="animate-float-slow pointer-events-none absolute left-1/4 top-10 h-72 w-72 rounded-full opacity-25 blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(166,52,80,0.32) 0%, transparent 70%)',
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-primary">
                Role-Based Access Control
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
                Three Tailored Workspaces, One Unified System
              </h2>
              <p className="mt-2 text-sm text-muted">
                Every account authenticates through a single login screen and lands in its
                dedicated workspace.
              </p>
            </div>
            <Link to="/login" className="shrink-0 text-sm font-bold text-primary hover:underline">
              Sign in to any role &rarr;
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {ROLE_CARDS.map((card) => (
              <div
                key={card.title}
                className={`glass-light group flex flex-col overflow-hidden rounded-xl transition-all duration-200 hover:-translate-y-1 hover:shadow-xl ${card.glow}`}
              >
                <div className={`h-1.5 w-full bg-gradient-to-r ${card.topBar}`} />
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center gap-3.5">
                    <RoleAvatar
                      role={card.roleKey}
                      size="lg"
                      className="transition-transform duration-200 group-hover:scale-105"
                    />
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
                        {card.tag}
                      </p>
                      <h3 className="text-base font-bold text-navy">{card.title}</h3>
                    </div>
                  </div>

                  <ul className="mt-5 flex-1 space-y-3 border-t border-border pt-4">
                    {card.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                        <span className="text-xs leading-relaxed text-ink">{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 border-t border-border pt-4">
                    <Link
                      to={card.ctaTo}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-primary transition-all group-hover:gap-2 hover:underline"
                    >
                      {card.ctaLabel}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bold Wine Frosted Bottom CTA */}
      <section className="relative overflow-hidden bg-surface py-16 border-t border-border">
        <div
          aria-hidden="true"
          className="animate-float-reverse pointer-events-none absolute right-1/4 top-0 h-64 w-64 rounded-full opacity-25 blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(217,119,6,0.3) 0%, transparent 70%)',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="glass-wine flex flex-col items-start justify-between gap-6 rounded-2xl p-8 text-white sm:p-10 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Experience StorePulse Live
              </h2>
              <p className="text-sm text-rose-100/85">
                Sign in to explore the Administrator, Customer, and Store Owner workspaces or
                register a new customer account.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link to="/login">
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-lg bg-canvas px-5 py-2.5 text-sm font-bold text-navy shadow-md transition-all duration-200 hover:-translate-y-px hover:bg-white hover:shadow-lg"
                >
                  Sign In Now
                  <ArrowRight className="h-4 w-4" />
                </button>
              </Link>
              <Link to="/register">
                <button
                  type="button"
                  className="rounded-lg border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-all duration-200 hover:-translate-y-px hover:border-white/45 hover:bg-white/20"
                >
                  Create Account
                </button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
