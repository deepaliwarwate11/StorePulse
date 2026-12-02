import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './routes/ProtectedRoute';
import ToastNotification from './components/common/ToastNotification';
import LoadingSpinner from './components/common/LoadingSpinner';
import { getDashboardPathByRole } from './utils/validators';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ChangePasswordPage from './pages/auth/ChangePasswordPage';
import UnauthorizedPage from './pages/auth/UnauthorizedPage';
import NotFoundPage from './pages/auth/NotFoundPage';

import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import ManageUsersPage from './pages/admin/ManageUsersPage';
import AddUserPage from './pages/admin/AddUserPage';
import UserDetailsPage from './pages/admin/UserDetailsPage';
import ManageStoresPage from './pages/admin/ManageStoresPage';
import AddStorePage from './pages/admin/AddStorePage';
import StoreDetailsPage from './pages/admin/StoreDetailsPage';

import ExploreStoresPage from './pages/user/ExploreStoresPage';
import MyRatingsPage from './pages/user/MyRatingsPage';

import OwnerDashboardPage from './pages/owner/OwnerDashboardPage';
import CustomerRatingsPage from './pages/owner/CustomerRatingsPage';

function HomeRedirect() {
  const { user, loading, isAuthenticated } = useAuth();
  if (loading) {
    return <LoadingSpinner fullScreen label="Loading StorePulse..." />;
  }
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }
  return <Navigate to={getDashboardPathByRole(user.role)} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/" element={<HomeRedirect />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />

            {/* Change Password for authenticated users (Normal User & Store Owner, and Admin if navigated directly) */}
            <Route
              path="/change-password"
              element={
                <ProtectedRoute allowedRoles={['USER', 'STORE_OWNER', 'ADMIN']}>
                  <ChangePasswordPage />
                </ProtectedRoute>
              }
            />

            {/* System Administrator Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <ManageUsersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users/new"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AddUserPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users/:id"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <UserDetailsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/stores"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <ManageStoresPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/stores/new"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AddStorePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/stores/:id"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <StoreDetailsPage />
                </ProtectedRoute>
              }
            />

            {/* Normal User Routes */}
            <Route
              path="/user/stores"
              element={
                <ProtectedRoute allowedRoles={['USER']}>
                  <ExploreStoresPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/user/ratings"
              element={
                <ProtectedRoute allowedRoles={['USER']}>
                  <MyRatingsPage />
                </ProtectedRoute>
              }
            />

            {/* Store Owner Routes */}
            <Route
              path="/owner/dashboard"
              element={
                <ProtectedRoute allowedRoles={['STORE_OWNER']}>
                  <OwnerDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/owner/ratings"
              element={
                <ProtectedRoute allowedRoles={['STORE_OWNER']}>
                  <CustomerRatingsPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          <ToastNotification />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
