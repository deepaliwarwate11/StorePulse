import { useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import PasswordInput from '../../components/common/PasswordInput';
import PasswordRequirements from '../../components/forms/PasswordRequirements';
import Button from '../../components/common/Button';
import { authService } from '../../services/endpoints';
import { extractApiError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { validateConfirmPassword, validatePassword } from '../../utils/validators';

export default function ChangePasswordPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!form.currentPassword) {
      nextErrors.currentPassword = 'Current password is required.';
    }
    const newPassErr = validatePassword(form.newPassword, 'New password');
    if (newPassErr) nextErrors.newPassword = newPassErr;

    const confirmErr = validateConfirmPassword(
      form.newPassword,
      form.confirmNewPassword,
      'New passwords'
    );
    if (confirmErr) nextErrors.confirmNewPassword = confirmErr;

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
      await authService.changePassword(form);
      setForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      setErrors({});
      showToast(
        'Password updated successfully. Previous sessions have been invalidated.',
        'success'
      );
    } catch (err) {
      const parsed = extractApiError(err, 'Unable to update password.');
      setFormError(parsed.message);
      if (Object.keys(parsed.fieldErrors).length > 0) {
        setErrors((prev) => ({ ...prev, ...parsed.fieldErrors }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Change Password">
      <div className="mx-auto max-w-lg">
        <div className="glass-light overflow-hidden rounded-xl">
          <div className="border-b border-border/80 bg-sand/60 px-6 py-4">
            <h2 className="text-base font-semibold text-navy">Update Account Password</h2>
            <p className="mt-0.5 text-xs text-muted">
              Changing your password automatically invalidates all previously issued session tokens.
            </p>
          </div>

          <div className="p-6">
            {formError && (
              <div
                className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-danger"
                role="alert"
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <PasswordInput
                name="currentPassword"
                label="Current Password"
                placeholder="Enter your current password"
                value={form.currentPassword}
                onChange={handleChange('currentPassword')}
                error={errors.currentPassword}
                autoComplete="current-password"
                required
              />

              <div>
                <PasswordInput
                  name="newPassword"
                  label="New Password"
                  placeholder="Enter your new password"
                  value={form.newPassword}
                  onChange={handleChange('newPassword')}
                  error={errors.newPassword}
                  autoComplete="new-password"
                  required
                />
                <PasswordRequirements password={form.newPassword} />
              </div>

              <PasswordInput
                name="confirmNewPassword"
                label="Confirm New Password"
                placeholder="Re-enter your new password"
                value={form.confirmNewPassword}
                onChange={handleChange('confirmNewPassword')}
                error={errors.confirmNewPassword}
                autoComplete="new-password"
                required
              />

              <div className="pt-2">
                <Button type="submit" loading={submitting}>
                  {submitting ? 'Updating Password...' : 'Update Password'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
