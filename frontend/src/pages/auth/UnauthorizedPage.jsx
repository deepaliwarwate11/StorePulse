import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getDashboardPathByRole } from '../../utils/validators';
import Button from '../../components/common/Button';

export default function UnauthorizedPage() {
  const { user, isAuthenticated } = useAuth();
  const targetPath = isAuthenticated && user ? getDashboardPathByRole(user.role) : '/login';

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-canvas px-4">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 right-1/4 h-80 w-80 rounded-full opacity-25 blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(220,38,38,0.28) 0%, transparent 70%)' }}
      />
      <div className="glass-light relative w-full max-w-md rounded-2xl p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-danger">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-wider text-danger">403 Forbidden</p>
        <h1 className="mt-1 text-xl font-bold text-navy">Unauthorized Access</h1>
        <p className="mt-2 text-sm text-muted">
          You do not have permission to view this page with your current account role.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to={targetPath}>
            <Button>
              <ArrowLeft className="h-4 w-4" />
              Return to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
