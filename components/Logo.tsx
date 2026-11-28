export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="rgb(var(--c-primary))" />
      <g stroke="rgb(var(--c-primary-fg))" strokeWidth="1.6" strokeLinecap="round" fill="none">
        <circle cx="16" cy="16" r="8.2" opacity=".55" />
        <path d="M16 6.5v19M6.5 16h19" opacity=".35" />
      </g>
      <path d="M16 8.2l3 7.8-3 7.8-3-7.8z" fill="rgb(var(--c-primary-fg))" />
      <circle cx="16" cy="16" r="1.5" fill="rgb(var(--c-accent))" />
    </svg>
  );
}

export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      <span className="font-display text-xl font-semibold tracking-tight text-ink">PolarOps</span>
    </span>
  );
}
