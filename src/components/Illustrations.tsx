import React from 'react';

/**
 * Rising Bar + Line Graph Brand Logo for SaDa KRS (Matcha Green + Obsidian Charcoal + White)
 */
export const BrandLogo: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <rect width="64" height="64" rx="18" fill="#181B18" />
    {/* Rising bars */}
    <rect x="14" y="38" width="8" height="14" rx="3" fill="#6F8C3A" />
    <rect x="28" y="29" width="8" height="23" rx="3" fill="#A2CA56" />
    <rect x="42" y="20" width="8" height="32" rx="3" fill="#FFFFFF" />
    {/* Connected rising trend / graph line with nodes */}
    <path
      d="M16 31L30 21L46 13"
      stroke="#A2CA56"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="16" cy="31" r="3.2" fill="#FFFFFF" />
    <circle cx="30" cy="21" r="3.2" fill="#FFFFFF" />
    <circle cx="46" cy="13" r="3.6" fill="#A2CA56" stroke="#FFFFFF" strokeWidth="2" />
  </svg>
);

/**
 * Minimalist Rising Graph Illustration in Matcha Green, Obsidian Charcoal & Soft Mint-Cream
 */
export const FlatGraphIllustration: React.FC<{ className?: string }> = ({
  className = 'w-20 h-16',
}) => (
  <svg viewBox="0 0 120 96" fill="none" className={className} aria-hidden="true">
    <rect x="8" y="10" width="104" height="76" rx="18" fill="#F4F9EB" stroke="#D8E8BC" strokeWidth="2" />
    <line x1="22" y1="68" x2="98" y2="68" stroke="#CFE3AD" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="22" y1="50" x2="98" y2="50" stroke="#DCEBC2" strokeWidth="1.5" strokeDasharray="3 4" />
    {/* Rising bars */}
    <rect x="26" y="48" width="11" height="20" rx="4" fill="#DCECC0" />
    <rect x="44" y="38" width="11" height="30" rx="4" fill="#A2CA56" />
    <rect x="62" y="30" width="11" height="38" rx="4" fill="#7CA82B" />
    <rect x="80" y="22" width="11" height="46" rx="4" fill="#181B18" />
    {/* Rising trend line */}
    <path
      d="M31 42L49 32L67 24L85 16"
      stroke="#181B18"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="31" cy="42" r="3" fill="#FFFFFF" stroke="#181B18" strokeWidth="2" />
    <circle cx="49" cy="32" r="3" fill="#FFFFFF" stroke="#181B18" strokeWidth="2" />
    <circle cx="67" cy="24" r="3" fill="#FFFFFF" stroke="#181B18" strokeWidth="2" />
    <circle cx="85" cy="16" r="3.5" fill="#A2CA56" stroke="#181B18" strokeWidth="2" />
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
