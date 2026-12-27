import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Phone,
  Play,
  Scissors,
  User,
  X,
  XCircle,
} from 'lucide-react';
import type { ActiveProfileMode } from '../types';
import { useBarberToast } from '../components/BarberToast';
import { MockupPageHeader, MockupPageHero, MockupSectionTitle } from '../components/BarberGoldWave';
import { BarberBottomNav } from '../components/BarberBottomNav';

export type PlanningStatut =
  | 'CONFIRMEE'
  | 'EN_COURS'
  | 'TERMINEE'
  | 'ANNULEE';

export interface PlanningItem {
  id: string;
  clientName: string;
  clientPhone: string;
  prestationName: string;
  durationMinutes: number;
  barberName: string;
  dateLabel: 'today' | 'tomorrow';
  dateIso: string;
  startTime: string;
  endTime: string;
  priceGnf: number;
  status: PlanningStatut;
  minutesLate: number;
  comment?: string;
  annulationAuteur?: string;
  annulationMotif?: string;
}

type DateFilter = 'today' | 'tomorrow' | 'all';
type StatusTab = 'all' | 'todo' | 'inProgress' | 'closed';

function isoToday(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function formatGnf(amount: number): string {
  return `${amount.toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g, ' ')} GNF`;
}

const INITIAL_PLANNING: PlanningItem[] = [
  {
    id: 'pl-1',
    clientName: 'Fatoumata Camara',
    clientPhone: '+224 622 41 18 09',
    prestationName: 'Dégradé (Fade)',
    durationMinutes: 45,
    barberName: 'Mamadou Diallo',
    dateLabel: 'today',
    dateIso: isoToday(0),
    startTime: '09:00',
    endTime: '09:45',
    priceGnf: 40000,
    status: 'CONFIRMEE',
    minutesLate: 0,
    comment: 'Contours nets au rasoir',
  },
  {
    id: 'pl-2',
    clientName: 'Sékou Touré',
    clientPhone: '+224 628 77 32 10',
    prestationName: 'Coupe + Barbe',
    durationMinutes: 60,
    barberName: 'Mamadou Diallo',
    dateLabel: 'today',
    dateIso: isoToday(0),
    startTime: '10:00',
    endTime: '11:00',
    priceGnf: 50000,
    status: 'CONFIRMEE',
    minutesLate: 0,
  },
  {
    id: 'pl-3',
    clientName: 'Alpha Condé',
    clientPhone: '+224 620 55 90 14',
    prestationName: 'Coupe classique',
    durationMinutes: 30,
    barberName: 'Ibrahima Barry',
    dateLabel: 'today',
    dateIso: isoToday(0),
    startTime: '11:00',
    endTime: '11:30',
    priceGnf: 30000,
    status: 'EN_COURS',
    minutesLate: 0,
  },
  {
    id: 'pl-4',
    clientName: 'Thierno Bah',
    clientPhone: '+224 625 19 88 04',
    prestationName: 'Barbe stylisée',
    durationMinutes: 20,
    barberName: 'Ibrahima Barry',
    dateLabel: 'tomorrow',
    dateIso: isoToday(1),
    startTime: '14:30',
    endTime: '14:50',
    priceGnf: 25000,
    status: 'CONFIRMEE',
    minutesLate: 0,
  },
];

function badgeMeta(status: PlanningStatut) {
  switch (status) {
    case 'CONFIRMEE':
      return {
        label: 'Confirmé',
        cls: 'bg-[#DCFCE7] border-[#86EFAC] text-[#15803D]',
      };
    case 'EN_COURS':
      return {
        label: 'En cours',
        cls: 'bg-[#DBEAFE] border-[#93C5FD] text-[#1D4ED8]',
      };
    case 'TERMINEE':
      return {
        label: 'Terminé',
        cls: 'bg-[#F1F5F9] border-[#CBD5E1] text-[#334155]',
      };
    case 'ANNULEE':
    default:
      return {
        label: 'Annulé',
        cls: 'bg-[#FEE2E2] border-[#FCA5A5] text-[#B91C1C]',
      };
  }
}

interface PlanningCoiffeurScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  activeProfile?: ActiveProfileMode;
  onProCancelReservation?: (payload: {
    id: string;
    clientName: string;
    prestationName: string;
    startTime: string;
    auteur: string;
    motif: string;
  }) => void;
  onBack: () => void;
  onNavigateHome: () => void;
  onNavigatePrestations: () => void;
  onNavigateCoiffeurs: () => void;
  onNavigateHoraires: () => void;
  onNavigateAccount: () => void;
}

