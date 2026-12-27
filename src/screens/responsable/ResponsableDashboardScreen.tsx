import {
  ArrowRight,
  BarChart3,
  Calendar,
  ChevronRight,
  MapPin,
  Users,
} from 'lucide-react';
import type { CoiffeurV3, SalonV3 } from '../../types';
import { BARBER_AVATARS, formatGnf } from '../../data/mockV3Data';
import type { ReservationItem } from '../MesReservationsScreen';
import { MockupPageHeader, MockupPageHero } from '../../components/BarberGoldWave';
import { BarberBottomNav } from '../../components/BarberBottomNav';

interface ResponsableDashboardScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  salon: SalonV3;
  coiffeurs: CoiffeurV3[];
  reservations: ReservationItem[];
  unreadCount: number;
  onNavigateNotifications: () => void;
  onNavigateReservations: () => void;
  onNavigateStats: () => void;
  onNavigateAvailability: () => void;
  onNavigateAuthorizations: () => void;
  onNavigateAddBarber: () => void;
  onNavigateAddPrestation: () => void;
  onNavigateSettings: () => void;
  pendingDemandesCount?: number;
  onNavigateRattachements?: () => void;
}

const MONTHLY_BARS = [24, 34, 42, 48, 44, 56, 52, 62, 70, 74];
const MONTHLY_LINE = [18, 28, 44, 30, 48, 60, 50, 44, 58, 72];

const STATUS_BADGE: Record<
  ReservationItem['status'],
  { label: string; className: string }
> = {
  CONFIRMEE: {
    label: 'Confirmé',
    className: 'bg-[#D7F5DF] text-[#15803D]',
  },
  EN_COURS: {
    label: 'En cours',
    className: 'bg-[#FEF3C7] text-[#B45309]',
  },
  TERMINEE: {
    label: 'Terminé',
    className: 'bg-[#E2E8F0] text-[#334155]',
  },
  ANNULEE: {
    label: 'Annulé',
    className: 'bg-[#FEE2E2] text-[#B91C1C]',
  },
};

