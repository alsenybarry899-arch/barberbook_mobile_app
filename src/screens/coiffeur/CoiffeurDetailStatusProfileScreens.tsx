import { useState } from 'react';
import {
  Award,
  Banknote,
  Bell,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Info,
  KeyRound,
  LogOut,
  Phone,
  Play,
  RefreshCw,
  Scissors,
  Store,
  User,
  XCircle,
} from 'lucide-react';
import type { CoiffeurV3, SalonV3 } from '../../types';
import { BARBER_AVATARS, formatGnf } from '../../data/mockV3Data';
import type { ReservationItem, ReservationStatus } from '../MesReservationsScreen';
import { MockupPageHeader, MockupPageHero } from '../../components/BarberGoldWave';
import { BarberBottomNav } from '../../components/BarberBottomNav';
import { useBarberToast } from '../../components/BarberToast';

const GOLD_BTN = {
  background: 'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
};

const STATUS_BADGE: Record<ReservationStatus, { label: string; cls: string }> = {
  CONFIRMEE: { label: 'Confirmé', cls: 'bg-[#D7F5DF] text-[#15803D] border-[#86EFAC]' },
  EN_COURS: { label: 'En cours', cls: 'bg-[#FEF3C7] text-[#B45309] border-[#FCD34D]' },
  TERMINEE: { label: 'Terminé', cls: 'bg-[#E2E8F0] text-[#334155] border-[#CBD5E1]' },
  ANNULEE: { label: 'Annulé', cls: 'bg-[#FEE2E2] text-[#B91C1C] border-[#FCA5A5]' },
};

/* ------------------------------------------------------------------ */
/* Écran 3 : Détail du rendez-vous                                    */
/* ------------------------------------------------------------------ */
interface CoiffeurAppointmentDetailScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  reservation: ReservationItem;
  barber: CoiffeurV3;
  onMarkDone: (id: string) => void;
  onOpenStatusUpdate: () => void;
  onBack: () => void;
  onNavigateDashboard: () => void;
  onNavigatePlanning: () => void;
  onNavigateProfile: () => void;
}

