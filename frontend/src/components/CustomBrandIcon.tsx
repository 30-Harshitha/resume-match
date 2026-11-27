import React from 'react';

interface BrandIconProps {
  className?: string;
  size?: number;
}

export const CustomBrandIcon: React.FC<BrandIconProps> = ({ className = "w-8 h-8", size = 32 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 54 54"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="crestGoldGrad" x1="6" y1="4" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FBBF24" />
          <stop offset="0.5" stopColor="#F59E0B" />
          <stop offset="1" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="crestNavyGrad" x1="10" y1="6" x2="44" y2="46" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0E2240" />
          <stop offset="1" stopColor="#070F1E" />
        </linearGradient>
      </defs>

      {/* Outer Shield with Gold Border */}
      <path
        d="M27 4L46 10V26C46 38.5 37.8 47.8 27 50C16.2 47.8 8 38.5 8 26V10L27 4Z"
        fill="url(#crestNavyGrad)"
        stroke="url(#crestGoldGrad)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Inner Inscribed Shield */}
      <path
        d="M27 8L42 13V25.5C42 35.8 35.3 43.6 27 46C18.7 43.6 12 35.8 12 25.5V13L27 8Z"
        fill="#0A192F"
        stroke="#FBBF24"
        strokeWidth="1"
        strokeDasharray="2 1.5"
      />

      {/* Top Excellence Star */}
      <polygon
        points="27,11 28.5,14.5 32,14.8 29.3,17.2 30.1,20.8 27,19 23.9,20.8 24.7,17.2 22,14.8 25.5,14.5"
        fill="#FBBF24"
      />

      {/* Central Balance Scale (Fairness and Equality) */}
      {/* Central Pillar */}
      <line x1="27" y1="21" x2="27" y2="38" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />
      {/* Pillar Base */}
      <path d="M22 39H32" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M24 36.5H30" stroke="#FDE68A" strokeWidth="1.5" strokeLinecap="round" />
      {/* Balance Beam */}
      <path d="M17 25H37" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
      {/* Pivot Jewel */}
      <circle cx="27" cy="25" r="2.2" fill="#FEF3C7" stroke="#D97706" strokeWidth="1" />

      {/* Left Pan Strings & Pan */}
      <line x1="18" y1="25" x2="15" y2="31" stroke="#FDE68A" strokeWidth="1" />
      <line x1="18" y1="25" x2="21" y2="31" stroke="#FDE68A" strokeWidth="1" />
      <path d="M14 31C14 33 15.8 34 18 34C20.2 34 22 33 22 31H14Z" fill="#F59E0B" />

      {/* Right Pan Strings & Pan */}
      <line x1="36" y1="25" x2="33" y2="31" stroke="#FDE68A" strokeWidth="1" />
      <line x1="36" y1="25" x2="39" y2="31" stroke="#FDE68A" strokeWidth="1" />
      <path d="M32 31C32 33 33.8 34 36 34C38.2 34 40 33 40 31H32Z" fill="#F59E0B" />

      {/* Laurel Leaf Sprigs on Left and Right Base */}
      <path
        d="M14 39C16 41 18.5 42.5 21 43.5"
        stroke="#FBBF24"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M40 39C38 41 35.5 42.5 33 43.5"
        stroke="#FBBF24"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
};
