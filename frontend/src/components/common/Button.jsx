export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) {
  const variants = {
    primary:
      'bg-primary text-white border border-primary shadow-sm hover:-translate-y-px hover:bg-primary-hover hover:border-primary-hover hover:shadow-md hover:shadow-primary/20 active:translate-y-0',
    secondary:
      'bg-surface text-ink border border-border shadow-sm hover:-translate-y-px hover:bg-sand/80 hover:border-primary/35 hover:text-navy hover:shadow active:translate-y-0',
    navy: 'bg-navy text-white border border-navy shadow-sm hover:-translate-y-px hover:bg-wine hover:shadow-md active:translate-y-0',
    danger:
      'bg-danger text-white border border-danger shadow-sm hover:-translate-y-px hover:bg-red-800 hover:shadow-md active:translate-y-0',
    ghost:
      'bg-transparent text-muted border border-transparent hover:text-navy hover:bg-sand/70',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-sm',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-all duration-200 ease-out disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}
