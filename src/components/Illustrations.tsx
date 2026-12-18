import React, { useId } from 'react';

export const BrandLogo: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => {
  const gradId = useId();
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9B82FF" />
          <stop offset="52%" stopColor="#F37BB6" />
          <stop offset="100%" stopColor="#FDBA74" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill={`url(#${gradId})`} />
      <circle cx="21" cy="24" r="5" fill="#FFFFFF" />
      <circle cx="44" cy="20" r="5" fill="#FFFFFF" fillOpacity="0.95" />
      <circle cx="33.5" cy="43" r="6" fill="#FFFFFF" />
      <path
        d="M25.5 26.8L30.5 38.2M40.2 24L36.2 37.5M26.5 23.2L38.8 20.8"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const HeroStudyIllustration: React.FC<{ className?: string }> = ({
  className = 'w-44 h-36',
}) => (
  <svg viewBox="0 0 220 175" fill="none" className={className} aria-hidden="true">
    {/* Soft floating blobs */}
    <ellipse cx="115" cy="148" rx="84" ry="14" fill="#D9CCFF" fillOpacity="0.45" />
    <circle cx="176" cy="36" r="24" fill="#FFE0EE" fillOpacity="0.85" />
    <circle cx="38" cy="42" r="18" fill="#D2F8E8" fillOpacity="0.9" />

    {/* Main pastel card (dashboard/notebook) */}
    <rect
      x="42"
      y="34"
      width="134"
      height="98"
      rx="20"
      fill="#FFFFFF"
      stroke="#E6DDFC"
      strokeWidth="2.5"
    />
    {/* Header bar */}
    <rect x="56" y="48" width="44" height="8" rx="4" fill="#A992FF" />
    <circle cx="156" cy="52" r="5" fill="#F9A8D4" />
    <circle cx="141" cy="52" r="5" fill="#6EE7B7" />

    {/* Pastel bar chart inside card */}
    <rect x="60" y="96" width="14" height="22" rx="6" fill="#D7CBFF" />
    <rect x="81" y="82" width="14" height="36" rx="6" fill="#F9B5D6" />
    <rect x="102" y="70" width="14" height="48" rx="6" fill="#7C5CFA" />
    <rect x="123" y="86" width="14" height="32" rx="6" fill="#5EEAD4" />
    <rect x="144" y="76" width="14" height="42" rx="6" fill="#FDBA74" />

    {/* Floating mini graph badge */}
    <g className="animate-float-slow">
      <rect
        x="148"
        y="84"
        width="56"
        height="52"
        rx="16"
        fill="#FFF5EB"
        stroke="#FFD5B0"
        strokeWidth="2"
      />
      <circle cx="164" cy="116" r="4.5" fill="#F2873D" />
      <circle cx="177" cy="100" r="4.5" fill="#7C5CFA" />
      <circle cx="190" cy="110" r="4.5" fill="#25B383" />
      <path
        d="M167 113L174 103M180 102L187 108"
        stroke="#B39DFF"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </g>

    {/* Floating check pill */}
    <rect
      x="18"
      y="94"
      width="58"
      height="30"
      rx="15"
      fill="#ECFDF6"
      stroke="#AEEBD1"
      strokeWidth="2"
    />
    <circle cx="33" cy="109" r="7" fill="#25B383" />
    <path
      d="M30 109.2L32.2 111.4L36.5 106.8"
      stroke="#FFFFFF"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect x="45" y="106" width="22" height="6" rx="3" fill="#6EE7B7" />

    {/* Sparkles */}
    <path
      d="M116 14L118.5 21.5L126 24L118.5 26.5L116 34L113.5 26.5L106 24L113.5 21.5L116 14Z"
      fill="#FDBA74"
    />
    <circle cx="192" cy="64" r="3.5" fill="#A78BFA" />
    <circle cx="28" cy="74" r="3" fill="#F472B6" />
  </svg>
);

export const EmptyStateIllustration: React.FC<{ className?: string }> = ({
  className = 'w-28 h-24',
}) => (
  <svg viewBox="0 0 140 120" fill="none" className={className} aria-hidden="true">
    <ellipse cx="70" cy="104" rx="48" ry="8" fill="#EAE3FF" fillOpacity="0.65" />
    <rect
      x="30"
      y="22"
      width="80"
      height="72"
      rx="18"
      fill="#FFFFFF"
      stroke="#E0D5FF"
      strokeWidth="2.5"
    />
    <rect x="44" y="38" width="38" height="8" rx="4" fill="#D7CBFF" />
    <rect x="44" y="54" width="52" height="6" rx="3" fill="#FFE0EE" />
    <rect x="44" y="68" width="44" height="6" rx="3" fill="#D2F8E8" />
    <circle cx="104" cy="28" r="12" fill="#FFF0E0" stroke="#FFD5B0" strokeWidth="2" />
    <path
      d="M104 23V33M99 28H109"
      stroke="#F2873D"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
  </svg>
);