export function CoiffeurAppointmentDetailScreen({
  viewportMode,
  reservation,
  barber,
  onMarkDone,
  onOpenStatusUpdate,
  onBack,
  onNavigateDashboard,
  onNavigatePlanning,
  onNavigateProfile,
}: CoiffeurAppointmentDetailScreenProps) {
  const { showToast } = useBarberToast();
  const isDesktop = viewportMode === 'desktop';
  const isTablet = viewportMode === 'tablet';
  const badge = STATUS_BADGE[reservation.status];

  const rows = [
    { icon: Scissors, text: reservation.prestationName },
    { icon: Store, text: reservation.salonName.split('·')[0].trim() },
    { icon: User, text: `${barber.prenom} ${barber.nom}` },
    { icon: Calendar, text: reservation.dateIso },
    {
      icon: Clock,
      text: `${reservation.startTime} – ${reservation.endTime} (${reservation.durationMinutes} min)`,
    },
    { icon: Banknote, text: formatGnf(reservation.priceGnf) },
  ];

  return (
    <div className="relative flex flex-col w-full h-full bg-white text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo onBack={onBack} />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-white">
        <MockupPageHero
          title="Détail du rendez-vous"
          subtitle="Informations client et prestation prévue."
        />
        <div
          className={`mx-auto ${
            isDesktop
              ? 'max-w-[680px] px-8 pt-4 pb-6'
              : isTablet
                ? 'max-w-[560px] px-6 pt-3 pb-5'
                : 'px-4 pt-3 pb-5'
          } space-y-3.5`}
        >
          {/* Identité client */}
          <div className="flex items-center gap-3.5 pb-1">
            <img
              src={BARBER_AVATARS['c-bb-3']}
              alt={reservation.clientName ?? 'Client'}
              className="w-[62px] h-[62px] rounded-full object-cover border-2 border-[#E2E8F0] shadow shrink-0"
            />
            <div className="min-w-0">
              <h2 className="text-[18px] font-extrabold text-[#081A33] truncate">
                {reservation.clientName ?? 'Amadou Diallo'}
              </h2>
              <p className="inline-flex items-center gap-1.5 text-[12.5px] text-[#475569] tabular-nums mt-0.5">
                <Phone className="w-3.5 h-3.5 text-[#081A33]" />
                <span>+224 666 66 66 66</span>
              </p>
            </div>
          </div>

          {/* Informations */}
          <div className="rounded-2xl bg-white border border-[#E6ECF4] divide-y divide-[#EEF2F7] px-4 shadow-[0_3px_12px_rgba(8,26,51,0.03)]">
            {rows.map((r) => {
              const Icon = r.icon;
              return (
                <div key={r.text} className="flex items-center gap-3 py-2.5">
                  <Icon className="w-4.5 h-4.5 text-[#081A33] shrink-0" />
                  <span className="text-[13.5px] font-semibold text-[#081A33] truncate">
                    {r.text}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Statut pill */}
          <div
            className={`w-full py-2.5 rounded-full border flex items-center justify-center gap-2 text-[13.5px] font-extrabold ${badge.cls}`}
          >
            <CheckCircle2 className="w-4.5 h-4.5" />
            <span>{badge.label}</span>
          </div>

          {/* Remarque client */}
          <div className="rounded-2xl bg-[#EEF4FC] p-3.5 flex items-start gap-2.5">
            <Info className="w-4.5 h-4.5 text-[#1D4ED8] shrink-0 mt-0.5" />
            <div>
              <p className="text-[12.5px] font-extrabold text-[#1E3A8A]">
                {reservation.comment ? 'Remarque client' : 'Client ponctuel'}
              </p>
              <p className="text-[11.5px] text-[#334155]">
                {reservation.comment ?? 'Aucune remarque particulière.'}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div>
            <p className="text-[13px] font-extrabold text-[#081A33] mb-2">
              Actions
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onMarkDone(reservation.id);
                  showToast(
                    'success',
                    'Rendez-vous terminé',
                    'Le client voit immédiatement le statut Terminé.'
                  );
                }}
                className="h-[44px] rounded-full bg-[#081A33] hover:bg-[#132E55] text-white text-[12px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer px-2"
              >
                <Check className="w-4 h-4" />
                <span>Marquer terminé</span>
              </button>
              <button
                type="button"
                onClick={onOpenStatusUpdate}
                className="h-[44px] rounded-full bg-white border border-[#94A3B8] hover:border-[#081A33] text-[#081A33] text-[12px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer px-2"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Changer statut</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <BarberBottomNav
        onHome={onNavigateDashboard}
        onSecond={onNavigatePlanning}
        onCenter={onNavigatePlanning}
        onCoiffeurs={() => {}}
        onAccount={onNavigateProfile}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Écran 4 : Mettre à jour le statut (4 statuts V3.0 uniquement)      */
/* ------------------------------------------------------------------ */
interface CoiffeurUpdateStatusScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  reservation: ReservationItem;
  onSaveStatus: (id: string, status: ReservationStatus, motif?: string) => void;
  onBack: () => void;
  onNavigateDashboard: () => void;
  onNavigatePlanning: () => void;
  onNavigateProfile: () => void;
}

const STATUS_OPTIONS: {
  value: ReservationStatus;
  label: string;
  icon: typeof CheckCircle2;
  activeCls: string;
  iconCls: string;
}[] = [
  {
    value: 'CONFIRMEE',
    label: 'Confirmé',
    icon: CheckCircle2,
    activeCls: 'bg-[#EAF8EE] border-[#16A34A]',
    iconCls: 'bg-[#16A34A] text-white',
  },
  {
    value: 'EN_COURS',
    label: 'En cours',
    icon: Play,
    activeCls: 'bg-[#EEF4FC] border-[#2563EB]',
    iconCls: 'bg-[#2563EB] text-white',
  },
  {
    value: 'TERMINEE',
    label: 'Terminé',
    icon: Check,
    activeCls: 'bg-[#F1F5F9] border-[#475569]',
    iconCls: 'bg-[#64748B] text-white',
  },
  {
    value: 'ANNULEE',
    label: 'Annulé',
    icon: XCircle,
    activeCls: 'bg-[#FEF2F2] border-[#DC2626]',
    iconCls: 'bg-[#DC2626] text-white',
  },
];

export function CoiffeurUpdateStatusScreen({
  viewportMode,
  reservation,
  onSaveStatus,
  onBack,
  onNavigateDashboard,
  onNavigatePlanning,
  onNavigateProfile,
}: CoiffeurUpdateStatusScreenProps) {
  const { showToast } = useBarberToast();
  const isDesktop = viewportMode === 'desktop';
  const isTablet = viewportMode === 'tablet';
  const [selected, setSelected] = useState<ReservationStatus>(reservation.status);
  const [motif, setMotif] = useState('');

  return (
    <div className="relative flex flex-col w-full h-full bg-white text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo onBack={onBack} />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-white">
        <MockupPageHero
          title="Mettre à jour le statut"
          subtitle="Actualisez l'avancement de la prestation."
        />
        <div
          className={`mx-auto ${
            isDesktop
              ? 'max-w-[620px] px-8 pt-4 pb-6'
              : isTablet
                ? 'max-w-[520px] px-6 pt-3 pb-5'
                : 'px-4 pt-3 pb-5'
          } space-y-3`}
        >
          <div className="flex items-center gap-3 pb-1">
            <img
              src={BARBER_AVATARS['c-bb-3']}
              alt={reservation.clientName ?? 'Client'}
              className="w-12 h-12 rounded-full object-cover border border-[#E2E8F0] shrink-0"
            />
            <div className="min-w-0">
              <p className="text-[15.5px] font-extrabold text-[#081A33] truncate">
                {reservation.clientName ?? 'Amadou Diallo'}
              </p>
              <p className="text-[12px] text-[#64748B] truncate">
                {reservation.prestationName}
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {STATUS_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = selected === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setSelected(opt.value)}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl border-2 transition-colors cursor-pointer ${
                    active
                      ? opt.activeCls
                      : 'bg-white border-[#E6ECF4] hover:border-[#CBD5E1]'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${opt.iconCls}`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="flex-1 text-left text-[14px] font-extrabold text-[#081A33]">
                    {opt.label}
                  </span>
                  <span
                    className={`w-5.5 h-5.5 rounded-full border-2 flex items-center justify-center ${
                      active ? 'border-[#16A34A]' : 'border-[#CBD5E1]'
                    }`}
                  >
                    {active && (
                      <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A]" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {selected === 'ANNULEE' && (
            <input
              type="text"
              value={motif}
              onChange={(e) => setMotif(e.target.value)}
              placeholder="Motif d'annulation (obligatoire)"
              className="w-full h-[42px] px-3.5 rounded-xl border border-[#FCA5A5] text-[12.5px] focus:outline-none focus:border-[#DC2626]"
            />
          )}

          <div className="rounded-2xl bg-[#FEF7E0] border border-[#FDE68A] p-3 flex items-center gap-2.5">
            <Info className="w-4.5 h-4.5 text-[#081A33] shrink-0" />
            <p className="text-[11.5px] font-semibold text-[#081A33] leading-snug">
              Le statut sera visible par le client immédiatement.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (selected === 'ANNULEE' && !motif.trim()) {
                showToast(
                  'warning',
                  'Motif requis',
                  'Indiquez la raison de l’annulation.'
                );
                return;
              }
              onSaveStatus(reservation.id, selected, motif.trim() || undefined);
              showToast(
                'success',
                'Statut mis à jour',
                'Le client a été notifié instantanément.'
              );
              onBack();
            }}
            className="w-full h-[48px] rounded-full text-[15px] font-extrabold text-[#081A33] border border-[#FFF2BE] shadow-[0_8px_20px_rgba(244,190,56,0.35)] inline-flex items-center justify-center gap-2 cursor-pointer"
            style={GOLD_BTN}
          >
            <span>Enregistrer</span>
            <Check className="w-4.5 h-4.5" strokeWidth={3} />
          </button>
        </div>
      </div>

      <BarberBottomNav
        onHome={onNavigateDashboard}
        onSecond={onNavigatePlanning}
        onCenter={onNavigatePlanning}
        onCoiffeurs={onBack}
        onAccount={onNavigateProfile}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Écran 5 : Mes disponibilités                                       */
/* ------------------------------------------------------------------ */
interface CoiffeurAvailabilityScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  onBack: () => void;
  onNavigateDashboard: () => void;
  onNavigatePlanning: () => void;
  onNavigateProfile: () => void;
}

const INIT_DAYS = [
  { key: 'lun', label: 'Lundi 26/05', open: true },
  { key: 'mar', label: 'Mardi 27/05', open: true },
  { key: 'mer', label: 'Mercredi 28/05', open: false },
  { key: 'jeu', label: 'Jeudi 29/05', open: true },
  { key: 'ven', label: 'Vendredi 30/05', open: true },
  { key: 'sam', label: 'Samedi 31/05', open: true },
  { key: 'dim', label: 'Dimanche 01/06', open: false },
];

export function CoiffeurAvailabilityScreen({
  viewportMode,
  onBack,
  onNavigateDashboard,
  onNavigatePlanning,
  onNavigateProfile,
}: CoiffeurAvailabilityScreenProps) {
  const { showToast } = useBarberToast();
  const isDesktop = viewportMode === 'desktop';
  const isTablet = viewportMode === 'tablet';
  const [days, setDays] = useState(INIT_DAYS);

  const toggle = (key: string) =>
    setDays((prev) =>
      prev.map((d) => (d.key === key ? { ...d, open: !d.open } : d))
    );

  return (
    <div className="relative flex flex-col w-full h-full bg-white text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo onBack={onBack} />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-white">
        <MockupPageHero
          title="Mes disponibilités"
          subtitle="Gérez vos jours ouvrés et horaires personnels."
        />
        <div
          className={`mx-auto ${
            isDesktop
              ? 'max-w-[640px] px-8 pt-4 pb-6'
              : isTablet
                ? 'max-w-[540px] px-6 pt-3 pb-5'
                : 'px-4 pt-3 pb-5'
          } space-y-4`}
        >
          <div className="text-center">
            <h1 className="text-[20px] font-extrabold text-[#081A33]">
              Mes disponibilités
            </h1>
            <p className="text-[12.5px] text-[#475569] mt-0.5">
              Indiquez vos créneaux disponibles
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-[#E6ECF4] divide-y divide-[#EEF2F7] overflow-hidden shadow-[0_4px_14px_rgba(8,26,51,0.04)]">
            {days.map((d) => (
              <div
                key={d.key}
                className="flex items-center justify-between px-4 py-3"
              >
                <span className="text-[14px] font-bold text-[#081A33]">
                  {d.label}
                </span>
                <button
                  type="button"
                  onClick={() => toggle(d.key)}
                  aria-label={`Basculer ${d.label}`}
                  className={`w-11 h-6 rounded-full p-0.5 flex items-center transition-colors cursor-pointer ${
                    d.open
                      ? 'bg-[#16A34A] justify-end'
                      : 'bg-[#CBD5E1] justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow" />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              showToast(
                'success',
                'Disponibilités enregistrées',
                'Votre planning a été mis à jour.'
              );
              onNavigatePlanning();
            }}
            className="w-full h-[48px] rounded-full text-[15px] font-extrabold text-[#081A33] border border-[#FFF2BE] shadow-[0_8px_20px_rgba(244,190,56,0.35)] inline-flex items-center justify-center gap-2 cursor-pointer"
            style={GOLD_BTN}
          >
            <span>Enregistrer</span>
            <Check className="w-4.5 h-4.5" strokeWidth={3} />
          </button>
        </div>
      </div>

      <BarberBottomNav
        onHome={onNavigateDashboard}
        onSecond={onNavigatePlanning}
        onCenter={onNavigatePlanning}
        onCoiffeurs={onNavigatePlanning}
        onAccount={onNavigateProfile}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Écran 6 : Mon profil professionnel (+ demande spontanée)           */
/* ------------------------------------------------------------------ */
interface CoiffeurProProfileScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  barber: CoiffeurV3;
  salon: SalonV3;
  onNavigateRattachements: () => void;
  onNavigateAvailability: () => void;
  onNavigateProfile: () => void;
  onLogout: () => void;
  onBack: () => void;
  onNavigateDashboard: () => void;
  onNavigatePlanning: () => void;
}

export function CoiffeurProProfileScreen({
  viewportMode,
  barber,
  salon,
  onNavigateRattachements,
  onNavigateAvailability,
  onNavigateProfile,
  onLogout,
  onBack,
  onNavigateDashboard,
  onNavigatePlanning,
}: CoiffeurProProfileScreenProps) {
  const { showToast } = useBarberToast();
  const isDesktop = viewportMode === 'desktop';
  const isTablet = viewportMode === 'tablet';
  const [notifOn, setNotifOn] = useState(true);
  const avatar = BARBER_AVATARS[barber.id] ?? BARBER_AVATARS['c-bb-2'];

  const menuRows = [
    {
      icon: Scissors,
      label: 'Mes prestations',
      action: () =>
        showToast(
          'info',
          'Prestations autorisées',
          `${barber.prestationsAutoriseesIds.length} prestation(s) active(s).`
        ),
    },
    {
      icon: Award,
      label: 'Mes spécialisations',
      action: () =>
        showToast('info', 'Spécialisation', barber.specialite),
    },
    {
      icon: Calendar,
      label: 'Mes disponibilités',
      action: onNavigateAvailability,
    },
    {
      icon: User,
      label: 'Mes informations',
      action: onNavigateProfile,
    },
    {
      icon: KeyRound,
      label: 'Changer mon mot de passe',
      action: () =>
        showToast(
          'info',
          'Sécurité',
          'La modification du mot de passe est disponible dans votre profil.'
        ),
    },
  ];

  return (
    <div className="relative flex flex-col w-full h-full bg-white text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo onBack={onBack} />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-white">
        <MockupPageHero
          title="Mon profil professionnel"
          subtitle="Votre fiche coiffeur et vos spécialités."
        />
        <div
          className={`mx-auto ${
            isDesktop
              ? 'max-w-[700px] px-8 pt-4 pb-6'
              : isTablet
                ? 'max-w-[560px] px-6 pt-3 pb-5'
                : 'px-4 pt-3 pb-5'
          } space-y-3.5`}
        >
          {/* Identité */}
          <div className="flex items-center gap-3.5">
            <div className="relative shrink-0">
              <img
                src={avatar}
                alt={`${barber.prenom} ${barber.nom}`}
                className="w-[74px] h-[74px] rounded-full object-cover border-[3px] border-white shadow-[0_6px_16px_rgba(8,26,51,0.16)]"
              />
              <button
                type="button"
                onClick={() =>
                  showToast('info', 'Photo', 'Mise à jour de la photo de profil.')
                }
                aria-label="Changer photo"
                className="absolute -bottom-0.5 -right-0.5 w-7 h-7 rounded-full bg-[#081A33] border-2 border-white flex items-center justify-center text-white cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="min-w-0">
              <h2 className="text-[18.5px] font-extrabold text-[#081A33] truncate">
                {barber.prenom} {barber.nom}
              </h2>
              <p className="text-[12.5px] font-semibold text-[#475569]">
                Coiffeur / Apprenti
              </p>
            </div>
          </div>

          {/* Mon salon */}
          <div>
            <p className="text-[12.5px] font-extrabold text-[#081A33] mb-1.5">
              Mon salon
            </p>
            <button
              type="button"
              onClick={onNavigateRattachements}
              className="w-full rounded-2xl bg-[#F4F7FC] border border-[#E2EBF6] p-2.5 flex items-center gap-3 text-left hover:border-[#F4B41A] transition-colors cursor-pointer"
            >
              <img
                src={salon.couvertureImage}
                alt={salon.nom}
                className="w-[74px] h-[50px] rounded-xl object-cover shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-extrabold text-[#081A33] truncate">
                  {salon.nom}
                </p>
                <p className="text-[11.5px] text-[#475569] truncate">
                  {salon.commune}, Conakry
                </p>
              </div>
              <ChevronRight className="w-4.5 h-4.5 text-[#081A33] shrink-0" />
            </button>
          </div>

          {/* Liste menu */}
          <div className="rounded-2xl bg-white border border-[#E6ECF4] divide-y divide-[#EEF2F7] overflow-hidden shadow-[0_3px_12px_rgba(8,26,51,0.03)]">
            {menuRows.map((row) => {
              const Icon = row.icon;
              return (
                <button
                  key={row.label}
                  type="button"
                  onClick={row.action}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#F7F9FC] transition-colors text-left cursor-pointer"
                >
                  <span className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-[#F4F7FC] text-[#081A33]">
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="flex-1 text-[13px] font-bold text-[#081A33] truncate">
                    {row.label}
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#081A33] shrink-0" />
                </button>
              );
            })}

            {/* Toggle Notifications */}
            <div className="flex items-center gap-3 px-4 py-3">
              <span className="w-8 h-8 rounded-full bg-[#F4F7FC] text-[#081A33] flex items-center justify-center shrink-0">
                <Bell className="w-4 h-4" />
              </span>
              <span className="flex-1 text-[13px] font-bold text-[#081A33]">
                Notifications
              </span>
              <button
                type="button"
                onClick={() => setNotifOn((v) => !v)}
                aria-label="Activer notifications"
                className={`w-10 h-5.5 rounded-full p-0.5 flex items-center transition-colors cursor-pointer ${
                  notifOn
                    ? 'bg-[#081A33] justify-end'
                    : 'bg-[#CBD5E1] justify-start'
                }`}
              >
                <span className="w-4.5 h-4.5 rounded-full bg-white shadow" />
              </button>
            </div>
          </div>

          {/* Se déconnecter */}
          <button
            type="button"
            onClick={onLogout}
            className="w-full h-[46px] rounded-full bg-white border border-[#94A3B8] hover:border-[#081A33] text-[#081A33] text-[13.5px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Se déconnecter</span>
          </button>
        </div>
      </div>

      <BarberBottomNav
        onHome={onNavigateDashboard}
        onSecond={onNavigatePlanning}
        onCenter={onNavigatePlanning}
        onCoiffeurs={onNavigatePlanning}
        onAccount={() => {}}
      />
    </div>
  );
}
