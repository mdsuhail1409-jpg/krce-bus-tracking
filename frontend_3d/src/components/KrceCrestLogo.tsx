import React from 'react'

export function KrceCrestLogo({ className = 'w-11 h-11' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="KRCE Emblem"
    >
      <defs>
        <linearGradient id="krceGold" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBF0D9" />
          <stop offset="50%" stopColor="#E5C287" />
          <stop offset="100%" stopColor="#A67C3B" />
        </linearGradient>
      </defs>
      {/* Pediment & Spire */}
      <path d="M32 6L34.5 11H29.5L32 6Z" fill="url(#krceGold)" />
      <path d="M16 20L32 11L48 20H16Z" stroke="url(#krceGold)" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M21 20L32 14L43 20" stroke="url(#krceGold)" strokeWidth="1.4" opacity="0.7" />
      {/* Architectural Columns */}
      <rect x="19" y="23" width="3.2" height="19" rx="1" fill="url(#krceGold)" />
      <rect x="25.8" y="23" width="3.2" height="19" rx="1" fill="url(#krceGold)" />
      <rect x="35" y="23" width="3.2" height="19" rx="1" fill="url(#krceGold)" />
      <rect x="41.8" y="23" width="3.2" height="19" rx="1" fill="url(#krceGold)" />
      {/* Center Arch */}
      <path d="M30.5 42V30C30.5 29.17 31.17 28.5 32 28.5C32.83 28.5 33.5 29.17 33.5 30V42" stroke="url(#krceGold)" strokeWidth="1.6" />
      {/* Steps & Laurel Base */}
      <rect x="14" y="42.5" width="36" height="2.6" rx="1.2" fill="url(#krceGold)" />
      <path d="M11 49C18 54 26 56 32 56C38 56 46 54 53 49" stroke="url(#krceGold)" strokeWidth="2" strokeLinecap="round" />
      <path d="M14 34C10.5 39 11 45.5 16 49.5" stroke="url(#krceGold)" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
      <path d="M50 34C53.5 39 53 45.5 48 49.5" stroke="url(#krceGold)" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
    </svg>
  )
}
