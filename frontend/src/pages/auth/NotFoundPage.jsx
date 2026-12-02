import { Link } from 'react-router-dom';
import { FileQuestion } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getDashboardPathByRole } from '../../utils/validators';
import Button from '../../components/common/Button';

export default function NotFoundPage() {
  const { user, isAuthenticated } = useAuth();
  const targetPath = isAuthenticated && user ? getDashboardPathByRole(user.role) : '/login';

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <div className="w-full max-w-md rounded-lg border border-border bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-muted">
          <FileQuestion className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-bold text-navy">Page Not Found</h1>
        <p className="mt-2 text-sm text-muted">
          The page you requested does not exist or may have been moved.
        </p>
        <div className="mt-6">
          <Link to={targetPath}>
            <Button>Go Back Home</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
