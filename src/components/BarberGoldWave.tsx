import React from 'react';
import {
  ArrowLeft,
  Bell,
  CalendarClock,
  CalendarPlus,
  Clock,
  Menu,
  Plus,
} from 'lucide-react';
import { useBarberNav, type NavDestination } from './BarberNavContext';
import heroSalonAtelierImg from '../assets/images/hero_barber_salon_lounge_1798193724952.jpg';
import salonChairsImg from '../assets/images/barber_salon_header_chairs_1797332889671.jpg';
import prestationsPoleImg from '../assets/images/prestations_hero_pole_1797800666020.jpg';
import coiffeursTeamImg from '../assets/images/coiffeurs_hero_team_1797811349185.jpg';
import horairesBgImg from '../assets/images/horaires_bg_conakry_1797855422273.jpg';
import barberPortraitImg from '../assets/images/accueil_hero_barber_plain_1797358881200.jpg';
import avatarImg from '../assets/images/coiffeur_mamadou_diallo_1797811347688.jpg';
import { getPageHeroImage } from '../data/pageHeroImages';

/**
 * Ligne dorée métallique traversant toute la largeur de l'écran.
 */
export const TopGoldLine: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <div
    className={`w-full h-[2px] shrink-0 ${className}`}
    style={{
      background:
        'linear-gradient(90deg, #8A5A14 0%, #E6B23A 20%, #FFF0A8 50%, #E6B23A 80%, #8A5A14 100%)',
      boxShadow: '0 1px 8px rgba(244, 200, 82, 0.35)',
    }}
  />
);

/**
 * Vague et ruban doré signature traversant tout l'écran en bas du Hero.
 * Transition vers fond blanc pur (#FFFFFF).
 */
export const HeroGoldRibbon: React.FC<{
  className?: string;
  bottomFill?: string;
}> = ({ className = '', bottomFill = '#FFFFFF' }) => (
  <svg
    viewBox="0 0 1200 104"
    preserveAspectRatio="none"
    aria-hidden="true"
    className={`w-full h-[46px] sm:h-[58px] block pointer-events-none select-none ${className}`}
  >
    <defs>
      <linearGradient id="bbGoldRibbonMain" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#9E6A16" />
        <stop offset="22%" stopColor="#F5C342" />
        <stop offset="50%" stopColor="#FFF0A8" />
        <stop offset="76%" stopColor="#E6AE32" />
        <stop offset="100%" stopColor="#9E6A16" />
      </linearGradient>
      <linearGradient id="bbGoldRibbonSoft" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#D7AE68" stopOpacity="0.18" />
        <stop offset="35%" stopColor="#FCE28D" stopOpacity="0.92" />
        <stop offset="68%" stopColor="#D7AE68" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#9C6D1E" stopOpacity="0.18" />
      </linearGradient>
    </defs>

    <path
      d="M0,74 C240,108 520,24 820,58 C995,78 1110,66 1200,48 L1200,104 L0,104 Z"
      fill={bottomFill}
    />
    <path
      d="M0,56 C230,94 525,8 825,44 C995,64 1115,48 1200,30"
      fill="none"
      stroke="url(#bbGoldRibbonSoft)"
      strokeWidth="2.5"
    />
    <path
      d="M0,66 C240,104 520,16 820,52 C995,72 1110,60 1200,40 L1200,52 C1110,72 995,84 820,64 C520,28 240,114 0,78 Z"
      fill="url(#bbGoldRibbonMain)"
    />
  </svg>
);

