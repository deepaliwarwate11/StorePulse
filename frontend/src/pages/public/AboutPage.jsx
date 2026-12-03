import { Link } from 'react-router-dom';
import { ArrowRight, Award, Eye, HeartHandshake, ShieldCheck, Star } from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import RoleAvatar from '../../components/common/RoleAvatar';
import Button from '../../components/common/Button';

const VALUES = [
  {
    icon: Eye,
    title: 'Radical Clarity',
    description:
      'Every store rating is calculated transparently from verified customer submissions—displaying honest feedback including "Not rated yet" for new stores.',
  },
  {
    icon: HeartHandshake,
    title: 'Shared Accountability',
    description:
      'Customers get a straightforward voice with 1–5 star ratings, while store owners gain clear visibility into how shoppers experience their storefront.',
  },
  {
    icon: ShieldCheck,
    title: 'Structured Governance',
    description:
      'Dedicated role boundaries ensure administrators can onboard users and stores cleanly without compromising privacy or rating integrity.',
  },
];

const SERVED_ROLES = [
  {
    role: 'USER',
    title: 'Everyday Customers',
    text: 'Explore local and specialty stores, compare average community scores, and update your rating anytime as your experience evolves.',
  },
  {
    role: 'STORE_OWNER',
    title: 'Dedicated Store Owners',
    text: 'Track customer sentiment for your assigned store through a calm, focused dashboard built specifically around your storefront.',
  },
  {
    role: 'ADMIN',
    title: 'Platform Administrators',
    text: 'Oversee platform growth, create accounts across all three roles, and match eligible store owners to registered stores.',
  },
];

export default function AboutPage() {
  return (
    <PublicLayout>
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-border bg-canvas py-16 sm:py-20">
        <div
          aria-hidden="true"
          className="animate-float-slow pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full opacity-35 blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(166,52,80,0.4) 0%, transparent 70%)',
          }}
        />
        <div
          aria-hidden="true"
          className="animate-float-reverse pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full opacity-30 blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(217,119,6,0.3) 0%, transparent 70%)',
          }}
        />

        <div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-surface/90 px-3.5 py-1.5 text-xs font-bold text-primary shadow-sm">
            <Star className="h-3.5 w-3.5 fill-star text-star" />
            <span>About StorePulse</span>
          </span>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-navy sm:text-5xl">
            Helping Communities{' '}
            <span className="animate-gradient-text bg-gradient-to-r from-primary via-roseaccent to-amber-600 bg-clip-text text-transparent">
              Rate, Discover &amp; Improve
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted">
            StorePulse was designed as a focused, role-based store rating platform where honest
            1–5 star feedback turns everyday shopping experiences into measurable improvements for
            businesses and customers alike.
          </p>
        </div>
      </section>

      {/* Mission & Values */}
      <section className="border-b border-border bg-surface py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">Our Purpose</p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              Three Principles Behind Every Experience
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {VALUES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="glass-light group rounded-xl p-6 transition-all duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-lg"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-navy">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Who We Serve */}
      <section className="bg-canvas py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">Who We Serve</p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              Designed Around Real Storefront Roles
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {SERVED_ROLES.map((item) => (
              <div
                key={item.role}
                className="glass-light group flex flex-col items-start rounded-xl p-6 transition-all duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-lg"
              >
                <RoleAvatar
                  role={item.role}
                  size="lg"
                  className="transition-transform duration-200 group-hover:scale-105"
                />
                <h3 className="mt-4 text-base font-bold text-navy">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.text}</p>
              </div>
            ))}
          </div>

          {/* Call to Action */}
          <div className="glass-wine mt-14 flex flex-col items-start justify-between gap-6 rounded-2xl p-8 text-white sm:p-10 lg:flex-row lg:items-center">
            <div className="max-w-xl space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
                <Award className="h-4 w-4" />
                <span>Join StorePulse</span>
              </div>
              <h3 className="text-2xl font-bold tracking-tight">
                Ready to explore stores or manage your workspace?
              </h3>
              <p className="text-sm text-rose-100/85">
                Create a customer account in seconds or sign in with your assigned credentials.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/register">
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-lg bg-canvas px-5 py-2.5 text-sm font-bold text-navy shadow-md transition-all duration-200 hover:-translate-y-px hover:bg-white"
                >
                  Create Account
                  <ArrowRight className="h-4 w-4" />
                </button>
              </Link>
              <Link to="/contact">
                <Button
                  variant="secondary"
                  size="lg"
                  className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                >
                  Contact Our Team
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
