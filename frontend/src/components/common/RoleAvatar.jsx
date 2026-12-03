import adminAvatar from '../../assets/avatar-admin.png';
import ownerAvatar from '../../assets/avatar-owner.png';
import userAvatar from '../../assets/avatar-user.png';

const AVATAR_MAP = {
  ADMIN: { src: adminAvatar, alt: 'System Administrator Avatar', ring: 'ring-navy/25' },
  STORE_OWNER: { src: ownerAvatar, alt: 'Store Owner Avatar', ring: 'ring-amber-500/35' },
  USER: { src: userAvatar, alt: 'Customer User Avatar', ring: 'ring-primary/30' },
};

const SIZE_CLASSES = {
  xs: 'h-7 w-7',
  sm: 'h-9 w-9',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
  xl: 'h-14 w-14',
};

export default function RoleAvatar({ role = 'USER', size = 'md', className = '' }) {
  const meta = AVATAR_MAP[role] || AVATAR_MAP.USER;
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full bg-canvas ring-2 ${meta.ring} shadow-sm ${sizeClass} ${className}`}
    >
      <img src={meta.src} alt={meta.alt} className="h-full w-full object-cover" />
    </div>
  );
}
