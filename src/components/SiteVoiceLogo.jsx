import React from 'react';

/**
 * SiteVoice AEC Custom Brand Logo
 * Architectural skyline + acoustic soundwave bars with warm construction amber accent.
 * Supports "dark" (for deep navy sidebar) and "light" (for white modals/headers) variants.
 */
export function SiteVoiceLogoIcon({ size = 28, variant = 'dark', className = '' }) {
  const isDark = variant === 'dark';
  const primaryColor = isDark ? '#F59E0B' : '#0F2547';
  const secondaryColor = isDark ? '#FFFFFF' : '#2563EB';
  const accentColor = isDark ? '#FBBF24' : '#D97706';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="SiteVoice AEC Logo"
      role="img"
    >
      {/* Left tower / sound bar */}
      <rect x="4" y="17" width="4" height="12" rx="1.5" fill={primaryColor} />
      {/* Mid-left building / sound bar */}
      <rect x="10" y="11" width="4.5" height="18" rx="1.5" fill={primaryColor} />
      {/* Center tallest architectural spire / voice peak */}
      <path
        d="M16.5 7.5C16.5 6.67157 17.1716 6 18 6H19.5C20.3284 6 21 6.67157 21 7.5V29H16.5V7.5Z"
        fill={accentColor}
      />
      {/* Right building with architectural bevel */}
      <path
        d="M23 13.5L27.5 11V29H23V13.5Z"
        fill={secondaryColor}
      />
      {/* Far right sound bar */}
      <rect x="29.5" y="18" width="3" height="11" rx="1.5" fill={secondaryColor} opacity="0.85" />
      {/* Ground datum line */}
      <path
        d="M3 30.5H33"
        stroke={isDark ? 'rgba(255,255,255,0.45)' : '#94A3B8'}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default SiteVoiceLogoIcon;
