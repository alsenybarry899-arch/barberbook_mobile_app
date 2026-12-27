import { useState } from 'react';
import {
  Award,
  Banknote,
  Briefcase,
  Camera,
  Check,
  ChevronDown,
  Clock,
  Mail,
  Phone,
  Scissors,
  User,
} from 'lucide-react';
import type { CoiffeurV3, PrestationV3 } from '../../types';
import { BARBER_AVATARS } from '../../data/mockV3Data';
import { MockupPageHeader, MockupPageHero } from '../../components/BarberGoldWave';
import { BarberBottomNav } from '../../components/BarberBottomNav';
import { useBarberToast } from '../../components/BarberToast';
import heroFadeImg from '../../assets/images/hero_barber_salon_lounge_1798193724952.jpg';

const GOLD_BUTTON_STYLE = {
  background: 'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
};

const SPECIALITES = [
  'Dégradé (Fade) & barbe',
  'Coupe classique',
  'Contour rasoir & soins',
  'Tresses homme',
  'Coloration',
];

/* ------------------------------------------------------------------ */
/* Écran 3 : Ajouter un coiffeur                                      */
/* ------------------------------------------------------------------ */
interface ResponsableAddBarberScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  salonId: string;
  onSaveBarber: (barber: CoiffeurV3) => void;
  onBack: () => void;
  onNavigateDashboard: () => void;
  onNavigateReservations: () => void;
  onNavigateAvailability: () => void;
  onNavigateSettings: () => void;
}

