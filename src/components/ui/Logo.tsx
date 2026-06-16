/** The Time Toolkit brand mark — a focus-timer clock with two-tone hands. */
export function Logo({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" fill="#0f1117" />
      <rect
        x="0.75"
        y="0.75"
        width="30.5"
        height="30.5"
        rx="7.25"
        fill="none"
        stroke="#1f2433"
        strokeWidth="1.5"
      />
      <circle cx="16" cy="16" r="8.5" fill="none" stroke="#6366f1" strokeWidth="2.25" />
      <line x1="16" y1="8.5" x2="16" y2="10.1" stroke="#6366f1" strokeWidth="2.25" strokeLinecap="round" />
      <path d="M16 16 V11.2" stroke="#a5b4fc" strokeWidth="2.25" strokeLinecap="round" />
      <path d="M16 16 L19.6 17.6" stroke="#6366f1" strokeWidth="2.25" strokeLinecap="round" />
      <circle cx="16" cy="16" r="1.5" fill="#a5b4fc" />
    </svg>
  );
}
