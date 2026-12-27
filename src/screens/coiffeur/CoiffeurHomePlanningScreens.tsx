import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Calendar,
  CalendarOff,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Play,
  XCircle,
} from 'lucide-react';
import type { CoiffeurV3, SalonV3 } from '../../types';
import { BARBER_AVATARS } from '../../data/mockV3Data';
import type { ReservationItem, ReservationStatus } from '../MesReservationsScreen';
import { MockupPageHeader, MockupPageHero } from '../../components/BarberGoldWave';
import { BarberBottomNav } from '../../components/BarberBottomNav';

const GOLD_BTN = {
  background: 'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
};

const STATUS_META: Record<
  ReservationStatus,
  { label: string; badge: string; rowBg: string; iconBg: string }
> = {
  CONFIRMEE: {
    label: 'Confirmé',
    badge: 'bg-[#D7F5DF] text-[#15803D]',
    rowBg: 'bg-[#EAF8EE] border-[#BBF7D0]',
    iconBg: 'bg-[#16A34A] text-white',
  },
  EN_COURS: {
    label: 'En cours',
    badge: 'bg-[#FEF3C7] text-[#B45309]',
    rowBg: 'bg-[#FEF7E0] border-[#FDE68A]',
    iconBg: 'bg-[#F59E0B] text-white',
  },
  TERMINEE: {
    label: 'Terminé',
    badge: 'bg-[#E2E8F0] text-[#334155]',
    rowBg: 'bg-[#F4F7FC] border-[#DCE5F2]',
    iconBg: 'bg-[#64748B] text-white',
  },
  ANNULEE: {
    label: 'Annulé',
    badge: 'bg-[#FEE2E2] text-[#B91C1C]',
    rowBg: 'bg-[#FEF2F2] border-[#FECACA]',
    iconBg: 'bg-[#DC2626] text-white',
  },
};

/* ------------------------------------------------------------------ */
/* Écran 1 : Accueil Coiffeur / Apprenti                              */
/* ------------------------------------------------------------------ */
interface CoiffeurDashboardScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  barber: CoiffeurV3;
  salon: SalonV3;
  reservations: ReservationItem[];
  unreadCount: number;
  onSelectReservation: (item: ReservationItem) => void;
  onNavigatePlanning: () => void;
  onNavigateNotifications: () => void;
  onNavigateRattachements: () => void;
  onNavigateProfile: () => void;
}

