import { Check, Circle } from 'lucide-react';

export default function PasswordRequirements({ password = '' }) {
  const checks = [
    {
      label: '8 to 16 characters',
      passed: password.length >= 8 && password.length <= 16,
    },
    {
      label: 'At least one uppercase letter (A–Z)',
      passed: /[A-Z]/.test(password),
    },
    {
      label: 'At least one special character (!@#$...)',
      passed: /[^A-Za-z0-9]/.test(password),
    },
  ];

  return (
    <ul className="mt-2 space-y-1 rounded-md border border-border/80 bg-sand/60 px-3 py-2 text-xs">
      {checks.map((item) => (
        <li
          key={item.label}
          className={`flex items-center gap-2 transition-colors ${
            item.passed ? 'font-medium text-success' : 'text-muted'
          }`}
        >
          {item.passed ? (
            <Check className="h-3.5 w-3.5 shrink-0 text-success" />
          ) : (
            <Circle className="h-3 w-3 shrink-0 text-slate-300" />
          )}
          <span>{item.label}</span>
        </li>
      ))}
    </ul>
  );
}
