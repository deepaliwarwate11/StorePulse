import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import { authService } from '../../services/endpoints';
import { extractApiError } from '../../services/api';
import {
  validateAddress,
  validateConfirmPassword,
  validateEmail,
  validateName,
  validatePassword,
} from '../../utils/validators';
import Input from '../common/Input';
import Textarea from '../common/Textarea';
import PasswordInput from '../common/PasswordInput';
import PasswordRequirements from '../forms/PasswordRequirements';
import Button from '../common/Button';

export default function RegisterForm() {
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
    <div className="glass-light rounded-xl p-6 sm:p-8">
      <div className="border-b border-border pb-5">
        <h1 className="text-xl font-bold tracking-tight text-navy">Create Customer Account</h1>
        <p className="mt-1 text-sm text-muted">
          Register to browse verified stores and submit 1–5 star ratings.
        </p>
      </div>

      {formError && (
        <div
          className="mt-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-danger"
          role="alert"
        >
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
        <Input
          name="name"
          label="Full Name"
          placeholder="Enter your full name (20–60 characters)"
          hint={`${form.name.trim().length}/60 characters (minimum 20 required)`}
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <PasswordInput
            name="password"
            label="Password"
            placeholder="8–16 characters"
            value={form.password}
            onChange={handleChange('password')}
            error={errors.password}
            autoComplete="new-password"
            required
          />

          <PasswordInput
            name="confirmPassword"
            label="Confirm Password"
            placeholder="Re-enter password"
            value={form.confirmPassword}
            onChange={handleChange('confirmPassword')}
            error={errors.confirmPassword}
            autoComplete="new-password"
            required
          />
        </div>

        <PasswordRequirements password={form.password} />

        <div className="pt-2">
          <Button type="submit" loading={submitting} className="w-full" size="lg">
            {submitting ? 'Creating account...' : 'Create Customer Account'}
          </Button>
        </div>
      </form>

      <div className="mt-6 border-t border-border pt-5 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-bold text-primary hover:underline">
          Sign in
        </Link>
      </div>
    </div>
  );
}