export function PlanningCoiffeurScreen({
  viewportMode,
  activeProfile = 'COIFFEUR',
  onProCancelReservation,
  onBack,
  onNavigateHome,
  onNavigatePrestations,
  onNavigateCoiffeurs,
  onNavigateHoraires,
  onNavigateAccount,
}: PlanningCoiffeurScreenProps) {
  const { showToast } = useBarberToast();
  const isDesktop = viewportMode === 'desktop';
  const [items, setItems] = useState<PlanningItem[]>(INITIAL_PLANNING);
  const [dateFilter, setDateFilter] = useState<DateFilter>('today');
  const [statusTab, setStatusTab] = useState<StatusTab>('all');
  const [cancelTarget, setCancelTarget] = useState<PlanningItem | null>(null);
  const [cancelMotif, setCancelMotif] = useState('Empêchement imprévu du salon');

  const filtered = useMemo(() => {
    return items.filter((it) => {
      if (dateFilter !== 'all' && it.dateLabel !== dateFilter) return false;
      if (statusTab === 'todo' && it.status !== 'CONFIRMEE') return false;
      if (statusTab === 'inProgress' && it.status !== 'EN_COURS') return false;
      if (
        statusTab === 'closed' &&
        it.status !== 'TERMINEE' &&
        it.status !== 'ANNULEE'
      )
        return false;
      return true;
    });
  }, [items, dateFilter, statusTab]);

  const updateStatus = (id: string, next: PlanningStatut) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, status: next } : it))
    );
    showToast(
      'success',
      next === 'EN_COURS' ? 'Prestation démarrée' : 'Prestation terminée',
      'Le planning a été mis à jour.'
    );
  };

  const confirmCancel = () => {
    if (!cancelTarget) return;
    const auteur =
      activeProfile === 'PROPRIETAIRE_SALON' ? 'Responsable salon' : 'Coiffeur';
    setItems((prev) =>
      prev.map((it) =>
        it.id === cancelTarget.id
          ? {
              ...it,
              status: 'ANNULEE',
              annulationAuteur: auteur,
              annulationMotif: cancelMotif.trim() || 'Annulation salon',
            }
          : it
      )
    );
    onProCancelReservation?.({
      id: cancelTarget.id,
      clientName: cancelTarget.clientName,
      prestationName: cancelTarget.prestationName,
      startTime: cancelTarget.startTime,
      auteur,
      motif: cancelMotif.trim() || 'Annulation salon',
    });
    setCancelTarget(null);
    showToast(
      'info',
      'Rendez-vous annulé',
      'Le client a été notifié et le créneau est libéré.'
    );
  };

  return (
    <div className="relative flex flex-col w-full h-full bg-white text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo onBack={onBack} />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-white">
        <MockupPageHero
          title="Planning coiffeur"
          subtitle={
            activeProfile === 'PROPRIETAIRE_SALON'
              ? 'Vue complète de l’équipe'
              : 'Mes rendez-vous confirmés'
          }
        />
        <div
          className={`mx-auto px-4 pt-3 pb-6 space-y-4 ${
            isDesktop ? 'max-w-[820px]' : 'max-w-[580px]'
          }`}
        >
          {/* Filtre date */}
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['today', "Aujourd'hui"],
                ['tomorrow', 'Demain'],
                ['all', 'Tous'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setDateFilter(val)}
                className={`h-[38px] rounded-full text-[12px] font-bold border cursor-pointer transition-all ${
                  dateFilter === val
                    ? 'bg-[#081A33] border-[#081A33] text-white'
                    : 'bg-[#F4F7FC] border-[#DCE5F2] text-[#081A33] hover:border-[#F2B834]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Filtre statut */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {(
              [
                ['all', 'Tous'],
                ['todo', 'Confirmés'],
                ['inProgress', 'En cours'],
                ['closed', 'Clôturés'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setStatusTab(val)}
                className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold border whitespace-nowrap shrink-0 cursor-pointer ${
                  statusTab === val
                    ? 'bg-[#FFF8E1] border-[#F2B834] text-[#8A5A14]'
                    : 'bg-white border-[#E6ECF4] text-[#64748B]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div>
            <MockupSectionTitle title={`Rendez-vous (${filtered.length})`} />

            {filtered.length === 0 ? (
              <div className="rounded-2xl border border-[#E6ECF4] bg-white p-8 text-center text-xs text-[#64748B]">
                Aucun rendez-vous pour ce filtre.
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((item) => {
                  const meta = badgeMeta(item.status);
                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-white border border-[#E6ECF4] p-3.5 shadow-[0_4px_14px_rgba(8,26,51,0.05)] space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#081A33] text-[#F4C852] text-[11px] font-extrabold tabular-nums">
                              {item.startTime} – {item.endTime}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${meta.cls}`}
                            >
                              {meta.label}
                            </span>
                          </div>
                          <p className="text-[14.5px] font-extrabold text-[#081A33] mt-1.5 flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-[#D9951B]" />
                            {item.clientName}
                          </p>
                          <p className="text-[11.5px] text-[#475569] flex items-center gap-1.5 tabular-nums">
                            <Phone className="w-3 h-3 text-[#64748B]" />
                            {item.clientPhone}
                          </p>
                        </div>
                        <span
                          className="px-2.5 py-1 rounded-xl text-[11px] font-extrabold text-[#081A33] border border-[#F5D680] shrink-0 tabular-nums"
                          style={{
                            background:
                              'linear-gradient(180deg, #FFE996 0%, #F4C041 100%)',
                          }}
                        >
                          {formatGnf(item.priceGnf)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-[11.5px] text-[#475569]">
                        <span className="inline-flex items-center gap-1 font-bold text-[#081A33]">
                          <Scissors className="w-3.5 h-3.5 text-[#D9951B]" />
                          {item.prestationName}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-[#081A33]" />
                          {item.durationMinutes} min
                        </span>
                        <span>· {item.barberName}</span>
                      </div>

                      {(item.status === 'CONFIRMEE' ||
                        item.status === 'EN_COURS') && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {item.status === 'CONFIRMEE' && (
                            <button
                              type="button"
                              onClick={() => updateStatus(item.id, 'EN_COURS')}
                              className="flex-1 h-[38px] rounded-full bg-[#081A33] text-white text-[12px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Play className="w-3.5 h-3.5" />
                              Démarrer
                            </button>
                          )}
                          {item.status === 'EN_COURS' && (
                            <button
                              type="button"
                              onClick={() => updateStatus(item.id, 'TERMINEE')}
                              className="flex-1 h-[38px] rounded-full text-[#081A33] text-[12px] font-extrabold border border-[#FFF2BE] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                              style={{
                                background:
                                  'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
                              }}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Terminer
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setCancelTarget(item)}
                            className="h-[38px] px-4 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[12px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Annuler
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal annulation pro */}
      {cancelTarget && (
        <div
          className="absolute inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setCancelTarget(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl border border-[#E6ECF4] p-4 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[15.5px] font-extrabold text-[#081A33]">
                Annuler le rendez-vous
              </h3>
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="w-7 h-7 rounded-full bg-[#F4F7FC] flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-xs text-[#475569]">
              Client : <strong>{cancelTarget.clientName}</strong> ·{' '}
              {cancelTarget.prestationName} ({cancelTarget.startTime})
            </p>
            <input
              value={cancelMotif}
              onChange={(e) => setCancelMotif(e.target.value)}
              placeholder="Motif d’annulation"
              className="w-full h-[40px] px-3 rounded-xl bg-[#F4F7FC] border border-[#DCE5F2] text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="h-[40px] rounded-full border border-[#DCE5F2] text-xs font-bold text-[#334155] cursor-pointer"
              >
                Fermer
              </button>
              <button
                type="button"
                onClick={confirmCancel}
                className="h-[40px] rounded-full bg-[#DC2626] text-white text-xs font-bold cursor-pointer"
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}

      <BarberBottomNav
        secondTab="prestations"
        centerLabel="Horaires"
        centerIcon="book"
        onHome={onNavigateHome}
        onSecond={onNavigatePrestations}
        onCenter={onNavigateHoraires}
        onCoiffeurs={onNavigateCoiffeurs}
        onAccount={onNavigateAccount}
      />
    </div>
  );
}
