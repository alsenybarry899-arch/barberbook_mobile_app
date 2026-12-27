import React from 'react';
import { BarberBookLogo } from '../components/BarberBookLogo';

interface SplashScreenProps {
  onComplete?: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  return (
    <div
      onClick={onComplete}
      className="relative w-full h-full bg-[#061326] text-white overflow-hidden flex flex-col justify-between select-none"
    >
      {/* Clean Splash PNG background */}
      <img
        src="/assets/images/splash_background.png"
        alt="Fond de l'écran de lancement BarberBook"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Top-left metallic gold zigzag/wave ribbon matching the Splash mockup */}
      <svg
        viewBox="0 0 220 190"
        className="pointer-events-none absolute top-0 left-0 z-20 w-[44%] max-w-[240px] h-auto"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="splashGoldTopLeft" x1="0" y1="150" x2="180" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9E6F1E" />
            <stop offset="35%" stopColor="#F5CE67" />
            <stop offset="65%" stopColor="#FFF0B5" />
            <stop offset="100%" stopColor="#C89128" />
          </linearGradient>
        </defs>
        <path
          d="M0 105 C 46 82, 88 45, 132 0 L 166 0 C 118 56, 68 96, 0 132 Z"
          fill="url(#splashGoldTopLeft)"
        />
        <path
          d="M0 144 C 54 110, 108 66, 174 0"
          stroke="#F4CA5E"
          strokeWidth="2.4"
          strokeOpacity="0.92"
        />
        <path
          d="M0 162 C 62 124, 120 76, 190 0"
          stroke="#D7AE68"
          strokeWidth="1.2"
          strokeOpacity="0.55"
        />
      </svg>

      {/* Bottom-right metallic gold zigzag/wave ribbon matching the Splash mockup */}
      <svg
        viewBox="0 0 260 190"
        className="pointer-events-none absolute bottom-0 right-0 z-20 w-[56%] max-w-[300px] h-auto"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="splashGoldBottomRight" x1="40" y1="185" x2="260" y2="55" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B88022" />
            <stop offset="38%" stopColor="#FAE08A" />
            <stop offset="70%" stopColor="#E6B245" />
            <stop offset="100%" stopColor="#FFF1BD" />
          </linearGradient>
        </defs>
        <path
          d="M35 190 C 102 172, 168 118, 260 88 L 260 120 C 176 144, 118 180, 74 190 Z"
          fill="url(#splashGoldBottomRight)"
        />
        <path
          d="M16 190 C 94 166, 162 108, 260 72"
          stroke="#F6D16C"
          strokeWidth="2.2"
          strokeOpacity="0.9"
        />
        <path
          d="M95 190 C 155 168, 206 142, 260 130"
          stroke="#FCE28D"
          strokeWidth="2"
          strokeOpacity="0.85"
        />
      </svg>

      {/* Top Section: Status Bar + Official Logo + Tagline + Golden Flare Divider */}
      <div className="relative z-30 flex flex-col items-center pt-3 px-5">
        {/* Status Bar matching 9:41 */}
        <div className="w-full flex items-center justify-between px-1.5 text-[14px] font-semibold tracking-tight text-white">
          <span className="tabular-nums drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">9:41</span>
          <div className="flex items-center gap-1.5 drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]" aria-hidden="true">
            <svg viewBox="0 0 18 12" className="w-[17px] h-[11px]" fill="currentColor">
              <rect x="0" y="8" width="3" height="4" rx="0.8" />
              <rect x="4.5" y="5.5" width="3" height="6.5" rx="0.8" />
              <rect x="9" y="3" width="3" height="9" rx="0.8" />
              <rect x="13.5" y="0.5" width="3" height="11.5" rx="0.8" />
            </svg>
            <svg viewBox="0 0 16 12" className="w-[15px] h-[11px]" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d="M1.5 4.2C5.2 1 10.8 1 14.5 4.2" strokeLinecap="round" />
              <path d="M4.2 7.2C6.4 5.3 9.6 5.3 11.8 7.2" strokeLinecap="round" />
              <circle cx="8" cy="10.2" r="1.2" fill="currentColor" stroke="none" />
            </svg>
            <div className="flex items-center gap-0.5">
              <div className="w-[22px] h-[11.5px] rounded-[3px] border border-white/85 p-[1.5px] flex items-center">
                <div className="w-full h-full bg-white rounded-[1.5px]" />
              </div>
              <div className="w-[1.5px] h-[4px] bg-white/85 rounded-r-sm" />
            </div>
          </div>
        </div>

        {/* Official BarberBook Logo + Tagline */}
        <div className="mt-2.5 flex flex-col items-center">
          <BarberBookLogo variant="stacked" showTagline />

          {/* Glowing horizontal golden flare divider */}
          <div className="relative mt-3.5 w-[235px] flex items-center justify-center">
            <div
              className="h-[1.5px] w-full rounded-full"
              style={{
                background:
                  'linear-gradient(90deg, rgba(244,200,82,0) 0%, rgba(232,178,62,0.72) 28%, rgba(255,244,196,1) 50%, rgba(232,178,62,0.72) 72%, rgba(244,200,82,0) 100%)',
              }}
            />
            <div
              className="pointer-events-none absolute w-16 h-4 rounded-full blur-[6px]"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,235,168,0.9) 0%, rgba(232,176,58,0.35) 55%, rgba(232,176,58,0) 100%)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Section: Animated Metallic Gold Ring Spinner + Chargement... */}
      <div className="relative z-30 flex flex-col items-center pb-10">
        <div
          className="relative w-[46px] h-[46px] flex items-center justify-center"
          role="status"
          aria-label="Chargement en cours"
        >
          <svg
            viewBox="0 0 50 50"
            className="w-full h-full animate-spin"
            style={{ animationDuration: '1.35s' }}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="goldSpinnerSweep" x1="8" y1="42" x2="42" y2="8" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F5BD43" />
                <stop offset="35%" stopColor="#FFF0B8" />
                <stop offset="65%" stopColor="#DF9F2B" />
                <stop offset="100%" stopColor="#6D4B14" stopOpacity="0.25" />
              </linearGradient>
            </defs>
            <circle
              cx="25"
              cy="25"
              r="20.5"
              stroke="#B5832C"
              strokeOpacity="0.28"
              strokeWidth="4.2"
            />
            <circle
              cx="25"
              cy="25"
              r="20.5"
              stroke="url(#goldSpinnerSweep)"
              strokeWidth="4.4"
              strokeLinecap="round"
              strokeDasharray="104 28"
            />
          </svg>
        </div>

        <p className="mt-2.5 text-[16px] font-normal tracking-[0.01em] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
          Chargement...
        </p>
      </div>
    </div>
  );
};