function getDesktopLinks(activeProfile: string | undefined): {
  items: { id: NavDestination; label: string; match: string[] }[];
  cta: { id: NavDestination; label: string; icon: 'book' | 'planning' | 'clock' | 'plus' };
} {
  if (activeProfile === 'ADMIN_SYSTEME') {
    return {
      items: [
        { id: 'adminDashboard', label: 'Accueil', match: ['adminDashboard'] },
        { id: 'adminSalons', label: 'Salons', match: ['adminSalons'] },
        { id: 'adminDossiers', label: 'Dossiers', match: ['adminDossiers'] },
        { id: 'adminUsers', label: 'Utilisateurs', match: ['adminUsers'] },
        { id: 'adminStats', label: 'Statistiques', match: ['adminStats', 'adminAudit', 'adminReservations'] },
      ],
      cta: { id: 'adminDossiers', label: 'Vérifier', icon: 'planning' },
    };
  }

  if (activeProfile === 'PROPRIETAIRE_SALON') {
    return {
      items: [
        { id: 'respDashboard', label: 'Accueil', match: ['respDashboard', 'dashboard', 'accueil'] },
        { id: 'respReservations', label: 'Réservations', match: ['respReservations', 'planning', 'reservations'] },
        { id: 'respAvailability', label: 'Équipe', match: ['respAvailability', 'respAuthorizations', 'respAddBarber', 'coiffeurs', 'rattachements'] },
        { id: 'respStats', label: 'Statistiques', match: ['respStats'] },
        { id: 'respSettings', label: 'Paramètres', match: ['respSettings', 'gestionPrestations', 'dossierSalon', 'profile'] },
      ],
      cta: { id: 'respAddPrestation', label: 'Ajouter', icon: 'plus' },
    };
  }

  if (activeProfile === 'COIFFEUR') {
    return {
      items: [
        { id: 'coifDashboard', label: 'Accueil', match: ['coifDashboard', 'dashboard', 'accueil'] },
        { id: 'coifPlanning', label: 'Planning', match: ['coifPlanning', 'planning', 'coifDetail', 'coifStatus'] },
        { id: 'coifAvailability', label: 'Disponibilités', match: ['coifAvailability', 'horaires'] },
        { id: 'rattachements', label: 'Salon', match: ['rattachements'] },
        { id: 'coifProfile', label: 'Profil', match: ['coifProfile', 'profile', 'notifications'] },
      ],
      cta: { id: 'coifPlanning', label: 'Mon planning', icon: 'planning' },
    };
  }

  // CLIENT
  return {
    items: [
      { id: 'dashboard', label: 'Accueil', match: ['accueil', 'dashboard'] },
      { id: 'prestations', label: 'Prestations', match: ['prestations', 'salons'] },
      { id: 'reservations', label: 'Rendez-vous', match: ['reservations', 'confirmation'] },
      { id: 'profile', label: 'Profil', match: ['profile', 'login', 'register'] },
    ],
    cta: { id: 'dateHeure', label: 'Réserver', icon: 'book' },
  };
}

function pickContextMeta(activeScreen: string | undefined, title?: string): {
  image: string;
  defaultSubtitle: string;
} {
  const s = (activeScreen ?? '').toLowerCase();
  const t = (title ?? '').toLowerCase();
  if (s.includes('prestation') || t.includes('prestation')) {
    return {
      image: prestationsPoleImg,
      defaultSubtitle: 'Services, durées et tarifs transparents en GNF.',
    };
  }
  if (s.includes('coiffeur') || s.includes('availability') || s.includes('authoriz') || t.includes('coiffeur') || t.includes('équipe')) {
    return {
      image: coiffeursTeamImg,
      defaultSubtitle: 'Votre équipe de professionnels et apprentis.',
    };
  }
  if (s.includes('planning') || s.includes('horaire') || t.includes('planning') || t.includes('horaire') || t.includes('disponibilité')) {
    return {
      image: horairesBgImg,
      defaultSubtitle: 'Gérez vos créneaux et rendez-vous en temps réel.',
    };
  }
  if (s.includes('salon') || s.includes('dossier') || s.includes('setting') || t.includes('salon')) {
    return {
      image: salonChairsImg,
      defaultSubtitle: 'Informations, visibilité et gestion du salon.',
    };
  }
  if (s.includes('profile') || t.includes('profil')) {
    return {
      image: barberPortraitImg,
      defaultSubtitle: 'Votre compte et vos préférences BarberBook.',
    };
  }
  return {
    image: heroSalonAtelierImg,
    defaultSubtitle: 'Votre expérience de coiffure premium en Guinée.',
  };
}

