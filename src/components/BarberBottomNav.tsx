import React from 'react';
import { Activity, Calendar, Clock, Plus, Settings, ShieldCheck, Store } from 'lucide-react';
import { useBarberNav, type NavDestination } from './BarberNavContext';

export type BottomNavTab =
  | 'accueil'
  | 'salons'
  | 'prestations'
  | 'coiffeurs'
  | 'compte';

interface BarberBottomNavProps {
  activeTab?: BottomNavTab;
  centerLabel?: string;
  centerIcon?: 'book' | 'services';
  onHome: () => void;
  onSecond: () => void;
  secondTab?: 'salons' | 'prestations';
  onCenter: () => void;
  onCoiffeurs: () => void;
  onAccount: () => void;
  surfaceClassName?: string;
}

const HomeNavIcon = () => (
  <svg viewBox="0 0 24 24" className="w-[23px] h-[23px]" fill="currentColor" aria-hidden="true">
    <path d="M12 2.4 2.5 10.6a1.1 1.1 0 0 0 .72 1.94H5v7.56A1.9 1.9 0 0 0 6.9 22h3.3v-5.6a1.8 1.8 0 0 1 3.6 0V22h3.3a1.9 1.9 0 0 0 1.9-1.9v-7.56h1.78a1.1 1.1 0 0 0 .72-1.94L12 2.4Z" />
  </svg>
);

const ScissorsNavIcon = () => (
  <svg viewBox="0 0 24 24" className="w-[22px] h-[22px]" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="6" cy="6" r="2.8" fill="currentColor" fillOpacity="0.18" />
    <circle cx="6" cy="18" r="2.8" fill="currentColor" fillOpacity="0.18" />
    <path d="M8.1 8.1 20 20" />
    <path d="M8.1 15.9 20 4" />
    <circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none" />
  </svg>
);

const UsersNavIcon = () => (
  <svg viewBox="0 0 24 24" className="w-[25px] h-[23px]" fill="currentColor" aria-hidden="true">
    <circle cx="12" cy="7.2" r="3.4" />
    <path d="M12 12.2c-3.3 0-6 2.15-6 4.8V19c0 .7.55 1.25 1.25 1.25h9.5c.7 0 1.25-.55 1.25-1.25v-2c0-2.65-2.7-4.8-6-4.8Z" />
    <circle cx="5.2" cy="9.4" r="2.35" opacity="0.95" />
    <path d="M5.2 13.1c-2.25 0-4.2 1.45-4.2 3.45v1.3c0 .6.48 1.1 1.08 1.1h2.42c-.15-.4-.23-.84-.23-1.3v-.65c0-1.52.66-2.9 1.72-3.83-.26-.05-.52-.07-.79-.07Z" opacity="0.95" />
    <circle cx="18.8" cy="9.4" r="2.35" opacity="0.95" />
    <path d="M18.8 13.1c-.27 0-.53.02-.79.07 1.06.93 1.72 2.31 1.72 3.83v.65c0 .46-.08.9-.23 1.3h2.42c.6 0 1.08-.5 1.08-1.1v-1.3c0-2-1.95-3.45-4.2-3.45Z" opacity="0.95" />
  </svg>
);

const UserNavIcon = () => (
  <svg viewBox="0 0 24 24" className="w-[22px] h-[22px]" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="7.4" r="3.9" />
    <path d="M4.6 19.6c0-3.2 3.3-5.3 7.4-5.3s7.4 2.1 7.4 5.3a.9.9 0 0 1-.9.9H5.5a.9.9 0 0 1-.9-.9Z" />
  </svg>
);

const CalendarPlusNavIcon = () => (
  <svg viewBox="0 0 24 24" className="w-[27px] h-[27px]" fill="none" aria-hidden="true">
    <rect x="3" y="4.5" width="16" height="14.5" rx="2.6" fill="#08172D" />
    <rect x="6.5" y="2.2" width="2.4" height="4.2" rx="1.2" fill="#08172D" />
    <rect x="13.1" y="2.2" width="2.4" height="4.2" rx="1.2" fill="#08172D" />
    <rect x="5.4" y="8.8" width="2.4" height="2.4" rx="0.6" fill="#FBC93A" />
    <rect x="9.8" y="8.8" width="2.4" height="2.4" rx="0.6" fill="#FBC93A" />
    <rect x="14.2" y="8.8" width="2.4" height="2.4" rx="0.6" fill="#FBC93A" />
    <rect x="5.4" y="13" width="2.4" height="2.4" rx="0.6" fill="#FBC93A" />
    <rect x="9.8" y="13" width="2.4" height="2.4" rx="0.6" fill="#FBC93A" />
    <circle cx="17.8" cy="17.4" r="4.8" fill="#FBC93A" />
    <path d="M17.8 14.9v5M15.3 17.4h5" stroke="#08172D" strokeWidth="2.1" strokeLinecap="round" />
  </svg>
);

