import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  CalendarOff,
  Check,
  Clock,
  Heart,
  History,
  MapPin,
  Scissors,
  Search,
  ShieldAlert,
  Store,
} from 'lucide-react';
import type {
  ActiveProfileMode,
  CoiffeurV3,
  PrestationV3,
  SalonV3,
} from '../types';
import { BARBER_AVATARS, formatGnf, isSelfBarber } from '../data/mockV3Data';
import { useBarberToast } from '../components/BarberToast';
import { MockupPageHeader, MockupPageHero, MockupSectionTitle } from '../components/BarberGoldWave';
import { BarberBottomNav } from '../components/BarberBottomNav';
import { BookingStepper } from '../components/BookingStepper';
import { OtpVerificationModal } from '../components/OtpVerificationModal';
import type { PendingBooking } from './ConfirmationScreen';

import corteClassiqueImg from '../assets/images/coiffeur_mamadou_diallo_1797811347688.jpg';
import fadeImg from '../assets/images/coiffeur_ibrahima_barry_1797811350011.jpg';
import barbeImg from '../assets/images/coiffeur_amadou_camara_1797811348830.jpg';
import forfaitImg from '../assets/images/coiffeur_ousmane_bah_1797811348036.jpg';

const SERVICE_THUMBS = [corteClassiqueImg, fadeImg, barbeImg, forfaitImg];

type BookingStep = 1 | 2 | 3;

