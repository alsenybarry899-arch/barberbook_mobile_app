import { useMemo, useState } from 'react';
import {
  CalendarPlus,
  ChevronRight,
  Clock,
  MapPin,
  Scissors,
  Search,
  SlidersHorizontal,
  Store,
  X,
} from 'lucide-react';
import type { PrestationV3, SalonV3 } from '../types';
import { formatGnf } from '../data/mockV3Data';
import { MockupPageHeader, MockupPageHero, MockupSectionTitle } from '../components/BarberGoldWave';
import { BarberBottomNav } from '../components/BarberBottomNav';
import coupeClassiqueImg from '../assets/images/prestation_coupe_classique_1797800668704.jpg';
import degradeFadeImg from '../assets/images/prestation_degrade_fade_1797800667560.jpg';
import barbeStyliseeImg from '../assets/images/prestation_barbe_stylisee_1797800666788.jpg';
import soinsVisageImg from '../assets/images/prestation_soins_visage_1797800668276.jpg';
import coupeEnfantImg from '../assets/images/prestation_coupe_enfant_1797800669143.jpg';

type CategoryId = 'toutes' | 'coupe' | 'barbe' | 'soins';
type SortMode = 'default' | 'price-asc' | 'price-desc' | 'duration-asc';

function detectCategory(nom: string): Exclude<CategoryId, 'toutes'> {
  const n = nom.toLowerCase();
  if (n.includes('visage') || n.includes('soin')) return 'soins';
  if (n.includes('barbe') && !n.includes('coupe')) return 'barbe';
  return 'coupe';
}

function pickPrestationImage(nom: string): string {
  const n = nom.toLowerCase();
  if (n.includes('barbe') && !n.includes('coupe')) return barbeStyliseeImg;
  if (n.includes('fade') || n.includes('dégradé') || n.includes('degrade'))
    return degradeFadeImg;
  if (n.includes('visage') || n.includes('soin')) return soinsVisageImg;
  if (n.includes('enfant') || n.includes('junior')) return coupeEnfantImg;
  return coupeClassiqueImg;
}

interface PrestationsScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  salons: SalonV3[];
  prestations: PrestationV3[];
  onSelectBooking: (salonId: string, prestationId: string) => void;
  onBack: () => void;
  onNavigateHome: () => void;
  onNavigateSalons: () => void;
  onNavigateCoiffeurs?: () => void;
  onNavigateAccount: () => void;
}