interface SlotConfig {
  label: string;
  icon: React.ReactNode;
  dest: NavDestination;
  match: string[];
}

interface RoleNavPreset {
  left1: SlotConfig;
  left2: SlotConfig;
  center: {
    label: string;
    icon: React.ReactNode;
    dest: NavDestination;
  };
  right1: SlotConfig;
  right2: SlotConfig;
}

function getNavPreset(
  activeProfile: string | undefined,
  activeScreen: string | undefined
): RoleNavPreset {
  const isPublicAccueil = activeScreen === 'accueil';

  if (activeProfile === 'ADMIN_SYSTEME') {
    return {
      left1: {
        label: 'Accueil',
        icon: <HomeNavIcon />,
        dest: 'adminDashboard',
        match: ['adminDashboard'],
      },
      left2: {
        label: 'Salons',
        icon: <Store className="w-[21px] h-[21px]" strokeWidth={2.2} />,
        dest: 'adminSalons',
        match: ['adminSalons', 'adminReservations'],
      },
      center: {
        label: 'Dossiers',
        icon: <ShieldCheck className="w-[28px] h-[28px]" strokeWidth={2.3} />,
        dest: 'adminDossiers',
      },
      right1: {
        label: 'Rapports',
        icon: <Activity className="w-[21px] h-[21px]" strokeWidth={2.2} />,
        dest: 'adminStats',
        match: ['adminStats', 'adminAudit', 'adminUsers', 'adminNotifications'],
      },
      right2: {
        label: 'Plus',
        icon: <Settings className="w-[21px] h-[21px]" strokeWidth={2.2} />,
        dest: 'adminSettings',
        match: ['adminSettings'],
      },
    };
  }

  if (activeProfile === 'PROPRIETAIRE_SALON') {
    return {
      left1: {
        label: 'Accueil',
        icon: <HomeNavIcon />,
        dest: 'respDashboard',
        match: ['respDashboard', 'dashboard', 'accueil'],
      },
      left2: {
        label: 'Réservations',
        icon: <Calendar className="w-[21px] h-[21px]" strokeWidth={2.2} />,
        dest: 'respReservations',
        match: ['respReservations', 'planning', 'reservations'],
      },
      center: {
        label: 'Ajouter',
        icon: <Plus className="w-[28px] h-[28px]" strokeWidth={2.6} />,
        dest: 'respAddPrestation',
      },
      right1: {
        label: 'Équipe',
        icon: <UsersNavIcon />,
        dest: 'respAvailability',
        match: [
          'respAvailability',
          'respAuthorizations',
          'respAddBarber',
          'coiffeurs',
          'rattachements',
          'horaires',
        ],
      },
      right2: {
        label: 'Paramètres',
        icon: <Settings className="w-[21px] h-[21px]" strokeWidth={2.2} />,
        dest: 'respSettings',
        match: [
          'respSettings',
          'respStats',
          'gestionPrestations',
          'dossierSalon',
          'profile',
          'notifications',
        ],
      },
    };
  }

  if (activeProfile === 'COIFFEUR') {
    return {
      left1: {
        label: 'Accueil',
        icon: <HomeNavIcon />,
        dest: 'coifDashboard',
        match: ['coifDashboard', 'dashboard', 'accueil'],
      },
      left2: {
        label: 'Planning',
        icon: <Calendar className="w-[21px] h-[21px]" strokeWidth={2.2} />,
        dest: 'coifPlanning',
        match: ['coifPlanning', 'planning', 'coifAvailability', 'horaires'],
      },
      center: {
        label: 'Planning',
        icon: <Calendar className="w-[26px] h-[26px]" strokeWidth={2.2} />,
        dest: 'coifPlanning',
      },
      right1: {
        label: 'Rendez-vous',
        icon: <Clock className="w-[21px] h-[21px]" strokeWidth={2.2} />,
        dest: 'coifDetail',
        match: ['coifDetail', 'coifStatus', 'reservations'],
      },
      right2: {
        label: 'Profil',
        icon: <UserNavIcon />,
        dest: 'coifProfile',
        match: ['coifProfile', 'profile', 'rattachements', 'notifications'],
      },
    };
  }

  // CLIENT (et Accueil public) — fidèle à la maquette reservation.png
  return {
    left1: {
      label: 'Accueil',
      icon: <HomeNavIcon />,
      dest: isPublicAccueil ? 'accueil' : 'dashboard',
      match: ['accueil', 'dashboard'],
    },
    left2: {
      label: 'Prestations',
      icon: <ScissorsNavIcon />,
      dest: 'prestations',
      match: ['prestations', 'salons'],
    },
    center: {
      label: 'Réserver',
      icon: <CalendarPlusNavIcon />,
      dest: 'dateHeure',
    },
    right1: {
      label: 'Rendez-vous',
      icon: <Calendar className="w-[21px] h-[21px]" strokeWidth={2.2} />,
      dest: 'reservations',
      match: ['reservations', 'confirmation'],
    },
    right2: {
      label: 'Profil',
      icon: <UserNavIcon />,
      dest: isPublicAccueil ? 'login' : 'profile',
      match: ['profile', 'login', 'register', 'notifications'],
    },
  };
}