interface MockupPageHeaderProps {
  title?: string;
  subtitle?: string;
  showLogo?: boolean;
  onBack?: () => void;
  rightAction?: React.ReactNode;
  bottomFill?: string;
  hideContextBanner?: boolean;
}

/**
 * En-tête unifié 2 niveaux BarberBook (exactement fidèle à image_29b16c94.png) :
 * 1) Barre supérieure persistante (#051126) : bouton menu ≡ | logo BarberBook | cloche + avatar doré.
 * 2) Bannière contextuelle (photo détourée à droite, titre bicolore blanc/or, sous-titre, vague dorée).
 */
/**
 * Logo officiel BarberBook fourni par l'utilisateur (utilisé sur toutes les pages).
 */
export const BARBERBOOK_LOGO_SRC = '/assets/aistudio/barberbook_logo_03b92fc1.png';

export const BarberBookEmblem: React.FC<{ className?: string }> = ({
  className = 'h-10 w-auto object-contain',
}) => (
  <img
    src={BARBERBOOK_LOGO_SRC}
    alt="BarberBook"
    className={className}
  />
);

export const MockupPageHeader: React.FC<MockupPageHeaderProps> = ({
  title,
  subtitle,
  onBack,
  rightAction,
  bottomFill = '#FFFFFF',
  hideContextBanner = false,
}) => {
  const nav = useBarberNav();
  const isDesktop = nav?.viewportMode === 'desktop';
  const desktopConfig = getDesktopLinks(nav?.activeProfile);

  const profileDest: NavDestination =
    nav?.activeProfile === 'ADMIN_SYSTEME'
      ? 'adminSettings'
      : nav?.activeProfile === 'PROPRIETAIRE_SALON'
        ? 'respSettings'
        : nav?.activeProfile === 'COIFFEUR'
          ? 'coifProfile'
          : nav?.activeScreen === 'accueil'
            ? 'login'
            : 'profile';

  const isTransparentBottom = bottomFill === 'transparent';

  return (
    <header
      className={`relative shrink-0 w-full overflow-hidden ${
        isTransparentBottom ? 'bg-transparent' : 'bg-white'
      }`}
    >
      {/* === UNIQUE BARRE D'EN-TÊTE (barre_d_entete_f10066a7.png) : Forme accolade + rubans dorés métalliques épais + éclat central === */}
      <div
        className="relative z-20 text-white"
        style={{
          background:
            'linear-gradient(180deg, #020917 0%, #041126 52%, #020A19 100%)',
        }}
      >
        {/* Ruban doré en forme d'accolade épaisse qui remonte derrière les boutons gauche & droite */}
        <svg
          viewBox="0 0 430 48"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute left-0 right-0 bottom-0 w-full h-[38px] sm:h-[42px] z-10"
        >
          <defs>
            <linearGradient id="bbBraceGoldThick" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#A66A10" />
              <stop offset="10%" stopColor="#F5BD2F" />
              <stop offset="22%" stopColor="#FFE68A" />
              <stop offset="46%" stopColor="#FFF7CC" />
              <stop offset="54%" stopColor="#FFE070" />
              <stop offset="78%" stopColor="#F4BA2B" />
              <stop offset="92%" stopColor="#C98816" />
              <stop offset="100%" stopColor="#FFF0A8" />
            </linearGradient>
            <linearGradient id="bbBraceGoldInner" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFE07A" stopOpacity="0.95" />
              <stop offset="28%" stopColor="#C98916" />
              <stop offset="50%" stopColor="#FFFBE0" />
              <stop offset="72%" stopColor="#D9981C" />
              <stop offset="100%" stopColor="#FFE68A" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="bbBraceShadow" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#020917" stopOpacity="0" />
              <stop offset="100%" stopColor="#020917" stopOpacity="0.95" />
            </linearGradient>
            <radialGradient id="bbBraceCenterFlare" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
              <stop offset="28%" stopColor="#FFF0A0" stopOpacity="0.92" />
              <stop offset="62%" stopColor="#F4B82E" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#F4B82E" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Découpe inférieure vers le fond de la page (ou transparent sur l'accueil) */}
          <path
            d="M0,34 C72,46 155,34 215,38 C275,42 358,46 430,34 L430,48 L0,48 Z"
            fill={isTransparentBottom ? 'rgba(2,9,23,0.92)' : bottomFill}
          />

          {/* Bande dorée principale gauche qui plonge sous le bouton ≡ vers le centre */}
          <path
            d="M0,2 C22,23 56,31 118,28 C164,26 196,33 222,36 C252,33 288,24 338,22 C384,20 412,18 430,10 L430,26 C406,31 372,33 332,32 C282,31 246,37 222,39 C190,37 154,32 108,35 C52,38 18,32 0,18 Z"
            fill="url(#bbBraceGoldThick)"
          />

          {/* Ruban fin secondaire croisé (donne l'effet accolade double vague) */}
          <path
            d="M0,12 C48,30 112,35 178,28 C206,25 228,33 252,35 C304,31 356,22 430,28"
            fill="none"
            stroke="url(#bbBraceGoldInner)"
            strokeWidth="2.2"
          />

          {/* Fines arêtes lumineuses sur le bord supérieur et inférieur du ruban */}
          <path
            d="M0,3 C24,23 58,31 118,28 C164,26 196,33 222,36 C254,32 292,24 342,22 C388,20 414,17 430,11"
            fill="none"
            stroke="#FFF8CF"
            strokeWidth="1"
            opacity="0.85"
          />

          {/* Éclat lumineux central (starburst doré) */}
          <ellipse cx="222" cy="36" rx="52" ry="6.5" fill="url(#bbBraceCenterFlare)" />
          <ellipse cx="222" cy="36" rx="14" ry="2.2" fill="#FFFFFF" opacity="0.95" />
        </svg>

        {/* Contenu principal de la barre (positionné proprement au-dessus de l'accolade dorée) */}
        <div
          className={`relative z-20 mx-auto px-3 sm:px-4 pt-2.5 pb-[22px] sm:pb-[25px] flex items-center justify-between gap-2 ${
            isDesktop ? 'max-w-[1180px] px-7' : 'max-w-5xl'
          }`}
        >
          {/* Gauche : Menu hamburger ≡ (+ ← si sous-page) | séparateur or | Logo officiel BarberBook */}
          <div className="flex items-center gap-2 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (nav?.openMenu) nav.openMenu();
                else onBack?.();
              }}
              aria-label="Ouvrir le menu"
              className="w-10 h-10 rounded-full bg-[#051226]/95 hover:bg-[#11264A] border-[1.6px] border-[#F4C852]/90 shadow-[0_0_14px_rgba(244,200,82,0.35),inset_0_1px_4px_rgba(255,240,180,0.2)] flex items-center justify-center text-white shrink-0 cursor-pointer transition-colors"
            >
              <Menu className="w-5 h-5" strokeWidth={2.4} />
            </button>

            {onBack && (
              <button
                type="button"
                onClick={onBack}
                aria-label="Retour"
                className="w-9 h-9 rounded-full bg-[#051226]/95 hover:bg-[#11264A] border-[1.5px] border-[#F4C852]/80 shadow-[0_0_10px_rgba(244,200,82,0.26)] flex items-center justify-center text-[#FFE584] shrink-0 cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={2.6} />
              </button>
            )}

            <span
              aria-hidden="true"
              className="h-8 w-[1.2px] shrink-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(244,200,82,0.05) 0%, rgba(255,228,132,0.95) 50%, rgba(244,200,82,0.05) 100%)',
              }}
            />

            <button
              type="button"
              onClick={() => {
                if (!nav) return;
                if (nav.activeProfile === 'ADMIN_SYSTEME') {
                  nav.navigate('adminDashboard');
                } else if (nav.activeProfile === 'PROPRIETAIRE_SALON') {
                  nav.navigate('respDashboard');
                } else if (nav.activeProfile === 'COIFFEUR') {
                  nav.navigate('coifDashboard');
                } else {
                  nav.navigate('dashboard');
                }
              }}
              className="flex items-center gap-2 min-w-0 text-left cursor-pointer"
            >
              <img
                src={BARBERBOOK_LOGO_SRC}
                alt="BarberBook"
                className="h-[40px] sm:h-[44px] w-auto object-contain shrink-0 drop-shadow-[0_2px_10px_rgba(244,200,82,0.38)]"
              />
            </button>
          </div>

          {/* Centre (Grand écran) : navigation synchronisée avec l'espace actif */}
          {isDesktop && nav && (
            <nav
              aria-label="Navigation principale"
              className="flex items-center gap-1 bg-[#081A36]/90 border border-[#F4C852]/45 rounded-full px-2 py-1 shadow-[0_0_14px_rgba(244,200,82,0.12)]"
            >
              {desktopConfig.items.map((item) => {
                const active = item.match.includes(nav.activeScreen);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => nav.navigate(item.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#F4C852] text-[#06142A]'
                        : 'text-[#DCE6F5] hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Droite : séparateur or | Cloche + Avatar entouré d'or (+ CTA sur desktop) */}
          <div className="flex items-center gap-2 shrink-0">
            {isDesktop && nav && (
              <button
                type="button"
                onClick={() => {
                  if (desktopConfig.cta.icon === 'plus' && nav.openQuickAdd) {
                    nav.openQuickAdd();
                    return;
                  }
                  nav.navigate(desktopConfig.cta.id);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 h-8 rounded-full text-[11.5px] font-extrabold text-[#081A33] border border-[#FFF2BE] whitespace-nowrap cursor-pointer"
                style={{
                  background:
                    'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
                }}
              >
                {desktopConfig.cta.icon === 'plus' ? (
                  <Plus className="w-3.5 h-3.5" strokeWidth={2.6} />
                ) : desktopConfig.cta.icon === 'planning' ? (
                  <CalendarClock className="w-3.5 h-3.5" strokeWidth={2.4} />
                ) : desktopConfig.cta.icon === 'clock' ? (
                  <Clock className="w-3.5 h-3.5" strokeWidth={2.4} />
                ) : (
                  <CalendarPlus className="w-3.5 h-3.5" strokeWidth={2.4} />
                )}
                <span>{desktopConfig.cta.label}</span>
              </button>
            )}

            <span
              aria-hidden="true"
              className="h-8 w-[1.2px] shrink-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(244,200,82,0.05) 0%, rgba(255,228,132,0.95) 50%, rgba(244,200,82,0.05) 100%)',
              }}
            />

            <button
              type="button"
              onClick={() => nav?.navigate('notifications')}
              aria-label="Notifications"
              className="relative w-9 h-9 rounded-full hover:bg-white/10 flex items-center justify-center text-white cursor-pointer transition-colors"
            >
              <Bell className="w-[22px] h-[22px] drop-shadow" fill="currentColor" />
              {nav && nav.unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#EF4444] text-white text-[9.5px] font-extrabold flex items-center justify-center shadow-[0_2px_6px_rgba(239,68,68,0.65)]">
                  {nav.unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => nav?.navigate(profileDest)}
              aria-label="Mon profil"
              className="relative w-10.5 h-10.5 rounded-full p-[2.2px] bg-gradient-to-tr from-[#A66C10] via-[#FFF4BD] to-[#F4BA2B] shadow-[0_0_16px_rgba(244,200,82,0.52)] cursor-pointer shrink-0"
            >
              <img
                src={avatarImg}
                alt="Profil"
                className="w-full h-full rounded-full object-cover object-top"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-0.5 right-0.5 w-2.5 h-2.5 rounded-full bg-[#FFFDF0] blur-[1.5px] opacity-90"
              />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

interface MockupPageHeroProps {
  title?: string;
  subtitle?: string;
  rightAction?: React.ReactNode;
}

/**
 * Bannière photo unique par page destinée à être placée DANS le conteneur
 * défilant (overflow-y-auto), pour suivre le défilement comme sur l'accueil.
 */
export const MockupPageHero: React.FC<MockupPageHeroProps> = ({
  title,
  subtitle,
  rightAction,
}) => {
  const nav = useBarberNav();
  const isDesktop = nav?.viewportMode === 'desktop';
  const contextMeta = pickContextMeta(nav?.activeScreen, title);
  const pageHeroImage = getPageHeroImage(nav?.activeScreen);

  return (
    <section className="relative w-full overflow-hidden bg-[#F3F6FA] border-b border-[#E6ECF4] shrink-0">
      <img
        src={pageHeroImage}
        alt={title || contextMeta.defaultSubtitle}
        referrerPolicy="no-referrer"
        className={`pointer-events-none absolute inset-y-0 right-0 h-full object-cover ${
          isDesktop
            ? 'w-[58%] object-[70%_24%]'
            : 'w-[74%] object-[72%_24%]'
        }`}
        style={{
          WebkitMaskImage:
            'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.08) 18%, rgba(0,0,0,0.78) 42%, #000 60%, #000 100%)',
          maskImage:
            'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.08) 18%, rgba(0,0,0,0.78) 42%, #000 60%, #000 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isDesktop
            ? 'linear-gradient(90deg, #F3F6FA 0%, #F3F6FA 36%, rgba(243,246,250,0.88) 50%, rgba(243,246,250,0.18) 70%, rgba(243,246,250,0.03) 90%)'
            : 'linear-gradient(90deg, #F3F6FA 0%, rgba(243,246,250,0.95) 32%, rgba(243,246,250,0.68) 52%, rgba(243,246,250,0.14) 76%, rgba(243,246,250,0.03) 94%)',
        }}
      />
      <div
        className={`relative z-10 mx-auto px-4 flex items-center justify-between gap-3 ${
          isDesktop
            ? 'max-w-[1180px] px-7 py-5 min-h-[126px]'
            : 'max-w-5xl py-4 min-h-[108px]'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0 max-w-[78%]">
          <span className="w-1.5 h-8 rounded-full bg-[#F2B834] shrink-0 shadow-[0_0_8px_rgba(242,184,52,0.45)]" />
          <div className="min-w-0">
            <h1 className="text-[18px] sm:text-[22px] font-extrabold text-[#081A33] leading-tight tracking-tight truncate drop-shadow-[0_1px_2px_rgba(255,255,255,0.85)]">
              {title || 'BarberBook'}
            </h1>
            <p className="text-[11.5px] sm:text-[12.5px] font-medium text-[#334155] truncate drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)]">
              {subtitle || contextMeta.defaultSubtitle}
            </p>
          </div>
        </div>
        {rightAction && <div className="shrink-0">{rightAction}</div>}
      </div>
      {/* Fine ligne dorée au bas de la bannière photo */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full"
        style={{
          background:
            'linear-gradient(90deg, rgba(242,184,52,0.18) 0%, #F4C852 45%, #FFE693 55%, rgba(242,184,52,0.18) 100%)',
        }}
      />
    </section>
  );
};

interface MockupSectionTitleProps {
  title: string;
  action?: React.ReactNode;
}

export const MockupSectionTitle: React.FC<MockupSectionTitleProps> = ({
  title,
  action,
}) => (
  <div className="flex items-center justify-between gap-2 mb-2.5">
    <div className="flex items-center gap-2 min-w-0">
      <span className="w-1.5 h-5 rounded-full bg-[#F2B834] shrink-0" />
      <h2 className="text-[16.5px] sm:text-[18px] font-extrabold text-[#081A33] tracking-tight truncate">
        {title}
      </h2>
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);
