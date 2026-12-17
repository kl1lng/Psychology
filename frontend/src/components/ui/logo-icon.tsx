import React from 'react';

interface LogoIconProps {
  className?: string;
}

/** SENIMEN mark: two overlapping circles (SEN teal, MEN coral) with a yellow overlap. */
export const LogoIcon: React.FC<LogoIconProps> = ({ className = 'w-8 h-8' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="4 4 56 56"
    className={className}
    role="img"
    aria-label="SENIMEN"
  >
    <circle cx="24" cy="32" r="18" fill="var(--brand-sen)" opacity=".9" />
    <circle cx="40" cy="32" r="18" fill="var(--brand-men)" opacity=".85" />
    <path d="M32 17.2a18 18 0 0 1 0 29.6a18 18 0 0 1 0-29.6z" fill="var(--brand-im)" />
  </svg>
);

/** SENIMEN wordmark: SEN / I / MEN in the brand colours. */
export const BrandWordmark: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span className={`font-extrabold tracking-tight ${className}`} aria-label="SENIMEN">
    <span aria-hidden style={{ color: 'var(--brand-sen)' }}>SEN</span>
    <span aria-hidden style={{ color: 'var(--brand-im-text)' }}>I</span>
    <span aria-hidden style={{ color: 'var(--brand-men)' }}>MEN</span>
  </span>
);
