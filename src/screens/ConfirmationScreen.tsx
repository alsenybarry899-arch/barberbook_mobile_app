import { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Info,
  MapPin,
  Scissors,
  ShieldAlert,
  User,
  XCircle,
} from 'lucide-react';
import type { ActiveProfileMode } from '../types';
import { isSamePhoneNumber } from '../data/mockV3Data';
import { useBarberToast } from '../components/BarberToast';
import { MockupPageHeader, MockupPageHero, MockupSectionTitle } from '../components/BarberGoldWave';
import { BarberBottomNav } from '../components/BarberBottomNav';
import { BookingStepper } from '../components/BookingStepper';

export interface PendingBooking {
  salonId?: string;
  prestationId: string;
  prestationName: string;
  salonName?: string;
  durationMinutes: number;
  priceGnf: number;
  priceLabel: string;
  barberId: string;
  barberUserId?: string;
  barberPhone?: string;
  barberName: string;
  dateIso: string;
  startTime: string;
  endTime: string;
  phoneVerified: boolean;
}

interface ConfirmationScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  activeProfile: ActiveProfileMode;
  currentUserId?: string;
  currentUserPhone?: string;
  booking: PendingBooking;
  initialConfirmed?: boolean;
  initialRef?: string;
  onLogout?: () => void;
  onBack: () => void;
  onNavigateHome: () => void;
  onNavigatePrestations: () => void;
  onNavigateCoiffeurs: () => void;
  onNavigateHoraires: () => void;
  onNavigateDateHeure: () => void;
  onNavigateAccount: () => void;
  onNavigateReservations?: () => void;
  onConfirmedBooking?: (booking: PendingBooking, refId: string) => void;
  onCancelBooking?: (refId: string) => void;
}

