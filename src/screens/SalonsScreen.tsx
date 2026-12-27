import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Crown,
  MapPin,
  Phone,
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

interface SalonsScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  activeProfile: ActiveProfileMode;
  currentUserId: string;
  currentUserPhone: string;
  salons: SalonV3[];
  prestations: PrestationV3[];
  coiffeurs: CoiffeurV3[];
  unreadCount: number;
  initialSalonId?: string | null;
  onLogout?: () => void;
  onSelectBooking: (
    salon: SalonV3,
    prestation: PrestationV3,
    coiffeur: CoiffeurV3
  ) => void;
  onBack: () => void;
  onNavigateHome: () => void;
  onNavigatePrestations: () => void;
  onNavigateCoiffeurs: () => void;
  onNavigateNotifications: () => void;
  onNavigateAccount: () => void;
}

export function SalonsScreen({
  viewportMode,
  activeProfile,
  currentUserId,
  currentUserPhone,
  salons,
  prestations,
  coiffeurs,
  initialSalonId = null,
  onLogout,
  onSelectBooking,
  onBack,
  onNavigateHome,
  onNavigatePrestations,
  onNavigateCoiffeurs,
  onNavigateAccount,
}: SalonsScreenProps) {
  const { showToast } = useBarberToast();
  const isDesktop = viewportMode === 'desktop';

  const [query, setQuery] = useState('');
  const [selectedSalonId, setSelectedSalonId] = useState<string | null>(
    initialSalonId
  );
  const [selectedPrestationId, setSelectedPrestationId] = useState<string | null>(
    null
  );

  useEffect(() => {
    setSelectedSalonId(initialSalonId ?? null);
    if (initialSalonId) {
      const firstP = prestations.find(
        (p) => p.salonId === initialSalonId && p.estActive
      );
      setSelectedPrestationId(firstP?.id ?? null);
    } else {
      setSelectedPrestationId(null);
    }
  }, [initialSalonId, prestations]);

  const selectedSalon = useMemo(
    () => salons.find((s) => s.id === selectedSalonId) ?? null,
    [salons, selectedSalonId]
  );

  const filteredSalons = useMemo(() => {
    const q = query.trim().toLowerCase();
    return salons.filter((s) => {
      if (!s.estActif) return false;
      if (!q) return true;
      return (
        s.nom.toLowerCase().includes(q) ||
        s.commune.toLowerCase().includes(q) ||
        s.quartier.toLowerCase().includes(q)
      );
    });
  }, [salons, query]);

  const salonPrestations = useMemo(() => {
    if (!selectedSalon) return [];
    return prestations.filter(
      (p) => p.salonId === selectedSalon.id && p.estActive
    );
  }, [prestations, selectedSalon]);

  const selectedPrestation = useMemo(() => {
    if (!selectedPrestationId) return salonPrestations[0] ?? null;
    return (
      salonPrestations.find((p) => p.id === selectedPrestationId) ??
      salonPrestations[0] ??
      null
    );
  }, [salonPrestations, selectedPrestationId]);

  const authorizedBarbers = useMemo(() => {
    if (!selectedSalon || !selectedPrestation) return [];
    return coiffeurs.filter(
      (c) =>
        c.salonId === selectedSalon.id &&
        c.estActif &&
        c.accepteReservations &&
        !isSelfBarber(c, currentUserId, currentUserPhone) &&
        c.prestationsAutoriseesIds.includes(selectedPrestation.id)
    );
  }, [coiffeurs, selectedSalon, selectedPrestation, currentUserId, currentUserPhone]);

  const canBook = activeProfile === 'CLIENT';

  const handleBookClick = (coiffeur: CoiffeurV3) => {
    if (!selectedSalon || !selectedPrestation) return;
    if (!canBook) {
      showToast(
        'warning',
        'Réservation bloquée en profil pro',
        'Déconnectez-vous de votre compte professionnel puis revenez à l’accueil principal en profil Client pour réserver.'
      );
      return;
    }
    if (isSelfBarber(coiffeur, currentUserId, currentUserPhone)) {
      showToast(
        'error',
        'Auto-réservation interdite',
        'Vous ne pouvez pas réserver un rendez-vous avec vous-même.'
      );
      return;
    }
    onSelectBooking(selectedSalon, selectedPrestation, coiffeur);
  };

  return (
    <div className="flex flex-col h-full bg-white text-[#081A33] overflow-hidden">
      <MockupPageHeader
        showLogo
        onBack={() => {
          if (selectedSalon) {
            setSelectedSalonId(null);
            setSelectedPrestationId(null);
          } else {
            onBack();
          }
        }}
      />

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto no-scrollbar bg-white">
        <MockupPageHero
          title={selectedSalon ? selectedSalon.nom : 'Choisir un salon'}
          subtitle={
            selectedSalon
              ? `${selectedSalon.quartier}, ${selectedSalon.commune} · Confirmation auto`
              : 'Catalogue multi-salons · Guinée'
          }
        />
        <div className="max-w-5xl mx-auto px-4 pt-3 pb-6 space-y-4">
          {/* Barre de recherche (vue catalogue) */}
          {!selectedSalon && (
            <div className="flex items-center gap-2.5 bg-[#F4F7FC] rounded-full px-4 h-[44px] text-[#081A33] border border-[#DCE5F2] focus-within:border-[#F2B834] transition-colors">
              <Search className="w-4 h-4 text-[#081A33] shrink-0" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Rechercher un salon ou quartier…"
                className="w-full text-[12.5px] bg-transparent outline-none placeholder:text-[#64748B]"
              />
            </div>
          )}

          {/* Carte infos salon sélectionné */}
          {selectedSalon && (
            <div className="bg-white rounded-2xl border border-[#E6ECF4] overflow-hidden shadow-[0_6px_18px_rgba(8,26,51,0.06)]">
              <div className="relative h-36 bg-[#06142A]">
                <img
                  src={selectedSalon.couvertureImage}
                  alt={selectedSalon.nom}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06142A]/90 via-[#06142A]/20 to-transparent" />
                <div className="absolute left-3.5 right-3.5 bottom-3 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-[10px] font-extrabold mb-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Actif · Confirmation immédiate
                    </span>
                    <h2 className="text-[17px] font-extrabold text-white leading-tight truncate">
                      {selectedSalon.nom}
                    </h2>
                  </div>
                </div>
              </div>
              <div className="p-3.5 space-y-2">
                <p className="text-[12px] text-[#475569] leading-relaxed">
                  {selectedSalon.description}
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[11.5px] text-[#081A33] font-medium pt-0.5">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#D9951B]" />
                    {selectedSalon.adresse}
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Phone className="w-3.5 h-3.5 text-[#D9951B]" />
                    {selectedSalon.telephone}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#475569]">
                    <Clock className="w-3.5 h-3.5 text-[#D9951B]" />
                    {selectedSalon.horairesResume}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Alerte profil professionnel */}
          {!canBook && (
            <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-3 flex flex-col sm:flex-row sm:items-center gap-2.5">
              <div className="flex items-start gap-2.5 flex-1 min-w-0">
                <ShieldAlert className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#78350F]">
                    Profil actif :{' '}
                    {activeProfile === 'PROPRIETAIRE_SALON'
                      ? 'RESPONSABLE SALON'
                      : 'COIFFEUR'}
                  </p>
                  <p className="text-[11px] text-[#92400E] mt-0.5">
                    Pour réserver, déconnectez-vous de votre espace professionnel
                    puis revenez à l&apos;accueil principal avec le profil Client.
                  </p>
                </div>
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

          {!selectedSalon ? (
            filteredSalons.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E6ECF4] p-6 text-center space-y-2.5">
                <Store className="w-8 h-8 text-[#CBD5E1] mx-auto" />
                <p className="text-sm font-extrabold text-[#081A33]">
                  Aucun salon disponible pour « {query.trim()} »
                </p>
                <p className="text-xs text-[#64748B]">
                  Essayez un autre nom de salon, quartier ou commune.
                </p>
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="mt-1 px-4 py-2 rounded-full bg-[#081A33] text-[#F4C852] text-xs font-bold cursor-pointer"
                >
                  Réinitialiser la recherche
                </button>
              </div>
            ) : (
              <div>
                <MockupSectionTitle
                  title={`Salons disponibles (${filteredSalons.length})`}
                />
                <div
                  className={
                    isDesktop ? 'grid grid-cols-2 gap-3.5' : 'space-y-3'
                  }
                >
                  {filteredSalons.map((salon) => {
                    const countPrestations = prestations.filter(
                      (p) => p.salonId === salon.id && p.estActive
                    ).length;
                    const countBarbers = coiffeurs.filter(
                      (c) =>
                        c.salonId === salon.id &&
                        c.estActif &&
                        !isSelfBarber(c, currentUserId, currentUserPhone)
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
                          setSelectedPrestationId(firstP?.id ?? null);
                        }}
                        className="w-full text-left bg-white rounded-2xl border border-[#E6ECF4] hover:border-[#F2B834] overflow-hidden shadow-[0_6px_18px_rgba(8,26,51,0.06)] transition-all cursor-pointer"
                      >
                        <div className="relative h-32 bg-[#06142A]">
                          <img
                            src={salon.couvertureImage}
                            alt={salon.nom}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#06142A]/85 via-[#06142A]/20 to-transparent" />
                          <div className="absolute left-3.5 right-3.5 bottom-2.5 flex items-end justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-[15.5px] font-extrabold text-white truncate drop-shadow">
                                {salon.nom}
                              </p>
                              <p className="text-[11px] text-[#F4E3B2] inline-flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-[#F4C852]" />
                                {salon.quartier}, {salon.commune}
                              </p>
                            </div>
                            <span
                              className="w-8 h-8 rounded-full text-[#081A33] flex items-center justify-center shrink-0 shadow"
                              style={{
                                background:
                                  'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
                              }}
                            >
                              <ChevronRight className="w-4 h-4" strokeWidth={2.6} />
                            </span>
                          </div>
                        </div>
                        <div className="p-3 flex items-center justify-between gap-2 text-[11.5px]">
                          <span className="font-bold text-[#081A33]">
                            {countPrestations} prestation(s) · {countBarbers}{' '}
                            pro(s)
                          </span>
                          <span className="inline-flex items-center gap-1 text-[#64748B]">
                            <Clock className="w-3 h-3 text-[#D9951B]" />
                            {salon.horairesResume}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )
          ) : (
            <>
              <div>
                <MockupSectionTitle
                  title={`1. Prestations de ${selectedSalon.nom}`}
                />
                <div className="space-y-2">
                  {salonPrestations.map((p) => {
                    const active = selectedPrestation?.id === p.id;
                    const authCount = coiffeurs.filter(
                      (c) =>
                        c.salonId === selectedSalon.id &&
                        c.estActif &&
                        c.accepteReservations &&
                        !isSelfBarber(c, currentUserId, currentUserPhone) &&
                        c.prestationsAutoriseesIds.includes(p.id)
                    ).length;

                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedPrestationId(p.id)}
                        className={`w-full text-left rounded-2xl p-3.5 border transition-all cursor-pointer ${
                          active
                            ? 'bg-[#081A33] border-[#F2B834] text-white shadow-[0_6px_16px_rgba(8,26,51,0.16)]'
                            : 'bg-white border-[#E6ECF4] text-[#081A33] shadow-[0_3px_10px_rgba(8,26,51,0.04)] hover:border-[#F2B834]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[13.5px] font-extrabold truncate">
                              {p.nom}
                            </p>
                            <p
                              className={`text-[11px] mt-0.5 ${
                                active ? 'text-[#DCE5F2]' : 'text-[#64748B]'
                              }`}
                            >
                              {p.dureeMinutes} min · {authCount} coiffeur(s)
                              autorisé(s)
                            </p>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11.5px] font-extrabold shrink-0 tabular-nums ${
                              active
                                ? 'bg-[#F4C852] text-[#081A33]'
                                : 'bg-[#FFF8E1] text-[#8A5A14] border border-[#F5D680]'
                            }`}
                          >
                            {formatGnf(p.prixGnf)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <MockupSectionTitle
                  title={`2. Coiffeurs autorisés · ${selectedPrestation?.nom ?? '—'}`}
                />

                {authorizedBarbers.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-[#E6ECF4] p-4 text-center text-xs text-[#64748B]">
                    Aucun coiffeur autorisé pour cette prestation dans{' '}
                    {selectedSalon.nom}.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {authorizedBarbers.map((barber) => {
                      const avatar = BARBER_AVATARS[barber.id];
                      return (
                        <div
                          key={barber.id}
                          className="bg-white rounded-2xl border border-[#E6ECF4] p-3.5 flex items-center gap-3 shadow-[0_3px_12px_rgba(8,26,51,0.04)]"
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
                          <div className="flex-1 min-w-0">
                            <p className="text-[13.5px] font-extrabold text-[#081A33] truncate">
                              {barber.prenom} {barber.nom}
                            </p>
                            {barber.estResponsable && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#8A5A14]">
                                <Crown className="w-3 h-3 text-[#D9951B]" />
                                Responsable · Coiffeur
                              </span>
                            )}
                            <p className="text-[11px] text-[#64748B] truncate">
                              {barber.specialite} · {barber.prochainCreneau}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleBookClick(barber)}
                            className={`px-4 h-[34px] rounded-full text-[11.5px] font-extrabold shrink-0 shadow-sm cursor-pointer ${
                              canBook
                                ? 'text-[#081A33] border border-[#FFF2BE]'
                                : 'bg-[#E2E8F0] text-[#64748B]'
                            }`}
                            style={
                              canBook
                                ? {
                                    background:
                                      'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
                                  }
                                : undefined
                            }
                          >
                            Choisir
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Barre de navigation signature BarberBook */}
      <BarberBottomNav
        activeTab="salons"
        secondTab="salons"
        centerLabel="Réserver"
        centerIcon="book"
        onHome={onNavigateHome}
        onSecond={() => {
          setSelectedSalonId(null);
          setSelectedPrestationId(null);
        }}
        onCenter={() => {
          if (!canBook) {
            showToast(
              'warning',
              'Profil professionnel actif',
              'Déconnectez-vous puis revenez à l’accueil principal en profil Client pour réserver.'
            );
            return;
          }
          const eligibleBarber = authorizedBarbers.find(
            (b) => !isSelfBarber(b, currentUserId, currentUserPhone)
          );
          if (selectedSalon && selectedPrestation && eligibleBarber) {
            onSelectBooking(
              selectedSalon,
              selectedPrestation,
              eligibleBarber
            );
          } else {
            onNavigatePrestations();
          }
        }}
        onCoiffeurs={onNavigateCoiffeurs}
        onAccount={onNavigateAccount}
      />
    </div>
  );
}
