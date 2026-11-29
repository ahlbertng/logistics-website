import { useFirebase } from '../contexts/FirebaseContext';

export function DhlLogo({ className = '' }: { className?: string }) {
  const { siteConfig } = useFirebase();
  const brandText = (siteConfig.companyName || 'DHL').trim();
  const primaryColor = siteConfig.primaryColor || '#D40511';
  const accentColor = siteConfig.accentColor || '#FFCC00';

  return (
    <span className={`inline-flex items-center select-none whitespace-nowrap shrink-0 ${className}`}>
      <span
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm"
        style={{ backgroundColor: accentColor }}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 18 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="shrink-0"
        >
          <path d="M2 2H17L15.5 5H0.5L2 2Z" fill={primaryColor} />
          <path d="M1 7H16L14.5 10H-0.5L1 7Z" fill={primaryColor} />
          <path d="M0 12H15L13.5 15H-1.5L0 12Z" fill={primaryColor} />
        </svg>
        <span
          className="font-display font-black italic text-lg tracking-tight leading-none uppercase"
          style={{ color: primaryColor }}
        >
          {brandText}
        </span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 18 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="shrink-0"
        >
          <path d="M2 2H17L15.5 5H0.5L2 2Z" fill={primaryColor} />
          <path d="M1 7H16L14.5 10H-0.5L1 7Z" fill={primaryColor} />
          <path d="M0 12H15L13.5 15H-1.5L0 12Z" fill={primaryColor} />
        </svg>
      </span>
    </span>
  );
}
