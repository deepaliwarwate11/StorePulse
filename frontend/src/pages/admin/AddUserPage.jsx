import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Input from '../../components/common/Input';
import Textarea from '../../components/common/Textarea';
import Select from '../../components/common/Select';
import PasswordInput from '../../components/common/PasswordInput';
import Button from '../../components/common/Button';
import { adminService } from '../../services/endpoints';
import { extractApiError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  validateAddress,
  validateEmail,
  validateName,
  validatePassword,
  validateRole,
} from '../../utils/validators';

export default function AddUserPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    address: '',
    role: 'USER',
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    const nameErr = validateName(form.name, 'Full name');
    const emailErr = validateEmail(form.email, 'Email address');
    const passErr = validatePassword(form.password, 'Password');
    const addressErr = validateAddress(form.address, 'Address');
    const roleErr = validateRole(form.role);

    if (nameErr) nextErrors.name = nameErr;
    if (emailErr) nextErrors.email = emailErr;
    if (passErr) nextErrors.password = passErr;
    if (addressErr) nextErrors.address = addressErr;
    if (roleErr) nextErrors.role = roleErr;

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await adminService.createUser({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        address: form.address.trim(),
        role: form.role,
      });
      showToast('User account created successfully.', 'success');
      navigate('/admin/users');
    } catch (err) {
      const parsed = extractApiError(err, 'Unable to create user.');
      setFormError(parsed.message);
      if (Object.keys(parsed.fieldErrors).length > 0) {
        setErrors((prev) => ({ ...prev, ...parsed.fieldErrors }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Add User">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-lg border border-border bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-navy">Create New User Account</h2>
          <p className="mt-1 text-sm text-muted">
            Administrators can provision Normal User, Store Owner, or Administrator accounts.
          </p>

          {formError && (
            <div
              className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-danger"
              role="alert"
            >
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <Input
              name="name"
              label="Full Name"
              placeholder="Enter full name (20-60 characters)"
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
              placeholder="user@storepulse.example"
              value={form.email}
              onChange={handleChange('email')}
              error={errors.email}
              required
            />

            <PasswordInput
              name="password"
              label="Password"
              placeholder="Enter initial password"
              hint="8-16 characters, including at least 1 uppercase letter and 1 special character."
              value={form.password}
              onChange={handleChange('password')}
              error={errors.password}
              required
            />

            <Textarea
              name="address"
              label="Address"
              placeholder="Enter full street address"
              hint={`${form.address.trim().length}/400 characters`}
              value={form.address}
              onChange={handleChange('address')}
              error={errors.address}
              maxLength={400}
              rows={3}
              required
            />

            <Select
              name="role"
              label="Account Role"
              value={form.role}
              onChange={handleChange('role')}
              error={errors.role}
              required
              options={[
                { value: 'USER', label: 'Normal User (USER)' },
                { value: 'STORE_OWNER', label: 'Store Owner (STORE_OWNER)' },
                { value: 'ADMIN', label: 'System Administrator (ADMIN)' },
              ]}
            />

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={() => navigate('/admin/users')}>
                Cancel
              </Button>
              <Button type="submit" loading={submitting}>
                {submitting ? 'Creating User...' : 'Create User'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
