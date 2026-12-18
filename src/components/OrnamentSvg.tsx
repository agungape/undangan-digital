import React from 'react';

export const WaxSealRoseSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 100 100" fill="none" className={className} aria-hidden="true">
    <path
      d="M50 6 C64 5, 76 11, 84 20 C93 29, 96 42, 94 55 C93 69, 86 81, 75 88 C63 95, 48 96, 35 92 C21 88, 11 77, 7 63 C4 48, 8 32, 17 21 C26 10, 38 7, 50 6 Z"
      stroke="rgba(255,255,255,0.34)"
      strokeWidth="1.4"
    />
    <circle cx="50" cy="50" r="34" stroke="rgba(255,255,255,0.26)" strokeWidth="1.2" />
    <path
      d="M50 48 L50 75 M50 65 C43 63, 39 58, 41 54 C45 55, 48 59, 50 65 Z M50 60 C57 58, 61 53, 59 49 C55 50, 52 54, 50 60 Z"
      stroke="rgba(255,255,255,0.74)"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M50 25 C58 25, 65 31, 63 39 C63 45, 56 50, 50 50 C44 50, 37 45, 37 39 C35 31, 42 25, 50 25 Z"
      fill="rgba(255,255,255,0.2)"
      stroke="rgba(255,255,255,0.78)"
      strokeWidth="1.4"
    />
    <path
      d="M46 35 C49 32, 54 34, 53 38 C52 42, 47 42, 45 39 C44 37, 45 36, 46 35 Z"
      stroke="rgba(255,255,255,0.86)"
      strokeWidth="1.3"
    />
  </svg>
);
