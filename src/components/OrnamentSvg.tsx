import React from 'react';

export const WaxSealRoseSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 100 100" fill="none" className={className} aria-hidden="true">
    {/* Irregular sculpted outer wax rim */}
    <path
      d="M50 5 C65 4, 78 10, 86 20 C94 30, 97 44, 95 57 C93 71, 86 83, 74 90 C62 96, 47 97, 34 92 C20 87, 10 76, 6 62 C3 47, 7 31, 16 20 C26 9, 37 6, 50 5 Z"
      stroke="rgba(255,244,214,0.44)"
      strokeWidth="1.5"
    />
    {/* Embossed inner brass/gold seal ring */}
    <circle cx="50" cy="50" r="35" stroke="rgba(255,244,214,0.38)" strokeWidth="1.3" />
    <circle
      cx="50"
      cy="50"
      r="31"
      stroke="rgba(255,244,214,0.22)"
      strokeDasharray="2.5 3.5"
      strokeWidth="1"
    />
    {/* Botanical stem & sculpted rose crest */}
    <path
      d="M50 48 L50 74 M50 64 C43 62, 39 57, 41 53 C45 54, 48 58, 50 64 Z M50 59 C57 57, 61 52, 59 48 C55 49, 52 53, 50 59 Z"
      stroke="rgba(255,248,230,0.82)"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M50 24 C58 24, 65 30, 63 38 C63 44, 56 49, 50 49 C44 49, 37 44, 37 38 C35 30, 42 24, 50 24 Z"
      fill="rgba(255,248,230,0.2)"
      stroke="rgba(255,248,230,0.86)"
      strokeWidth="1.4"
    />
    <path
      d="M46 34 C49 31, 54 33, 53 37 C52 41, 47 41, 45 38 C44 36, 45 35, 46 34 Z"
      stroke="rgba(255,248,230,0.92)"
      strokeWidth="1.3"
    />
  </svg>
);

export const EnvelopeCornerFiligree: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path
      d="M4 60 V14 C4 8.5, 8.5 4, 14 4 H60"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeOpacity="0.65"
    />
    <path
      d="M11 52 V19 C11 14.5, 14.5 11, 19 11 H52"
      stroke="currentColor"
      strokeWidth="0.9"
      strokeOpacity="0.4"
    />
    <path
      d="M11 26 C18 26, 22 21, 22 14 C22 21, 27 25, 34 25 C26 26, 21 31, 21 38 C20 31, 16 27, 11 26 Z"
      fill="currentColor"
      fillOpacity="0.32"
    />
    <circle cx="11" cy="11" r="2.1" fill="currentColor" fillOpacity="0.72" />
  </svg>
);

export const EnvelopeCrownDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 180 20" fill="none" className={className} aria-hidden="true">
    <line x1="6" y1="10" x2="72" y2="10" stroke="currentColor" strokeOpacity="0.38" strokeWidth="1" />
    <line x1="108" y1="10" x2="174" y2="10" stroke="currentColor" strokeOpacity="0.38" strokeWidth="1" />
    <path
      d="M90 2 L95 10 L90 18 L85 10 Z"
      fill="currentColor"
      fillOpacity="0.7"
    />
    <circle cx="77" cy="10" r="1.6" fill="currentColor" fillOpacity="0.55" />
    <circle cx="103" cy="10" r="1.6" fill="currentColor" fillOpacity="0.55" />
  </svg>
);