export function PrestationsScreen({
  viewportMode,
  salons,
  prestations,
  onSelectBooking,
  onBack,
  onNavigateHome,
  onNavigateSalons,
  onNavigateCoiffeurs,
  onNavigateAccount,
}: PrestationsScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('toutes');
  const [selectedSalonId, setSelectedSalonId] = useState<string>('tous');
  const [sortMode, setSortMode] = useState<SortMode>('default');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [selectedPrestation, setSelectedPrestation] =
    useState<PrestationV3 | null>(null);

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

  const categories: { id: CategoryId; label: string }[] = [
    { id: 'toutes', label: 'Toutes' },
    { id: 'coupe', label: 'Coupe' },
    { id: 'barbe', label: 'Barbe' },
    { id: 'soins', label: 'Soins' },
  ];

  const filteredPrestations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = prestations.filter((item) => {
      const salon = salonById.get(item.salonId);
      if (!item.estActive || !salon?.estActif) return false;
      const matchesSalon =
        selectedSalonId === 'tous' || item.salonId === selectedSalonId;
      const cat = detectCategory(item.nom);
      const matchesCat =
        selectedCategory === 'toutes' || cat === selectedCategory;
      const matchesQuery =
        !q ||
        item.nom.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        salon.nom.toLowerCase().includes(q) ||
        salon.commune.toLowerCase().includes(q);
      return matchesSalon && matchesCat && matchesQuery;
    });

    if (sortMode === 'price-asc') {
      return [...list].sort((a, b) => a.prixGnf - b.prixGnf);
    }
    if (sortMode === 'price-desc') {
      return [...list].sort((a, b) => b.prixGnf - a.prixGnf);
    }
    if (sortMode === 'duration-asc') {
      return [...list].sort((a, b) => a.dureeMinutes - b.dureeMinutes);
    }
    return list;
  }, [
    prestations,
    salonById,
    searchQuery,
    selectedSalonId,
    selectedCategory,
    sortMode,
  ]);

  const selectedSalon = selectedPrestation
    ? salonById.get(selectedPrestation.salonId)
    : undefined;

  return (
    <div className="relative flex flex-col w-full h-full bg-white text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo onBack={onBack} />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-white">
        <MockupPageHero
          title="Prestations"
          subtitle="Tarifs en GNF · Confirmation immédiate"
          rightAction={
            <button
              type="button"
              onClick={() => setShowFilterModal(true)}
              aria-label="Trier les prestations"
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
              placeholder="Rechercher une coupe, barbe ou salon…"
              className="w-full text-[13px] bg-transparent outline-none text-[#081A33] placeholder:text-[#64748B]"
            />
          </div>

          {/* Catégories en pilules */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {categories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 h-[34px] rounded-full text-[12px] font-bold border whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    active
                      ? 'bg-[#081A33] border-[#081A33] text-white shadow-sm'
                      : 'bg-[#F4F7FC] border-[#DCE5F2] text-[#081A33] hover:border-[#F2B834]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Filtre par salon */}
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

          {/* Liste des prestations */}
          <div>
            <MockupSectionTitle
              title={`Nos prestations (${filteredPrestations.length})`}
            />

            {filteredPrestations.length === 0 ? (
              <div className="rounded-2xl border border-[#E6ECF4] bg-white p-8 text-center space-y-2">
                <Scissors className="w-8 h-8 text-[#CBD5E1] mx-auto" />
                <p className="text-[14px] font-extrabold text-[#081A33]">
                  Aucune prestation trouvée
                </p>
                <p className="text-[12px] text-[#64748B]">
                  Modifiez vos filtres ou votre recherche.
                </p>
              </div>
            ) : (
              <div
                className={
                  isDesktop ? 'grid grid-cols-2 gap-3' : 'space-y-2.5'
                }
              >
                {filteredPrestations.map((item) => {
                  const salon = salonById.get(item.salonId);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedPrestation(item)}
                      className="w-full text-left rounded-2xl bg-white border border-[#E6ECF4] hover:border-[#F2B834] p-2.5 flex items-center gap-3 shadow-[0_3px_12px_rgba(8,26,51,0.05)] transition-all cursor-pointer"
                    >
                      <img
                        src={pickPrestationImage(item.nom)}
                        alt={item.nom}
                        className="w-16 h-16 rounded-xl object-cover object-top shrink-0 border border-[#E6ECF4]"
                      />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="text-[14px] font-extrabold text-[#081A33] leading-snug truncate">
                          {item.nom}
                        </p>
                        {salon && (
                          <p className="text-[11px] text-[#475569] inline-flex items-center gap-1 truncate">
                            <MapPin className="w-3 h-3 text-[#D9951B] shrink-0" />
                            <span>
                              {salon.nom} · {salon.commune}
                            </span>
                          </p>
                        )}
                        <p className="text-[11px] font-semibold text-[#64748B] inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#081A33]" />
                          {item.dureeMinutes} min
                        </p>
                      </div>
                      <span
                        className="px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold text-[#081A33] shrink-0 tabular-nums border border-[#F5D680]"
                        style={{
                          background:
                            'linear-gradient(180deg, #FFE996 0%, #F4C041 100%)',
                        }}
                      >
                        {formatGnf(item.prixGnf)}
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#081A33] shrink-0" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal détail prestation */}
      {selectedPrestation && (
        <div
          className="absolute inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setSelectedPrestation(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl border border-[#E6ECF4] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-40 bg-[#06142A]">
              <img
                src={pickPrestationImage(selectedPrestation.nom)}
                alt={selectedPrestation.nom}
                className="w-full h-full object-cover object-top"
              />
              <button
                type="button"
                onClick={() => setSelectedPrestation(null)}
                aria-label="Fermer"
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-[#081A33] flex items-center justify-center shadow cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-[17px] font-extrabold text-[#081A33]">
                    {selectedPrestation.nom}
                  </h3>
                  {selectedSalon && (
                    <p className="text-[11.5px] text-[#64748B] flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-[#D9951B]" />
                      {selectedSalon.nom} · {selectedSalon.quartier},{' '}
                      {selectedSalon.commune}
                    </p>
                  )}
                </div>
                <span
                  className="px-3 py-1 rounded-full text-[12px] font-extrabold text-[#081A33] border border-[#F5D680] shrink-0 tabular-nums"
                  style={{
                    background:
                      'linear-gradient(180deg, #FFE996 0%, #F4C041 100%)',
                  }}
                >
                  {formatGnf(selectedPrestation.prixGnf)}
                </span>
              </div>
              <p className="text-[12.5px] text-[#475569] leading-relaxed">
                {selectedPrestation.description}
              </p>
              <p className="text-[12px] font-bold text-[#081A33] inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#D9951B]" />
                Durée estimée : {selectedPrestation.dureeMinutes} minutes
              </p>
              <button
                type="button"
                onClick={() => {
                  const sId = selectedPrestation.salonId;
                  const pId = selectedPrestation.id;
                  setSelectedPrestation(null);
                  onSelectBooking(sId, pId);
                }}
                className="w-full h-[46px] rounded-full text-[13.5px] font-extrabold text-[#081A33] border border-[#FFF2BE] shadow-[0_6px_18px_rgba(244,190,56,0.34)] inline-flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  background:
                    'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
                }}
              >
                <CalendarPlus className="w-4 h-4" strokeWidth={2.4} />
                <span>Réserver cette prestation</span>
              </button>
            </div>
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
                Trier les prestations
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
                ['price-asc', 'Prix croissant'],
                ['price-desc', 'Prix décroissant'],
                ['duration-asc', 'Durée la plus courte'],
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
        activeTab="prestations"
        secondTab="prestations"
        centerLabel="Salons"
        centerIcon="book"
        onHome={onNavigateHome}
        onSecond={() => {}}
        onCenter={onNavigateSalons}
        onCoiffeurs={() => onNavigateCoiffeurs?.()}
        onAccount={onNavigateAccount}
      />
    </div>
  );
}
