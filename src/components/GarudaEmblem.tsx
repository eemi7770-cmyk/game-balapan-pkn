import React from 'react';

export const MerahPutihFlag: React.FC<{ className?: string }> = ({ className = 'w-12 h-8' }) => (
  <svg viewBox="0 0 96 64" className={className} aria-label="Bendera Merah Putih" role="img">
    <rect x="2" y="2" width="92" height="60" rx="6" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4" />
    <path d="M4 6C4 4.895 4.895 4 6 4H90C91.105 4 92 4.895 92 6V32H4V6Z" fill="#DC2626" />
    <line x1="2" y1="32" x2="94" y2="32" stroke="#1E293B" strokeWidth="1.5" strokeOpacity="0.2" />
  </svg>
);

export const GarudaEmblem: React.FC<{ className?: string }> = ({ className = 'w-24 h-24' }) => (
  <svg viewBox="0 0 120 120" className={className} aria-label="Lambang Garuda Pancasila" role="img">
    <circle cx="60" cy="60" r="56" fill="#FEF3C7" stroke="#1E293B" strokeWidth="3.5" />
    {/* Stylized Golden Wings */}
    <path
      d="M60 22 C44 26, 20 34, 14 54 C24 52, 34 52, 40 58 C24 60, 16 68, 18 76 C28 74, 38 72, 44 74 C34 80, 28 88, 32 94 C42 88, 50 84, 60 84 C70 84, 78 88, 88 94 C92 88, 86 80, 76 74 C82 72, 92 74, 102 76 C104 68, 96 60, 80 58 C86 52, 96 52, 106 54 C100 34, 76 26, 60 22 Z"
      fill="#F59E0B"
      stroke="#1E293B"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    {/* Eagle Head */}
    <path
      d="M54 24 C54 15, 66 14, 70 21 C73 21, 75 24, 72 27 L67 28 L66 36 L54 36 Z"
      fill="#FBBF24"
      stroke="#1E293B"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    <circle cx="64" cy="22" r="1.8" fill="#1E293B" />
    {/* Pancasila Shield */}
    <path
      d="M44 38 H76 V62 C76 74, 60 84, 60 84 C60 84, 44 74, 44 62 Z"
      fill="#FFFFFF"
      stroke="#1E293B"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    {/* Quadrant Colors */}
    <path d="M45.5 39.5 H60 V58 H45.5 Z" fill="#DC2626" />
    <path d="M60 39.5 H74.5 V58 H60 Z" fill="#FFFFFF" />
    <path d="M45.5 58 H60 V81 C52 75, 45.5 67, 45.5 62 Z" fill="#FFFFFF" />
    <path d="M60 58 H74.5 V62 C74.5 67, 68 75, 60 81 Z" fill="#DC2626" />
    {/* Center Black Diamond with Gold Star */}
    <polygon points="60,46 69,58 60,70 51,58" fill="#1E293B" />
    <polygon
      points="60,51 62,56 67,56 63,59 64.5,64 60,61 55.5,64 57,59 53,56 58,56"
      fill="#FACC15"
    />
    {/* Bhinneka Tunggal Ika Ribbon */}
    <path
      d="M32 95 Q60 105 88 95 L85 103 Q60 112 35 103 Z"
      fill="#FFFFFF"
      stroke="#1E293B"
      strokeWidth="2.5"
    />
    <text x="60" y="102" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#1E293B">
      BHINNEKA TUNGGAL IKA
    </text>
  </svg>
);

