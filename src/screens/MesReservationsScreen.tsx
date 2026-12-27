import { useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  Info,
  MapPin,
  Share2,
  ShieldAlert,
  Trash2,
  User,
} from 'lucide-react';
import type {
  ActiveProfileMode,
  MethodePaiementPrisma,
  StatutPaiementPrisma,
} from '../types';
import { useBarberToast } from '../components/BarberToast';
import { MockupPageHeader, MockupPageHero } from '../components/BarberGoldWave';
import { BarberBottomNav } from '../components/BarberBottomNav';
import salonImg1 from '../assets/images/barber_salon_header_chairs_1797332889671.jpg';
import salonImg2 from '../assets/images/hero_barber_salon_lounge_1798193724952.jpg';
import salonImg3 from '../assets/images/horaires_bg_conakry_1797855422273.jpg';

const SALON_THUMBS = [salonImg1, salonImg2, salonImg3];

export type ReservationStatus =
  | 'CONFIRMEE'
  | 'EN_COURS'
  | 'TERMINEE'
  | 'ANNULEE';

export interface ReservationItem {
  id: string;
  clientName?: string;
  prestationName: string;
  durationMinutes: number;
  barberName: string;
  salonName: string;
  dateIso: string;
  startTime: string;
  endTime: string;
  priceGnf: number;
  status: ReservationStatus;
  comment?: string;
  annulationAuteur?: string;
  annulationMotif?: string;
  paiementMethode?: MethodePaiementPrisma;
  paiementStatut?: StatutPaiementPrisma;
}

type FilterTab = 'all' | 'past' | 'cancelled';

function formatPriceGnf(amount: number): string {
  return `${amount.toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g, ' ')} GNF`;
}

function formatDateFr(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const raw = date.toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function statusMeta(status: ReservationStatus): {
  label: string;
  pillClass: string;
} {
  switch (status) {
    case 'CONFIRMEE':
      return {
        label: 'Confirmé',
        pillClass: 'bg-[#DCFCE7] border-[#86EFAC] text-[#15803D]',
      };
    case 'EN_COURS':
      return {
        label: 'En cours',
        pillClass: 'bg-[#DBEAFE] border-[#93C5FD] text-[#1D4ED8]',
      };
    case 'TERMINEE':
      return {
        label: 'Terminé',
        pillClass: 'bg-[#DCFCE7] border-[#86EFAC] text-[#15803D]',
      };
    case 'ANNULEE':
    default:
      return {
        label: 'Annulé',
        pillClass: 'bg-[#FEE2E2] border-[#FCA5A5] text-[#B91C1C]',
      };
  }
}

function canClientCancelReservation(dateIso: string, startTime: string): boolean {
  const [y, m, d] = dateIso.split('-').map(Number);
  const [hh, mm] = startTime.split(':').map(Number);
  const appt = new Date(y, (m ?? 1) - 1, d ?? 1, hh ?? 0, mm ?? 0);
  return appt.getTime() - Date.now() >= 30 * 60 * 1000;
}

interface MesReservationsScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  activeProfile: ActiveProfileMode;
  reservations: ReservationItem[];
  onCancelReservation: (id: string) => void;
  onLogout?: () => void;
  onBack: () => void;
  onNavigateHome: () => void;
  onNavigatePrestations: () => void;
  onNavigateCoiffeurs: () => void;
  onNavigateDateHeure: () => void;
  onNavigateAccount: () => void;
}

/**
 * Écrans Historique & Détails du rendez-vous fidèles à reservation_d79e41cf.png (ligne 2, écrans 2 et 3).
 * Navigation inférieure toujours visible + barre horizontale desktop automatique dans MockupPageHeader.
 */