export function ResponsableAddBarberScreen({
  viewportMode,
  salonId,
  onSaveBarber,
  onBack,
  onNavigateDashboard,
  onNavigateReservations,
  onNavigateAvailability,
  onNavigateSettings,
}: ResponsableAddBarberScreenProps) {
  const { showToast } = useBarberToast();
  const isDesktop = viewportMode === 'desktop';
  const isTablet = viewportMode === 'tablet';

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [specialite, setSpecialite] = useState(SPECIALITES[0]);
  const [experience, setExperience] = useState('');
  const [email, setEmail] = useState('');
  const [actif, setActif] = useState(true);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = fullName.trim();
    if (!trimmed || !phone.trim()) {
      showToast(
        'warning',
        'Champs requis',
        'Renseignez le nom complet et le téléphone (+224).'
      );
      return;
    }
    const parts = trimmed.split(/\s+/);
    const prenom = parts[0];
    const nom = parts.slice(1).join(' ') || 'Coiffeur';
    const expLabel = experience.trim() ? ` · ${experience.trim()} ans` : '';
    const newBarber: CoiffeurV3 = {
      id: `c-new-${Date.now()}`,
      utilisateurId: `u-new-${Date.now()}`,
      salonId,
      prenom,
      nom,
      telephone: phone.trim(),
      specialite: `${specialite}${expLabel}`,
      estResponsable: false,
      estActif: actif,
      accepteReservations: actif,
      prestationsAutoriseesIds: ['p-bb-1'],
      prochainCreneau: '10:00',
    };
    onSaveBarber(newBarber);
    showToast(
      'success',
      'Coiffeur ajouté',
      `${prenom} ${nom} a rejoint l’équipe.`
    );
    onNavigateAvailability();
  };

  return (
    <div className="relative flex flex-col w-full h-full bg-white text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo onBack={onBack} />

      <form
        onSubmit={handleSubmit}
        className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-white"
      >
        <MockupPageHero
          title="Ajouter un coiffeur"
          subtitle="Enregistrez un nouveau membre dans votre équipe."
        />
        <div
          className={`mx-auto ${
            isDesktop
              ? 'max-w-[680px] px-8 pt-4 pb-6'
              : isTablet
                ? 'max-w-[580px] px-6 pt-3 pb-5'
                : 'px-4 pt-3 pb-5'
          } space-y-3`}
        >
          {/* Avatar + Changer photo */}
          <div className="flex flex-col items-center pb-1">
            <div className="relative w-[92px] h-[92px] rounded-full bg-[#DCE6F2] border-4 border-white shadow-[0_6px_18px_rgba(8,26,51,0.12)] flex items-center justify-center overflow-hidden">
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt="Aperçu"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-[#081A33]">
                  <User className="w-11 h-11 fill-[#081A33]" />
                  <Camera className="w-4 h-4 -mt-3 text-white" />
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setPhotoPreview(BARBER_AVATARS['c-kp-1']);
                showToast('info', 'Photo mise à jour', 'Aperçu chargé.');
              }}
              className="-mt-2.5 px-4 py-1.5 rounded-full bg-[#081A33] text-white text-[11.5px] font-bold shadow cursor-pointer"
            >
              Changer photo
            </button>
          </div>

          {/* Champs de saisie */}
          <div className="relative">
            <User className="w-4 h-4 text-[#081A33] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nom complet *"
              className="w-full h-[46px] pl-10 pr-4 rounded-xl bg-white border border-[#D4DFEE] text-[13.5px] text-[#081A33] placeholder:text-[#64748B] focus:outline-none focus:border-[#081A33]"
            />
          </div>

          <div className="relative">
            <Phone className="w-4 h-4 text-[#081A33] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Téléphone (+224) *"
              className="w-full h-[46px] pl-10 pr-4 rounded-xl bg-white border border-[#D4DFEE] text-[13.5px] text-[#081A33] placeholder:text-[#64748B] focus:outline-none focus:border-[#081A33]"
            />
          </div>

          <div className="relative">
            <Briefcase className="w-4 h-4 text-[#081A33] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={specialite}
              onChange={(e) => setSpecialite(e.target.value)}
              aria-label="Spécialité"
              className="w-full h-[46px] pl-10 pr-9 rounded-xl bg-white border border-[#D4DFEE] text-[13.5px] font-semibold text-[#081A33] appearance-none focus:outline-none focus:border-[#081A33] cursor-pointer"
            >
              {SPECIALITES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-[#081A33] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="relative">
            <Award className="w-4 h-4 text-[#081A33] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="number"
              min={0}
              max={40}
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              placeholder="Expérience (années)"
              className="w-full h-[46px] pl-10 pr-4 rounded-xl bg-white border border-[#D4DFEE] text-[13.5px] text-[#081A33] placeholder:text-[#64748B] focus:outline-none focus:border-[#081A33]"
            />
          </div>

          <div className="relative">
            <Mail className="w-4 h-4 text-[#081A33] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email (optionnel)"
              className="w-full h-[46px] pl-10 pr-4 rounded-xl bg-white border border-[#D4DFEE] text-[13.5px] text-[#081A33] placeholder:text-[#64748B] focus:outline-none focus:border-[#081A33]"
            />
          </div>

          {/* Toggle Statut Actif */}
          <div className="flex items-center justify-between py-2 px-1">
            <span className="text-[14px] font-extrabold text-[#081A33]">
              Statut
            </span>
            <button
              type="button"
              onClick={() => setActif((v) => !v)}
              className="flex items-center gap-2 cursor-pointer"
            >
              <span
                className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                  actif ? 'bg-[#16A34A] justify-end' : 'bg-[#CBD5E1] justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow" />
              </span>
              <span className="text-[13px] font-bold text-[#081A33]">
                {actif ? 'Actif' : 'Inactif'}
              </span>
            </button>
          </div>

          <button
            type="submit"
            className="w-full h-[48px] rounded-full text-[15px] font-extrabold text-[#081A33] border border-[#FFF2BE] shadow-[0_8px_20px_rgba(244,190,56,0.35)] inline-flex items-center justify-center gap-2 cursor-pointer"
            style={GOLD_BUTTON_STYLE}
          >
            <span>Enregistrer</span>
            <Check className="w-4.5 h-4.5" strokeWidth={3} />
          </button>
        </div>
      </form>

      <BarberBottomNav
        onHome={onNavigateDashboard}
        onSecond={onNavigateReservations}
        onCenter={() => {}}
        onCoiffeurs={onNavigateAvailability}
        onAccount={onNavigateSettings}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Écran 4 : Ajouter une prestation                                   */
/* ------------------------------------------------------------------ */
interface ResponsableAddPrestationScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  salonId: string;
  onSavePrestation: (p: PrestationV3) => void;
  onBack: () => void;
  onNavigateDashboard: () => void;
  onNavigateReservations: () => void;
  onNavigateAvailability: () => void;
  onNavigateSettings: () => void;
}

export function ResponsableAddPrestationScreen({
  viewportMode,
  salonId,
  onSavePrestation,
  onBack,
  onNavigateDashboard,
  onNavigateReservations,
  onNavigateAvailability,
  onNavigateSettings,
}: ResponsableAddPrestationScreenProps) {
  const { showToast } = useBarberToast();
  const isDesktop = viewportMode === 'desktop';
  const isTablet = viewportMode === 'tablet';

  const [nom, setNom] = useState('');
  const [description, setDescription] = useState('');
  const [duree, setDuree] = useState('30');
  const [prix, setPrix] = useState('30000');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nom.trim()) {
      showToast(
        'warning',
        'Nom obligatoire',
        'Veuillez saisir le nom de la prestation.'
      );
      return;
    }
    const newPrestation: PrestationV3 = {
      id: `p-new-${Date.now()}`,
      salonId,
      nom: nom.trim(),
      description:
        description.trim() || 'Prestation réalisée avec soin au salon.',
      dureeMinutes: Math.max(10, Number(duree) || 30),
      prixGnf: Math.max(5000, Number(prix) || 30000),
      estActive: true,
    };
    onSavePrestation(newPrestation);
    showToast(
      'success',
      'Prestation enregistrée',
      `${newPrestation.nom} a été ajoutée au catalogue.`
    );
    onNavigateDashboard();
  };

  return (
    <div className="relative flex flex-col w-full h-full bg-white text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo onBack={onBack} />

      <form
        onSubmit={handleSubmit}
        className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-white"
      >
        <MockupPageHero
          title="Ajouter une prestation"
          subtitle="Définissez le tarif en GNF et la durée estimée."
        />
        <div
          className={`mx-auto ${
            isDesktop
              ? 'max-w-[680px] px-8 pt-4 pb-6'
              : isTablet
                ? 'max-w-[580px] px-6 pt-3 pb-5'
                : 'px-4 pt-3 pb-5'
          } space-y-3.5`}
        >
          {/* Image hero prestation */}
          <div className="relative rounded-2xl overflow-hidden h-[150px] border border-[#E6ECF4] shadow-sm">
            <img
              src={heroFadeImg}
              alt="Aperçu de la prestation"
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={() =>
                showToast('info', 'Photo prestation', 'Image sélectionnée.')
              }
              aria-label="Changer la photo"
              className="absolute bottom-2.5 right-2.5 w-9 h-9 rounded-full bg-white border border-[#DCE5F2] shadow-md flex items-center justify-center text-[#081A33] cursor-pointer"
            >
              <Camera className="w-4.5 h-4.5" />
            </button>
          </div>

          <div>
            <label className="block text-[12.5px] font-extrabold text-[#081A33] mb-1">
              Nom de la prestation *
            </label>
            <div className="relative">
              <Scissors className="w-4 h-4 text-[#081A33] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                placeholder="Ex : Dégradé (Fade)"
                className="w-full h-[44px] pl-10 pr-4 rounded-xl bg-white border border-[#D4DFEE] text-[13.5px] text-[#081A33] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#081A33]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12.5px] font-extrabold text-[#081A33] mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Décrivez la prestation..."
              className="w-full p-3 rounded-xl bg-white border border-[#D4DFEE] text-[13px] text-[#081A33] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#081A33] resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-extrabold text-[#081A33] mb-1">
                Durée (minutes) *
              </label>
              <div className="relative">
                <Clock className="w-4 h-4 text-[#081A33] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  min={10}
                  max={240}
                  step={5}
                  value={duree}
                  onChange={(e) => setDuree(e.target.value)}
                  className="w-full h-[44px] pl-9 pr-3 rounded-xl bg-white border border-[#D4DFEE] text-[13.5px] font-bold text-[#081A33] tabular-nums focus:outline-none focus:border-[#081A33]"
                />
              </div>
            </div>
            <div>
              <label className="block text-[12px] font-extrabold text-[#081A33] mb-1">
                Prix (GNF) *
              </label>
              <div className="relative">
                <Banknote className="w-4 h-4 text-[#081A33] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  min={5000}
                  step={1000}
                  value={prix}
                  onChange={(e) => setPrix(e.target.value)}
                  className="w-full h-[44px] pl-9 pr-3 rounded-xl bg-white border border-[#D4DFEE] text-[13.5px] font-bold text-[#081A33] tabular-nums focus:outline-none focus:border-[#081A33]"
                />
              </div>
            </div>
          </div>

          <div className="pt-1">
            <button
              type="submit"
              className="w-full h-[48px] rounded-full text-[15px] font-extrabold text-[#081A33] border border-[#FFF2BE] shadow-[0_8px_20px_rgba(244,190,56,0.35)] inline-flex items-center justify-center gap-2 cursor-pointer"
              style={GOLD_BUTTON_STYLE}
            >
              <span>Enregistrer</span>
              <Check className="w-4.5 h-4.5" strokeWidth={3} />
            </button>
          </div>
        </div>
      </form>

      <BarberBottomNav
        onHome={onNavigateDashboard}
        onSecond={onNavigateReservations}
        onCenter={() => {}}
        onCoiffeurs={onNavigateAvailability}
        onAccount={onNavigateSettings}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Écran 5 : Autorisations des coiffeurs                              */
/* ------------------------------------------------------------------ */
interface ResponsableAuthorizationsScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  salonId: string;
  coiffeurs: CoiffeurV3[];
  prestations: PrestationV3[];
  onToggleAuthorization: (coiffeurId: string, prestationId: string) => void;
  onSetAllAuthorizations: (coiffeurId: string, prestationIds: string[]) => void;
  onBack: () => void;
  onNavigateDashboard: () => void;
  onNavigateReservations: () => void;
  onNavigateAvailability: () => void;
  onNavigateAddPrestation: () => void;
  onNavigateSettings: () => void;
}

