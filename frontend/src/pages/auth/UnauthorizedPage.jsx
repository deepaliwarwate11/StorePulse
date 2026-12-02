import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getDashboardPathByRole } from '../../utils/validators';
import Button from '../../components/common/Button';

export default function UnauthorizedPage() {
  const { user, isAuthenticated } = useAuth();
  const targetPath = isAuthenticated && user ? getDashboardPathByRole(user.role) : '/login';

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <div className="w-full max-w-md rounded-lg border border-border bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-danger">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-bold text-navy">Unauthorized Access</h1>
        <p className="mt-2 text-sm text-muted">
          You do not have permission to view this page with your current account role.
        </p>
        <div className="mt-6">
          <Link to={targetPath}>
            <Button>Return to Your Dashboard</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
