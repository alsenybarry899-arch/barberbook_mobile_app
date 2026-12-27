import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Play,
  Search,
  SlidersHorizontal,
  X,
  XCircle,
} from 'lucide-react';
import type { CoiffeurV3 } from '../../types';
import { BARBER_AVATARS, formatGnf } from '../../data/mockV3Data';
import type { ReservationItem, ReservationStatus } from '../MesReservationsScreen';
import { MockupPageHeader, MockupPageHero } from '../../components/BarberGoldWave';
import { BarberBottomNav } from '../../components/BarberBottomNav';
import { useBarberToast } from '../../components/BarberToast';

interface ResponsableReservationsScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  reservations: ReservationItem[];
  coiffeurs: CoiffeurV3[];
  onUpdateStatus: (
    id: string,
    status: ReservationStatus,
    motif?: string
  ) => void;
  onBack: () => void;
  onNavigateDashboard: () => void;
  onNavigateAvailability: () => void;
  onNavigateAddPrestation: () => void;
  onNavigateSettings: () => void;
}

type PeriodFilter = 'all' | 'today' | 'upcoming';

const STATUS_META: Record<
  ReservationStatus,
  { label: string; badgeClass: string }
> = {
  CONFIRMEE: {
    label: 'Confirmé',
    badgeClass: 'bg-[#D7F5DF] text-[#15803D]',
  },
  EN_COURS: {
    label: 'En cours',
    badgeClass: 'bg-[#FEF3C7] text-[#B45309]',
  },
  TERMINEE: {
    label: 'Terminé',
    badgeClass: 'bg-[#E2E8F0] text-[#334155]',
  },
  ANNULEE: {
    label: 'Annulé',
    badgeClass: 'bg-[#FEE2E2] text-[#B91C1C]',
  },
};