function formatDateFr(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const raw = date.toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function makeShortRef(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const arr = new Uint8Array(6);
  crypto.getRandomValues(arr);
  return 'BB-' + Array.from(arr, (b) => chars[b % chars.length]).join('');
}

function canClientCancelAt(dateIso: string, startTime: string): boolean {
  const [y, m, d] = dateIso.split('-').map(Number);
  const [hh, mm] = startTime.split(':').map(Number);
  const appt = new Date(y, (m ?? 1) - 1, d ?? 1, hh ?? 0, mm ?? 0);
  return appt.getTime() - Date.now() >= 30 * 60 * 1000;
}

/**
 * Écran de confirmation fidèle à la maquette reservation_d79e41cf.png (ligne 2, écran 1).
 * Fond blanc pur, pastille verte avec confettis dorés, récapitulatif bleu clair + prix doré,
 * boutons « Voir mes rendez-vous → » et « Retour à l'accueil ».
 */
export function ConfirmationScreen({
  viewportMode,
  activeProfile,
  currentUserId,
  currentUserPhone,
  booking,
  initialConfirmed = false,
  initialRef = '',
  onLogout,
  onBack,
  onNavigateHome,
  onNavigatePrestations,
  onNavigateCoiffeurs,
  onNavigateDateHeure,
  onNavigateAccount,
  onNavigateReservations,
  onConfirmedBooking,
  onCancelBooking,
}: ConfirmationScreenProps) {
  const { showToast } = useBarberToast();
  const isDesktop = viewportMode === 'desktop';
  const canBook = activeProfile === 'CLIENT';
  const isSelfBooking = Boolean(
    (currentUserId && booking.barberUserId === currentUserId) ||
      (currentUserPhone &&
        booking.barberPhone &&
        isSamePhoneNumber(booking.barberPhone, currentUserPhone))
  );
  const salonLabel = booking.salonName ?? 'Salon BarberBook · Kaloum, Conakry';

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<'draft' | 'confirmed' | 'cancelled'>(
    initialConfirmed ? 'confirmed' : 'draft'
  );
  const [reference, setReference] = useState<string>(initialRef);

  const handleConfirm = () => {
    if (!canBook) {
      showToast(
        'warning',
        'Réservation bloquée en profil pro',
        'Déconnectez-vous de votre compte professionnel puis revenez à l’accueil principal en profil Client pour réserver.'
      );
      return;
    }
    if (isSelfBooking) {
      showToast(
        'error',
        'Auto-réservation interdite',
        'Vous ne pouvez pas réserver un rendez-vous avec vous-même.'
      );
      return;
    }
    setIsSubmitting(true);
    window.setTimeout(() => {
      const ref = makeShortRef();
      setReference(ref);
      setStatus('confirmed');
      setIsSubmitting(false);
      onConfirmedBooking?.(booking, ref);
      showToast(
        'success',
        'Réservation confirmée automatiquement',
        `Référence ${ref} · ${formatDateFr(booking.dateIso)} à ${booking.startTime}.`
      );
    }, 300);
  };

  const handleCancel = () => {
    if (!canClientCancelAt(booking.dateIso, booking.startTime)) {
      showToast(
        'error',
        'Annulation refusée',
        'Le délai limite d’annulation est fixé à 30 min avant le rendez-vous.'
      );
      return;
    }
    setStatus('cancelled');
    if (reference) onCancelBooking?.(reference);
    showToast(
      'info',
      'Réservation annulée',
      'Le créneau a été libéré immédiatement.'
    );
  };

  return (
    <div className="flex flex-col h-full bg-white text-[#081A33] overflow-hidden">
      <MockupPageHeader
        showLogo
        onBack={status === 'confirmed' ? undefined : onBack}
      />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-white">
        <MockupPageHero
          title={
            status === 'confirmed'
              ? 'Réservation confirmée'
              : status === 'cancelled'
                ? 'Réservation annulée'
                : 'Confirmation'
          }
          subtitle={
            status === 'confirmed'
              ? 'Votre rendez-vous est enregistré et garanti.'
              : status === 'cancelled'
                ? 'Ce créneau a été libéré.'
                : 'Vérifiez votre récapitulatif avant validation.'
          }
        />
        <div
          className={`mx-auto px-4 pt-3 pb-6 space-y-4 ${
            isDesktop ? 'max-w-[560px]' : 'max-w-[440px]'
          }`}
        >
          {/* Ligne de progression complète avec le cercle final de confirmation */}
          <BookingStepper
            stage={status === 'cancelled' ? 'cancelled' : 4}
            onSelectStep={
              status === 'draft' ? () => onBack() : undefined
            }
          />

          {/* ================= ÉTAT CONFIRMÉ (Maquette ligne 2, écran 1) ================= */}
          {status === 'confirmed' && (
            <div className="text-center space-y-4">
              {/* Cercle vert + confettis dorés subtils */}
              <div className="relative flex items-center justify-center py-2">
                <span className="absolute -top-1 left-[28%] w-2.5 h-1.5 rounded-sm bg-[#F4BE38] rotate-45 opacity-90" />
                <span className="absolute top-3 right-[26%] w-2.5 h-2 rounded-sm bg-[#FFE484] -rotate-12 opacity-90" />
                <span className="absolute bottom-2 left-[22%] w-2 h-2 rounded-full bg-[#F4BE38] opacity-85" />
                <span className="absolute bottom-4 right-[20%] w-2.5 h-1.5 rounded-sm bg-[#D9951B] rotate-12 opacity-85" />
                <span className="absolute -top-2 right-[36%] w-1.5 h-1.5 rounded-full bg-[#F2B834] opacity-80" />
                <span className="absolute top-1 left-[36%] w-1.5 h-2.5 rounded-sm bg-[#FFE484] -rotate-45 opacity-80" />

                <div className="w-20 h-20 rounded-full bg-[#22C55E] flex items-center justify-center shadow-[0_10px_28px_rgba(34,197,94,0.35)]">
                  <Check className="w-11 h-11 text-white" strokeWidth={3.2} />
                </div>
              </div>

              <div className="space-y-1">
                <h1 className="text-[22px] font-extrabold text-[#081A33]">
                  Réservation confirmée !
                </h1>
                <p className="text-[12.5px] text-[#475569]">
                  Votre rendez-vous a été enregistré avec succès.
                </p>
                {reference && (
                  <p className="text-[11px] font-bold text-[#8A5A14] tabular-nums">
                    Référence : {reference}
                  </p>
                )}
              </div>

              {/* Carte récapitulative bleu très clair + pastille prix dorée */}
              <div className="rounded-2xl bg-[#EEF4FC] border border-[#DCE6F5] p-4 text-left space-y-2.5 shadow-sm">
                <div className="flex items-center gap-2.5 text-[13px] font-bold text-[#081A33]">
                  <Calendar className="w-4 h-4 text-[#081A33] shrink-0" />
                  <span>
                    {formatDateFr(booking.dateIso)} • {booking.startTime}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-[13px] font-bold text-[#081A33]">
                  <MapPin className="w-4 h-4 text-[#081A33] shrink-0" />
                  <span className="truncate">{salonLabel}</span>
                </div>
                <div className="flex items-center gap-2.5 text-[13px] text-[#334155]">
                  <Scissors className="w-4 h-4 text-[#081A33] shrink-0" />
                  <span>
                    {booking.prestationName} • {booking.durationMinutes} min
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-[13px] text-[#334155]">
                  <User className="w-4 h-4 text-[#081A33] shrink-0" />
                  <span>{booking.barberName}</span>
                </div>
                <div className="pt-1.5 flex justify-center">
                  <span
                    className="inline-flex items-center px-5 py-1.5 rounded-full text-[13.5px] font-extrabold text-[#081A33] border border-[#F5D680] shadow-sm tabular-nums"
                    style={{
                      background:
                        'linear-gradient(180deg, #FFE996 0%, #F4C041 100%)',
                    }}
                  >
                    {booking.priceLabel}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigateReservations?.()}
                  className="w-full h-[46px] rounded-full bg-[#081A33] hover:bg-[#132E55] text-white text-[13.5px] font-extrabold inline-flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(8,26,51,0.2)] cursor-pointer transition-colors"
                >
                  <span>Voir mes rendez-vous</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2.4} />
                </button>
                <button
                  type="button"
                  onClick={onNavigateHome}
                  className="w-full h-[44px] rounded-full bg-white border border-[#94A3B8] hover:border-[#081A33] text-[#081A33] text-[13px] font-bold cursor-pointer transition-colors"
                >
                  Retour à l&apos;accueil
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="text-[11.5px] font-semibold text-[#B91C1C] hover:underline cursor-pointer pt-1"
                >
                  Annuler ce rendez-vous (jusqu&apos;à 30 min avant)
                </button>
              </div>
            </div>
          )}

          {/* ================= ÉTAT ANNULÉ ================= */}
          {status === 'cancelled' && (
            <div className="text-center space-y-4 pt-4">
              <div className="w-20 h-20 rounded-full bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-center mx-auto">
                <XCircle className="w-10 h-10 text-[#DC2626]" />
              </div>
              <div className="space-y-1">
                <h1 className="text-[21px] font-extrabold text-[#081A33]">
                  Rendez-vous annulé
                </h1>
                <p className="text-[12.5px] text-[#475569]">
                  Le créneau de {booking.startTime} avec {booking.barberName} a
                  été libéré immédiatement.
                </p>
              </div>
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={onNavigateDateHeure}
                  className="w-full h-[46px] rounded-full text-[13.5px] font-extrabold text-[#081A33] border border-[#FFF2BE] shadow-[0_6px_18px_rgba(244,190,56,0.34)] cursor-pointer"
                  style={{
                    background:
                      'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
                  }}
                >
                  Réserver un autre créneau
                </button>
                <button
                  type="button"
                  onClick={onNavigateHome}
                  className="w-full h-[44px] rounded-full bg-white border border-[#94A3B8] text-[#081A33] text-[13px] font-bold cursor-pointer"
                >
                  Retour à l&apos;accueil
                </button>
              </div>
            </div>
          )}

          {/* ================= ÉTAT BROUILLON (si ouvert directement) ================= */}
          {status === 'draft' && (
            <div className="space-y-4">
              <MockupSectionTitle title="Récapitulatif de votre rendez-vous" />

              {!canBook && (
                <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-3 flex flex-col gap-2">
                  <div className="flex items-start gap-2 text-xs text-[#92400E]">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#B45309]" />
                    <span>
                      Réservation bloquée en profil professionnel.
                      Déconnectez-vous puis revenez à l&apos;accueil principal
                      avec le profil <strong>Client</strong> pour confirmer.
                    </span>
                  </div>
                  {onLogout && (
                    <button
                      type="button"
                      onClick={onLogout}
                      className="self-start px-3.5 py-1.5 rounded-full bg-[#081A33] text-[#F4C852] text-[11px] font-bold cursor-pointer"
                    >
                      Se déconnecter
                    </button>
                  )}
                </div>
              )}

              <div className="rounded-2xl bg-[#EEF4FC] border border-[#DCE6F5] p-4 space-y-3">
                <div className="flex items-center gap-2.5 text-[13px] font-bold text-[#081A33]">
                  <MapPin className="w-4 h-4 text-[#D9951B] shrink-0" />
                  <span>{salonLabel}</span>
                </div>
                <div className="flex items-center gap-2.5 text-[13px] font-bold text-[#081A33]">
                  <Calendar className="w-4 h-4 text-[#D9951B] shrink-0" />
                  <span>
                    {formatDateFr(booking.dateIso)} • {booking.startTime}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-[13px] text-[#334155]">
                  <Clock className="w-4 h-4 text-[#D9951B] shrink-0" />
                  <span>
                    {booking.prestationName} • {booking.durationMinutes} min
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-[13px] text-[#334155]">
                  <User className="w-4 h-4 text-[#D9951B] shrink-0" />
                  <span>{booking.barberName}</span>
                </div>
                <div className="pt-1 flex justify-center">
                  <span
                    className="inline-flex items-center px-5 py-1.5 rounded-full text-[13.5px] font-extrabold text-[#081A33] border border-[#F5D680] tabular-nums"
                    style={{
                      background:
                        'linear-gradient(180deg, #FFE996 0%, #F4C041 100%)',
                    }}
                  >
                    {booking.priceLabel}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F4F7FC] border border-[#DCE6F5] p-3 flex items-start gap-2.5 text-[11.5px] text-[#1E3A5F]">
                <Info className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                <span>
                  Confirmation automatique immédiate. Annulation possible
                  jusqu&apos;à <strong>30 min</strong> avant le rendez-vous.
                </span>
              </div>

              <button
                type="button"
                disabled={isSubmitting || !canBook || isSelfBooking}
                onClick={handleConfirm}
                className="w-full h-[48px] rounded-full text-[14px] font-extrabold text-[#081A33] border border-[#FFF2BE] shadow-[0_6px_18px_rgba(244,190,56,0.34)] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                style={{
                  background:
                    'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
                }}
              >
                <span>
                  {isSubmitting
                    ? 'Confirmation…'
                    : 'Confirmer la réservation'}
                </span>
                <ArrowRight className="w-4 h-4" strokeWidth={2.6} />
              </button>
            </div>
          )}
        </div>
      </div>

      <BarberBottomNav
        activeTab="accueil"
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