export function MesReservationsScreen({
  viewportMode,
  activeProfile,
  reservations,
  onCancelReservation,
  onLogout,
  onBack,
  onNavigateHome,
  onNavigatePrestations,
  onNavigateCoiffeurs,
  onNavigateDateHeure,
  onNavigateAccount,
}: MesReservationsScreenProps) {
  const { showToast } = useBarberToast();
  const isDesktop = viewportMode === 'desktop';
  const isClient = activeProfile === 'CLIENT';

  const [filter, setFilter] = useState<FilterTab>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return reservations.filter((r) => {
      if (filter === 'past') return r.status === 'TERMINEE';
      if (filter === 'cancelled') return r.status === 'ANNULEE';
      return true;
    });
  }, [reservations, filter]);

  const selectedResa = useMemo(
    () => reservations.find((r) => r.id === selectedId) ?? null,
    [reservations, selectedId]
  );

  const targetToCancel =
    reservations.find((r) => r.id === confirmCancelId) ?? null;

  const handleConfirmCancel = () => {
    if (!targetToCancel) return;
    if (
      !canClientCancelReservation(
        targetToCancel.dateIso,
        targetToCancel.startTime
      )
    ) {
      setConfirmCancelId(null);
      showToast(
        'error',
        'Annulation refusée',
        'Le délai limite d’annulation est fixé à 30 min avant le rendez-vous.'
      );
      return;
    }
    onCancelReservation(targetToCancel.id);
    setConfirmCancelId(null);
    showToast(
      'info',
      'Réservation annulée',
      `Le créneau de ${targetToCancel.startTime} (${targetToCancel.barberName}) est libéré.`
    );
  };

  const handleShare = (item: ReservationItem) => {
    const text = `RDV BarberBook : ${item.prestationName} chez ${item.salonName} avec ${item.barberName} le ${formatDateFr(item.dateIso)} à ${item.startTime} (${formatPriceGnf(item.priceGnf)}).`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    showToast('success', 'Détails copiés', 'Récapitulatif prêt à être partagé.');
  };

  return (
    <div className="relative flex flex-col h-full bg-white text-[#081A33] overflow-hidden">
      <MockupPageHeader
        showLogo
        onBack={() => {
          if (selectedResa) setSelectedId(null);
          else onBack();
        }}
      />

      {/* Scrollable White Body */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-white">
        <MockupPageHero
          title={selectedResa ? 'Détails du rendez-vous' : 'Historique'}
          subtitle="Vos rendez-vous passés, confirmés et à venir."
        />
        <div
          className={`mx-auto px-4 pt-3 pb-6 space-y-4 ${
            isDesktop ? 'max-w-[780px]' : 'max-w-[520px]'
          }`}
        >
          {!isClient && (
            <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-3 flex flex-col sm:flex-row sm:items-center gap-2.5">
              <div className="flex items-start gap-2 flex-1 text-[11.5px] text-[#92400E]">
                <ShieldAlert className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
                <span>
                  Profil professionnel actif. Déconnectez-vous puis revenez à
                  l&apos;accueil principal avec le profil <strong>Client</strong>{' '}
                  pour réserver ou annuler une réservation personnelle.
                </span>
              </div>
              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="px-3.5 py-1.5 rounded-full bg-[#081A33] text-[#F4C852] text-[11px] font-bold shrink-0 cursor-pointer"
                >
                  Se déconnecter
                </button>
              )}
            </div>
          )}

          {/* ================= VUE DÉTAILS DU RENDEZ-VOUS (Maquette ligne 2, écran 2) ================= */}
          {selectedResa ? (
            (() => {
              const meta = statusMeta(selectedResa.status);
              const idx = reservations.findIndex((r) => r.id === selectedResa.id);
              const photo = SALON_THUMBS[Math.max(0, idx) % SALON_THUMBS.length];
              const canCancel =
                isClient &&
                (selectedResa.status === 'CONFIRMEE' ||
                  selectedResa.status === 'EN_COURS');

              return (
                <div className="space-y-4">
                  <div className="relative rounded-2xl overflow-hidden h-44 border border-[#E6ECF4] shadow-sm">
                    <img
                      src={photo}
                      alt={selectedResa.salonName}
                      className="w-full h-full object-cover"
                    />
                    <span
                      className={`absolute top-3 right-3 px-3 py-1 rounded-full text-[11px] font-extrabold border shadow-sm ${meta.pillClass}`}
                    >
                      {meta.label}
                    </span>
                  </div>

                  <div className="space-y-3 px-1">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4.5 h-4.5 text-[#081A33] shrink-0 mt-0.5" />
                      <div>
                        <h2 className="text-[16px] font-extrabold text-[#081A33] leading-tight">
                          {selectedResa.salonName.split('·')[0].trim()}
                        </h2>
                        <p className="text-[12px] text-[#64748B]">
                          {selectedResa.salonName.includes('·')
                            ? selectedResa.salonName.split('·')[1].trim()
                            : 'Conakry, Guinée'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 text-[13.5px] font-bold text-[#081A33]">
                      <Calendar className="w-4.5 h-4.5 text-[#081A33] shrink-0" />
                      <span>
                        {formatDateFr(selectedResa.dateIso)} •{' '}
                        {selectedResa.startTime}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 text-[13.5px] font-medium text-[#334155]">
                      <Clock className="w-4.5 h-4.5 text-[#081A33] shrink-0" />
                      <span>
                        {selectedResa.prestationName} •{' '}
                        {selectedResa.durationMinutes} min ·{' '}
                        <strong className="text-[#081A33]">
                          {formatPriceGnf(selectedResa.priceGnf)}
                        </strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 text-[13.5px] font-medium text-[#334155]">
                      <User className="w-4.5 h-4.5 text-[#081A33] shrink-0" />
                      <span>{selectedResa.barberName}</span>
                    </div>
                  </div>

                  {/* Bandeau info bleu clair */}
                  <div className="rounded-2xl bg-[#EEF4FC] border border-[#DCE6F5] p-3.5 flex items-start gap-2.5 text-[12px] text-[#1E3A5F]">
                    <Info className="w-4.5 h-4.5 text-[#1D4ED8] shrink-0 mt-0.5" />
                    <span>
                      Annulation possible jusqu&apos;à{' '}
                      <strong>30 min avant le rendez-vous</strong>.
                    </span>
                  </div>

                  {/* Boutons côte à côte : Annuler (navy) + Partager (contour) */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <button
                      type="button"
                      disabled={!canCancel}
                      onClick={() => setConfirmCancelId(selectedResa.id)}
                      className="h-[44px] rounded-full bg-[#081A33] hover:bg-[#132E55] text-white text-[13px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Annuler</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShare(selectedResa)}
                      className="h-[44px] rounded-full bg-white border border-[#94A3B8] hover:border-[#081A33] text-[#081A33] text-[13px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      <Share2 className="w-4 h-4" />
                      <span>Partager</span>
                    </button>
                  </div>
                </div>
              );
            })()
          ) : (
            /* ================= VUE HISTORIQUE (Maquette ligne 2, écran 3) ================= */
            <div className="space-y-3.5">
              {/* 3 onglets pilules : Toutes / Terminées / Annulées */}
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ['all', 'Toutes'],
                    ['past', 'Terminées'],
                    ['cancelled', 'Annulées'],
                  ] as const
                ).map(([tab, label]) => {
                  const active = filter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setFilter(tab)}
                      className={`h-[38px] rounded-full text-[12.5px] font-bold border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#081A33] border-[#081A33] text-white shadow-sm'
                          : 'bg-[#F4F7FC] border-[#DCE5F2] text-[#081A33] hover:border-[#F2B834]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {/* Liste des rendez-vous */}
              {filtered.length === 0 ? (
                <div className="rounded-2xl border border-[#E6ECF4] bg-white p-8 text-center space-y-2">
                  <Calendar className="w-9 h-9 text-[#CBD5E1] mx-auto" />
                  <p className="text-[14px] font-extrabold text-[#081A33]">
                    Aucun rendez-vous dans cette catégorie
                  </p>
                  <p className="text-[12px] text-[#64748B]">
                    Réservez une prestation pour la retrouver ici.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filtered.map((item, idx) => {
                    const meta = statusMeta(item.status);
                    const thumb = SALON_THUMBS[idx % SALON_THUMBS.length];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        className="w-full text-left rounded-2xl bg-white border border-[#E6ECF4] hover:border-[#F2B834] p-2.5 flex items-center gap-3 shadow-[0_3px_12px_rgba(8,26,51,0.05)] transition-all cursor-pointer"
                      >
                        <img
                          src={thumb}
                          alt={item.salonName}
                          className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[#E6ECF4]"
                        />
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <p className="text-[14px] font-extrabold text-[#081A33] truncate">
                            {item.salonName.split('·')[0].trim()}
                          </p>
                          <p className="text-[12px] text-[#475569] truncate">
                            {item.prestationName}
                          </p>
                          <p className="text-[11px] text-[#64748B] truncate tabular-nums">
                            {formatDateFr(item.dateIso)} • {item.startTime}
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10.5px] font-extrabold border shrink-0 ${meta.pillClass}`}
                        >
                          {meta.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Confirmation d'annulation */}
      {targetToCancel && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-2xl border border-[#E6ECF4] p-5 space-y-3 shadow-2xl">
            <h3 className="text-[15.5px] font-extrabold text-[#081A33]">
              Annuler ce rendez-vous ?
            </h3>
            <p className="text-[12.5px] text-[#475569] leading-relaxed">
              <strong>{targetToCancel.prestationName}</strong> avec{' '}
              {targetToCancel.barberName} le{' '}
              {formatDateFr(targetToCancel.dateIso)} à{' '}
              {targetToCancel.startTime}. Le créneau sera libéré immédiatement.
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setConfirmCancelId(null)}
                className="h-[40px] rounded-full border border-[#DCE5F2] text-xs font-bold text-[#334155] cursor-pointer"
              >
                Garder
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="h-[40px] rounded-full bg-[#DC2626] text-white text-xs font-bold cursor-pointer"
              >
                Confirmer l&apos;annulation
              </button>
            </div>
          </div>
        </div>
      )}

      <BarberBottomNav
        activeTab="salons"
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