export function ResponsableReservationsScreen({
  viewportMode,
  reservations,
  coiffeurs,
  onUpdateStatus,
  onBack,
  onNavigateDashboard,
  onNavigateAvailability,
  onNavigateAddPrestation,
  onNavigateSettings,
}: ResponsableReservationsScreenProps) {
  const { showToast } = useBarberToast();
  const isDesktop = viewportMode === 'desktop';
  const isTablet = viewportMode === 'tablet';

  const [periodTab, setPeriodTab] = useState<PeriodFilter>('all');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ReservationStatus | 'ALL'>('ALL');
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [selected, setSelected] = useState<ReservationItem | null>(null);
  const [cancelMotif, setCancelMotif] = useState('');

  const todayIso = new Date().toISOString().slice(0, 10);

  const counts = useMemo(() => {
    const today = reservations.filter((r) => r.dateIso === todayIso).length;
    const upcoming = reservations.filter(
      (r) => r.dateIso >= todayIso && r.status !== 'ANNULEE' && r.status !== 'TERMINEE'
    ).length;
    return { all: reservations.length, today, upcoming };
  }, [reservations, todayIso]);

  const filtered = useMemo(() => {
    return reservations.filter((r) => {
      if (periodTab === 'today' && r.dateIso !== todayIso) return false;
      if (
        periodTab === 'upcoming' &&
        (r.dateIso < todayIso || r.status === 'ANNULEE' || r.status === 'TERMINEE')
      ) {
        return false;
      }
      if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${r.clientName ?? ''} ${r.barberName} ${r.prestationName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [reservations, periodTab, statusFilter, search, todayIso]);

  const getAvatar = (barberName: string) => {
    const found = coiffeurs.find(
      (c) => `${c.prenom} ${c.nom}`.toLowerCase() === barberName.toLowerCase()
    );
    return found ? BARBER_AVATARS[found.id] : BARBER_AVATARS['c-bb-2'];
  };

  return (
    <div className="relative flex flex-col w-full h-full bg-white text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo onBack={onBack} />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-white">
        <MockupPageHero
          title="Gestion des réservations"
          subtitle="Suivez et validez les rendez-vous du salon."
        />
        <div
          className={`mx-auto ${
            isDesktop
              ? 'max-w-[980px] px-8 pt-3 pb-6'
              : isTablet
                ? 'max-w-[680px] px-6 pt-3 pb-5'
                : 'px-4 pt-2 pb-5'
          } space-y-3.5`}
        >
          {/* Onglets période (Toutes / Aujourd'hui / À venir) */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {(
              [
                ['all', `Toutes (${counts.all})`],
                ['today', `Aujourd'hui (${counts.today})`],
                ['upcoming', `À venir (${counts.upcoming})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setPeriodTab(key)}
                className={`px-3.5 py-2 rounded-full text-[12px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  periodTab === key
                    ? 'bg-[#081A33] text-white shadow-sm'
                    : 'bg-[#EEF4FC] text-[#081A33] hover:bg-[#DCE7F7]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Barre de recherche */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un client..."
              className="w-full h-[42px] pl-10 pr-4 rounded-full bg-[#F8FAFD] border border-[#DCE5F2] text-[13px] text-[#081A33] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#081A33]"
            />
          </div>

          {/* Liste des réservations (statuts V3.0 : Confirmé, En cours, Terminé, Annulé) */}
          <div className="rounded-2xl bg-white border border-[#E6ECF4] divide-y divide-[#EEF2F7] overflow-hidden shadow-[0_4px_16px_rgba(8,26,51,0.04)]">
            {filtered.length === 0 ? (
              <div className="p-6 text-center text-[12.5px] text-[#64748B]">
                Aucune réservation ne correspond à vos filtres.
              </div>
            ) : (
              filtered.map((item) => {
                const meta = STATUS_META[item.status];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelected(item);
                      setCancelMotif('');
                    }}
                    className="w-full flex items-center gap-3 px-3.5 py-3 hover:bg-[#F7F9FC] transition-colors text-left cursor-pointer"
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
                      className="w-10 h-10 rounded-full object-cover shrink-0 border border-[#E2E8F0]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-extrabold text-[#081A33] truncate">
                        {item.clientName ?? item.barberName}
                      </p>
                      <p className="text-[11.5px] text-[#64748B] truncate">
                        {item.prestationName}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold shrink-0 ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#081A33] shrink-0" />
                  </button>
                );
              })
            )}
          </div>

          {/* Bouton Filtrer centré en bas (exactement comme Responsable.png) */}
          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={() => setFilterModalOpen(true)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#EEF4FC] hover:bg-[#DCE7F7] text-[#081A33] text-[12.5px] font-extrabold shadow-sm cursor-pointer transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>
                Filtrer
                {statusFilter !== 'ALL' ? ` · ${STATUS_META[statusFilter].label}` : ''}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Modal Filtre par statut V3.0 */}
      {filterModalOpen && (
        <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-[330px] rounded-2xl bg-white p-5 shadow-2xl border border-[#E6ECF4]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[15.5px] font-extrabold text-[#081A33]">
                Filtrer par statut
              </h3>
              <button
                type="button"
                onClick={() => setFilterModalOpen(false)}
                className="p-1 rounded-full hover:bg-[#F1F5F9] cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-4 h-4 text-[#334155]" />
              </button>
            </div>
            <div className="space-y-2">
              {(
                [
                  ['ALL', 'Tous les statuts'],
                  ['CONFIRMEE', 'Confirmé'],
                  ['EN_COURS', 'En cours'],
                  ['TERMINEE', 'Terminé'],
                  ['ANNULEE', 'Annulé'],
                ] as const
              ).map(([code, label]) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setStatusFilter(code);
                    setFilterModalOpen(false);
                  }}
                  className={`w-full px-4 py-2.5 rounded-xl text-[13px] font-bold text-left border transition-colors cursor-pointer ${
                    statusFilter === code
                      ? 'bg-[#081A33] text-[#F4C852] border-[#081A33]'
                      : 'bg-[#F8FAFD] text-[#081A33] border-[#DCE5F2] hover:border-[#F4B41A]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal Détails & Actions sur réservation */}
      {selected && (
        <div className="absolute inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-[350px] rounded-2xl bg-white p-5 shadow-2xl border border-[#E6ECF4] space-y-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-[16px] font-extrabold text-[#081A33]">
                  {selected.clientName ?? selected.barberName}
                </h3>
                <p className="text-[12px] text-[#64748B]">
                  {selected.prestationName} · {selected.durationMinutes} min
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1 rounded-full hover:bg-[#F1F5F9] cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-4 h-4 text-[#334155]" />
              </button>
            </div>

            <div className="rounded-xl bg-[#EEF4FC] p-3 text-[12px] space-y-1.5 text-[#081A33]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[#475569]">
                  <Clock className="w-3.5 h-3.5" /> Créneau
                </span>
                <span className="font-bold tabular-nums">
                  {selected.dateIso} · {selected.startTime} – {selected.endTime}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#475569]">Coiffeur</span>
                <span className="font-bold">{selected.barberName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#475569]">Tarif</span>
                <span className="font-extrabold">
                  {formatGnf(selected.priceGnf)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#475569]">Statut</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${STATUS_META[selected.status].badgeClass}`}
                >
                  {STATUS_META[selected.status].label}
                </span>
              </div>
            </div>

            {selected.status !== 'TERMINEE' && selected.status !== 'ANNULEE' && (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  {selected.status === 'CONFIRMEE' && (
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateStatus(selected.id, 'EN_COURS');
                        showToast('info', 'Prestation démarrée', 'Statut mis à jour : En cours.');
                        setSelected(null);
                      }}
                      className="h-[40px] rounded-full bg-[#FEF3C7] text-[#B45309] text-[12px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Démarrer</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateStatus(selected.id, 'TERMINEE');
                      showToast('success', 'Rendez-vous terminé', 'Prestation clôturée.');
                      setSelected(null);
                    }}
                    className={`h-[40px] rounded-full bg-[#D7F5DF] text-[#15803D] text-[12px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                      selected.status !== 'CONFIRMEE' ? 'col-span-2' : ''
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Terminer</span>
                  </button>
                </div>

                <input
                  type="text"
                  value={cancelMotif}
                  onChange={(e) => setCancelMotif(e.target.value)}
                  placeholder="Motif d'annulation (obligatoire)"
                  className="w-full h-[38px] px-3.5 rounded-xl border border-[#DCE5F2] text-[12px] focus:outline-none focus:border-[#B91C1C]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!cancelMotif.trim()) {
                      showToast(
                        'warning',
                        'Motif requis',
                        'Indiquez la raison de l’annulation.'
                      );
                      return;
                    }
                    onUpdateStatus(selected.id, 'ANNULEE', cancelMotif.trim());
                    showToast('info', 'Rendez-vous annulé', 'Le créneau est libéré.');
                    setSelected(null);
                  }}
                  className="w-full h-[40px] rounded-full bg-[#FEE2E2] hover:bg-[#FECACA] text-[#B91C1C] text-[12px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Annuler le rendez-vous</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <BarberBottomNav
        onHome={onNavigateDashboard}
        onSecond={() => {}}
        onCenter={onNavigateAddPrestation}
        onCoiffeurs={onNavigateAvailability}
        onAccount={onNavigateSettings}
      />
    </div>
  );
}
