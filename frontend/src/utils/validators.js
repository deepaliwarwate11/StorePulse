export const ALLOWED_ROLES = ['ADMIN', 'USER', 'STORE_OWNER'];

export function validateName(value, label = 'Full name') {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!trimmed) return `${label} is required.`;
  if (trimmed.length < 20 || trimmed.length > 60) {
    return `${label} must be between 20 and 60 characters.`;
  }
  return '';
}

export function validateEmail(value, label = 'Email address') {
  const trimmed = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (!trimmed) return `${label} is required.`;
  if (trimmed.length > 254) return `${label} must not exceed 254 characters.`;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) return `Please enter a valid ${label.toLowerCase()}.`;
  return '';
}

export function validateAddress(value, label = 'Address') {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!trimmed) return `${label} is required.`;
  if (trimmed.length > 400) return `${label} must not exceed 400 characters.`;
  return '';
}

export function validatePassword(value, label = 'Password') {
  if (typeof value !== 'string' || !value) return `${label} is required.`;
  if (value.length < 8 || value.length > 16) {
    return `${label} must be between 8 and 16 characters.`;
  }
  if (!/[A-Z]/.test(value)) {
    return `${label} must include at least one uppercase letter.`;
  }
  if (!/[^A-Za-z0-9]/.test(value)) {
    return `${label} must include at least one special character.`;
  }
  return '';
}

export function validateConfirmPassword(password, confirmPassword, label = 'Passwords') {
  if (!confirmPassword) return 'Please confirm your password.';
  if (password !== confirmPassword) return `${label} do not match.`;
  return '';
}

export function validateRole(value) {
  if (!ALLOWED_ROLES.includes(value)) {
    return 'Please select a valid user role.';
  }
  return '';
}

export function getDashboardPathByRole(role) {
  switch (role) {
    case 'ADMIN':
      return '/admin/dashboard';
    case 'USER':
      return '/user/stores';
    case 'STORE_OWNER':
      return '/owner/dashboard';
    default:
      return '/login';
  }
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatRating(averageRating) {
  if (averageRating === null || averageRating === undefined) {
    return 'Not rated yet';
  }
  return Number(averageRating).toFixed(2);
}
