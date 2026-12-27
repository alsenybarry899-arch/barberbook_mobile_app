import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock,
  MapPin,
  Phone,
  Scissors,
  ShieldCheck,
  User,
  XCircle,
} from 'lucide-react';
import type { CoiffeurV3, PrestationV3, SalonV3 } from '../../types';
import { BARBER_AVATARS } from '../../data/mockV3Data';
import { MockupPageHeader, MockupPageHero } from '../../components/BarberGoldWave';
import { BarberBottomNav } from '../../components/BarberBottomNav';
import { useBarberToast } from '../../components/BarberToast';
import type { ReservationItem } from '../MesReservationsScreen';

const GOLD_BUTTON_STYLE = {
  background: 'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
};

const WEEK_DAYS = [
  { key: 'lun', label: 'Lun', num: '26' },
  { key: 'mar', label: 'Mar', num: '27' },
  { key: 'mer', label: 'Mer', num: '28' },
  { key: 'jeu', label: 'Jeu', num: '29' },
  { key: 'sam', label: 'Sam', num: '31' },
  { key: 'dim', label: 'Dim', num: '01' },
];

const DEFAULT_SLOTS = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];

/* ------------------------------------------------------------------ */
/* Écran 6 : Disponibilités de l'équipe                               */
/* ------------------------------------------------------------------ */
interface ResponsableAvailabilityScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  salonId: string;
  coiffeurs: CoiffeurV3[];
  onToggleBarberActive: (barberId: string) => void;
  onNavigateAuthorizations: () => void;
  onNavigateAddBarber: () => void;
  onBack: () => void;
  onNavigateDashboard: () => void;
  onNavigateReservations: () => void;
  onNavigateAddPrestation: () => void;
  onNavigateSettings: () => void;
}

