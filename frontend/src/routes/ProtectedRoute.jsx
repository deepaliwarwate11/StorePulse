import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { WorkspacePageSkeleton } from '../components/common/Skeleton';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return <WorkspacePageSkeleton />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
