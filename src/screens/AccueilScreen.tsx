import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CalendarDays,
  Clock,
  MapPin,
  Scissors,
  User,
  Users,
  X,
} from 'lucide-react';
import type { CoiffeurV3, PrestationV3, SalonV3 } from '../types';
import { BARBER_AVATARS, formatGnf } from '../data/mockV3Data';
import { BarberBottomNav } from '../components/BarberBottomNav';
import { MockupPageHeader } from '../components/BarberGoldWave';
import heroBarberLightImg from '../assets/images/accueil_hero_barber_plain_1797358881200.jpg';
import coupeClassiqueImg from '../assets/images/prestation_coupe_classique_1797800668704.jpg';
import degradeFadeImg from '../assets/images/prestation_degrade_fade_1797800667560.jpg';
import barbeStyliseeImg from '../assets/images/prestation_barbe_stylisee_1797800666788.jpg';
import soinsVisageImg from '../assets/images/prestation_soins_visage_1797800668276.jpg';
import coupeEnfantImg from '../assets/images/prestation_coupe_enfant_1797800669143.jpg';

const HERO_SLIDES = [
  {
    titleLine1: 'Votre style,',
    titleLine2: 'notre priorité',
    subtitle: 'Une expérience de coiffure haut de gamme à portée de main.',
  },
  {
    titleLine1: 'Tarifs clairs,',
    titleLine2: 'zéro surprise',
    subtitle: 'Prix et durée figés en GNF dès votre confirmation immédiate.',
  },
  {
    titleLine1: 'Plusieurs salons,',
    titleLine2: 'un seul geste',
    subtitle: 'Choisissez votre salon et un professionnel autorisé disponible.',
  },
];

function pickPrestationImage(name: string): string {
  const n = name.toLowerCase();
  if (n.includes('barbe') && !n.includes('coupe')) return barbeStyliseeImg;
  if (n.includes('fade') || n.includes('dégradé') || n.includes('degrade'))
    return degradeFadeImg;
  if (n.includes('visage') || n.includes('soin')) return soinsVisageImg;
  if (n.includes('enfant') || n.includes('junior')) return coupeEnfantImg;
  return coupeClassiqueImg;
}

interface AccueilScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  salons: SalonV3[];
  prestations: PrestationV3[];
  coiffeurs: CoiffeurV3[];
  onSelectSalon: (salonId: string) => void;
  onSelectPrestation: (salonId: string, prestationId: string) => void;
  onNavigateSalons: () => void;
  onNavigateRegister?: () => void;
  onNavigateLogin?: () => void;
  onNavigatePrestations?: () => void;
  onNavigateCoiffeurs?: () => void;
}

