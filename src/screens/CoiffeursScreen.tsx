import { useMemo, useState } from 'react';
import {
  BadgeCheck,
  ChevronRight,
  Clock,
  Crown,
  MapPin,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Store,
  UserPlus,
  X,
} from 'lucide-react';
import type {
  ActiveProfileMode,
  CoiffeurV3,
  PrestationV3,
  SalonV3,
} from '../types';
import { BARBER_AVATARS, isSelfBarber } from '../data/mockV3Data';
import { MockupPageHeader, MockupPageHero, MockupSectionTitle } from '../components/BarberGoldWave';
import { BarberBottomNav } from '../components/BarberBottomNav';

type FilterId = 'tous' | 'responsable' | 'disponibles';
type SortMode = 'default' | 'by-salon' | 'available-first';

interface CoiffeursScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  salons: SalonV3[];
  prestations: PrestationV3[];
  coiffeurs: CoiffeurV3[];
  currentUserId: string;
  currentUserPhone?: string;
  activeProfile: ActiveProfileMode;
  onSelectSalon: (salonId: string) => void;
  onBack: () => void;
  onNavigateHome: () => void;
  onNavigateSalons: () => void;
  onNavigatePrestations: () => void;
  onNavigateAccount: () => void;
  onNavigateRattachements?: () => void;
}

