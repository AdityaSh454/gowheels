// GoWheels logo (Brand v2 · Hub pin)
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-label="GoWheels">
      <defs>
        <linearGradient id="gwlogo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3B6BFF" />
          <stop offset="1" stopColor="#1E3FB8" />
        </linearGradient>
      </defs>
      <rect width="120" height="120" rx="30" fill="url(#gwlogo)" />
      <path d="M60 22c-17.7 0-32 14.1-32 31.6C28 77 60 98 60 98s32-21 32-44.4C92 36.1 77.7 22 60 22z" fill="#fff" />
      <circle cx="60" cy="54" r="17" fill="none" stroke="#FFB020" strokeWidth="5" />
      <circle cx="60" cy="54" r="5" fill="#FFB020" />
      <path d="M60 37v8M60 63v8M43 54h8M69 54h8" stroke="#FFB020" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
export function Wordmark({ size = 18 }: { size?: number }) {
  return <span style={{ fontWeight: 700, fontSize: size, letterSpacing: -size * 0.03, color: 'var(--text)' }}><span style={{ color: 'var(--accent)' }}>Go</span>Wheels</span>;
}