export const SilaIcon: React.FC<{ sila: 1 | 2 | 3 | 4 | 5; className?: string }> = ({
  sila,
  className = 'w-12 h-12',
}) => {
  if (sila === 1) {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-label="Lambang Bintang Sila 1" role="img">
        <rect x="4" y="4" width="56" height="56" rx="14" fill="#1E293B" stroke="#0F172A" strokeWidth="3" />
        <polygon
          points="32,12 37.5,24.5 51,26 41,35.5 43.5,49 32,42.5 20.5,49 23,35.5 13,26 26.5,24.5"
          fill="#FACC15"
          stroke="#FEF08A"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (sila === 2) {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-label="Lambang Rantai Emas Sila 2" role="img">
        <rect x="4" y="4" width="56" height="56" rx="14" fill="#DC2626" stroke="#1E293B" strokeWidth="3" />
        <circle cx="24" cy="24" r="7" fill="none" stroke="#FACC15" strokeWidth="4.5" />
        <rect x="33" y="17" width="14" height="14" rx="3" fill="none" stroke="#FACC15" strokeWidth="4.5" />
        <circle cx="40" cy="40" r="7" fill="none" stroke="#FACC15" strokeWidth="4.5" />
        <rect x="17" y="33" width="14" height="14" rx="3" fill="none" stroke="#FACC15" strokeWidth="4.5" />
      </svg>
    );
  }
  if (sila === 3) {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-label="Lambang Pohon Beringin Sila 3" role="img">
        <rect x="4" y="4" width="56" height="56" rx="14" fill="#F8FAFC" stroke="#1E293B" strokeWidth="3" />
        <path d="M28 36 H36 V50 H28 Z" fill="#92400E" stroke="#1E293B" strokeWidth="2" />
        <path d="M24 34 L24 47 M40 34 L40 47" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
        <path
          d="M15 32 C12 22, 22 13, 32 14 C42 13, 52 22, 49 32 C50 37, 42 39, 32 38 C22 39, 14 37, 15 32 Z"
          fill="#16A34A"
          stroke="#1E293B"
          strokeWidth="2.5"
        />
      </svg>
    );
  }
  if (sila === 4) {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-label="Lambang Kepala Banteng Sila 4" role="img">
        <rect x="4" y="4" width="56" height="56" rx="14" fill="#DC2626" stroke="#1E293B" strokeWidth="3" />
        {/* Horns */}
        <path
          d="M18 28 C12 20, 15 14, 21 17 C23 19, 24 23, 26 25"
          fill="#F8FAFC"
          stroke="#1E293B"
          strokeWidth="2.5"
        />
        <path
          d="M46 28 C52 20, 49 14, 43 17 C41 19, 40 23, 38 25"
          fill="#F8FAFC"
          stroke="#1E293B"
          strokeWidth="2.5"
        />
        {/* Head */}
        <path
          d="M22 25 H42 L45 38 L37 49 H27 L19 38 Z"
          fill="#1E293B"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="27" cy="33" r="2" fill="#FFFFFF" />
        <circle cx="37" cy="33" r="2" fill="#FFFFFF" />
        <circle cx="32" cy="43" r="3" fill="#FACC15" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className={className} aria-label="Lambang Padi dan Kapas Sila 5" role="img">
      <rect x="4" y="4" width="56" height="56" rx="14" fill="#F8FAFC" stroke="#1E293B" strokeWidth="3" />
      {/* Padi (left) */}
      <path d="M26 48 Q18 32 24 16" fill="none" stroke="#D97706" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="20" cy="24" r="3.5" fill="#FACC15" stroke="#1E293B" strokeWidth="1.5" />
      <circle cx="25" cy="30" r="3.5" fill="#FACC15" stroke="#1E293B" strokeWidth="1.5" />
      <circle cx="20" cy="36" r="3.5" fill="#FACC15" stroke="#1E293B" strokeWidth="1.5" />
      {/* Kapas (right) */}
      <path d="M38 48 Q46 32 40 16" fill="none" stroke="#16A34A" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="43" cy="22" r="4.5" fill="#FFFFFF" stroke="#16A34A" strokeWidth="2.2" />
      <circle cx="39" cy="31" r="4.5" fill="#FFFFFF" stroke="#16A34A" strokeWidth="2.2" />
      <circle cx="43" cy="39" r="4.5" fill="#FFFFFF" stroke="#16A34A" strokeWidth="2.2" />
    </svg>
  );
};