export const AccueilScreen: React.FC<AccueilScreenProps> = ({
  viewportMode,
  salons,
  prestations,
  coiffeurs,
  onSelectSalon,
  onSelectPrestation,
  onNavigateSalons,
  onNavigateRegister,
  onNavigateLogin,
  onNavigatePrestations,
  onNavigateCoiffeurs,
}) => {
  const [heroSlide, setHeroSlide] = useState(0);

  const isDesktop = viewportMode === 'desktop';
  const isTablet = viewportMode === 'tablet';
  const slide = HERO_SLIDES[heroSlide];

  const activeSalons = useMemo(
    () => salons.filter((s) => s.estActif),
    [salons]
  );

  const [selectedSalonId, setSelectedSalonId] = useState<string>('');

  const salonById = useMemo(() => {
    const map = new Map<string, SalonV3>();
    for (const s of salons) map.set(s.id, s);
    return map;
  }, [salons]);

  const selectedSalon = useMemo(
    () => activeSalons.find((s) => s.id === selectedSalonId) ?? null,
    [activeSalons, selectedSalonId]
  );

  const displayedPrestations = useMemo(() => {
    const pool = prestations.filter(
      (p) => p.estActive && salonById.get(p.salonId)?.estActif
    );
    if (selectedSalon) {
      return pool.filter((p) => p.salonId === selectedSalon.id);
    }
    // Par défaut : 1 prestation phare par salon (3 cartes côte à côte fidèles à la maquette)
    const picked: PrestationV3[] = [];
    const seenSalons = new Set<string>();
    for (const p of pool) {
      if (!seenSalons.has(p.salonId)) {
        seenSalons.add(p.salonId);
        picked.push(p);
      }
      if (picked.length === 3) break;
    }
    return picked.length > 0 ? picked : pool.slice(0, 3);
  }, [prestations, salonById, selectedSalon]);

  const displayedCoiffeurs = useMemo(() => {
    const pool = coiffeurs.filter(
      (c) => c.estActif && salonById.get(c.salonId)?.estActif
    );
    if (selectedSalon) {
      return pool.filter((c) => c.salonId === selectedSalon.id);
    }
    return pool.slice(0, 4);
  }, [coiffeurs, salonById, selectedSalon]);

  const getSalonInitials = (name: string) =>
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('') || 'BB';

  return (
    <div className="relative w-full h-full flex flex-col bg-white text-[#081A33] overflow-hidden">
      {/* En-tête unifié FIXE en haut (ne défile pas avec le contenu) */}
      <div className="relative z-30 shrink-0">
        <MockupPageHeader showLogo hideContextBanner bottomFill="transparent" />
      </div>

      <div className="relative z-10 flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-white">
        {/* TOP COMBINED HERO: Light Barber Photo */}
        <section className="relative w-full overflow-hidden bg-[#F3F6FA]">
          {/* Background Barber Photo spanning seamlessly behind the top hero */}
          <img
            src={heroBarberLightImg}
            alt="Barbier BarberBook réalisant une coupe soignée"
            referrerPolicy="no-referrer"
            className={`absolute inset-y-0 right-0 h-full object-cover ${
              isDesktop
                ? 'w-[60%] object-[68%_18%]'
                : isTablet
                  ? 'w-[70%] object-[72%_18%]'
                  : 'w-[80%] object-[78%_16%]'
            }`}
          />

          {/* Smooth White/Light-Cream Left Scrim fading into the right photo */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: isDesktop
                ? 'linear-gradient(90deg, #F3F6FA 0%, #F3F6FA 36%, rgba(243,246,250,0.92) 48%, rgba(243,246,250,0.18) 68%, rgba(243,246,250,0) 82%)'
                : 'linear-gradient(90deg, #F3F6FA 0%, rgba(243,246,250,0.96) 36%, rgba(243,246,250,0.72) 54%, rgba(243,246,250,0.1) 76%, rgba(243,246,250,0) 92%)',
            }}
          />

          {/* Compact Auth pills (Se connecter / Inscription) sur l'accueil public */}
          <div
            className={`relative z-20 mx-auto flex justify-end gap-2 ${
              isDesktop ? 'max-w-[1160px] px-8 pt-2' : 'px-4 pt-2'
            }`}
          >
            <button
              type="button"
              onClick={onNavigateLogin}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#091C36]/90 border border-[#F4C852] text-white text-[11px] font-semibold hover:bg-[#122B4E] transition-colors whitespace-nowrap cursor-pointer shadow-sm"
            >
              <span className="w-4 h-4 rounded-full bg-white text-[#081A33] flex items-center justify-center shrink-0">
                <User className="w-3 h-3 fill-[#081A33]" />
              </span>
              <span>Se connecter</span>
            </button>
            <button
              type="button"
              onClick={onNavigateRegister}
              className="px-3 py-1 rounded-full bg-white/90 border border-[#081A33]/20 text-[#081A33] text-[11px] font-bold hover:border-[#F4C852] transition-colors whitespace-nowrap cursor-pointer shadow-sm"
            >
              Inscription
            </button>
          </div>

          {/* Hero Copy + Golden CTA + Carousel Dots */}
          <div
            className={`relative z-20 mx-auto ${
              isDesktop
                ? 'max-w-[1160px] px-8 pt-10 pb-10 min-h-[290px]'
                : isTablet
                  ? 'px-6 pt-8 pb-8 min-h-[250px]'
                  : 'px-4 pt-6 pb-6 min-h-[224px]'
            } flex flex-col justify-between`}
          >
            <div
              className={
                isDesktop
                  ? 'max-w-[520px]'
                  : isTablet
                    ? 'max-w-[380px]'
                    : 'max-w-[235px]'
              }
            >
              <h1
                className={`font-extrabold leading-[1.05] tracking-tight ${
                  isDesktop
                    ? 'text-[46px]'
                    : isTablet
                      ? 'text-[36px]'
                      : 'text-[29px]'
                }`}
              >
                <span className="block text-[#081A33]">{slide.titleLine1}</span>
                <span className="block text-[#F0B228] mt-0.5">
                  {slide.titleLine2}
                </span>
              </h1>

              <p
                className={`mt-2.5 text-[#14253D] font-medium leading-snug ${
                  isDesktop ? 'text-[16px]' : isTablet ? 'text-[14px]' : 'text-[12.5px]'
                }`}
              >
                {slide.subtitle}
              </p>

              <button
                type="button"
                onClick={onNavigateSalons}
                className="mt-4 inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full text-[#081A33] text-[12.5px] sm:text-[14px] font-extrabold border border-[#FFF2BE] shadow-[0_6px_18px_rgba(232,174,36,0.42)] hover:brightness-105 active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer min-h-[44px]"
                style={{
                  background:
                    'linear-gradient(180deg, #FCE79A 0%, #F4C041 55%, #D9951B 100%)',
                }}
              >
                <Calendar className="w-4 h-4 shrink-0" strokeWidth={2.4} />
                <span>Réserver un rendez-vous</span>
                <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2.6} />
              </button>
            </div>

            {/* Carousel Dots */}
            <div className="mt-5 flex items-center justify-center gap-2">
              {HERO_SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Diapositive ${idx + 1}`}
                  onClick={() => setHeroSlide(idx)}
                  className={`h-2.5 rounded-full transition-all cursor-pointer shadow-sm ${
                    heroSlide === idx
                      ? 'w-6 bg-[#F0B228]'
                      : 'w-2.5 bg-white/90 border border-[#CBD5E1] hover:bg-[#FCE79A]'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Sweeping Dark Navy Wave Band with the 4 Glassy Quick-Access Cards (exact match to mockup!) */}
          <div className="relative z-20 w-full -mt-2">
            {/* Top gold wave edge curving down then up right */}
            <svg
              viewBox="0 0 430 34"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="block w-full h-[26px] sm:h-[32px]"
            >
              <defs>
                <linearGradient id="accBandTopGold" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#E4A932" />
                  <stop offset="48%" stopColor="#FFE99F" />
                  <stop offset="100%" stopColor="#D99820" />
                </linearGradient>
              </defs>
              <path
                d="M0,4 C135,34 275,34 430,2 L430,34 L0,34 Z"
                fill="url(#accBandTopGold)"
              />
              <path
                d="M0,12 C135,40 275,38 430,10 L430,34 L0,34 Z"
                fill="#071934"
              />
            </svg>

            {/* Navy Card Strip */}
            <div className="bg-gradient-to-b from-[#071934] to-[#051226] px-3 sm:px-6 pb-3 pt-1">
              <div
                className={`mx-auto grid grid-cols-4 gap-2 sm:gap-3.5 ${
                  isDesktop ? 'max-w-[1100px]' : ''
                }`}
              >
                {[
                  { icon: CalendarDays, label: 'Réserver', action: () => selectedSalon ? onSelectSalon(selectedSalon.id) : onNavigateSalons() },
                  { icon: Scissors, label: 'Prestations', action: onNavigatePrestations },
                  { icon: Users, label: 'Coiffeurs', action: onNavigateCoiffeurs },
                  { icon: MapPin, label: 'Le salon', action: () => selectedSalon ? onSelectSalon(selectedSalon.id) : onNavigateSalons() },
                ].map(({ icon: Icon, label, action }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={action}
                    className={`rounded-2xl border border-[#456B9E]/45 hover:border-[#F4C852]/80 transition-all flex shadow-[inset_0_1px_1px_rgba(255,255,255,0.18),0_6px_16px_rgba(0,0,0,0.28)] cursor-pointer active:scale-[0.98] ${
                      isDesktop
                        ? 'flex-row items-center justify-center gap-3 py-4 px-4'
                        : 'flex-col items-center justify-center py-3 px-1 gap-1.5 min-h-[74px]'
                    }`}
                    style={{
                      background:
                        'linear-gradient(160deg, rgba(22,52,96,0.92) 0%, rgba(9,26,52,0.95) 100%)',
                    }}
                  >
                    <Icon
                      className="w-6 h-6 text-[#F5C64A] shrink-0"
                      strokeWidth={2.1}
                    />
                    <span className="text-[11px] sm:text-[13px] font-semibold text-white truncate max-w-full">
                      {label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Bottom sweeping gold curve into pure white body */}
            <svg
              viewBox="0 0 430 32"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="block w-full h-[24px] sm:h-[30px] bg-white"
            >
              <defs>
                <linearGradient id="accBandBotGold" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#E6AE36" />
                  <stop offset="50%" stopColor="#FFE99E" />
                  <stop offset="100%" stopColor="#D7971D" />
                </linearGradient>
              </defs>
              <path
                d="M0,0 L430,0 L430,10 C320,34 150,34 0,6 Z"
                fill="url(#accBandBotGold)"
              />
              <path
                d="M0,0 L430,0 L430,2 C320,26 150,26 0,0 Z"
                fill="#051226"
              />
            </svg>
          </div>
        </section>

        {/* WHITE BODY: Exact match to mockup (Salons à découvrir + Prestations populaires + Nos coiffeurs) */}
        <div
          className={`mx-auto bg-white ${
            isDesktop
              ? 'max-w-[1160px] px-8 pt-6 pb-10 space-y-8'
              : isTablet
                ? 'px-6 pt-5 pb-8 space-y-6'
                : 'px-3.5 pt-3 pb-6 space-y-6'
          }`}
        >
          {/* Section 1: Salons à découvrir (2-by-2 enlarged cards, all text fully visible) */}
          <section>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-1.5 h-6 rounded-full bg-[#F2B834] shrink-0" />
                <h2 className="text-[19px] sm:text-[22px] font-extrabold text-[#081A33] tracking-tight">
                  Salons à découvrir
                </h2>
              </div>
              <button
                type="button"
                onClick={onNavigateSalons}
                className="inline-flex items-center gap-1 text-[13px] sm:text-[14px] font-bold text-[#D99A1E] hover:text-[#B87A14] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Voir tous</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3.5 sm:gap-5">
              {activeSalons.map((salon, idx) => {
                const isSelected = selectedSalon?.id === salon.id;
                const isLastOdd =
                  activeSalons.length % 2 === 1 && idx === activeSalons.length - 1;
                return (
                  <article
                    key={salon.id}
                    onClick={() =>
                      setSelectedSalonId((prev) => (prev === salon.id ? '' : salon.id))
                    }
                    className={`${
                      isLastOdd ? 'col-span-2' : ''
                    } rounded-[20px] bg-white overflow-hidden transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'ring-2 ring-[#F2B834] border border-[#F2B834] shadow-[0_10px_24px_rgba(233,174,44,0.22)]'
                        : 'border border-[#E8EDF4] shadow-[0_6px_20px_rgba(8,26,51,0.08)] hover:border-[#D7AE68]'
                    }`}
                  >
                    {/* Clean edge-to-edge salon cover photo */}
                    <div
                      className={`w-full bg-[#081A33] overflow-hidden ${
                        isLastOdd
                          ? 'h-[148px] sm:h-[180px]'
                          : 'h-[126px] sm:h-[164px]'
                      }`}
                    >
                      <img
                        src={salon.couvertureImage}
                        alt={salon.nom}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Monogram + Full Salon Name & Location + Navy Pill CTA */}
                    <div className="p-3 sm:p-4 flex flex-col gap-3 flex-1 justify-between">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#061224] border border-[#E5B84B]/70 flex items-center justify-center shrink-0 shadow-sm">
                          <span
                            className="text-[13px] sm:text-[15px] font-bold tracking-tight text-[#F4C852]"
                            style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                          >
                            {getSalonInitials(salon.nom)}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-[14.5px] sm:text-[16.5px] font-extrabold text-[#081A33] leading-snug break-words">
                            {salon.nom}
                          </h3>
                          <p className="mt-1 flex items-start gap-1 text-[11.5px] sm:text-[12.5px] text-[#334155] leading-snug">
                            <MapPin className="w-3.5 h-3.5 text-[#081A33] fill-[#081A33]/15 shrink-0 mt-0.5" />
                            <span>
                              {salon.quartier}, {salon.commune}, Conakry
                            </span>
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectSalon(salon.id);
                        }}
                        className="w-full h-[38px] sm:h-[42px] rounded-full bg-[#081A33] hover:bg-[#132E55] text-white text-[12px] sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span>Voir le salon</span>
                        <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.5} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Section 2: Prestations populaires (2-by-2 enlarged cards, all text fully visible) */}
          <section>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 min-w-0 flex-wrap">
                <span className="w-1.5 h-6 rounded-full bg-[#F2B834] shrink-0" />
                <h2 className="text-[19px] sm:text-[22px] font-extrabold text-[#081A33] tracking-tight">
                  Prestations populaires
                </h2>
                {selectedSalon && (
                  <button
                    type="button"
                    onClick={() => setSelectedSalonId('')}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFF5D6] border border-[#F0C24B]/60 text-[#7A510E] text-[11px] font-bold cursor-pointer hover:bg-[#FDECB8]"
                  >
                    <span>{selectedSalon.nom}</span>
                    <X className="w-3 h-3 shrink-0" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={onNavigatePrestations}
                className="inline-flex items-center gap-1 text-[12px] sm:text-[13.5px] font-bold text-[#D99A1E] hover:text-[#B87A14] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="hidden sm:inline">Voir toutes les prestations</span>
                <span className="sm:hidden">Voir toutes</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
              </button>
            </div>

            {displayedPrestations.length === 0 ? (
              <div className="rounded-2xl bg-[#F8FAFD] border border-[#E2E8F0] p-5 text-center text-[13px] text-[#475569]">
                Aucune prestation active n’est encore configurée pour ce salon.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3.5 sm:gap-5">
                {displayedPrestations.map((service, idx) => {
                  const salon = salonById.get(service.salonId);
                  const isLastOdd =
                    displayedPrestations.length % 2 === 1 &&
                    idx === displayedPrestations.length - 1;
                  return (
                    <article
                      key={service.id}
                      onClick={() => onSelectPrestation(service.salonId, service.id)}
                      className={`${
                        isLastOdd ? 'col-span-2' : ''
                      } rounded-[20px] bg-white border border-[#E8EDF4] shadow-[0_6px_20px_rgba(8,26,51,0.08)] overflow-hidden transition-all hover:border-[#D7AE68] cursor-pointer flex flex-col justify-between`}
                    >
                      <div
                        className={`w-full bg-[#E9EEF5] overflow-hidden ${
                          isLastOdd
                            ? 'h-[144px] sm:h-[172px]'
                            : 'h-[120px] sm:h-[154px]'
                        }`}
                      >
                        <img
                          src={pickPrestationImage(service.nom)}
                          alt={service.nom}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="p-3 sm:p-4 flex flex-col gap-2.5 flex-1 justify-between">
                        <div>
                          <h3 className="text-[14.5px] sm:text-[16px] font-extrabold text-[#081A33] leading-snug break-words">
                            {service.nom}
                          </h3>
                          <p className="mt-1 text-[12px] sm:text-[13px] text-[#475569] leading-snug">
                            {salon?.nom ?? 'Salon BarberBook'}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <span className="inline-flex items-center gap-1 text-[12px] sm:text-[12.5px] font-medium text-[#1E2E46] tabular-nums whitespace-nowrap">
                            <Clock className="w-3.5 h-3.5 text-[#081A33] shrink-0" />
                            <span>{service.dureeMinutes} min</span>
                          </span>

                          <span
                            className="px-3 py-1 rounded-full text-[11.5px] sm:text-[12.5px] font-extrabold text-[#081A33] tabular-nums whitespace-nowrap shadow-[0_3px_10px_rgba(240,182,42,0.32)]"
                            style={{
                              background:
                                'linear-gradient(180deg, #FDE28A 0%, #F5BE32 100%)',
                            }}
                          >
                            {formatGnf(service.prixGnf)}
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Section 3: Nos coiffeurs (2-by-2 enlarged portrait cards, zero ratings per V3.0 §20.11) */}
          <section>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-1.5 h-6 rounded-full bg-[#F2B834] shrink-0" />
                <h2 className="text-[19px] sm:text-[22px] font-extrabold text-[#081A33] tracking-tight">
                  Nos coiffeurs
                </h2>
              </div>
            </div>

            {displayedCoiffeurs.length === 0 ? (
              <div className="rounded-2xl bg-[#F8FAFD] border border-[#E2E8F0] p-5 text-center text-[13px] text-[#475569]">
                Aucun coiffeur actif rattaché à ce salon pour le moment.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3.5 sm:gap-5">
                {displayedCoiffeurs.map((barber) => {
                  const fullName = `${barber.prenom} ${barber.nom}`;
                  return (
                    <article
                      key={barber.id}
                      onClick={() => onSelectSalon(barber.salonId)}
                      className="rounded-[20px] bg-white border border-[#E8EDF4] shadow-[0_6px_18px_rgba(8,26,51,0.08)] overflow-hidden transition-all hover:border-[#D7AE68] cursor-pointer"
                    >
                      <div className="w-full h-[156px] sm:h-[196px] bg-[#E9EEF5] overflow-hidden">
                        <img
                          src={BARBER_AVATARS[barber.id] || BARBER_AVATARS['c-bb-2']}
                          alt={fullName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                      <div className="py-3 px-2.5 text-center bg-white">
                        <h3 className="text-[14px] sm:text-[15.5px] font-extrabold text-[#081A33] leading-snug break-words">
                          {fullName}
                        </h3>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>

      <BarberBottomNav
        activeTab="accueil"
        secondTab="prestations"
        centerLabel="Réserver"
        centerIcon="book"
        surfaceClassName="bg-white"
        onHome={() => {}}
        onSecond={() => onNavigatePrestations?.()}
        onCenter={onNavigateSalons}
        onCoiffeurs={() => onNavigateCoiffeurs?.()}
        onAccount={() => onNavigateLogin?.()}
      />
    </div>
  );
};
