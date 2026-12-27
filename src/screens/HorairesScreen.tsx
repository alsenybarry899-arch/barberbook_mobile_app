import { useMemo, useState } from 'react';
import {
  CalendarDays,
  CalendarOff,
  Check,
  Clock,
  Lock,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { ActiveProfileMode } from '../types';
import { useBarberToast } from '../components/BarberToast';
import { MockupPageHeader, MockupPageHero, MockupSectionTitle } from '../components/BarberGoldWave';
import { BarberBottomNav } from '../components/BarberBottomNav';

type TabId = 'semaine' | 'fermetures';

interface DaySchedule {
  jourSemaine: number;
  label: string;
  estActif: boolean;
  heureDebut: string;
  heureFin: string;
}

interface ClosureItem {
  id: string;
  coiffeurId: string;
  dateDebut: string;
  dateFin: string;
  motif: string;
  estSalonEntier?: boolean;
}

const TIME_OPTIONS = [
  '08:00',
  '08:30',
  '09:00',
  '09:30',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
  '21:00',
];

const BARBERS = [
  { id: 'mamadou', name: 'Mamadou Diallo', role: 'Responsable · Coiffeur' },
  { id: 'ibrahima', name: 'Ibrahima Barry', role: 'Coiffeur' },
  { id: 'amadou', name: 'Amadou Camara', role: 'Coiffeur' },
  { id: 'ousmane', name: 'Ousmane Bah', role: 'Coiffeur' },
];

const DEFAULT_WEEK: DaySchedule[] = [
  { jourSemaine: 1, label: 'Lundi', estActif: true, heureDebut: '09:00', heureFin: '19:00' },
  { jourSemaine: 2, label: 'Mardi', estActif: true, heureDebut: '09:00', heureFin: '19:00' },
  { jourSemaine: 3, label: 'Mercredi', estActif: true, heureDebut: '09:00', heureFin: '19:00' },
  { jourSemaine: 4, label: 'Jeudi', estActif: true, heureDebut: '09:00', heureFin: '19:00' },
  { jourSemaine: 5, label: 'Vendredi', estActif: true, heureDebut: '09:00', heureFin: '19:00' },
  { jourSemaine: 6, label: 'Samedi', estActif: true, heureDebut: '09:00', heureFin: '20:00' },
  { jourSemaine: 0, label: 'Dimanche', estActif: false, heureDebut: '10:00', heureFin: '16:00' },
];

function getTodayIso(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

interface HorairesScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  activeProfile: ActiveProfileMode;
  currentBarberId?: string;
  onBack: () => void;
  onNavigateHome: () => void;
  onNavigatePrestations: () => void;
  onNavigateCoiffeurs: () => void;
  onNavigateDateHeure: () => void;
  onNavigateAccount: () => void;
}

export function HorairesScreen({
  viewportMode,
  activeProfile,
  currentBarberId = 'mamadou',
  onBack,
  onNavigateHome,
  onNavigatePrestations,
  onNavigateCoiffeurs,
  onNavigateDateHeure,
  onNavigateAccount,
}: HorairesScreenProps) {
  const { showToast } = useBarberToast();
  const isDesktop = viewportMode === 'desktop';
  const isOwner = activeProfile === 'PROPRIETAIRE_SALON';
  const isBarber = activeProfile === 'COIFFEUR';
  const canEditHours = isOwner;
  const canAddClosure = isOwner || isBarber;

  const [tab, setTab] = useState<TabId>('semaine');
  const [selectedBarberId, setSelectedBarberId] = useState(
    isBarber ? currentBarberId : 'mamadou'
  );
  const [week, setWeek] = useState<DaySchedule[]>(DEFAULT_WEEK);
  const [closures, setClosures] = useState<ClosureItem[]>([
    {
      id: 'cl-1',
      coiffeurId: 'mamadou',
      dateDebut: getTodayIso(3),
      dateFin: getTodayIso(3),
      motif: 'Formation coiffure & rasage à Kaloum',
    },
  ]);

  const [showAddClosure, setShowAddClosure] = useState(false);
  const [newStart, setNewStart] = useState(getTodayIso(2));
  const [newEnd, setNewEnd] = useState(getTodayIso(2));
  const [newMotif, setNewMotif] = useState('');

  const visibleClosures = useMemo(() => {
    if (isOwner) return closures;
    return closures.filter(
      (c) => c.estSalonEntier || c.coiffeurId === currentBarberId
    );
  }, [closures, isOwner, currentBarberId]);

  const toggleDay = (jourSemaine: number) => {
    if (!canEditHours) return;
    setWeek((prev) =>
      prev.map((d) =>
        d.jourSemaine === jourSemaine ? { ...d, estActif: !d.estActif } : d
      )
    );
  };

  const updateDayTime = (
    jourSemaine: number,
    field: 'heureDebut' | 'heureFin',
    val: string
  ) => {
    if (!canEditHours) return;
    setWeek((prev) =>
      prev.map((d) =>
        d.jourSemaine === jourSemaine ? { ...d, [field]: val } : d
      )
    );
  };

  const handleSaveWeek = () => {
    showToast(
      'success',
      'Horaires enregistrés',
      'Les nouveaux horaires du salon sont immédiatement actifs.'
    );
  };

  const handleCreateClosure = () => {
    if (!newMotif.trim()) {
      showToast('error', 'Motif requis', 'Indiquez la raison de l’indisponibilité.');
      return;
    }
    setClosures((prev) => [
      {
        id: `cl-${Date.now()}`,
        coiffeurId: isOwner ? selectedBarberId : currentBarberId,
        dateDebut: newStart,
        dateFin: newEnd < newStart ? newStart : newEnd,
        motif: newMotif.trim(),
      },
      ...prev,
    ]);
    setNewMotif('');
    setShowAddClosure(false);
    showToast(
      'success',
      'Indisponibilité ajoutée',
      'Les créneaux concernés sont automatiquement bloqués.'
    );
  };

  return (
    <div className="relative flex flex-col w-full h-full bg-white text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo onBack={onBack} />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-white">
        <MockupPageHero
          title="Horaires & absences"
          subtitle={
            isOwner
              ? 'Gestion complète du salon'
              : isBarber
                ? 'Vos indisponibilités personnelles'
                : 'Consultation en lecture seule'
          }
        />
        <div
          className={`mx-auto px-4 pt-3 pb-6 space-y-4 ${
            isDesktop ? 'max-w-[780px]' : 'max-w-[560px]'
          }`}
        >
          {!canEditHours && (
            <div className="rounded-2xl bg-[#EEF4FC] border border-[#DCE6F5] p-3 flex items-center gap-2.5 text-[11.5px] text-[#1E3A5F]">
              <Lock className="w-4 h-4 text-[#1D4ED8] shrink-0" />
              <span>
                Les horaires d&apos;ouverture du salon sont en lecture seule
                pour votre profil.
              </span>
            </div>
          )}

          {/* Onglets Semaine / Indisponibilités */}
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ['semaine', 'Horaires semaine', CalendarDays],
                ['fermetures', 'Indisponibilités', CalendarOff],
              ] as const
            ).map(([id, label, Icon]) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`h-[40px] rounded-full text-[12.5px] font-bold border inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    active
                      ? 'bg-[#081A33] border-[#081A33] text-white shadow-sm'
                      : 'bg-[#F4F7FC] border-[#DCE5F2] text-[#081A33] hover:border-[#F2B834]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {tab === 'semaine' ? (
            <div className="space-y-3">
              <MockupSectionTitle title="Plages hebdomadaires" />
              <div className="space-y-2">
                {week.map((day) => (
                  <div
                    key={day.jourSemaine}
                    className={`rounded-2xl border p-3 flex flex-wrap items-center justify-between gap-2.5 shadow-[0_2px_10px_rgba(8,26,51,0.04)] ${
                      day.estActif
                        ? 'bg-white border-[#E6ECF4]'
                        : 'bg-[#F8FAFC] border-[#E6ECF4] opacity-80'
                    }`}
                  >
                    <button
                      type="button"
                      disabled={!canEditHours}
                      onClick={() => toggleDay(day.jourSemaine)}
                      className="flex items-center gap-2.5 cursor-pointer disabled:cursor-default"
                    >
                      <span
                        className={`w-10 h-6 rounded-full p-0.5 flex items-center transition-colors ${
                          day.estActif
                            ? 'bg-[#22C55E] justify-end'
                            : 'bg-[#CBD5E1] justify-start'
                        }`}
                      >
                        <span className="w-5 h-5 rounded-full bg-white shadow" />
                      </span>
                      <span className="text-[13.5px] font-extrabold text-[#081A33] w-20 text-left">
                        {day.label}
                      </span>
                    </button>

                    {day.estActif ? (
                      <div className="flex items-center gap-1.5 text-[12px]">
                        <Clock className="w-3.5 h-3.5 text-[#D9951B]" />
                        <select
                          disabled={!canEditHours}
                          value={day.heureDebut}
                          onChange={(e) =>
                            updateDayTime(
                              day.jourSemaine,
                              'heureDebut',
                              e.target.value
                            )
                          }
                          className="h-[34px] px-2 rounded-xl bg-[#F4F7FC] border border-[#DCE5F2] font-bold text-[#081A33] tabular-nums"
                        >
                          {TIME_OPTIONS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                        <span className="text-[#64748B] font-bold">–</span>
                        <select
                          disabled={!canEditHours}
                          value={day.heureFin}
                          onChange={(e) =>
                            updateDayTime(
                              day.jourSemaine,
                              'heureFin',
                              e.target.value
                            )
                          }
                          className="h-[34px] px-2 rounded-xl bg-[#F4F7FC] border border-[#DCE5F2] font-bold text-[#081A33] tabular-nums"
                        >
                          {TIME_OPTIONS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full bg-[#F1F5F9] text-[#64748B] text-[11px] font-bold">
                        Fermé
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {canEditHours && (
                <button
                  type="button"
                  onClick={handleSaveWeek}
                  className="w-full h-[46px] rounded-full text-[13.5px] font-extrabold text-[#081A33] border border-[#FFF2BE] shadow-[0_6px_18px_rgba(244,190,56,0.34)] inline-flex items-center justify-center gap-2 cursor-pointer"
                  style={{
                    background:
                      'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
                  }}
                >
                  <Check className="w-4 h-4" strokeWidth={2.8} />
                  <span>Enregistrer les horaires</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <MockupSectionTitle
                title={`Indisponibilités (${visibleClosures.length})`}
                action={
                  canAddClosure ? (
                    <button
                      type="button"
                      onClick={() => setShowAddClosure(true)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-extrabold text-[#081A33] border border-[#FFF2BE] cursor-pointer"
                      style={{
                        background:
                          'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
                      }}
                    >
                      <Plus className="w-3.5 h-3.5" strokeWidth={2.6} />
                      Ajouter
                    </button>
                  ) : undefined
                }
              />

              {visibleClosures.length === 0 ? (
                <div className="rounded-2xl border border-[#E6ECF4] bg-white p-6 text-center text-xs text-[#64748B]">
                  Aucune indisponibilité déclarée.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {visibleClosures.map((cl) => {
                    const barber = BARBERS.find((b) => b.id === cl.coiffeurId);
                    const canDelete =
                      isOwner || (isBarber && cl.coiffeurId === currentBarberId);
                    return (
                      <div
                        key={cl.id}
                        className="rounded-2xl bg-white border border-[#E6ECF4] p-3.5 flex items-center justify-between gap-3 shadow-[0_3px_12px_rgba(8,26,51,0.04)]"
                      >
                        <div className="min-w-0">
                          <p className="text-[13.5px] font-extrabold text-[#081A33]">
                            {cl.motif}
                          </p>
                          <p className="text-[11.5px] text-[#475569] tabular-nums">
                            {cl.dateDebut}
                            {cl.dateFin !== cl.dateDebut ? ` → ${cl.dateFin}` : ''}
                            {barber ? ` · ${barber.name}` : ''}
                          </p>
                        </div>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => {
                              setClosures((prev) =>
                                prev.filter((item) => item.id !== cl.id)
                              );
                              showToast(
                                'info',
                                'Indisponibilité supprimée',
                                'Les créneaux redeviennent réservables.'
                              );
                            }}
                            aria-label="Supprimer"
                            className="w-9 h-9 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] flex items-center justify-center shrink-0 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modal ajout d'indisponibilité */}
      {showAddClosure && (
        <div
          className="absolute inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setShowAddClosure(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl border border-[#E6ECF4] p-4 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[15.5px] font-extrabold text-[#081A33]">
                Nouvelle indisponibilité
              </h3>
              <button
                type="button"
                onClick={() => setShowAddClosure(false)}
                className="w-7 h-7 rounded-full bg-[#F4F7FC] flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            {isOwner && (
              <label className="block">
                <span className="text-[11px] font-bold text-[#334155]">
                  Coiffeur concerné
                </span>
                <select
                  value={selectedBarberId}
                  onChange={(e) => setSelectedBarberId(e.target.value)}
                  className="mt-1 w-full h-[40px] px-3 rounded-xl bg-[#F4F7FC] border border-[#DCE5F2] text-xs font-bold"
                >
                  {BARBERS.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="text-[11px] font-bold text-[#334155]">
                  Date début
                </span>
                <input
                  type="date"
                  value={newStart}
                  onChange={(e) => setNewStart(e.target.value)}
                  className="mt-1 w-full h-[40px] px-2.5 rounded-xl bg-[#F4F7FC] border border-[#DCE5F2] text-xs"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold text-[#334155]">
                  Date fin
                </span>
                <input
                  type="date"
                  value={newEnd}
                  onChange={(e) => setNewEnd(e.target.value)}
                  className="mt-1 w-full h-[40px] px-2.5 rounded-xl bg-[#F4F7FC] border border-[#DCE5F2] text-xs"
                />
              </label>
            </div>
            <label className="block">
              <span className="text-[11px] font-bold text-[#334155]">
                Motif
              </span>
              <input
                value={newMotif}
                onChange={(e) => setNewMotif(e.target.value)}
                placeholder="Ex. Congé, formation, déplacement..."
                className="mt-1 w-full h-[40px] px-3 rounded-xl bg-[#F4F7FC] border border-[#DCE5F2] text-xs"
              />
            </label>
            <button
              type="button"
              onClick={handleCreateClosure}
              className="w-full h-[44px] rounded-full text-[13px] font-extrabold text-[#081A33] border border-[#FFF2BE] cursor-pointer"
              style={{
                background:
                  'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
              }}
            >
              Valider l&apos;indisponibilité
            </button>
          </div>
        </div>
      )}

      <BarberBottomNav
        activeTab="compte"
        secondTab="prestations"
        centerLabel="Réserver"
        centerIcon="book"
        onHome={onNavigateHome}
        onSecond={onNavigatePrestations}
        onCenter={onNavigateDateHeure}
        onCoiffeurs={onNavigateCoiffeurs}
        onAccount={onNavigateAccount}
      />
    </div>
  );
}
