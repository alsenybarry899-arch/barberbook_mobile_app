import { useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Crown,
  Plus,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { CoiffeurV3, PrestationV3, SalonV3 } from '../types';
import { formatGnf } from '../data/mockV3Data';
import { useBarberToast } from '../components/BarberToast';
import { MockupPageHeader, MockupPageHero, MockupSectionTitle } from '../components/BarberGoldWave';
import { BarberBottomNav } from '../components/BarberBottomNav';

interface GestionPrestationsScreenProps {
  salon: SalonV3;
  prestations: PrestationV3[];
  coiffeurs: CoiffeurV3[];
  onCreatePrestation: (payload: {
    nom: string;
    description: string;
    prixGnf: number;
    dureeMinutes: number;
  }) => void;
  onTogglePrestationActive: (prestationId: string) => void;
  onToggleAuthorization: (coiffeurId: string, prestationId: string) => void;
  onBack: () => void;
  onNavigateHome: () => void;
  onNavigateSalons: () => void;
  onNavigateCoiffeurs: () => void;
  onNavigateAccount: () => void;
}

export function GestionPrestationsScreen({
  salon,
  prestations,
  coiffeurs,
  onCreatePrestation,
  onTogglePrestationActive,
  onToggleAuthorization,
  onBack,
  onNavigateHome,
  onNavigateSalons,
  onNavigateCoiffeurs,
  onNavigateAccount,
}: GestionPrestationsScreenProps) {
  const { showToast } = useBarberToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [nom, setNom] = useState('');
  const [description, setDescription] = useState('');
  const [prix, setPrix] = useState('35000');
  const [duree, setDuree] = useState('40');

  const salonPrestations = useMemo(
    () => prestations.filter((p) => p.salonId === salon.id),
    [prestations, salon.id]
  );

  const salonTeam = useMemo(
    () => coiffeurs.filter((c) => c.salonId === salon.id && c.estActif),
    [coiffeurs, salon.id]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = nom.trim();
    const prixNum = Number(prix);
    const dureeNum = Number(duree);

    if (trimmedName.length < 3) {
      showToast('error', 'Nom requis', 'Saisissez au moins 3 caractères.');
      return;
    }
    if (!Number.isFinite(prixNum) || prixNum <= 0) {
      showToast('error', 'Prix invalide', 'Indiquez un tarif positif en GNF.');
      return;
    }
    if (!Number.isFinite(dureeNum) || dureeNum < 10) {
      showToast('error', 'Durée invalide', 'Durée minimale : 10 minutes.');
      return;
    }

    onCreatePrestation({
      nom: trimmedName,
      description:
        description.trim() || `Prestation proposée par ${salon.nom}.`,
      prixGnf: Math.round(prixNum),
      dureeMinutes: Math.round(dureeNum),
    });

    setNom('');
    setDescription('');
    setPrix('35000');
    setDuree('40');
    setModalOpen(false);
    showToast(
      'success',
      'Prestation ajoutée',
      'Autorisez maintenant les coiffeurs habilités à la réaliser.'
    );
  };

  return (
    <div className="flex flex-col h-full bg-white text-[#081A33] overflow-hidden">
      <MockupPageHeader onBack={onBack} />

      <div className="flex-1 overflow-y-auto no-scrollbar bg-white">
        <MockupPageHero
          title="Gestion des prestations"
          subtitle={`${salon.nom} · Tarifs GNF & autorisations`}
        />
        <div className="max-w-4xl mx-auto px-4 pt-3 pb-6 space-y-4">
          {/* Bouton principal doré plein écran fidèle à NouvelleMaquette.pdf p. 11–12 */}
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="w-full h-[46px] rounded-full text-[13.5px] font-extrabold text-[#081A33] border border-[#FFF2BE] shadow-[0_6px_18px_rgba(244,192,65,0.36)] inline-flex items-center justify-center gap-2 cursor-pointer"
            style={{
              background:
                'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
            }}
          >
            <Plus className="w-4 h-4" strokeWidth={2.8} />
            <span>Ajouter une prestation</span>
          </button>

          <MockupSectionTitle title="Prestations & autorisations" />

          <div className="rounded-xl bg-[#F4F7FC] border border-[#DCE5F2] px-3 py-2.5 flex items-start gap-2 text-[11.5px] text-[#1E2E46]">
            <ShieldCheck className="w-4 h-4 text-[#C88A16] shrink-0 mt-0.5" />
            <p>
              Chaque coiffeur — <strong>et vous-même</strong> — n’est proposé aux clients
              que pour les prestations cochées.
            </p>
          </div>

          <div className="space-y-3">
            {salonPrestations.map((prestation) => (
              <div
                key={prestation.id}
                className={`bg-white rounded-2xl border p-3.5 shadow-[0_4px_16px_rgba(8,26,51,0.06)] transition-opacity ${
                  prestation.estActive
                    ? 'border-[#E6ECF4]'
                    : 'border-[#CBD5E1] opacity-75'
                }`}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-[14px] font-extrabold text-[#081A33]">
                        {prestation.nom}
                      </h3>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          prestation.estActive
                            ? 'bg-[#DCFCE7] text-[#15803D]'
                            : 'bg-[#F1F5F9] text-[#475569]'
                        }`}
                      >
                        {prestation.estActive ? 'Active' : 'Désactivée'}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#475569] mt-0.5">
                      {prestation.description}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2.5 text-[11.5px]">
                      <span className="inline-flex items-center gap-1 text-[#334155] font-medium tabular-nums">
                        <Clock className="w-3.5 h-3.5 text-[#081A33]" />
                        {prestation.dureeMinutes} min
                      </span>
                      <span
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold text-[#081A33] tabular-nums"
                        style={{
                          background:
                            'linear-gradient(180deg, #FDE28A 0%, #F5BE32 100%)',
                        }}
                      >
                        {formatGnf(prestation.prixGnf)}
                      </span>
                    </div>
                  </div>

                  {/* Toggle switch fidèle à la maquette p. 11–12 */}
                  <button
                    type="button"
                    aria-label={prestation.estActive ? 'Désactiver' : 'Activer'}
                    onClick={() => onTogglePrestationActive(prestation.id)}
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 flex items-center ${
                      prestation.estActive ? 'bg-[#16A34A] justify-end' : 'bg-[#CBD5E1] justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
                  </button>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#EEF2F7]">
                  <p className="text-[10.5px] font-bold text-[#475569] mb-2">
                    Coiffeurs autorisés ({salonTeam.filter((c) => c.prestationsAutoriseesIds.includes(prestation.id)).length}/{salonTeam.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {salonTeam.map((barber) => {
                      const authorized = barber.prestationsAutoriseesIds.includes(
                        prestation.id
                      );
                      return (
                        <button
                          key={barber.id}
                          type="button"
                          onClick={() =>
                            onToggleAuthorization(barber.id, prestation.id)
                          }
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                            authorized
                              ? 'bg-[#081A33] border-[#F4C852] text-[#F4C852]'
                              : 'bg-[#F4F7FC] border-[#D9E2EE] text-[#475569] hover:border-[#D7AE68]'
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded-full flex items-center justify-center ${
                              authorized ? 'bg-[#F4C852] text-[#081A33]' : 'bg-white border border-[#CBD5E1]'
                            }`}
                          >
                            {authorized && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>
                          {barber.estResponsable && (
                            <Crown className="w-3 h-3 shrink-0" />
                          )}
                          <span>
                            {barber.prenom} {barber.nom}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modale Ajouter une prestation (PDF p. 4 haut-droite) */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#040D1C]/75 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleCreate}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[380px] rounded-2xl bg-white p-5 space-y-3 shadow-2xl border border-[#E2E8F0]"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-extrabold text-[#081A33]">
                Ajouter une prestation
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Fermer"
                className="w-8 h-8 rounded-full bg-[#F1F5F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-[#081A33]" />
              </button>
            </div>
            <div>
              <label className="block text-[11.5px] font-bold text-[#1E2E46] mb-1">
                Nom de la prestation *
              </label>
              <input
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                placeholder="Ex. Dégradé (Fade)"
                className="w-full h-[42px] px-3.5 rounded-xl bg-[#F4F7FC] border border-[#D9E2EE] text-[13px] focus:outline-none focus:border-[#D7AE68]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-bold text-[#1E2E46] mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Décrivez la prestation…"
                className="w-full p-3 rounded-xl bg-[#F4F7FC] border border-[#D9E2EE] text-[12.5px] focus:outline-none focus:border-[#D7AE68]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11.5px] font-bold text-[#1E2E46] mb-1">
                  Durée (min) *
                </label>
                <input
                  type="number"
                  min={10}
                  value={duree}
                  onChange={(e) => setDuree(e.target.value)}
                  className="w-full h-[42px] px-3 rounded-xl bg-[#F4F7FC] border border-[#D9E2EE] text-[13px] tabular-nums focus:outline-none focus:border-[#D7AE68]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-bold text-[#1E2E46] mb-1">
                  Prix (GNF) *
                </label>
                <input
                  type="number"
                  min={1000}
                  step={1000}
                  value={prix}
                  onChange={(e) => setPrix(e.target.value)}
                  className="w-full h-[42px] px-3 rounded-xl bg-[#F4F7FC] border border-[#D9E2EE] text-[13px] tabular-nums focus:outline-none focus:border-[#D7AE68]"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full h-[44px] rounded-full text-[13.5px] font-extrabold text-[#081A33] border border-[#FFF2BE] shadow-[0_6px_16px_rgba(244,192,65,0.34)] cursor-pointer"
              style={{
                background:
                  'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
              }}
            >
              Enregistrer ✓
            </button>
          </form>
        </div>
      )}

      <BarberBottomNav
        activeTab="prestations"
        secondTab="salons"
        centerLabel="Réserver"
        centerIcon="book"
        surfaceClassName="bg-white"
        onHome={onNavigateHome}
        onSecond={onNavigateSalons}
        onCenter={onNavigateSalons}
        onCoiffeurs={onNavigateCoiffeurs}
        onAccount={onNavigateAccount}
      />
    </div>
  );
}
