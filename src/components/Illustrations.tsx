import React from 'react';

/**
 * Geometric Flat Brand Logo inspired directly by the TODU flat geometric semi-circle aesthetic
 * (pure flat fills — zero gradient ID collisions across desktop & mobile!)
 */
export const BrandLogo: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <rect width="64" height="64" rx="20" fill="#181B18" />
    {/* Top-right dark/white check semicircle */}
    <path d="M18 22C18 14.268 24.268 8 32 8C39.732 8 46 14.268 46 22H18Z" fill="#A2CA56" />
    {/* Middle inverted lime semi-circle */}
    <path d="M16 26H48C48 34.8366 40.8366 42 32 42C23.1634 42 16 34.8366 16 26Z" fill="#FFFFFF" />
    {/* Check mark inside */}
    <path
      d="M27.5 32.5L30.8 35.8L37 29.5"
      stroke="#181B18"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Bottom accent pill */}
    <rect x="22" y="47" width="20" height="7" rx="3.5" fill="#A2CA56" />
  </svg>
);

/**
 * Geometric Flat Illustration for Dashboard Hero / Empty States (TODU style)
 */
export const FlatGeoIllustration: React.FC<{ className?: string }> = ({
  className = 'w-32 h-32',
}) => (
  <svg viewBox="0 0 180 160" fill="none" className={className} aria-hidden="true">
    {/* Top tilted charcoal half-circle with smiling check */}
    <g transform="translate(88 18) rotate(12)">
      <path d="M0 0H62C62 17.12 48.12 31 31 31C13.88 31 0 17.12 0 0Z" fill="#181B18" />
      <path
        d="M24 11L30.5 18L39 9.5"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="7" r="1.8" fill="#A2CA56" />
      <circle cx="38" cy="7" r="1.8" fill="#A2CA56" />
    </g>

    {/* Middle left matcha green bowl */}
    <g transform="translate(22 62) rotate(-10)">
      <path d="M0 0H76C76 21 59 38 38 38C17 38 0 21 0 0Z" fill="#A2CA56" />
    </g>

    {/* Middle right charcoal wedge */}
    <path d="M98 66C116 66 130 80 130 98H98V66Z" fill="#181B18" />

    {/* Bottom matcha arch with white flag */}
    <path d="M36 140C36 115.7 55.7 96 80 96C104.3 96 124 115.7 124 140H36Z" fill="#A2CA56" />
    <path
      d="M74 134V109L95 117L74 125"
      stroke="#FFFFFF"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Floating accent dots */}
    <circle cx="48" cy="36" r="5" fill="#DCECC0" />
    <circle cx="146" cy="118" r="6" fill="#F5C242" />
    <circle cx="152" cy="54" r="4" fill="#F56D3D" />
  </svg>
);

export const EmptyScheduleIllustration: React.FC<{ className?: string }> = ({
  className = 'w-28 h-24',
}) => (
  <svg viewBox="0 0 140 120" fill="none" className={className} aria-hidden="true">
    <rect x="20" y="20" width="100" height="80" rx="22" fill="#F4F9EB" stroke="#D8E8BC" strokeWidth="2.5" />
    <rect x="34" y="36" width="44" height="10" rx="5" fill="#181B18" />
    <rect x="34" y="56" width="72" height="10" rx="5" fill="#A2CA56" />
    <rect x="34" y="74" width="52" height="10" rx="5" fill="#DCECC0" />
    <circle cx="104" cy="34" r="11" fill="#181B18" />
    <path d="M100 34H108M104 30V38" stroke="#A2CA56" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);
