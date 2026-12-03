import storePulseLogo from '../../assets/storepulse-logo.png';

export default function BrandLogo({ dark = false, size = 'md' }) {
  const boxSize = size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const titleSize = size === 'lg' ? 'text-xl' : 'text-base';

  return (
    <div className="flex items-center gap-3">
      <div
        className={`flex ${boxSize} shrink-0 items-center justify-center overflow-hidden rounded-xl shadow-sm ${
          dark ? 'ring-1 ring-white/25' : 'ring-1 ring-navy/20'
        }`}
      >
        <img
          src={storePulseLogo}
          alt="StorePulse Logo"
          className="h-full w-full object-cover"
        />
      </div>
      <div>
        <span
          className={`${titleSize} block font-extrabold tracking-tight ${
            dark ? 'text-white' : 'text-navy'
          }`}
        >
          StorePulse
        </span>
        <p
          className={`text-[11px] font-semibold tracking-wide ${
            dark ? 'text-amber-200/90' : 'text-primary'
          }`}
        >
          Rate. Discover. Improve.
        </p>
      </div>
    </div>
  );
}