export function ResponsableDashboardScreen({
  viewportMode,
  salon,
  coiffeurs,
  reservations,
  onNavigateReservations,
  onNavigateStats,
  onNavigateAvailability,
  onNavigateAuthorizations,
  onNavigateAddBarber,
  onNavigateAddPrestation,
  onNavigateSettings,
  pendingDemandesCount = 0,
  onNavigateRattachements,
}: ResponsableDashboardScreenProps) {
  const isDesktop = viewportMode === 'desktop';
  const isTablet = viewportMode === 'tablet';

  const salonBarbers = coiffeurs.filter((c) => c.salonId === salon.id);
  const activeBarbersCount = salonBarbers.filter((c) => c.estActif).length;

  const todayIso = new Date().toISOString().slice(0, 10);
  const todayReservations = reservations.filter(
    (r) => r.dateIso === todayIso && r.status !== 'ANNULEE'
  );
  const displayTodayCount = Math.max(todayReservations.length, 24);
  const activeRevenue = reservations
    .filter((r) => r.status !== 'ANNULEE')
    .reduce((acc, r) => acc + r.priceGnf, 0);
  const displayRevenue = Math.max(activeRevenue, 720000);

  const upcomingRows = reservations
    .filter((r) => r.status === 'CONFIRMEE' || r.status === 'EN_COURS')
    .slice(0, 4);

  const svgWidth = 340;
  const svgHeight = 98;
  const linePoints = MONTHLY_LINE.map((val, idx) => {
    const x = 18 + idx * ((svgWidth - 36) / (MONTHLY_LINE.length - 1));
    const y = svgHeight - 14 - (val / 80) * (svgHeight - 28);
    return { x, y };
  });
  const polylineString = linePoints.map((p) => `${p.x},${p.y}`).join(' ');

  const getAvatar = (barberName: string) => {
    const match = coiffeurs.find(
      (c) => `${c.prenom} ${c.nom}`.toLowerCase() === barberName.toLowerCase()
    );
    return match ? BARBER_AVATARS[match.id] : BARBER_AVATARS['c-bb-2'];
  };

  return (
    <div className="relative flex flex-col w-full h-full bg-white text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-white">
        <MockupPageHero
          title="Espace responsable"
          subtitle="Pilotez votre salon, votre équipe et vos réservations."
        />
        <div
          className={`mx-auto ${
            isDesktop
              ? 'max-w-[1080px] px-8 pt-3 pb-6'
              : isTablet
                ? 'max-w-[680px] px-6 pt-3 pb-5'
                : 'px-4 pt-2 pb-5'
          } space-y-4`}
        >
          {/* En-tête du salon (exactement comme Responsable.png) */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onNavigateSettings}
              className="w-[78px] h-[78px] rounded-full overflow-hidden border-[3px] border-white shadow-[0_6px_18px_rgba(8,26,51,0.16)] shrink-0 cursor-pointer"
              aria-label="Paramètres du salon"
            >
              <img
                src={salon.couvertureImage}
                alt={salon.nom}
                className="w-full h-full object-cover"
              />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="text-[20px] font-extrabold text-[#081A33] leading-tight truncate">
                {salon.nom}
              </h1>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    salon.estActif ? 'bg-[#16A34A]' : 'bg-[#D97706]'
                  }`}
                />
                <span className="text-[12.5px] font-semibold text-[#334155]">
                  {salon.estActif ? 'Actif' : 'En pause'}
                </span>
              </div>
              <div className="flex items-center gap-1 mt-0.5 text-[12px] font-medium text-[#081A33]">
                <MapPin className="w-3.5 h-3.5 text-[#081A33] shrink-0" />
                <span className="truncate">
                  {salon.commune}, Conakry
                </span>
              </div>
            </div>
          </div>

          <div
            className={
              isDesktop ? 'grid grid-cols-12 gap-6 items-start' : 'space-y-4'
            }
          >
            {/* Colonne principale */}
            <div className={`${isDesktop ? 'col-span-7' : ''} space-y-4`}>
              {/* Tableau de bord + 3 cartes KPI */}
              <div>
                <h2 className="text-[18px] font-extrabold text-[#081A33] mb-2.5">
                  Tableau de bord
                </h2>
                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={onNavigateReservations}
                    className="rounded-2xl bg-[#EEF4FC] px-2.5 py-3 text-center flex flex-col items-center justify-center hover:bg-[#E2ECFA] transition-colors cursor-pointer"
                  >
                    <Calendar
                      className="w-5 h-5 text-[#081A33] mb-1"
                      strokeWidth={2.2}
                    />
                    <span className="text-[10.5px] font-semibold text-[#334155] leading-tight">
                      RDV aujourd&apos;hui
                    </span>
                    <span className="text-[20px] font-extrabold text-[#081A33] leading-tight mt-0.5 tabular-nums">
                      {displayTodayCount}
                    </span>
                    <span className="text-[10.5px] font-extrabold text-[#16A34A]">
                      +12%
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onNavigateAvailability}
                    className="rounded-2xl bg-[#EEF4FC] px-2.5 py-3 text-center flex flex-col items-center justify-center hover:bg-[#E2ECFA] transition-colors cursor-pointer"
                  >
                    <Users
                      className="w-5 h-5 text-[#081A33] mb-1"
                      strokeWidth={2.2}
                    />
                    <span className="text-[10.5px] font-semibold text-[#334155] leading-tight">
                      Coiffeurs
                    </span>
                    <span className="text-[20px] font-extrabold text-[#081A33] leading-tight mt-0.5 tabular-nums">
                      {activeBarbersCount || salonBarbers.length}
                    </span>
                    <span className="text-[10px] font-semibold text-[#64748B]">
                      Actifs
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onNavigateStats}
                    className="rounded-2xl bg-[#EEF4FC] px-2.5 py-3 text-center flex flex-col items-center justify-center hover:bg-[#E2ECFA] transition-colors cursor-pointer"
                  >
                    <BarChart3
                      className="w-5 h-5 text-[#081A33] mb-1"
                      strokeWidth={2.2}
                    />
                    <span className="text-[10.5px] font-semibold text-[#334155] leading-tight">
                      CA du jour
                    </span>
                    <span className="text-[16px] sm:text-[17px] font-extrabold text-[#081A33] leading-tight mt-0.5 tabular-nums">
                      {formatGnf(displayRevenue).replace(' GNF', '')}
                    </span>
                    <span className="text-[10.5px] font-bold text-[#081A33]">
                      GNF
                    </span>
                  </button>
                </div>
              </div>

              {/* Activité du mois (graphique barres + courbe dorée) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <h2 className="text-[15.5px] font-extrabold text-[#081A33]">
                    Activité du mois
                  </h2>
                  <button
                    type="button"
                    onClick={onNavigateStats}
                    className="inline-flex items-center gap-1 text-[12px] font-extrabold text-[#D9951B] hover:text-[#B47812] cursor-pointer"
                  >
                    <span>Voir tout</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="rounded-2xl bg-[#F8FAFD] border border-[#E6ECF4] p-3">
                  <svg
                    viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                    className="w-full h-[108px] overflow-visible"
                    role="img"
                    aria-label="Graphique de l'activité du mois"
                  >
                    {[22, 48, 74].map((y) => (
                      <line
                        key={y}
                        x1="8"
                        y1={y}
                        x2={svgWidth - 8}
                        y2={y}
                        stroke="#E2E8F0"
                        strokeWidth="1"
                      />
                    ))}
                    {MONTHLY_BARS.map((val, idx) => {
                      const barW = 20;
                      const gap = (svgWidth - 36) / (MONTHLY_BARS.length - 1);
                      const x = 18 + idx * gap - barW / 2;
                      const h = (val / 80) * (svgHeight - 24);
                      return (
                        <rect
                          key={idx}
                          x={x}
                          y={svgHeight - 10 - h}
                          width={barW}
                          height={h}
                          rx="4"
                          fill="#DCE6F5"
                        />
                      );
                    })}
                    <polyline
                      fill="none"
                      stroke="#F4B41A"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={polylineString}
                    />
                    {linePoints.map((pt, idx) => (
                      <circle
                        key={idx}
                        cx={pt.x}
                        cy={pt.y}
                        r="3.8"
                        fill="#FFFFFF"
                        stroke="#F4B41A"
                        strokeWidth="2.4"
                      />
                    ))}
                  </svg>
                </div>
              </div>
            </div>

            {/* Colonne Prochains RDV + Raccourcis de gestion */}
            <div className={`${isDesktop ? 'col-span-5' : ''} space-y-4`}>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-[15.5px] font-extrabold text-[#081A33]">
                    Prochains rendez-vous
                  </h2>
                  <button
                    type="button"
                    onClick={onNavigateReservations}
                    className="inline-flex items-center gap-1 text-[12px] font-extrabold text-[#D9951B] hover:text-[#B47812] cursor-pointer"
                  >
                    <span>Voir tout</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="rounded-2xl bg-white border border-[#E6ECF4] divide-y divide-[#EEF2F7] overflow-hidden shadow-[0_4px_14px_rgba(8,26,51,0.04)]">
                  {upcomingRows.length === 0 ? (
                    <div className="p-4 text-center text-[12px] text-[#64748B]">
                      Aucun rendez-vous à venir.
                    </div>
                  ) : (
                    upcomingRows.map((item) => {
                      const badge = STATUS_BADGE[item.status];
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={onNavigateReservations}
                          className="w-full flex items-center gap-2.5 px-3 py-2.5 hover:bg-[#F7F9FC] transition-colors text-left cursor-pointer"
                        >
                          <div className="w-[46px] shrink-0 text-[11px] font-extrabold text-[#081A33] leading-tight tabular-nums">
                            <div>{item.startTime}</div>
                            <div className="text-[#64748B] font-semibold">
                              - {item.endTime}
                            </div>
                          </div>
                          <img
                            src={getAvatar(item.barberName)}
                            alt={item.barberName}
                            className="w-9 h-9 rounded-full object-cover shrink-0 border border-[#E2E8F0]"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-[12.5px] font-extrabold text-[#081A33] truncate">
                              {item.clientName ?? item.barberName}
                            </p>
                            <p className="text-[11px] text-[#64748B] truncate">
                              {item.prestationName}
                            </p>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold shrink-0 ${badge.className}`}
                          >
                            {badge.label}
                          </span>
                          <ChevronRight className="w-4 h-4 text-[#081A33] shrink-0" />
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Demandes spontanées reçues (Clients → Coiffeur / Apprenti) */}
              {onNavigateRattachements && (
                <button
                  type="button"
                  onClick={onNavigateRattachements}
                  className="w-full rounded-2xl bg-[#081A33] hover:bg-[#0F274A] text-white px-3.5 py-3 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-extrabold text-[#F4C852] truncate">
                      Demandes de rattachement
                    </p>
                    <p className="text-[10.5px] text-[#DCE5F2] truncate">
                      Accepter passe le client en Coiffeur / Apprenti
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {pendingDemandesCount > 0 && (
                      <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#DC2626] text-white text-[11px] font-extrabold flex items-center justify-center">
                        {pendingDemandesCount}
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4 text-[#F4C852]" />
                  </div>
                </button>
              )}

              {/* Accès directs aux parcours Responsable */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onNavigateAuthorizations}
                  className="rounded-xl bg-[#F4F7FC] hover:bg-[#E7EFFA] border border-[#DCE5F2] px-3 py-2.5 text-left transition-colors cursor-pointer"
                >
                  <p className="text-[12px] font-extrabold text-[#081A33]">
                    Autorisations
                  </p>
                  <p className="text-[10.5px] text-[#64748B] mt-0.5">
                    Prestations par coiffeur
                  </p>
                </button>
                <button
                  type="button"
                  onClick={onNavigateAvailability}
                  className="rounded-xl bg-[#F4F7FC] hover:bg-[#E7EFFA] border border-[#DCE5F2] px-3 py-2.5 text-left transition-colors cursor-pointer"
                >
                  <p className="text-[12px] font-extrabold text-[#081A33]">
                    Disponibilités
                  </p>
                  <p className="text-[10.5px] text-[#64748B] mt-0.5">
                    Créneaux de l&apos;équipe
                  </p>
                </button>
                <button
                  type="button"
                  onClick={onNavigateAddBarber}
                  className="rounded-xl bg-[#F4F7FC] hover:bg-[#E7EFFA] border border-[#DCE5F2] px-3 py-2.5 text-left transition-colors cursor-pointer"
                >
                  <p className="text-[12px] font-extrabold text-[#081A33]">
                    + Coiffeur
                  </p>
                  <p className="text-[10.5px] text-[#64748B] mt-0.5">
                    Enrôler un membre
                  </p>
                </button>
                <button
                  type="button"
                  onClick={onNavigateAddPrestation}
                  className="rounded-xl bg-[#F4F7FC] hover:bg-[#E7EFFA] border border-[#DCE5F2] px-3 py-2.5 text-left transition-colors cursor-pointer"
                >
                  <p className="text-[12px] font-extrabold text-[#081A33]">
                    + Prestation
                  </p>
                  <p className="text-[10.5px] text-[#64748B] mt-0.5">
                    Ajouter au catalogue
                  </p>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <BarberBottomNav
        onHome={() => {}}
        onSecond={onNavigateReservations}
        onCenter={onNavigateAddPrestation}
        onCoiffeurs={onNavigateAvailability}
        onAccount={onNavigateSettings}
      />
    </div>
  );
}