function getTodayIso(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatDateChip(iso: string): { dayLabel: string; numLabel: string } {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const rawDay = date.toLocaleDateString('fr-FR', {
    weekday: 'short',
    timeZone: 'UTC',
  });
  const dayLabel = rawDay.charAt(0).toUpperCase() + rawDay.slice(1).replace(/\.$/, '') + '.';
  const numLabel = `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`;
  return { dayLabel, numLabel };
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function fromMinutes(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

const BUSY_SLOTS: { coiffeurId: string; date: string; start: string; end: string }[] = [
  { coiffeurId: 'c-bb-2', date: getTodayIso(1), start: '11:00', end: '11:45' },
  { coiffeurId: 'c-bb-3', date: getTodayIso(1), start: '15:30', end: '16:00' },
];

const CLOSURES: { coiffeurId: string; date: string; motif: string }[] = [
  { coiffeurId: 'c-bb-1', date: getTodayIso(3), motif: 'Formation coiffure & rasage à Kaloum' },
];

const DEFAULT_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '14:00',
  '14:30',
  '15:00',
  '15:30',
  '16:00',
  '16:30',
];

interface DateHeureScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  salons: SalonV3[];
  prestations: PrestationV3[];
  coiffeurs: CoiffeurV3[];
  activeProfile: ActiveProfileMode;
  currentUserId: string;
  currentUserPhone: string;
  phoneVerified: boolean;
  onPhoneVerified: () => void;
  initialSalonId?: string | null;
  initialPrestationId?: string | null;
  initialStep?: BookingStep;
  onBack: () => void;
  onNavigateHome: () => void;
  onNavigatePrestations: () => void;
  onNavigateCoiffeurs: () => void;
  onNavigateHoraires: () => void;
  onNavigateAccount: () => void;
  onNavigateReservations?: () => void;
  onProceedToConfirmation?: (booking: PendingBooking, autoConfirmed?: boolean) => void;
}

/**
 * Procédure de réservation fidèle à la maquette reservation_d79e41cf.png :
 * Étape 1 : Choisir un salon (recherche + cartes radio) -> Suivant
 * Étape 2 : Choisir une prestation (cartes radio + pastille prix dorée) -> Suivant
 * Étape 3 : Choisir un coiffeur + une date + un créneau -> Confirmer la réservation
 * Conforme V3.0 : aucune note étoilée, confirmation automatique immédiate, pas d'auto-réservation.
 */
export function DateHeureScreen({
  viewportMode,
  salons,
  prestations,
  coiffeurs,
  activeProfile,
  currentUserId,
  currentUserPhone,
  phoneVerified,
  onPhoneVerified,
  initialSalonId = null,
  initialPrestationId = null,
  initialStep = 1,
  onBack,
  onNavigateHome,
  onNavigatePrestations,
  onNavigateCoiffeurs,
  onNavigateAccount,
  onNavigateReservations,
  onProceedToConfirmation,
}: DateHeureScreenProps) {
  const { showToast } = useBarberToast();
  const isDesktop = viewportMode === 'desktop';

  const activeSalons = useMemo(
    () => salons.filter((s) => s.estActif),
    [salons]
  );

  const [step, setStep] = useState<BookingStep>(initialStep);
  const [salonQuery, setSalonQuery] = useState('');
  const [selectedSalonId, setSelectedSalonId] = useState<string>(
    () => initialSalonId || activeSalons[0]?.id || ''
  );

  const filteredSalons = useMemo(() => {
    const q = salonQuery.trim().toLowerCase();
    if (!q) return activeSalons;
    return activeSalons.filter(
      (s) =>
        s.nom.toLowerCase().includes(q) ||
        s.commune.toLowerCase().includes(q) ||
        s.quartier.toLowerCase().includes(q)
    );
  }, [activeSalons, salonQuery]);

  const selectedSalon =
    activeSalons.find((s) => s.id === selectedSalonId) ?? activeSalons[0];

  const salonPrestations = useMemo(
    () =>
      prestations.filter(
        (p) => p.salonId === selectedSalon?.id && p.estActive
      ),
    [prestations, selectedSalon]
  );

  const [selectedPrestationId, setSelectedPrestationId] = useState<string>(
    () => initialPrestationId || salonPrestations[0]?.id || ''
  );

  const selectedPrestation =
    salonPrestations.find((p) => p.id === selectedPrestationId) ??
    salonPrestations[0];

  const eligibleBarbers = useMemo(
    () =>
      coiffeurs.filter(
        (b) =>
          b.salonId === selectedSalon?.id &&
          b.estActif &&
          b.accepteReservations &&
          !isSelfBarber(b, currentUserId, currentUserPhone) &&
          (selectedPrestation
            ? b.prestationsAutoriseesIds.includes(selectedPrestation.id)
            : false)
      ),
    [coiffeurs, selectedSalon, currentUserId, currentUserPhone, selectedPrestation]
  );

  const [selectedBarberId, setSelectedBarberId] = useState<string>(
    () => eligibleBarbers[0]?.id || ''
  );

  const selectedBarber =
    eligibleBarbers.find((b) => b.id === selectedBarberId) ??
    eligibleBarbers[0];

  const dateChoices = useMemo(
    () => [0, 1, 2, 3, 4].map((offset) => getTodayIso(offset)),
    []
  );

  const [selectedDate, setSelectedDate] = useState<string>(getTodayIso(1));
  const [selectedSlot, setSelectedSlot] = useState<string | null>('14:30');
  const [otpOpen, setOtpOpen] = useState(false);

  const closureForDay = useMemo(() => {
    if (!selectedBarber) return null;
    return (
      CLOSURES.find(
        (c) => c.coiffeurId === selectedBarber.id && c.date === selectedDate
      ) ?? null
    );
  }, [selectedBarber, selectedDate]);

  const slotItems = useMemo(() => {
    const duration = selectedPrestation?.dureeMinutes ?? 30;
    return DEFAULT_SLOTS.map((time) => {
      const startMin = toMinutes(time);
      const endMin = startMin + duration;
      const busy = BUSY_SLOTS.some(
        (b) =>
          b.coiffeurId === selectedBarber?.id &&
          b.date === selectedDate &&
          startMin < toMinutes(b.end) &&
          endMin > toMinutes(b.start)
      );
      return { time, occupied: busy || Boolean(closureForDay) };
    });
  }, [selectedPrestation, selectedBarber, selectedDate, closureForDay]);

  const canBook = activeProfile === 'CLIENT';

  const headerTitle =
    step === 1
      ? 'Choisir un salon'
      : step === 2
        ? 'Choisir une prestation'
        : 'Choisir une date';

  const buildPendingBooking = (): PendingBooking | null => {
    if (!selectedSalon || !selectedPrestation || !selectedBarber || !selectedSlot) {
      return null;
    }
    const endTime = fromMinutes(
      toMinutes(selectedSlot) + selectedPrestation.dureeMinutes
    );
    return {
      salonId: selectedSalon.id,
      salonName: `${selectedSalon.nom} · ${selectedSalon.quartier}, ${selectedSalon.commune}`,
      prestationId: selectedPrestation.id,
      prestationName: selectedPrestation.nom,
      durationMinutes: selectedPrestation.dureeMinutes,
      priceGnf: selectedPrestation.prixGnf,
      priceLabel: formatGnf(selectedPrestation.prixGnf),
      barberId: selectedBarber.id,
      barberUserId: selectedBarber.utilisateurId,
      barberPhone: selectedBarber.telephone,
      barberName: `${selectedBarber.prenom} ${selectedBarber.nom}`,
      dateIso: selectedDate,
      startTime: selectedSlot,
      endTime,
      phoneVerified,
    };
  };

  const finalizeConfirm = () => {
    const payload = buildPendingBooking();
    if (!payload) return;
    onProceedToConfirmation?.(payload, true);
  };

  const handleConfirmClick = () => {
    if (!canBook) {
      showToast(
        'warning',
        'Réservation bloquée en profil pro',
        'Déconnectez-vous de votre compte professionnel puis revenez à l’accueil principal en profil Client pour réserver.'
      );
      return;
    }
    if (!selectedBarber) {
      showToast('error', 'Coiffeur requis', 'Veuillez choisir un coiffeur autorisé.');
      return;
    }
    if (isSelfBarber(selectedBarber, currentUserId, currentUserPhone)) {
      showToast(
        'error',
        'Auto-réservation interdite',
        'Vous ne pouvez pas réserver un rendez-vous avec vous-même.'
      );
      return;
    }
    if (!selectedSlot || closureForDay) {
      showToast('warning', 'Créneau requis', 'Sélectionnez un créneau libre.');
      return;
    }
    if (!phoneVerified) {
      setOtpOpen(true);
      return;
    }
    finalizeConfirm();
  };

  const handleHeaderBack = () => {
    if (step > 1) {
      setStep((s) => (s - 1) as BookingStep);
    } else {
      onBack();
    }
  };

  return (
    <div className="flex flex-col h-full bg-white text-[#081A33] overflow-hidden">
      <MockupPageHeader showLogo onBack={handleHeaderBack} />

      {/* Scrollable White Body */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-white">
        <MockupPageHero
          title={headerTitle}
          subtitle="Réservez votre créneau en quelques secondes."
        />
        <div
          className={`mx-auto px-4 pt-3 pb-6 space-y-4 ${
            isDesktop ? 'max-w-[780px]' : 'max-w-[540px]'
          }`}
        >
          {/* Ligne de progression à 4 cercles (Salon -> Prestation -> Date -> Confirmé) */}
          <BookingStepper
            stage={step}
            onSelectStep={(s) => setStep(s)}
          />

          {!canBook && (
            <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-3 flex items-start gap-2.5">
              <ShieldAlert className="w-4.5 h-4.5 text-[#B45309] shrink-0 mt-0.5" />
              <p className="text-[11.5px] text-[#92400E] leading-snug">
                Vous êtes en profil professionnel (
                {activeProfile === 'PROPRIETAIRE_SALON'
                  ? 'Responsable'
                  : 'Coiffeur'}
                ). Pour réserver, déconnectez-vous puis revenez à l&apos;accueil
                principal avec le profil <strong>Client</strong>.
              </p>
            </div>
          )}

          {/* ================= ÉTAPE 1 : CHOISIR UN SALON ================= */}
          {step === 1 && (
            <div className="space-y-3.5">
              {/* Champ de recherche */}
              <div className="flex items-center gap-2.5 bg-[#F4F7FC] rounded-full px-4 h-[44px] border border-[#DCE5F2] focus-within:border-[#F2B834] transition-colors">
                <Search className="w-4 h-4 text-[#081A33] shrink-0" />
                <input
                  value={salonQuery}
                  onChange={(e) => setSalonQuery(e.target.value)}
                  placeholder="Rechercher un salon..."
                  className="w-full text-[13px] bg-transparent outline-none text-[#081A33] placeholder:text-[#64748B]"
                />
              </div>

              {/* Cartes radio des salons (fidèles à la maquette, sans notes étoilées) */}
              <div className="space-y-2.5">
                {filteredSalons.length === 0 ? (
                  <div className="rounded-2xl border border-[#E6ECF4] bg-white p-6 text-center text-xs text-[#64748B]">
                    Aucun salon trouvé pour « {salonQuery.trim()} ».
                  </div>
                ) : (
                  filteredSalons.map((salon) => {
                    const selected = selectedSalon?.id === salon.id;
                    const countP = prestations.filter(
                      (p) => p.salonId === salon.id && p.estActive
                    ).length;
                    return (
                      <button
                        key={salon.id}
                        type="button"
                        onClick={() => {
                          setSelectedSalonId(salon.id);
                          const firstP = prestations.find(
                            (p) => p.salonId === salon.id && p.estActive
                          );
                          setSelectedPrestationId(firstP?.id ?? '');
                        }}
                        className={`w-full text-left rounded-2xl p-2.5 border-2 flex items-center gap-3 transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#FFFDF5] border-[#F2B834] shadow-[0_6px_16px_rgba(242,184,52,0.16)]'
                            : 'bg-white border-[#E6ECF4] hover:border-[#F2B834]/60 shadow-[0_2px_8px_rgba(8,26,51,0.04)]'
                        }`}
                      >
                        <img
                          src={salon.couvertureImage}
                          alt={salon.nom}
                          className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[#E6ECF4]"
                        />
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <p className="text-[14.5px] font-extrabold text-[#081A33] truncate">
                            {salon.nom}
                          </p>
                          <p className="text-[11.5px] text-[#475569] flex items-center gap-1 truncate">
                            <MapPin className="w-3 h-3 text-[#D9951B] shrink-0" />
                            <span>
                              {salon.quartier}, {salon.commune}
                            </span>
                          </p>
                          <p className="text-[11px] text-[#64748B] flex items-center gap-1 truncate">
                            <Clock className="w-3 h-3 text-[#D9951B] shrink-0" />
                            <span>
                              {salon.horairesResume} · {countP} prestation(s)
                            </span>
                          </p>
                        </div>

                        {/* Bouton radio circulaire (bleu nuit + check doré si sélectionné) */}
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-all ${
                            selected
                              ? 'bg-[#081A33] border-2 border-[#F2B834] text-[#F4C852]'
                              : 'bg-white border-2 border-[#B8C4D6]'
                          }`}
                        >
                          {selected && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>

              <button
                type="button"
                disabled={!selectedSalon}
                onClick={() => setStep(2)}
                className="w-full h-[48px] rounded-full text-[14px] font-extrabold text-[#081A33] border border-[#FFF2BE] shadow-[0_6px_18px_rgba(244,190,56,0.34)] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                style={{
                  background:
                    'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
                }}
              >
                <span>Suivant</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2.6} />
              </button>
            </div>
          )}

          {/* ================= ÉTAPE 2 : CHOISIR UNE PRESTATION ================= */}
          {step === 2 && (
            <div className="space-y-3.5">
              <MockupSectionTitle
                title="Choisir une prestation"
                action={
                  <span className="text-[11px] font-bold text-[#64748B] truncate max-w-[140px]">
                    {selectedSalon?.nom}
                  </span>
                }
              />

              <div className="space-y-2.5">
                {salonPrestations.map((p, idx) => {
                  const selected = selectedPrestation?.id === p.id;
                  const thumb = SERVICE_THUMBS[idx % SERVICE_THUMBS.length];
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setSelectedPrestationId(p.id);
                        const firstEligible = coiffeurs.find(
                          (b) =>
                            b.salonId === selectedSalon?.id &&
                            b.estActif &&
                            b.accepteReservations &&
                            !isSelfBarber(b, currentUserId, currentUserPhone) &&
                            b.prestationsAutoriseesIds.includes(p.id)
                        );
                        setSelectedBarberId(firstEligible?.id ?? '');
                      }}
                      className={`w-full text-left rounded-2xl p-2.5 border-2 flex items-center gap-3 transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#FFFDF5] border-[#F2B834] shadow-[0_6px_16px_rgba(242,184,52,0.16)]'
                          : 'bg-white border-[#E6ECF4] hover:border-[#F2B834]/60 shadow-[0_2px_8px_rgba(8,26,51,0.04)]'
                      }`}
                    >
                      <img
                        src={thumb}
                        alt={p.nom}
                        className="w-16 h-16 rounded-xl object-cover object-top shrink-0 border border-[#E6ECF4]"
                      />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="text-[14px] font-extrabold text-[#081A33] leading-snug">
                          {p.nom}
                        </p>
                        <p className="text-[11px] text-[#64748B] line-clamp-1">
                          {p.description}
                        </p>
                        <p className="text-[11px] font-semibold text-[#475569] inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#081A33]" />
                          {p.dureeMinutes} min
                        </p>
                      </div>

                      {/* Pastille prix dorée */}
                      <span
                        className="px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold text-[#081A33] text-center leading-tight shrink-0 tabular-nums border border-[#F5D680]"
                        style={{
                          background:
                            'linear-gradient(180deg, #FFE996 0%, #F4C041 100%)',
                        }}
                      >
                        {formatGnf(p.prixGnf)}
                      </span>

                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-all ${
                          selected
                            ? 'bg-[#081A33] border-2 border-[#F2B834] text-[#F4C852]'
                            : 'bg-white border-2 border-[#B8C4D6]'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={!selectedPrestation}
                onClick={() => setStep(3)}
                className="w-full h-[48px] rounded-full text-[14px] font-extrabold text-[#081A33] border border-[#FFF2BE] shadow-[0_6px_18px_rgba(244,190,56,0.34)] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                style={{
                  background:
                    'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
                }}
              >
                <span>Suivant</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2.6} />
              </button>
            </div>
          )}

          {/* ================= ÉTAPE 3 : COIFFEUR + DATE + CRÉNEAU ================= */}
          {step === 3 && (
            <div className="space-y-4">
              {/* Choisir un coiffeur */}
              <div>
                <MockupSectionTitle title="Choisir un coiffeur" />
                {eligibleBarbers.length === 0 ? (
                  <div className="rounded-2xl border border-[#E6ECF4] bg-white p-4 text-center text-xs text-[#64748B]">
                    Aucun coiffeur autorisé disponible pour cette prestation.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {eligibleBarbers.map((barber) => {
                      const selected = selectedBarber?.id === barber.id;
                      const avatar = BARBER_AVATARS[barber.id];
                      return (
                        <button
                          key={barber.id}
                          type="button"
                          onClick={() => setSelectedBarberId(barber.id)}
                          className={`w-full text-left rounded-2xl p-2.5 border-2 flex items-center gap-3 transition-all cursor-pointer ${
                            selected
                              ? 'bg-[#FFFDF5] border-[#F2B834] shadow-[0_6px_16px_rgba(242,184,52,0.16)]'
                              : 'bg-white border-[#E6ECF4] hover:border-[#F2B834]/60 shadow-[0_2px_8px_rgba(8,26,51,0.04)]'
                          }`}
                        >
                          <div className="w-12 h-12 rounded-full p-[2px] bg-gradient-to-b from-[#FFE484] to-[#D9951B] shrink-0">
                            {avatar ? (
                              <img
                                src={avatar}
                                alt={`${barber.prenom} ${barber.nom}`}
                                className="w-full h-full rounded-full object-cover object-top"
                              />
                            ) : (
                              <div className="w-full h-full rounded-full bg-[#081A33] flex items-center justify-center text-[#F4C852] text-xs font-extrabold">
                                {barber.prenom[0]}
                                {barber.nom[0]}
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[14px] font-extrabold text-[#081A33] truncate">
                              {barber.prenom} {barber.nom}
                            </p>
                            <p className="text-[11px] text-[#64748B] truncate">
                              {barber.specialite} · {barber.prochainCreneau}
                            </p>
                          </div>
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-all ${
                              selected
                                ? 'bg-[#081A33] border-2 border-[#F2B834] text-[#F4C852]'
                                : 'bg-white border-2 border-[#B8C4D6]'
                            }`}
                          >
                            {selected && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Choisir une date */}
              <div>
                <h3 className="text-[14.5px] font-extrabold text-[#081A33] mb-2 flex items-center gap-1.5">
                  <CalendarDays className="w-4 h-4 text-[#D9951B]" />
                  <span>Choisir une date</span>
                </h3>
                <div className="grid grid-cols-5 gap-2">
                  {dateChoices.map((iso) => {
                    const { dayLabel, numLabel } = formatDateChip(iso);
                    const active = selectedDate === iso;
                    return (
                      <button
                        key={iso}
                        type="button"
                        onClick={() => setSelectedDate(iso)}
                        className={`py-2.5 px-1 rounded-xl border text-center transition-all cursor-pointer ${
                          active
                            ? 'bg-[#081A33] border-[#081A33] text-white shadow-md'
                            : 'bg-[#F4F7FC] border-[#DCE5F2] text-[#081A33] hover:border-[#F2B834]'
                        }`}
                      >
                        <div
                          className={`text-[10.5px] font-semibold ${
                            active ? 'text-[#F4C852]' : 'text-[#64748B]'
                          }`}
                        >
                          {dayLabel}
                        </div>
                        <div className="text-[12px] font-extrabold tabular-nums">
                          {numLabel}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Choisir un créneau */}
              <div>
                <h3 className="text-[14.5px] font-extrabold text-[#081A33] mb-2 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#D9951B]" />
                  <span>Choisir un créneau</span>
                </h3>

                {closureForDay ? (
                  <div className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] p-3.5 flex items-center gap-2.5 text-xs text-[#991B1B]">
                    <CalendarOff className="w-4.5 h-4.5 shrink-0" />
                    <span>
                      Coiffeur indisponible ce jour : {closureForDay.motif}.
                    </span>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    {slotItems.map(({ time, occupied }) => {
                      const active = selectedSlot === time && !occupied;
                      return (
                        <button
                          key={time}
                          type="button"
                          disabled={occupied}
                          onClick={() => setSelectedSlot(time)}
                          className={`h-[40px] rounded-full border text-[12.5px] font-bold tabular-nums transition-all ${
                            occupied
                              ? 'bg-[#F1F5F9] border-[#E2E8F0] text-[#94A3B8] line-through cursor-not-allowed'
                              : active
                                ? 'bg-[#081A33] border-[#081A33] text-white shadow-md cursor-pointer'
                                : 'bg-white border-[#DCE5F2] text-[#081A33] hover:border-[#F2B834] cursor-pointer'
                          }`}
                        >
                          {time}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Bouton Confirmer la réservation */}
              <button
                type="button"
                disabled={!selectedBarber || !selectedSlot || Boolean(closureForDay)}
                onClick={handleConfirmClick}
                className="w-full h-[48px] rounded-full text-[14px] font-extrabold text-[#081A33] border border-[#FFF2BE] shadow-[0_6px_18px_rgba(244,190,56,0.34)] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                style={{
                  background:
                    'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
                }}
              >
                <span>Confirmer la réservation</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2.6} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Barre de navigation inférieure toujours visible (mobile, tablette & grand écran) */}
      <BarberBottomNav
        activeTab={step === 2 ? 'prestations' : 'accueil'}
        secondTab="prestations"
        centerLabel="Réserver"
        centerIcon="book"
        onHome={onNavigateHome}
        onSecond={onNavigatePrestations}
        onCenter={() => setStep(1)}
        onCoiffeurs={onNavigateCoiffeurs}
        onAccount={onNavigateAccount}
      />

      <OtpVerificationModal
        open={otpOpen}
        motif="RESERVATION"
        telephone={currentUserPhone}
        contextLabel={`${selectedPrestation?.nom ?? 'Prestation'} · ${selectedSalon?.nom ?? 'Salon'}`}
        onClose={() => setOtpOpen(false)}
        onVerified={() => {
          onPhoneVerified();
          setOtpOpen(false);
          finalizeConfirm();
        }}
      />
    </div>
  );
}
