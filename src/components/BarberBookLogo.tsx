import React from 'react';

interface BarberBookLogoProps {
  variant?: 'stacked' | 'horizontal';
  showTagline?: boolean;
  className?: string;
}

export const BarberBookLogo: React.FC<BarberBookLogoProps> = ({
  variant = 'stacked',
  showTagline = true,
  className = '',
}) => {
  if (variant === 'horizontal') {
    return (
      <div className={`flex flex-col items-center justify-center select-none ${className}`}>
        <img
          src="/assets/aistudio/barberbook_logo_03b92fc1.png"
          alt="BarberBook"
          referrerPolicy="no-referrer"
          className="h-[68px] w-auto object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)]"
        />
        {showTagline && (
          <span className="mt-0.5 text-[10.5px] font-medium tracking-[0.02em] text-[#E3E8F0]">
            Réservez. Stylisez. Recommencez.
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-center justify-center select-none ${className}`}>
      <img
        src="/assets/aistudio/barberbook_logo_03b92fc1.png"
        alt="BarberBook"
        referrerPolicy="no-referrer"
        className="w-[248px] max-w-[74%] h-auto object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.48)]"
      />
      {showTagline && (
        <p className="mt-1 font-brand text-[16.5px] font-normal tracking-[0.01em] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]">
          Réservez. Stylisez. Recommencez.
        </p>
      )}
    </div>
  );
};
