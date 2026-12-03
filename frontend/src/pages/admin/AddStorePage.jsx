import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Input from '../../components/common/Input';
import Textarea from '../../components/common/Textarea';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { adminService } from '../../services/endpoints';
import { extractApiError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { validateAddress, validateEmail, validateName } from '../../utils/validators';

export default function AddStorePage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [owners, setOwners] = useState([]);
  const [loadingOwners, setLoadingOwners] = useState(true);
  const [form, setForm] = useState({
    name: '',
    email: '',
    address: '',
    ownerId: '',
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadOwners = useCallback(async () => {
    setLoadingOwners(true);
    try {
      const res = await adminService.getAvailableOwners();
      setOwners(res.data.owners || []);
    } catch (err) {
      setFormError(extractApiError(err, 'Unable to load available store owners.').message);
    } finally {
      setLoadingOwners(false);
    }
  }, []);

  useEffect(() => {
    loadOwners();
  }, [loadOwners]);

  const validate = () => {
    const nextErrors = {};
    const nameErr = validateName(form.name, 'Store name');
    const emailErr = validateEmail(form.email, 'Store email');
    const addressErr = validateAddress(form.address, 'Store address');

    if (nameErr) nextErrors.name = nameErr;
    if (emailErr) nextErrors.email = emailErr;
    if (addressErr) nextErrors.address = addressErr;
    if (!form.ownerId) nextErrors.ownerId = 'Please select an eligible store owner.';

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
      await adminService.createStore({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        address: form.address.trim(),
        ownerId: Number(form.ownerId),
      });
      showToast('Store registered successfully.', 'success');
      navigate('/admin/stores');
    } catch (err) {
      const parsed = extractApiError(err, 'Unable to register store.');
      setFormError(parsed.message);
      if (Object.keys(parsed.fieldErrors).length > 0) {
        setErrors((prev) => ({ ...prev, ...parsed.fieldErrors }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Add Store">
      <div className="mx-auto max-w-2xl">
        <div className="glass-light overflow-hidden rounded-xl">
          <div className="border-b border-border/80 bg-sand/60 px-6 py-4">
            <h2 className="text-base font-semibold text-navy">Register New Store</h2>
            <p className="mt-0.5 text-xs text-muted">
              Each store is assigned to one eligible Store Owner account that does not already
              manage a store.
            </p>
          </div>
          <div className="p-6">

          {loadingOwners ? (
            <LoadingSpinner label="Checking available store owners..." />
          ) : (
            <>
              {owners.length === 0 && (
                <div
                  className="mt-4 flex items-start gap-3 rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
                  role="status"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                  <div>
                    <p className="font-semibold">No eligible store owner is available</p>
                    <p className="mt-1 text-xs text-amber-800">
                      All existing Store Owner accounts are already assigned to a store. Create a
                      new Store Owner account first before registering a store.
                    </p>
                    <Link
                      to="/admin/users/new"
                      className="mt-2 inline-block text-xs font-semibold text-primary hover:underline"
                    >
                      Go to Add User &rarr;
                    </Link>
                  </div>
                </div>
              )}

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
                  label="Store Name"
                  placeholder="Enter store name (20–60 characters)"
                  hint={`${form.name.trim().length}/60 characters (minimum 20 required)`}
                  value={form.name}
                  onChange={handleChange('name')}
                  error={errors.name}
                  maxLength={60}
                  disabled={owners.length === 0}
                  required
                />

                <Input
                  name="email"
                  type="email"
                  label="Store Email"
                  placeholder="contact@store.example"
                  value={form.email}
                  onChange={handleChange('email')}
                  error={errors.email}
                  disabled={owners.length === 0}
                  required
                />

                <Textarea
                  name="address"
                  label="Store Address"
                  placeholder="Enter store street address"
                  hint={`${form.address.trim().length}/400 characters`}
                  value={form.address}
                  onChange={handleChange('address')}
                  error={errors.address}
                  maxLength={400}
                  rows={3}
                  disabled={owners.length === 0}
                  required
                />

                <Select
                  name="ownerId"
                  label="Assigned Store Owner"
                  value={form.ownerId}
                  onChange={handleChange('ownerId')}
                  error={errors.ownerId}
                  placeholder={
                    owners.length > 0 ? 'Select an available store owner' : 'No owners available'
                  }
                  disabled={owners.length === 0}
                  required
                  options={owners.map((o) => ({
                    value: String(o.id),
                    label: `${o.name} (${o.email})`,
                  }))}
                />

                <div className="flex items-center justify-end gap-3 pt-2">
                  <Button variant="secondary" onClick={() => navigate('/admin/stores')}>
                    Cancel
                  </Button>
                  <Button type="submit" loading={submitting} disabled={owners.length === 0}>
                    {submitting ? 'Registering Store...' : 'Register Store'}
                  </Button>
                </div>
              </form>
            </>
          )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