export function CoiffeurDashboardScreen({
  viewportMode,
  barber,
  salon,
  reservations,
  onSelectReservation,
  onNavigatePlanning,
  onNavigateRattachements,
  onNavigateProfile,
}: CoiffeurDashboardScreenProps) {
  const isDesktop = viewportMode === 'desktop';
  const isTablet = viewportMode === 'tablet';

  const avatar = BARBER_AVATARS[barber.id] ?? BARBER_AVATARS['c-bb-2'];
  const barberRes = reservations.filter((r) => r.status !== 'ANNULEE');
  const todayCount = Math.max(barberRes.length, 5);
  const doneCount = Math.max(
    reservations.filter((r) => r.status === 'TERMINEE').length,
    3
  );
  const confirmedCount = Math.max(
    reservations.filter((r) => r.status === 'CONFIRMEE').length,
    2
  );
  const nextItems = reservations.slice(0, 4);

  return (
    <div className="relative flex flex-col w-full h-full bg-white text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-white">
        <MockupPageHero
          title="Espace coiffeur"
          subtitle="Votre journée, vos clients et vos créneaux."
        />
        <div
          className={`mx-auto ${
            isDesktop
              ? 'max-w-[1040px] px-8 pt-3 pb-6'
              : isTablet
                ? 'max-w-[680px] px-6 pt-3 pb-5'
                : 'px-4 pt-2 pb-5'
          } space-y-4`}
        >
          {/* Bandeau Bonjour + portrait circulaire */}
          <div className="relative rounded-2xl bg-gradient-to-r from-[#F8FAFD] via-white to-[#EEF4FC] border border-[#E6ECF4] p-3.5 flex items-center gap-3.5 overflow-hidden">
            <img
              src={avatar}
              alt={`${barber.prenom} ${barber.nom}`}
              className="w-[66px] h-[66px] rounded-full object-cover border-[3px] border-white shadow-[0_6px_16px_rgba(8,26,51,0.16)] shrink-0 relative z-10"
            />
            <div className="min-w-0 flex-1 relative z-10">
              <h1 className="text-[19px] font-extrabold text-[#081A33] leading-tight truncate">
                Bonjour, {barber.prenom} 👋
              </h1>
              <p className="text-[12.5px] font-bold text-[#334155] truncate mt-0.5">
                {salon.nom}
              </p>
              <div className="flex items-center gap-1 text-[11.5px] text-[#081A33] mt-0.5">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{salon.commune}, Conakry</span>
              </div>
            </div>
            <img
              src={avatar}
              alt=""
              aria-hidden="true"
              className="hidden sm:block absolute -right-4 top-0 h-full w-32 object-cover opacity-20 pointer-events-none"
            />
          </div>

          {/* 3 cartes KPI (strictement V3.0 : Aujourd'hui / Terminés / Confirmés) */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-[#EEF4FC] py-3 px-2 text-center flex flex-col items-center">
              <Calendar className="w-5 h-5 text-[#081A33] mb-1" />
              <span className="text-[10.5px] font-semibold text-[#334155]">
                Aujourd&apos;hui
              </span>
              <span className="text-[22px] font-extrabold text-[#081A33] leading-tight tabular-nums mt-0.5">
                {todayCount}
              </span>
              <span className="text-[10px] font-bold text-[#16A34A]">
                Rendez-vous
              </span>
            </div>

            <div className="rounded-2xl bg-[#EEF4FC] py-3 px-2 text-center flex flex-col items-center">
              <CheckCircle2 className="w-5 h-5 text-[#16A34A] mb-1" />
              <span className="text-[10.5px] font-semibold text-[#334155]">
                Terminés
              </span>
              <span className="text-[22px] font-extrabold text-[#081A33] leading-tight tabular-nums mt-0.5">
                {doneCount}
              </span>
              <span className="text-[10px] font-semibold text-[#64748B]">
                Clôturés
              </span>
            </div>

            <div className="rounded-2xl bg-[#EEF4FC] py-3 px-2 text-center flex flex-col items-center">
              <Clock className="w-5 h-5 text-[#D9951B] mb-1" />
              <span className="text-[10.5px] font-semibold text-[#334155]">
                Confirmés
              </span>
              <span className="text-[22px] font-extrabold text-[#081A33] leading-tight tabular-nums mt-0.5">
                {confirmedCount}
              </span>
              <span className="text-[10px] font-semibold text-[#B45309]">
                À venir
              </span>
            </div>
          </div>

          <div
            className={
              isDesktop ? 'grid grid-cols-12 gap-5 items-start' : 'space-y-4'
            }
          >
            {/* Prochains rendez-vous */}
            <div className={isDesktop ? 'col-span-8' : ''}>
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-[15.5px] font-extrabold text-[#081A33]">
                  Prochains rendez-vous
                </h2>
                <button
                  type="button"
                  onClick={onNavigatePlanning}
                  className="inline-flex items-center gap-1 text-[12px] font-extrabold text-[#D9951B] cursor-pointer"
                >
                  <span>Voir tout</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="rounded-2xl bg-white border border-[#E6ECF4] divide-y divide-[#EEF2F7] overflow-hidden shadow-[0_4px_14px_rgba(8,26,51,0.04)]">
                {nextItems.map((item) => {
                  const meta = STATUS_META[item.status];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectReservation(item)}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 hover:bg-[#F7F9FC] transition-colors text-left cursor-pointer"
                    >
                      <div className="w-[46px] shrink-0 text-[11px] font-extrabold text-[#081A33] leading-tight tabular-nums">
                        <div>{item.startTime}</div>
                        <div className="text-[#64748B] font-semibold">
                          - {item.endTime}
                        </div>
                      </div>
                      <img
                        src={BARBER_AVATARS['c-bb-3']}
                        alt={item.clientName ?? 'Client'}
                        className="w-9 h-9 rounded-full object-cover border border-[#E2E8F0] shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[12.5px] font-extrabold text-[#081A33] truncate">
                          {item.clientName ?? 'Client BarberBook'}
                        </p>
                        <p className="text-[11px] text-[#64748B] truncate">
                          {item.prestationName}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold shrink-0 ${meta.badge}`}
                      >
                        {meta.label}
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#081A33] shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Actions principales */}
            <div className={`${isDesktop ? 'col-span-4' : ''} space-y-2.5`}>
              <button
                type="button"
                onClick={onNavigatePlanning}
                className="w-full h-[48px] rounded-full text-[14.5px] font-extrabold text-[#081A33] border border-[#FFF2BE] shadow-[0_8px_20px_rgba(244,190,56,0.35)] inline-flex items-center justify-center gap-2 cursor-pointer"
                style={GOLD_BTN}
              >
                <BarChart3 className="w-4.5 h-4.5" />
                <span>Voir mon planning</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Carte Mon salon rattaché */}
              <button
                type="button"
                onClick={onNavigateRattachements}
                className="w-full rounded-2xl bg-[#F4F7FC] hover:bg-[#E7EFFA] border border-[#DCE5F2] p-3.5 flex items-center gap-3 text-left transition-colors cursor-pointer"
              >
                <img
                  src={salon.couvertureImage}
                  alt={salon.nom}
                  className="w-12 h-12 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] font-extrabold text-[#081A33] leading-tight">
                    Salon rattaché
                  </p>
                  <p className="text-[11px] text-[#475569] mt-0.5 truncate">
                    {salon.nom} · {salon.commune}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-[#081A33] shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <BarberBottomNav
        onHome={() => {}}
        onSecond={onNavigatePlanning}
        onCenter={onNavigatePlanning}
        onCoiffeurs={() => {
          if (nextItems[0]) onSelectReservation(nextItems[0]);
        }}
        onAccount={onNavigateProfile}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Écran 2 : Mon planning (Jour / Semaine / Mois)                     */
/* ------------------------------------------------------------------ */
interface CoiffeurPlanningScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  reservations: ReservationItem[];
  onSelectReservation: (item: ReservationItem) => void;
  onNavigateAvailability: () => void;
  onBack: () => void;
  onNavigateDashboard: () => void;
  onNavigateProfile: () => void;
}

const DATE_LABELS = [
  'Ven. 23 mai 2025',
  'Sam. 24 mai 2025',
  'Dim. 25 mai 2025',
  'Lun. 26 mai 2025',
];

export function CoiffeurPlanningScreen({
  viewportMode,
  reservations,
  onSelectReservation,
  onNavigateAvailability,
  onBack,
  onNavigateDashboard,
  onNavigateProfile,
}: CoiffeurPlanningScreenProps) {
  const isDesktop = viewportMode === 'desktop';
  const isTablet = viewportMode === 'tablet';
  const [viewMode, setViewMode] = useState<'jour' | 'semaine' | 'mois'>('jour');
  const [dateIdx, setDateIdx] = useState(1);

  const renderStatusIcon = (status: ReservationStatus) => {
    if (status === 'CONFIRMEE') return <CheckCircle2 className="w-4 h-4" />;
    if (status === 'EN_COURS') return <Play className="w-3.5 h-3.5 fill-current" />;
    if (status === 'TERMINEE') return <Clock className="w-4 h-4" />;
    return <XCircle className="w-4 h-4" />;
  };

  return (
    <div className="relative flex flex-col w-full h-full bg-white text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo onBack={onBack} />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-white">
        <MockupPageHero
          title="Mon planning"
          subtitle="Consultez et gérez vos rendez-vous confirmés."
        />
        <div
          className={`mx-auto ${
            isDesktop
              ? 'max-w-[920px] px-8 pt-3 pb-6'
              : isTablet
                ? 'max-w-[660px] px-6 pt-3 pb-5'
                : 'px-4 pt-2 pb-5'
          } space-y-3.5`}
        >
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-[#FEF3C7] text-[#B45309] flex items-center justify-center">
              <Calendar className="w-4.5 h-4.5" />
            </span>
            <h1 className="text-[19px] font-extrabold text-[#081A33]">
              Mon planning
            </h1>
          </div>

          {/* Onglets Jour / Semaine / Mois */}
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['jour', 'Jour'],
                ['semaine', 'Semaine'],
                ['mois', 'Mois'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setViewMode(k)}
                className={`py-2 rounded-full text-[12.5px] font-bold transition-colors cursor-pointer ${
                  viewMode === k
                    ? 'bg-[#081A33] text-white shadow-sm'
                    : 'bg-[#EEF4FC] text-[#081A33] hover:bg-[#DCE7F7]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Sélecteur de date */}
          <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#F8FAFD] border border-[#DCE5F2]">
            <button
              type="button"
              onClick={() => setDateIdx((i) => Math.max(0, i - 1))}
              aria-label="Jour précédent"
              className="p-1 rounded-full hover:bg-[#E6ECF4] cursor-pointer"
            >
              <ChevronLeft className="w-4.5 h-4.5 text-[#081A33]" />
            </button>
            <div className="inline-flex items-center gap-2 text-[13px] font-extrabold text-[#081A33]">
              <Calendar className="w-4 h-4 text-[#081A33]" />
              <span>{DATE_LABELS[dateIdx]}</span>
            </div>
            <button
              type="button"
              onClick={() =>
                setDateIdx((i) => Math.min(DATE_LABELS.length - 1, i + 1))
              }
              aria-label="Jour suivant"
              className="p-1 rounded-full hover:bg-[#E6ECF4] cursor-pointer"
            >
              <ChevronRight className="w-4.5 h-4.5 text-[#081A33]" />
            </button>
          </div>

          {/* Timeline */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2.5">
              <span className="w-[44px] text-[11px] font-bold text-[#64748B] tabular-nums shrink-0">
                09:00
              </span>
              <div className="flex-1 h-[38px] rounded-xl border border-[#E6ECF4] bg-white px-3 flex items-center text-[11.5px] text-[#94A3B8]">
                Créneau libre
              </div>
            </div>

            {reservations.map((item) => {
              const meta = STATUS_META[item.status];
              return (
                <div key={item.id} className="flex items-center gap-2.5">
                  <div className="w-[44px] shrink-0 text-[11px] font-extrabold text-[#081A33] leading-tight tabular-nums">
                    <div>{item.startTime}</div>
                    <div className="text-[#64748B] font-semibold">
                      {item.endTime}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectReservation(item)}
                    className={`flex-1 flex items-center gap-2.5 px-3 py-2.5 rounded-2xl border text-left transition-transform active:scale-[0.99] cursor-pointer ${meta.rowBg}`}
                  >
                    <img
                      src={BARBER_AVATARS['c-bb-3']}
                      alt={item.clientName ?? 'Client'}
                      className="w-9 h-9 rounded-full object-cover border border-white shadow-sm shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-extrabold text-[#081A33] truncate">
                        {item.clientName ?? 'Client BarberBook'}
                      </p>
                      <p className="text-[11px] text-[#475569] truncate">
                        {item.prestationName}
                      </p>
                    </div>
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${meta.iconBg}`}
                    >
                      {renderStatusIcon(item.status)}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Bouton Indisponibilité */}
          <div className="pt-1">
            <button
              type="button"
              onClick={onNavigateAvailability}
              className="w-full h-[44px] rounded-full bg-white border border-[#94A3B8] hover:border-[#081A33] text-[#081A33] text-[13px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <CalendarOff className="w-4 h-4" />
              <span>Indisponibilité</span>
            </button>
          </div>
        </div>
      </div>

      <BarberBottomNav
        onHome={onNavigateDashboard}
        onSecond={() => {}}
        onCenter={() => {}}
        onCoiffeurs={() => {
          if (reservations[0]) onSelectReservation(reservations[0]);
        }}
        onAccount={onNavigateProfile}
      />
    </div>
  );
}