export function ResponsableAuthorizationsScreen({
  viewportMode,
  salonId,
  coiffeurs,
  prestations,
  onToggleAuthorization,
  onSetAllAuthorizations,
  onBack,
  onNavigateDashboard,
  onNavigateReservations,
  onNavigateAvailability,
  onNavigateAddPrestation,
  onNavigateSettings,
}: ResponsableAuthorizationsScreenProps) {
  const { showToast } = useBarberToast();
  const isDesktop = viewportMode === 'desktop';
  const isTablet = viewportMode === 'tablet';

  const salonBarbers = coiffeurs.filter((c) => c.salonId === salonId);
  const salonPrestations = prestations.filter((p) => p.salonId === salonId);
  const [selectedBarberId, setSelectedBarberId] = useState(
    salonBarbers[1]?.id ?? salonBarbers[0]?.id ?? ''
  );

  const activeBarber =
    salonBarbers.find((b) => b.id === selectedBarberId) ?? salonBarbers[0];

  const allSelected =
    !!activeBarber &&
    salonPrestations.length > 0 &&
    salonPrestations.every((p) =>
      activeBarber.prestationsAutoriseesIds.includes(p.id)
    );

  return (
    <div className="relative flex flex-col w-full h-full bg-white text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo onBack={onBack} />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-white">
        <MockupPageHero
          title="Autorisations des coiffeurs"
          subtitle="Choisissez les prestations autorisées par coiffeur."
        />
        <div
          className={`mx-auto ${
            isDesktop
              ? 'max-w-[740px] px-8 pt-4 pb-6'
              : isTablet
                ? 'max-w-[600px] px-6 pt-3 pb-5'
                : 'px-4 pt-3 pb-5'
          } space-y-4`}
        >
          {/* Sélecteur rapide d'équipe */}
          {salonBarbers.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {salonBarbers.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedBarberId(b.id)}
                  className={`px-3 py-1.5 rounded-full text-[11.5px] font-bold whitespace-nowrap border transition-colors cursor-pointer ${
                    activeBarber?.id === b.id
                      ? 'bg-[#081A33] text-[#F4C852] border-[#081A33]'
                      : 'bg-[#F4F7FC] text-[#334155] border-[#DCE5F2]'
                  }`}
                >
                  {b.prenom} {b.nom}
                </button>
              ))}
            </div>
          )}

          {/* Carte identité coiffeur */}
          {activeBarber && (
            <div className="flex items-center gap-3.5 rounded-2xl bg-[#F4F7FC] border border-[#E2EBF6] p-3.5">
              <img
                src={
                  BARBER_AVATARS[activeBarber.id] ?? BARBER_AVATARS['c-bb-2']
                }
                alt={`${activeBarber.prenom} ${activeBarber.nom}`}
                className="w-[62px] h-[62px] rounded-full object-cover border-2 border-white shadow shrink-0"
              />
              <div className="min-w-0">
                <h2 className="text-[17px] font-extrabold text-[#081A33] truncate">
                  {activeBarber.prenom} {activeBarber.nom}
                </h2>
                <p className="text-[12px] text-[#475569] truncate">
                  {activeBarber.estResponsable
                    ? 'Responsable & Coiffeur principal'
                    : activeBarber.specialite}
                </p>
              </div>
            </div>
          )}

          {/* Header Prestations autorisées + Tout sélectionner */}
          {activeBarber && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[14.5px] font-extrabold text-[#081A33]">
                  Prestations autorisées
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    onSetAllAuthorizations(
                      activeBarber.id,
                      allSelected ? [] : salonPrestations.map((p) => p.id)
                    )
                  }
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <span className="text-[11.5px] font-semibold text-[#334155]">
                    Tout sélectionner
                  </span>
                  <span
                    className={`w-10 h-5.5 rounded-full p-0.5 flex items-center transition-colors ${
                      allSelected
                        ? 'bg-[#16A34A] justify-end'
                        : 'bg-[#CBD5E1] justify-start'
                    }`}
                  >
                    <span className="w-4.5 h-4.5 rounded-full bg-white shadow" />
                  </span>
                </button>
              </div>

              <div className="rounded-2xl bg-white border border-[#E6ECF4] divide-y divide-[#EEF2F7] overflow-hidden shadow-[0_4px_14px_rgba(8,26,51,0.04)]">
                {salonPrestations.map((prest) => {
                  const checked = activeBarber.prestationsAutoriseesIds.includes(
                    prest.id
                  );
                  return (
                    <button
                      key={prest.id}
                      type="button"
                      onClick={() =>
                        onToggleAuthorization(activeBarber.id, prest.id)
                      }
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#F7F9FC] transition-colors text-left cursor-pointer"
                    >
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border-2 transition-colors ${
                          checked
                            ? 'bg-[#F4B41A] border-[#F4B41A] text-white'
                            : 'bg-white border-[#CBD5E1]'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5" strokeWidth={3.2} />}
                      </span>
                      <span className="text-[13.5px] font-bold text-[#081A33] flex-1 truncate">
                        {prest.nom}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              showToast(
                'success',
                'Autorisations enregistrées',
                activeBarber
                  ? `Droits mis à jour pour ${activeBarber.prenom} ${activeBarber.nom}.`
                  : 'Modifications sauvegardées.'
              );
              onNavigateDashboard();
            }}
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
        onCoiffeurs={onNavigateAvailability}
        onAccount={onNavigateSettings}
      />
    </div>
  );
}
