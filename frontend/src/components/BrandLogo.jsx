import { Link } from 'react-router-dom';

export default function BrandLogo({ to = '/', size = 26, animated = false }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-gutter-sm rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="24" height="24" rx="4" stroke="#2C303D" strokeWidth="1.5" />
        <path
          d="M8 20L14 7L20 20L14 16.5L8 20Z"
          stroke="#397BFF"
          strokeWidth="1.75"
          strokeLinejoin="round"
          className={animated ? 'icon-compass-pulse' : undefined}
        />
        <circle cx="14" cy="7" r="1.5" fill="#75B7FF" />
      </svg>
      <span className="font-headline text-label-lg tracking-wider text-on-surface">CAREERPILOT</span>
    </Link>
  );
}