/**
 * Barre de navigation signature BarberBook (forme en accolade STRICTEMENT inchangée).
 * Seuls les libellés, icônes et liens s'adaptent automatiquement à l'espace actif
 * (Client, Coiffeur, Responsable salon).
 */
export const BarberBottomNav: React.FC<BarberBottomNavProps> = ({
  surfaceClassName = 'bg-white',
  onHome,
  onSecond,
  onCenter,
  onCoiffeurs,
  onAccount,
}) => {
  const nav = useBarberNav();
  const preset = getNavPreset(nav?.activeProfile, nav?.activeScreen);
  const currentScreen = nav?.activeScreen ?? '';

  const go = (dest: NavDestination, fallback: () => void) => {
    if (nav) {
      nav.navigate(dest);
    } else {
      fallback();
    }
  };

  return (
    <nav
      className={`relative z-20 h-[96px] shrink-0 select-none overflow-visible ${surfaceClassName}`}
      aria-label="Navigation inférieure"
    >
      {/* Arrière-plan en « accolade » : vagues dorées latérales + berceau bleu nuit + vague blanche */}
      <svg
        viewBox="0 0 430 96"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full"
      >
        <defs>
          <linearGradient id="bbBraceGoldLeft" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFE98A" />
            <stop offset="35%" stopColor="#F5BD2F" />
            <stop offset="72%" stopColor="#E19C1D" />
            <stop offset="100%" stopColor="#B87411" />
          </linearGradient>
          <linearGradient id="bbBraceGoldRight" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFF0A4" />
            <stop offset="38%" stopColor="#F4BA2B" />
            <stop offset="75%" stopColor="#DF9A1B" />
            <stop offset="100%" stopColor="#B46F10" />
          </linearGradient>
          <linearGradient id="bbBraceCradleNavy" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#163055" />
            <stop offset="32%" stopColor="#0A1D39" />
            <stop offset="100%" stopColor="#030D1D" />
          </linearGradient>
          <linearGradient id="bbBraceHighlight" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.99" />
            <stop offset="100%" stopColor="#F0F5FC" stopOpacity="0.96" />
          </linearGradient>
        </defs>

        <path
          d="M0,10 C62,24 134,27 215,17 C296,27 368,24 430,10 L430,96 L0,96 Z"
          fill="url(#bbBraceGoldLeft)"
        />
        <path
          d="M215,17 C296,27 368,24 430,10 L430,96 L215,96 Z"
          fill="url(#bbBraceGoldRight)"
        />
        <path
          d="M0,10 C22,18 42,26 48,44 C26,38 10,32 0,28 Z"
          fill="#FFF7C8"
          opacity="0.55"
        />
        <path
          d="M430,10 C408,18 388,26 382,44 C404,38 420,32 430,28 Z"
          fill="#FFF7C8"
          opacity="0.5"
        />
        <path
          d="M0,76 C22,84 48,91 84,96 L0,96 Z"
          fill="#FFE88A"
          opacity="0.7"
        />
        <path
          d="M430,76 C408,84 382,91 346,96 L430,96 Z"
          fill="#FFE88A"
          opacity="0.7"
        />
        <path
          d="M44,17 C110,27 166,26 215,15 C264,26 320,27 386,17 C416,12 430,29 430,52 C430,75 415,90 382,90 C320,90 272,94 215,94 C158,94 110,90 48,90 C15,90 0,75 0,52 C0,29 14,12 44,17 Z"
          fill="url(#bbBraceCradleNavy)"
        />
        <path
          d="M52,96 C116,89 166,86 215,86 C264,86 314,89 378,96 Z"
          fill="#051327"
        />
        <path
          d="M0,0 L430,0 L430,10 C364,27 294,28 215,14 C136,28 66,27 0,10 Z"
          fill="url(#bbBraceHighlight)"
        />
        <path
          d="M0,10 C66,27 136,28 215,14 C294,28 364,27 430,10"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>

      {/* Pilule interne bleu nuit entièrement arrondie (rounded-full) */}
      <div
        className="absolute bottom-[10px] left-[8px] right-[8px] sm:left-[14px] sm:right-[14px] max-w-[760px] mx-auto h-[64px] rounded-full overflow-hidden border border-[#96C2F0]/25"
        style={{
          background:
            'linear-gradient(180deg, #102A4E 0%, #071933 48%, #020A17 100%)',
          boxShadow:
            'inset 0 1.5px 0 rgba(185, 218, 255, 0.34), inset 0 -1px 0 rgba(255, 215, 110, 0.16), 0 8px 20px rgba(2, 8, 20, 0.55)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-6 h-[18px] rounded-full"
          style={{
            background:
              'linear-gradient(180deg, rgba(160, 205, 255, 0.12) 0%, rgba(160, 205, 255, 0) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[3px] left-1/2 -translate-x-1/2 w-[78%] h-[2px]"
          style={{
            background:
              'linear-gradient(90deg, rgba(244,198,72,0) 0%, rgba(244,198,72,0.55) 28%, rgba(255,235,148,0.95) 50%, rgba(244,198,72,0.55) 72%, rgba(244,198,72,0) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-[150px] h-[18px]"
          style={{
            background:
              'radial-gradient(ellipse at bottom, rgba(250, 204, 72, 0.5) 0%, rgba(250, 204, 72, 0) 75%)',
          }}
        />

        {/* Onglets : 2 à gauche / espace médaillon / 2 à droite */}
        <div className="relative z-10 h-full grid grid-cols-[1fr_1fr_84px_1fr_1fr] items-center px-2 sm:px-4">
          <NavButton
            icon={preset.left1.icon}
            label={preset.left1.label}
            active={preset.left1.match.includes(currentScreen)}
            onClick={() => go(preset.left1.dest, onHome)}
          />
          <NavButton
            icon={preset.left2.icon}
            label={preset.left2.label}
            active={preset.left2.match.includes(currentScreen)}
            onClick={() => go(preset.left2.dest, onSecond)}
          />
          <div aria-hidden="true" />
          <NavButton
            icon={preset.right1.icon}
            label={preset.right1.label}
            active={preset.right1.match.includes(currentScreen)}
            onClick={() => go(preset.right1.dest, onCoiffeurs)}
          />
          <NavButton
            icon={preset.right2.icon}
            label={preset.right2.label}
            active={preset.right2.match.includes(currentScreen)}
            onClick={() => go(preset.right2.dest, onAccount)}
          />
        </div>
      </div>

      {/* Grand médaillon central rond en or brillant avec halo */}
      <button
        type="button"
        onClick={() => {
          if (nav?.activeProfile === 'PROPRIETAIRE_SALON' && nav.openQuickAdd) {
            nav.openQuickAdd();
            return;
          }
          go(preset.center.dest, onCenter);
        }}
        aria-label={preset.center.label}
        className="absolute top-[5px] left-1/2 -translate-x-1/2 z-30 w-[80px] h-[80px] rounded-full p-[2.5px] cursor-pointer transition-transform active:scale-95 hover:scale-105"
        style={{
          background:
            'linear-gradient(160deg, #FFF7CC 0%, #F7C745 48%, #C48112 100%)',
          boxShadow:
            '0 0 18px 2px rgba(248, 198, 62, 0.55), 0 6px 18px rgba(3, 10, 22, 0.5)',
        }}
      >
        <div
          className="relative w-full h-full rounded-full overflow-hidden flex flex-col items-center justify-center gap-0.5 text-[#08172D]"
          style={{
            background:
              'linear-gradient(180deg, #FFE878 0%, #F9C32E 52%, #E39B16 100%)',
          }}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-[2px] left-1/2 -translate-x-1/2 w-[56px] h-[22px] rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at top, rgba(255, 255, 240, 0.85) 0%, rgba(255, 255, 240, 0) 75%)',
            }}
          />
          <span className="relative z-10 flex flex-col items-center justify-center gap-0.5">
            <span className="text-[#08172D]">{preset.center.icon}</span>
            <span className="text-[11px] font-extrabold leading-none tracking-tight">
              {preset.center.label}
            </span>
          </span>
        </div>
      </button>
    </nav>
  );
};

interface NavButtonProps {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}

const NavButton: React.FC<NavButtonProps> = ({
  icon,
  label,
  active,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`relative flex flex-col items-center justify-center gap-1 h-full transition-colors cursor-pointer ${
      active ? 'text-[#FFD045]' : 'text-white hover:text-[#FFE48E]'
    }`}
  >
    <span className={active ? 'drop-shadow-[0_0_9px_rgba(255,206,69,0.75)]' : ''}>
      {icon}
    </span>
    <span
      className={`text-[10px] sm:text-[10.5px] leading-none whitespace-nowrap ${
        active
          ? 'font-extrabold text-[#FFD045] drop-shadow-[0_0_8px_rgba(255,206,69,0.55)]'
          : 'font-semibold text-white'
      }`}
    >
      {label}
    </span>
  </button>
);