export function CoiffeursScreen({
  viewportMode,
  salons,
  prestations,
  coiffeurs,
  currentUserId,
  currentUserPhone,
  activeProfile,
  onSelectSalon,
  onBack,
  onNavigateHome,
  onNavigateSalons,
  onNavigateAccount,
  onNavigateRattachements,
}: CoiffeursScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<FilterId>('tous');
  const [selectedSalonId, setSelectedSalonId] = useState<string>('tous');
  const [sortMode, setSortMode] = useState<SortMode>('default');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [selectedBarber, setSelectedBarber] = useState<CoiffeurV3 | null>(null);

  const isDesktop = viewportMode === 'desktop';

  const activeSalons = useMemo(
    () => salons.filter((s) => s.estActif),
    [salons]
  );

  const salonById = useMemo(() => {
    const map = new Map<string, SalonV3>();
    for (const s of salons) map.set(s.id, s);
    return map;
  }, [salons]);

  const prestationById = useMemo(() => {
    const map = new Map<string, PrestationV3>();
    for (const p of prestations) map.set(p.id, p);
    return map;
  }, [prestations]);

  const getAuthorizedPrestations = (barber: CoiffeurV3) =>
    barber.prestationsAutoriseesIds
      .map((id) => prestationById.get(id))
      .filter((p): p is PrestationV3 => Boolean(p && p.estActive));

  const filteredBarbers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = coiffeurs.filter((barber) => {
      const salon = salonById.get(barber.salonId);
      if (!salon?.estActif) return false;
      if (
        activeProfile === 'CLIENT' &&
        isSelfBarber(barber, currentUserId, currentUserPhone)
      ) {
        return false;
      }
      const matchesSalon =
        selectedSalonId === 'tous' || barber.salonId === selectedSalonId;
      const matchesFilter =
        selectedFilter === 'tous' ||
        (selectedFilter === 'responsable' && barber.estResponsable) ||
        (selectedFilter === 'disponibles' &&
          barber.estActif &&
          barber.accepteReservations);
      const fullName = `${barber.prenom} ${barber.nom}`.toLowerCase();
      const matchesQuery =
        !q ||
        fullName.includes(q) ||
        barber.specialite.toLowerCase().includes(q) ||
        salon.nom.toLowerCase().includes(q);
      return matchesSalon && matchesFilter && matchesQuery;
    });

    if (sortMode === 'by-salon') {
      return [...list].sort((a, b) => {
        const na = salonById.get(a.salonId)?.nom ?? '';
        const nb = salonById.get(b.salonId)?.nom ?? '';
        return na.localeCompare(nb, 'fr');
      });
    }
    if (sortMode === 'available-first') {
      return [...list].sort(
        (a, b) =>
          Number(b.estActif && b.accepteReservations) -
          Number(a.estActif && a.accepteReservations)
      );
    }
    return list;
  }, [
    coiffeurs,
    salonById,
    searchQuery,
    selectedSalonId,
    selectedFilter,
    sortMode,
    activeProfile,
    currentUserId,
    currentUserPhone,
  ]);

  const selectedSalon = selectedBarber
    ? salonById.get(selectedBarber.salonId)
    : undefined;
  const isSelfSelected = selectedBarber
    ? isSelfBarber(selectedBarber, currentUserId, currentUserPhone)
    : false;

  return (
    <div className="relative flex flex-col w-full h-full bg-white text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo onBack={onBack} />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-white">
        <MockupPageHero
          title="Nos coiffeurs"
          subtitle="Professionnels rattachés aux salons actifs"
          rightAction={
            <button
              type="button"
              onClick={() => setShowFilterModal(true)}
              aria-label="Trier les coiffeurs"
              className="w-9 h-9 rounded-full bg-[#081A33] hover:bg-[#112A4E] border border-[#F4C852]/80 shadow-sm flex items-center justify-center text-[#F4C852] cursor-pointer transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          }
        />
        <div
          className={`mx-auto px-4 pt-3 pb-6 space-y-4 ${
            isDesktop ? 'max-w-[1040px] px-7' : 'max-w-[600px]'
          }`}
        >
          {/* Recherche */}
          <div className="flex items-center gap-2.5 bg-[#F4F7FC] rounded-full px-4 h-[44px] border border-[#DCE5F2] focus-within:border-[#F2B834] transition-colors">
            <Search className="w-4 h-4 text-[#081A33] shrink-0" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un coiffeur, spécialité ou salon…"
              className="w-full text-[13px] bg-transparent outline-none text-[#081A33] placeholder:text-[#64748B]"
            />
          </div>

          {/* Filtres pilules */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {(
              [
                ['tous', 'Tous'],
                ['responsable', 'Responsables'],
                ['disponibles', 'Disponibles'],
              ] as const
            ).map(([id, label]) => {
              const active = selectedFilter === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelectedFilter(id)}
                  className={`px-4 h-[34px] rounded-full text-[12px] font-bold border whitespace-nowrap shrink-0 transition-all cursor-pointer ${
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

          {/* Filtre salon */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => setSelectedSalonId('tous')}
              className={`px-3 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1 ${
                selectedSalonId === 'tous'
                  ? 'bg-[#FFF8E1] border-[#F2B834] text-[#8A5A14]'
                  : 'bg-white border-[#E6ECF4] text-[#64748B]'
              }`}
            >
              <Store className="w-3 h-3" />
              Tous les salons
            </button>
            {activeSalons.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedSalonId(s.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedSalonId === s.id
                    ? 'bg-[#FFF8E1] border-[#F2B834] text-[#8A5A14]'
                    : 'bg-white border-[#E6ECF4] text-[#64748B]'
                }`}
              >
                {s.nom}
              </button>
            ))}
          </div>

          {/* Liste des coiffeurs */}
          <div>
            <MockupSectionTitle
              title={`Équipe (${filteredBarbers.length})`}
              action={
                onNavigateRattachements ? (
                  <button
                    type="button"
                    onClick={onNavigateRattachements}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#081A33] text-[#F4C852] text-[10.5px] font-bold cursor-pointer"
                  >
                    <UserPlus className="w-3 h-3" />
                    Rejoindre
                  </button>
                ) : undefined
              }
            />

            <div
              className={
                isDesktop ? 'grid grid-cols-2 gap-3' : 'space-y-2.5'
              }
            >
              {filteredBarbers.map((barber) => {
                const salon = salonById.get(barber.salonId);
                const avatar = BARBER_AVATARS[barber.id];
                const available = barber.estActif && barber.accepteReservations;
                return (
                  <button
                    key={barber.id}
                    type="button"
                    onClick={() => setSelectedBarber(barber)}
                    className="w-full text-left rounded-2xl bg-white border border-[#E6ECF4] hover:border-[#F2B834] p-3 flex items-center gap-3 shadow-[0_3px_12px_rgba(8,26,51,0.05)] transition-all cursor-pointer"
                  >
                    <div className="w-14 h-14 rounded-full p-[2.5px] bg-gradient-to-b from-[#FFE484] to-[#D9951B] shrink-0">
                      {avatar ? (
                        <img
                          src={avatar}
                          alt={`${barber.prenom} ${barber.nom}`}
                          className="w-full h-full rounded-full object-cover object-top"
                        />
                      ) : (
                        <div className="w-full h-full rounded-full bg-[#081A33] flex items-center justify-center text-[#F4C852] text-sm font-extrabold">
                          {barber.prenom[0]}
                          {barber.nom[0]}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <p className="text-[14.5px] font-extrabold text-[#081A33] truncate">
                          {barber.prenom} {barber.nom}
                        </p>
                        {barber.estResponsable && (
                          <Crown className="w-3.5 h-3.5 text-[#D9951B] shrink-0" />
                        )}
                      </div>
                      <p className="text-[11.5px] text-[#475569] truncate">
                        {barber.specialite}
                      </p>
                      <p className="text-[11px] text-[#64748B] flex items-center gap-2 truncate">
                        {salon && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-[#D9951B]" />
                            {salon.nom}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#081A33]" />
                          {barber.prochainCreneau}
                        </span>
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border shrink-0 ${
                        available
                          ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#15803D]'
                          : 'bg-[#F1F5F9] border-[#CBD5E1] text-[#64748B]'
                      }`}
                    >
                      {available ? 'Actif' : 'Indispo'}
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#081A33] shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Modal détail coiffeur */}
      {selectedBarber && (
        <div
          className="absolute inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setSelectedBarber(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl border border-[#E6ECF4] p-4 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-full p-[2.5px] bg-gradient-to-b from-[#FFE484] to-[#D9951B] shrink-0">
                  {BARBER_AVATARS[selectedBarber.id] ? (
                    <img
                      src={BARBER_AVATARS[selectedBarber.id]}
                      alt={`${selectedBarber.prenom} ${selectedBarber.nom}`}
                      className="w-full h-full rounded-full object-cover object-top"
                    />
                  ) : (
                    <div className="w-full h-full rounded-full bg-[#081A33] flex items-center justify-center text-[#F4C852] text-sm font-extrabold">
                      {selectedBarber.prenom[0]}
                      {selectedBarber.nom[0]}
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="text-[16px] font-extrabold text-[#081A33] flex items-center gap-1.5">
                    <span>
                      {selectedBarber.prenom} {selectedBarber.nom}
                    </span>
                    <BadgeCheck className="w-4 h-4 text-[#D9951B]" />
                  </h3>
                  <p className="text-[11.5px] text-[#64748B]">
                    {selectedBarber.specialite}
                  </p>
                  {selectedSalon && (
                    <p className="text-[11px] font-bold text-[#081A33] flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-[#D9951B]" />
                      {selectedSalon.nom} · {selectedSalon.commune}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBarber(null)}
                className="w-7 h-7 rounded-full bg-[#F4F7FC] flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1.5">
              <p className="text-[11.5px] font-extrabold text-[#081A33]">
                Prestations autorisées
              </p>
              <div className="flex flex-wrap gap-1.5">
                {getAuthorizedPrestations(selectedBarber).map((p) => (
                  <span
                    key={p.id}
                    className="px-2.5 py-1 rounded-full bg-[#F4F7FC] border border-[#DCE5F2] text-[11px] font-bold text-[#081A33]"
                  >
                    {p.nom}
                  </span>
                ))}
              </div>
            </div>

            {isSelfSelected && (
              <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] p-2.5 flex items-center gap-2 text-[11px] text-[#92400E]">
                <ShieldCheck className="w-4 h-4 text-[#B45309] shrink-0" />
                <span>
                  Votre profil professionnel : l&apos;auto-réservation est
                  désactivée (V3.0).
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                const sId = selectedBarber.salonId;
                setSelectedBarber(null);
                onSelectSalon(sId);
              }}
              className="w-full h-[44px] rounded-full text-[13px] font-extrabold text-[#081A33] border border-[#FFF2BE] shadow-[0_6px_18px_rgba(244,190,56,0.34)] cursor-pointer"
              style={{
                background:
                  'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
              }}
            >
              Voir le salon & réserver →
            </button>
          </div>
        </div>
      )}

      {/* Modal tri */}
      {showFilterModal && (
        <div
          className="absolute inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setShowFilterModal(false)}
        >
          <div
            className="w-full max-w-xs bg-white rounded-2xl border border-[#E6ECF4] p-4 space-y-2.5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[14.5px] font-extrabold text-[#081A33]">
                Trier l&apos;équipe
              </h3>
              <button
                type="button"
                onClick={() => setShowFilterModal(false)}
                className="w-7 h-7 rounded-full bg-[#F4F7FC] flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            {(
              [
                ['default', 'Ordre par défaut'],
                ['by-salon', 'Par salon'],
                ['available-first', 'Disponibles d’abord'],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  setSortMode(mode);
                  setShowFilterModal(false);
                }}
                className={`w-full h-[40px] px-3.5 rounded-full text-[12.5px] font-bold text-left border cursor-pointer ${
                  sortMode === mode
                    ? 'bg-[#081A33] border-[#081A33] text-[#F4C852]'
                    : 'bg-[#F4F7FC] border-[#DCE5F2] text-[#081A33]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      <BarberBottomNav
        activeTab="coiffeurs"
        secondTab="salons"
        centerLabel="Salons"
        centerIcon="book"
        onHome={onNavigateHome}
        onSecond={onNavigateSalons}
        onCenter={onNavigateSalons}
        onCoiffeurs={() => {}}
        onAccount={onNavigateAccount}
      />
    </div>
  );
}
