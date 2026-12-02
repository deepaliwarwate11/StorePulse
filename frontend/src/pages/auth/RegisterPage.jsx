import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Star } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { authService } from '../../services/endpoints';
import { extractApiError } from '../../services/api';
import {
  getDashboardPathByRole,
  validateAddress,
  validateConfirmPassword,
  validateEmail,
  validateName,
  validatePassword,
} from '../../utils/validators';
import Input from '../../components/common/Input';
import Textarea from '../../components/common/Textarea';
import PasswordInput from '../../components/common/PasswordInput';
import Button from '../../components/common/Button';

export default function RegisterPage() {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    address: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getDashboardPathByRole(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const validate = () => {
    const nextErrors = {};
    const nameErr = validateName(form.name, 'Full name');
    const emailErr = validateEmail(form.email, 'Email address');
    const addressErr = validateAddress(form.address, 'Residential address');
    const passwordErr = validatePassword(form.password, 'Password');
    const confirmErr = validateConfirmPassword(form.password, form.confirmPassword);

    if (nameErr) nextErrors.name = nameErr;
    if (emailErr) nextErrors.email = emailErr;
    if (addressErr) nextErrors.address = addressErr;
    if (passwordErr) nextErrors.password = passwordErr;
    if (confirmErr) nextErrors.confirmPassword = confirmErr;

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await authService.register({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        address: form.address.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      showToast('Account created successfully. Please sign in.', 'success');
      navigate('/login', {
        replace: true,
        state: {
          registeredMessage: 'Registration successful! You can now sign in with your new account.',
        },
      });
    } catch (err) {
      const parsed = extractApiError(err, 'Registration failed. Please check your details.');
      setFormError(parsed.message);
      if (Object.keys(parsed.fieldErrors).length > 0) {
        setErrors((prev) => ({ ...prev, ...parsed.fieldErrors }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-canvas px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-lg">
        <div className="mb-6 flex items-center justify-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-navy">
            <Star className="h-5 w-5 fill-star text-star" />
          </div>
          <div>
            <span className="text-lg font-bold text-navy">StorePulse</span>
            <p className="text-xs text-muted">Rate. Discover. Improve.</p>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <h1 className="text-xl font-bold text-navy">Create Customer Account</h1>
            <p className="mt-1 text-sm text-muted">
              Register as a StorePulse customer to explore stores and submit ratings.
            </p>
          </div>

          {formError && (
            <div
              className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-danger"
              role="alert"
            >
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              name="name"
              label="Full Name"
              placeholder="Enter your full name (20-60 characters)"
              hint="Must be between 20 and 60 characters."
              value={form.name}
              onChange={handleChange('name')}
              error={errors.name}
              maxLength={60}
              required
            />

            <Input
              name="email"
              type="email"
              label="Email Address"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange('email')}
              error={errors.email}
              autoComplete="email"
              required
            />

            <Textarea
              name="address"
              label="Residential Address"
              placeholder="Enter your street address, city, and postal code"
              hint={`${form.address.trim().length}/400 characters`}
              value={form.address}
              onChange={handleChange('address')}
              error={errors.address}
              maxLength={400}
              rows={3}
              required
            />

            <PasswordInput
              name="password"
              label="Password"
              placeholder="Create a secure password"
              hint="8-16 characters, including at least 1 uppercase letter and 1 special character."
              value={form.password}
              onChange={handleChange('password')}
              error={errors.password}
              autoComplete="new-password"
              required
            />

            <PasswordInput
              name="confirmPassword"
              label="Confirm Password"
              placeholder="Re-enter your password"
              value={form.confirmPassword}
              onChange={handleChange('confirmPassword')}
              error={errors.confirmPassword}
              autoComplete="new-password"
              required
            />

            <Button type="submit" loading={submitting} className="w-full" size="lg">
              {submitting ? 'Creating account...' : 'Register Account'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