export function ResponsableAvailabilityScreen({
  viewportMode,
  salonId,
  coiffeurs,
  onToggleBarberActive,
  onNavigateAuthorizations,
  onNavigateAddBarber,
  onBack,
  onNavigateDashboard,
  onNavigateReservations,
  onNavigateAddPrestation,
  onNavigateSettings,
}: ResponsableAvailabilityScreenProps) {
  const { showToast } = useBarberToast();
  const isDesktop = viewportMode === 'desktop';
  const isTablet = viewportMode === 'tablet';

  const salonBarbers = coiffeurs.filter((c) => c.salonId === salonId);
  const [selectedDay, setSelectedDay] = useState('mar');
  const [enabledSlots, setEnabledSlots] = useState<Record<string, string[]>>(
    () => {
      const init: Record<string, string[]> = {};
      salonBarbers.forEach((b) => {
        init[b.id] = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];
      });
      return init;
    }
  );

  const toggleSlot = (barberId: string, slot: string) => {
    setEnabledSlots((prev) => {
      const current = prev[barberId] ?? DEFAULT_SLOTS;
      const exists = current.includes(slot);
      return {
        ...prev,
        [barberId]: exists
          ? current.filter((s) => s !== slot)
          : [...current, slot],
      };
    });
  };

  return (
    <div className="relative flex flex-col w-full h-full bg-white text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo onBack={onBack} />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-white">
        <MockupPageHero
          title="Disponibilités de l'équipe"
          subtitle="Consultez et ajustez les créneaux de vos coiffeurs."
        />
        <div
          className={`mx-auto ${
            isDesktop
              ? 'max-w-[920px] px-8 pt-4 pb-6'
              : isTablet
                ? 'max-w-[660px] px-6 pt-3 pb-5'
                : 'px-4 pt-3 pb-5'
          } space-y-4`}
        >
          <div className="text-center">
            <p className="text-[13.5px] font-extrabold text-[#081A33]">
              Semaine du 26 mai – 1 juin
            </p>
          </div>

          {/* Sélecteur des jours */}
          <div className="grid grid-cols-6 gap-1.5">
            {WEEK_DAYS.map((d) => {
              const active = d.key === selectedDay;
              return (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => setSelectedDay(d.key)}
                  className={`py-2 rounded-xl text-center transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#081A33] text-white shadow-md'
                      : 'bg-[#F4F7FC] text-[#081A33] border border-[#E2EBF6] hover:border-[#F4B41A]'
                  }`}
                >
                  <div className="text-[10.5px] font-semibold opacity-85">
                    {d.label}
                  </div>
                  <div className="text-[14px] font-extrabold tabular-nums">
                    {d.num}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Actions rapides d'équipe */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onNavigateAuthorizations}
              className="h-[38px] rounded-full bg-[#EEF4FC] hover:bg-[#DCE7F7] text-[#081A33] text-[11.5px] font-extrabold cursor-pointer"
            >
              Autorisations
            </button>
            <button
              type="button"
              onClick={onNavigateAddBarber}
              className="h-[38px] rounded-full bg-[#081A33] hover:bg-[#132E55] text-[#F4C852] text-[11.5px] font-extrabold cursor-pointer"
            >
              + Ajouter un coiffeur
            </button>
          </div>

          {/* Cartes coiffeurs + créneaux */}
          <div
            className={
              isDesktop ? 'grid grid-cols-2 gap-4' : 'space-y-3.5'
            }
          >
            {salonBarbers.map((barber) => {
              const activeSlots = enabledSlots[barber.id] ?? DEFAULT_SLOTS;
              return (
                <div
                  key={barber.id}
                  className="rounded-2xl bg-white border border-[#E6ECF4] p-3.5 shadow-[0_4px_14px_rgba(8,26,51,0.04)] space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={
                          BARBER_AVATARS[barber.id] ?? BARBER_AVATARS['c-bb-2']
                        }
                        alt={`${barber.prenom} ${barber.nom}`}
                        className="w-12 h-12 rounded-full object-cover border border-[#E2E8F0] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-[14px] font-extrabold text-[#081A33] truncate">
                          {barber.prenom} {barber.nom}
                        </p>
                        <p className="text-[11px] text-[#64748B] truncate">
                          {barber.estActif ? 'Disponible' : 'Indisponible'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleBarberActive(barber.id)}
                      aria-label={`Basculer ${barber.prenom}`}
                      className={`w-11 h-6 rounded-full p-0.5 flex items-center transition-colors cursor-pointer shrink-0 ${
                        barber.estActif
                          ? 'bg-[#16A34A] justify-end'
                          : 'bg-[#CBD5E1] justify-start'
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-white shadow" />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {DEFAULT_SLOTS.map((slot) => {
                      const on = barber.estActif && activeSlots.includes(slot);
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={!barber.estActif}
                          onClick={() => toggleSlot(barber.id, slot)}
                          className={`py-2 rounded-full text-[12px] font-bold tabular-nums transition-colors cursor-pointer disabled:opacity-40 ${
                            on
                              ? 'bg-[#EEF4FC] text-[#081A33] border border-[#C7D7EE] hover:border-[#081A33]'
                              : 'bg-white text-[#94A3B8] border border-dashed border-[#CBD5E1]'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() =>
              showToast(
                'success',
                'Disponibilités enregistrées',
                'Les créneaux de l’équipe ont été mis à jour.'
              )
            }
            className="w-full h-[48px] rounded-full text-[15px] font-extrabold text-[#081A33] border border-[#FFF2BE] shadow-[0_8px_20px_rgba(244,190,56,0.35)] inline-flex items-center justify-center gap-2 cursor-pointer"
            style={GOLD_BUTTON_STYLE}
          >
            <span>Enregistrer</span>
            <Check className="w-4.5 h-4.5" strokeWidth={3} />
          </button>
        </div>
      </div>

      <BarberBottomNav
        onHome={onNavigateDashboard}
        onSecond={onNavigateReservations}
        onCenter={onNavigateAddPrestation}
        onCoiffeurs={() => {}}
        onAccount={onNavigateSettings}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Écran 7 : Statistiques                                             */
/* ------------------------------------------------------------------ */
interface ResponsableStatsScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  reservations: ReservationItem[];
  prestations: PrestationV3[];
  onBack: () => void;
  onNavigateDashboard: () => void;
  onNavigateReservations: () => void;
  onNavigateAvailability: () => void;
  onNavigateAddPrestation: () => void;
  onNavigateSettings: () => void;
}

const CHART_SERIES = {
  month: [
    { label: 'S1', a: 58, b: 92 },
    { label: 'S2', a: 88, b: 118 },
    { label: 'S3', a: 94, b: 138 },
    { label: 'S4', a: 126, b: 170 },
  ],
  year: [
    { label: 'T1', a: 112, b: 145 },
    { label: 'T2', a: 130, b: 168 },
    { label: 'T3', a: 118, b: 156 },
    { label: 'T4', a: 148, b: 185 },
  ],
  custom: [
    { label: 'S1', a: 45, b: 78 },
    { label: 'S2', a: 72, b: 105 },
    { label: 'S3', a: 82, b: 122 },
    { label: 'S4', a: 98, b: 140 },
  ],
};

export function ResponsableStatsScreen({
  viewportMode,
  reservations,
  prestations,
  onBack,
  onNavigateDashboard,
  onNavigateReservations,
  onNavigateAvailability,
  onNavigateAddPrestation,
  onNavigateSettings,
}: ResponsableStatsScreenProps) {
  const isDesktop = viewportMode === 'desktop';
  const isTablet = viewportMode === 'tablet';
  const [period, setPeriod] = useState<'month' | 'year' | 'custom'>('month');

  const multiplier = period === 'year' ? 11 : period === 'custom' ? 3 : 1;
  const totalRdv = Math.max(reservations.length, 248) * multiplier;
  const doneRdv = Math.round(totalRdv * 0.887);
  const activeRdv = Math.round(totalRdv * 0.072);
  const cancelledRdv = Math.max(0, totalRdv - doneRdv - activeRdv);

  const series = CHART_SERIES[period];
  const topPrestations = [
    {
      name: prestations[0]?.nom ?? 'Coupe classique',
      count: 68 * multiplier,
      pct: 27,
      img: BARBER_AVATARS['c-bb-2'],
    },
    {
      name: prestations[1]?.nom ?? 'Dégradé (Fade)',
      count: 54 * multiplier,
      pct: 22,
      img: BARBER_AVATARS['c-bb-1'],
    },
    {
      name: prestations[3]?.nom ?? 'Coupe + Barbe',
      count: 42 * multiplier,
      pct: 17,
      img: BARBER_AVATARS['c-bb-3'],
    },
  ];

  return (
    <div className="relative flex flex-col w-full h-full bg-white text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo onBack={onBack} />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-white">
        <MockupPageHero
          title="Statistiques"
          subtitle="Suivez les performances de votre salon en temps réel."
        />
        <div
          className={`mx-auto ${
            isDesktop
              ? 'max-w-[960px] px-8 pt-4 pb-6'
              : isTablet
                ? 'max-w-[660px] px-6 pt-3 pb-5'
                : 'px-4 pt-3 pb-5'
          } space-y-4`}
        >
          {/* Filtres période */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {(
              [
                ['month', 'Ce mois'],
                ['year', 'Cette année'],
                ['custom', 'Personnalisée'],
              ] as const
            ).map(([code, label]) => (
              <button
                key={code}
                type="button"
                onClick={() => setPeriod(code)}
                className={`px-4 py-2 rounded-full text-[12px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  period === code
                    ? 'bg-[#081A33] text-white shadow-sm'
                    : 'bg-[#EEF4FC] text-[#081A33] hover:bg-[#DCE7F7]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* 2x2 KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-2xl bg-[#EEF4FC] p-3.5 flex flex-col items-center text-center">
              <Calendar className="w-5 h-5 text-[#081A33] mb-1" />
              <span className="text-[11px] font-semibold text-[#334155]">
                RDV totaux
              </span>
              <span className="text-[22px] font-extrabold text-[#081A33] leading-tight tabular-nums mt-0.5">
                {totalRdv}
              </span>
            </div>

            <div className="rounded-2xl bg-[#EEF4FC] p-3.5 flex flex-col items-center text-center">
              <CheckCircle2 className="w-5 h-5 text-[#16A34A] mb-1" />
              <span className="text-[11px] font-semibold text-[#334155]">
                Terminés
              </span>
              <span className="text-[22px] font-extrabold text-[#081A33] leading-tight tabular-nums mt-0.5">
                {doneRdv}
              </span>
            </div>

            <div className="rounded-2xl bg-[#EEF4FC] p-3.5 flex flex-col items-center text-center">
              <Clock className="w-5 h-5 text-[#081A33] mb-1" />
              <span className="text-[11px] font-semibold text-[#334155]">
                En cours
              </span>
              <span className="text-[22px] font-extrabold text-[#081A33] leading-tight tabular-nums mt-0.5">
                {activeRdv}
              </span>
            </div>

            <div className="rounded-2xl bg-[#EEF4FC] p-3.5 flex flex-col items-center text-center">
              <XCircle className="w-5 h-5 text-[#DC2626] mb-1" />
              <span className="text-[11px] font-semibold text-[#334155]">
                Annulés
              </span>
              <span className="text-[22px] font-extrabold text-[#081A33] leading-tight tabular-nums mt-0.5">
                {cancelledRdv}
              </span>
            </div>
          </div>

          <div
            className={
              isDesktop ? 'grid grid-cols-12 gap-5 items-start' : 'space-y-4'
            }
          >
            {/* Évolution des réservations */}
            <div className={isDesktop ? 'col-span-7' : ''}>
              <h2 className="text-[15.5px] font-extrabold text-[#081A33] mb-2">
                Évolution des réservations
              </h2>
              <div className="rounded-2xl bg-[#F8FAFD] border border-[#E6ECF4] p-4">
                <div className="flex items-end justify-around h-[135px] gap-4 border-b border-[#DCE5F2] pb-2">
                  {series.map((col) => (
                    <div
                      key={col.label}
                      className="flex flex-col items-center gap-1.5 flex-1 h-full justify-end"
                    >
                      <div className="flex items-end gap-1.5 h-full">
                        <div
                          className="w-5 sm:w-7 rounded-t-md bg-[#081A33] transition-all"
                          style={{ height: `${Math.min(100, col.a * 0.52)}%` }}
                        />
                        <div
                          className="w-5 sm:w-7 rounded-t-md bg-[#F4B41A] transition-all"
                          style={{ height: `${Math.min(100, col.b * 0.52)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex justify-around pt-1.5">
                  {series.map((col) => (
                    <span
                      key={col.label}
                      className="text-[11px] font-bold text-[#334155]"
                    >
                      {col.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Top prestations */}
            <div className={isDesktop ? 'col-span-5' : ''}>
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-[15.5px] font-extrabold text-[#081A33]">
                  Top prestations
                </h2>
                <button
                  type="button"
                  onClick={onNavigateReservations}
                  className="inline-flex items-center gap-1 text-[12px] font-extrabold text-[#D9951B] cursor-pointer"
                >
                  <span>Voir tout</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="space-y-2.5">
                {topPrestations.map((tp) => (
                  <div
                    key={tp.name}
                    className="rounded-2xl bg-white border border-[#E6ECF4] p-3 flex items-center gap-3 shadow-[0_3px_10px_rgba(8,26,51,0.03)]"
                  >
                    <img
                      src={tp.img}
                      alt={tp.name}
                      className="w-10 h-10 rounded-full object-cover shrink-0 border border-[#E2E8F0]"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[13px] font-extrabold text-[#081A33] truncate">
                          {tp.name}
                        </p>
                        <span className="text-[13.5px] font-extrabold text-[#081A33] tabular-nums">
                          {tp.pct}%
                        </span>
                      </div>
                      <p className="text-[10.5px] text-[#64748B]">
                        {tp.count} réservations
                      </p>
                      <div className="mt-1 h-1.5 w-full rounded-full bg-[#E6ECF4] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#F4B41A]"
                          style={{ width: `${tp.pct * 2.5}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <BarberBottomNav
        onHome={onNavigateDashboard}
        onSecond={onNavigateReservations}
        onCenter={onNavigateAddPrestation}
        onCoiffeurs={onNavigateAvailability}
        onAccount={onNavigateSettings}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Écran 8 : Paramètres du salon                                      */
/* ------------------------------------------------------------------ */
interface ResponsableSettingsScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  salon: SalonV3;
  onUpdateSalon: (patch: Partial<SalonV3>) => void;
  onNavigateDossierSalon: () => void;
  onNavigateGestionPrestations: () => void;
  onNavigateProfile: () => void;
  onBack: () => void;
  onNavigateDashboard: () => void;
  onNavigateReservations: () => void;
  onNavigateAvailability: () => void;
  onNavigateAddPrestation: () => void;
}

export function ResponsableSettingsScreen({
  viewportMode,
  salon,
  onUpdateSalon,
  onNavigateDossierSalon,
  onNavigateGestionPrestations,
  onNavigateProfile,
  onBack,
  onNavigateDashboard,
  onNavigateReservations,
  onNavigateAvailability,
  onNavigateAddPrestation,
}: ResponsableSettingsScreenProps) {
  const { showToast } = useBarberToast();
  const isDesktop = viewportMode === 'desktop';
  const isTablet = viewportMode === 'tablet';

  const [nom, setNom] = useState(salon.nom);
  const [adresse, setAdresse] = useState(`${salon.commune}, Conakry`);
  const [telephone, setTelephone] = useState(salon.telephone);
  const [description, setDescription] = useState(salon.description);

  const handleSave = () => {
    onUpdateSalon({
      nom: nom.trim() || salon.nom,
      telephone: telephone.trim() || salon.telephone,
      description: description.trim() || salon.description,
    });
    showToast(
      'success',
      'Paramètres enregistrés',
      'Les informations du salon ont été mises à jour.'
    );
  };

  return (
    <div className="relative flex flex-col w-full h-full bg-white text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo onBack={onBack} />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-white">
        <MockupPageHero
          title="Paramètres du salon"
          subtitle="Informations, visibilité et préférences de gestion."
        />
        <div
          className={`mx-auto ${
            isDesktop
              ? 'max-w-[780px] px-8 pt-4 pb-6'
              : isTablet
                ? 'max-w-[600px] px-6 pt-3 pb-5'
                : 'px-4 pt-3 pb-5'
          } space-y-3.5`}
        >
          {/* Bannière photo du salon */}
          <div className="relative rounded-2xl overflow-hidden h-[126px] border border-[#E6ECF4] shadow-sm">
            <img
              src={salon.couvertureImage}
              alt={salon.nom}
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={() =>
                showToast(
                  'info',
                  'Photo de couverture',
                  'Sélection de l’image du salon.'
                )
              }
              aria-label="Modifier la photo de couverture"
              className="absolute bottom-2.5 right-2.5 w-9 h-9 rounded-full bg-white border border-[#DCE5F2] shadow-md flex items-center justify-center text-[#081A33] cursor-pointer"
            >
              <Camera className="w-4.5 h-4.5" />
            </button>
          </div>

          {/* Nom du salon */}
          <div className="rounded-xl border border-[#D4DFEE] px-3.5 py-2 bg-white">
            <label className="block text-[10.5px] font-bold text-[#64748B]">
              Nom du salon
            </label>
            <input
              type="text"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              className="w-full text-[14.5px] font-extrabold text-[#081A33] focus:outline-none mt-0.5"
            />
          </div>

          {/* Liste des champs éditables */}
          <div className="rounded-2xl bg-white border border-[#E6ECF4] divide-y divide-[#EEF2F7] overflow-hidden shadow-[0_3px_12px_rgba(8,26,51,0.03)]">
            <div className="flex items-center gap-3 px-3.5 py-2.5">
              <MapPin className="w-4.5 h-4.5 text-[#081A33] shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-[#64748B]">
                  Adresse
                </p>
                <input
                  type="text"
                  value={adresse}
                  onChange={(e) => setAdresse(e.target.value)}
                  className="w-full text-[13px] font-bold text-[#081A33] focus:outline-none"
                />
              </div>
              <ChevronRight className="w-4 h-4 text-[#081A33] shrink-0" />
            </div>

            <div className="flex items-center gap-3 px-3.5 py-2.5">
              <Phone className="w-4.5 h-4.5 text-[#081A33] shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-[#64748B]">
                  Téléphone
                </p>
                <input
                  type="tel"
                  value={telephone}
                  onChange={(e) => setTelephone(e.target.value)}
                  className="w-full text-[13px] font-bold text-[#081A33] tabular-nums focus:outline-none"
                />
              </div>
              <ChevronRight className="w-4 h-4 text-[#081A33] shrink-0" />
            </div>

            <div className="flex items-start gap-3 px-3.5 py-2.5">
              <ClipboardList className="w-4.5 h-4.5 text-[#081A33] shrink-0 mt-1" />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-[#64748B]">
                  Description
                </p>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full text-[13px] font-medium text-[#081A33] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Logo du salon + Changer */}
          <div className="flex items-center justify-between gap-3 px-1">
            <span className="text-[13px] font-extrabold text-[#081A33]">
              Logo du salon
            </span>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#081A33] p-1.5 flex items-center justify-center shadow">
                <img
                  src="/assets/aistudio/barberbook_logo_03b92fc1.png"
                  alt="Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  showToast('info', 'Logo du salon', 'Logo officiel BarberBook.')
                }
                className="px-4 py-1.5 rounded-full bg-white border border-[#94A3B8] hover:border-[#081A33] text-[12px] font-bold text-[#081A33] cursor-pointer"
              >
                Changer
              </button>
            </div>
          </div>

          {/* Accès rapides V3.0 (Dossier salon, Prestations, Profil & rôle) */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            <button
              type="button"
              onClick={onNavigateDossierSalon}
              className="rounded-xl bg-[#F4F7FC] hover:bg-[#E7EFFA] border border-[#DCE5F2] py-2 px-1.5 flex flex-col items-center gap-1 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-[#081A33]" />
              <span className="text-[10.5px] font-bold text-[#081A33]">
                Dossier V3.0
              </span>
            </button>
            <button
              type="button"
              onClick={onNavigateGestionPrestations}
              className="rounded-xl bg-[#F4F7FC] hover:bg-[#E7EFFA] border border-[#DCE5F2] py-2 px-1.5 flex flex-col items-center gap-1 cursor-pointer"
            >
              <Scissors className="w-4 h-4 text-[#081A33]" />
              <span className="text-[10.5px] font-bold text-[#081A33]">
                Prestations
              </span>
            </button>
            <button
              type="button"
              onClick={onNavigateProfile}
              className="rounded-xl bg-[#F4F7FC] hover:bg-[#E7EFFA] border border-[#DCE5F2] py-2 px-1.5 flex flex-col items-center gap-1 cursor-pointer"
            >
              <User className="w-4 h-4 text-[#081A33]" />
              <span className="text-[10.5px] font-bold text-[#081A33]">
                Mon profil
              </span>
            </button>
          </div>

          {/* Bouton Enregistrer */}
          <button
            type="button"
            onClick={handleSave}
            className="w-full h-[48px] rounded-full text-[15px] font-extrabold text-[#081A33] border border-[#FFF2BE] shadow-[0_8px_20px_rgba(244,190,56,0.35)] inline-flex items-center justify-center gap-2 cursor-pointer"
            style={GOLD_BUTTON_STYLE}
          >
            <span>Enregistrer</span>
            <Check className="w-4.5 h-4.5" strokeWidth={3} />
          </button>

          {/* Lien discret vers la déclaration d'un autre salon */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={onNavigateDossierSalon}
              className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#475569] hover:text-[#081A33] cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Gérer la conformité &amp; l&apos;activation du salon</span>
            </button>
          </div>
        </div>
      </div>

      <BarberBottomNav
        onHome={onNavigateDashboard}
        onSecond={onNavigateReservations}
        onCenter={onNavigateAddPrestation}
        onCoiffeurs={onNavigateAvailability}
        onAccount={() => {}}
      />
    </div>
  );
}
