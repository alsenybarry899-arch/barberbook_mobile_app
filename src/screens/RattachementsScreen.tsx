import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Crown,
  MailPlus,
  MapPin,
  Phone,
  Search,
  Send,
  ShieldCheck,
  Store,
  UserPlus,
  XCircle,
} from 'lucide-react';
import type { DemandeRattachementV3, SalonV3 } from '../types';
import { useBarberToast } from '../components/BarberToast';
import { MockupPageHeader, MockupPageHero, MockupSectionTitle } from '../components/BarberGoldWave';
import { BarberBottomNav } from '../components/BarberBottomNav';
import {
  OtpVerificationModal,
  type OtpMotif,
} from '../components/OtpVerificationModal';

type ViewMode = 'RESPONSABLE' | 'COIFFEUR_RATTACHE' | 'CANDIDAT';
type InvitationStatut = 'EN_ATTENTE' | 'ACCEPTEE' | 'REFUSEE';

interface InvitationItem {
  id: string;
  telephone: string;
  salonNom: string;
  inviteurNom: string;
  dateExpiration: string;
  statut: InvitationStatut;
}

const INITIAL_INVITATIONS: InvitationItem[] = [
  {
    id: 'inv-1',
    telephone: '+224 629 44 10 22',
    salonNom: 'Salon BarberBook · Kaloum',
    inviteurNom: 'Mamadou Diallo',
    dateExpiration: 'Expire dans 7 jours',
    statut: 'EN_ATTENTE',
  },
];

function badgeMeta(statut: DemandeRattachementV3['statut'] | InvitationStatut) {
  switch (statut) {
    case 'ACCEPTEE':
      return {
        label: 'Acceptée',
        cls: 'bg-[#DCFCE7] border-[#86EFAC] text-[#15803D]',
      };
    case 'EN_ATTENTE':
      return {
        label: 'En attente',
        cls: 'bg-[#FFFBEB] border-[#FDE68A] text-[#B45309]',
      };
    default:
      return {
        label: 'Refusée',
        cls: 'bg-[#FEE2E2] border-[#FCA5A5] text-[#B91C1C]',
      };
  }
}

interface RattachementsScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  initialViewMode?: ViewMode;
  salons: SalonV3[];
  demandes: DemandeRattachementV3[];
  onSubmitDemande: (payload: {
    salon: SalonV3;
    specialite: string;
    message: string;
  }) => void;
  onDecisionDemande: (id: string, next: 'ACCEPTEE' | 'REFUSEE') => void;
  onOpenCoiffeurSpace?: () => void;
  onBack: () => void;
  onNavigateHome: () => void;
  onNavigatePrestations: () => void;
  onNavigateCoiffeurs: () => void;
  onNavigateHoraires: () => void;
  onNavigateAccount: () => void;
}

export function RattachementsScreen({
  viewportMode,
  initialViewMode = 'CANDIDAT',
  salons,
  demandes,
  onSubmitDemande,
  onDecisionDemande,
  onOpenCoiffeurSpace,
  onBack,
  onNavigateHome,
  onNavigatePrestations,
  onNavigateCoiffeurs,
  onNavigateHoraires,
  onNavigateAccount,
}: RattachementsScreenProps) {
  const { showToast } = useBarberToast();
  const isDesktop = viewportMode === 'desktop';

  const viewMode: ViewMode = initialViewMode;
  const [invitations, setInvitations] =
    useState<InvitationItem[]>(INITIAL_INVITATIONS);
  const [invitePhone, setInvitePhone] = useState('');

  // Formulaire Client -> Demande spontanée au salon où il travaille
  const [salonQuery, setSalonQuery] = useState('');
  const [selectedSalonId, setSelectedSalonId] = useState<string>(
    salons[0]?.id ?? ''
  );
  const [specialite, setSpecialite] = useState('Dégradé (Fade) & barbe');
  const [candidatMessage, setCandidatMessage] = useState('');
  const [otpOpen, setOtpOpen] = useState(false);
  const [otpMotif, setOtpMotif] = useState<OtpMotif>('DEMANDE_RATTACHEMENT');

  const activeSalons = useMemo(() => {
    const q = salonQuery.trim().toLowerCase();
    return salons.filter((s) => {
      if (!q) return true;
      return `${s.nom} ${s.commune} ${s.quartier} ${s.responsableNom}`
        .toLowerCase()
        .includes(q);
    });
  }, [salons, salonQuery]);

  const selectedSalon =
    salons.find((s) => s.id === selectedSalonId) ?? activeSalons[0] ?? salons[0];

  const myDemandes = demandes.filter((d) => d.estUtilisateurCourant);

  const handleSendInvite = () => {
    if (viewMode !== 'RESPONSABLE') return;
    if (invitePhone.replace(/\D/g, '').length < 8) {
      showToast('error', 'Numéro invalide', 'Saisissez un numéro de téléphone valide.');
      return;
    }
    setOtpMotif('ACCEPTATION_INVITATION');
    setOtpOpen(true);
  };

  const handlePrepareCandidature = () => {
    if (viewMode !== 'CANDIDAT') return;
    if (!selectedSalon) {
      showToast('error', 'Salon requis', 'Sélectionnez le salon où vous travaillez.');
      return;
    }
    if (!candidatMessage.trim()) {
      showToast(
        'error',
        'Message requis',
        'Indiquez brièvement votre rôle ou spécialité dans ce salon.'
      );
      return;
    }
    setOtpMotif('DEMANDE_RATTACHEMENT');
    setOtpOpen(true);
  };

  return (
    <div className="relative flex flex-col w-full h-full bg-white text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo onBack={onBack} />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-white">
        <MockupPageHero
          title={
            viewMode === 'CANDIDAT'
              ? 'Demande de rattachement'
              : viewMode === 'RESPONSABLE'
                ? 'Demandes de rattachement'
                : 'Mon salon'
          }
          subtitle={
            viewMode === 'CANDIDAT'
              ? 'Rejoindre le salon où vous travaillez'
              : viewMode === 'RESPONSABLE'
                ? 'Validation des demandes reçues'
                : 'Salon auquel vous êtes rattaché'
          }
        />
        <div
          className={`mx-auto px-4 pt-3 pb-6 space-y-4 ${
            isDesktop ? 'max-w-[780px]' : 'max-w-[560px]'
          }`}
        >

          {/* ========== VUE CLIENT : DEMANDE SPONTANÉE AU SALON OÙ IL TRAVAILLE ========== */}
          {viewMode === 'CANDIDAT' && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#EEF4FC] border border-[#DCE6F5] p-3.5 flex items-start gap-2.5 text-[11.5px] text-[#1E3A5F]">
                <ShieldCheck className="w-4.5 h-4.5 text-[#1D4ED8] shrink-0 mt-0.5" />
                <span>
                  Vous travaillez déjà dans un salon ? Recherchez-le ci-dessous et
                  envoyez une demande au responsable. <strong>Dès qu&apos;il accepte,
                  votre profil passe automatiquement à Coiffeur / Apprenti.</strong>
                </span>
              </div>

              {/* 1. Recherche du salon */}
              <div className="space-y-2.5">
                <MockupSectionTitle title="1. Rechercher votre salon" />
                <div className="relative">
                  <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={salonQuery}
                    onChange={(e) => setSalonQuery(e.target.value)}
                    placeholder="Nom du salon, commune ou quartier..."
                    className="w-full h-[44px] pl-10 pr-4 rounded-full bg-[#F8FAFD] border border-[#DCE5F2] text-[13px] text-[#081A33] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#081A33]"
                  />
                </div>

                <div className="space-y-2 max-h-[240px] overflow-y-auto no-scrollbar pr-0.5">
                  {activeSalons.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#CBD5E1] p-4 text-center text-[12px] text-[#64748B]">
                      Aucun salon trouvé pour « {salonQuery} ».
                    </div>
                  ) : (
                    activeSalons.map((salon) => {
                      const active = selectedSalon?.id === salon.id;
                      return (
                        <button
                          key={salon.id}
                          type="button"
                          onClick={() => setSelectedSalonId(salon.id)}
                          className={`w-full flex items-center gap-3 p-2.5 rounded-2xl border-2 text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-[#F4B41A] bg-[#FFFDF5]'
                              : 'border-[#E6ECF4] bg-white hover:border-[#CBD5E1]'
                          }`}
                        >
                          <img
                            src={salon.couvertureImage}
                            alt={salon.nom}
                            className="w-[58px] h-[48px] rounded-xl object-cover shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-[13.5px] font-extrabold text-[#081A33] truncate">
                              {salon.nom}
                            </p>
                            <p className="text-[11px] text-[#475569] inline-flex items-center gap-1 truncate">
                              <MapPin className="w-3 h-3 text-[#D9951B] shrink-0" />
                              {salon.quartier}, {salon.commune}
                            </p>
                            <p className="text-[10.5px] text-[#64748B] truncate">
                              Responsable : {salon.responsableNom}
                            </p>
                          </div>
                          <span
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                              active
                                ? 'bg-[#081A33] border-[#081A33] text-[#F4C852]'
                                : 'border-[#CBD5E1] bg-white'
                            }`}
                          >
                            {active && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* 2. Message & envoi OTP */}
              <div className="rounded-2xl bg-white border border-[#E6ECF4] p-4 shadow-[0_4px_14px_rgba(8,26,51,0.04)] space-y-3">
                <MockupSectionTitle title="2. Envoyer ma demande" />
                {selectedSalon && (
                  <p className="text-[12px] text-[#475569]">
                    Destinataire :{' '}
                    <strong className="text-[#081A33]">
                      {selectedSalon.responsableNom}
                    </strong>{' '}
                    ({selectedSalon.nom})
                  </p>
                )}
                <input
                  type="text"
                  value={specialite}
                  onChange={(e) => setSpecialite(e.target.value)}
                  placeholder="Spécialité (ex: Dégradé, barbe, apprenti...)"
                  className="w-full h-[42px] px-3.5 rounded-xl bg-[#F4F7FC] border border-[#DCE5F2] text-[12.5px] outline-none focus:border-[#081A33]"
                />
                <textarea
                  rows={3}
                  value={candidatMessage}
                  onChange={(e) => setCandidatMessage(e.target.value)}
                  placeholder="Présentez brièvement votre expérience ou confirmez que vous travaillez déjà dans ce salon..."
                  className="w-full p-3 rounded-xl bg-[#F4F7FC] border border-[#DCE5F2] text-[12.5px] outline-none focus:border-[#081A33] resize-none"
                />
                <button
                  type="button"
                  onClick={handlePrepareCandidature}
                  className="w-full h-[46px] rounded-full text-[13.5px] font-extrabold text-[#081A33] border border-[#FFF2BE] shadow-[0_6px_18px_rgba(244,190,56,0.34)] inline-flex items-center justify-center gap-2 cursor-pointer"
                  style={{
                    background:
                      'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
                  }}
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Envoyer ma demande (OTP)</span>
                </button>
              </div>

              {/* 3. Suivi de mes demandes envoyées */}
              {myDemandes.length > 0 && (
                <div className="space-y-2.5">
                  <MockupSectionTitle
                    title={`Mes demandes envoyées (${myDemandes.length})`}
                  />
                  {myDemandes.map((dem) => {
                    const meta = badgeMeta(dem.statut);
                    return (
                      <div
                        key={dem.id}
                        className="rounded-2xl bg-white border border-[#E6ECF4] p-3.5 shadow-[0_3px_12px_rgba(8,26,51,0.04)] space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[13.5px] font-extrabold text-[#081A33]">
                              {dem.salonNom}
                            </p>
                            <p className="text-[11px] text-[#64748B]">
                              {dem.specialite} · {dem.dateLabel}
                            </p>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border shrink-0 ${meta.cls}`}
                          >
                            {meta.label}
                          </span>
                        </div>
                        <p className="text-[12px] text-[#334155]">
                          {dem.message}
                        </p>
                        {dem.statut === 'ACCEPTEE' && (
                          <button
                            type="button"
                            onClick={() => onOpenCoiffeurSpace?.()}
                            className="w-full h-[40px] rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white text-[12px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <span>
                              Profil promu Coiffeur — Ouvrir mon espace
                            </span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ========== VUE RESPONSABLE : ACCEPTER -> PASSE À COIFFEUR / APPRENTI ========== */}
          {viewMode === 'RESPONSABLE' && (
            <div className="space-y-4">
              {/* Envoyer une invitation */}
              <div className="rounded-2xl bg-white border border-[#E6ECF4] p-4 shadow-[0_3px_12px_rgba(8,26,51,0.04)] space-y-2.5">
                <div className="flex items-center gap-2 text-[14px] font-extrabold text-[#081A33]">
                  <MailPlus className="w-4 h-4 text-[#D9951B]" />
                  <span>Inviter un coiffeur</span>
                </div>
                <div className="flex gap-2">
                  <input
                    value={invitePhone}
                    onChange={(e) => setInvitePhone(e.target.value)}
                    placeholder="+224 622 00 00 00"
                    className="flex-1 h-[42px] px-3.5 rounded-xl bg-[#F4F7FC] border border-[#DCE5F2] text-[13px] tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={handleSendInvite}
                    className="px-4 h-[42px] rounded-full text-[12px] font-extrabold text-[#081A33] border border-[#FFF2BE] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    style={{
                      background:
                        'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
                    }}
                  >
                    <Send className="w-3.5 h-3.5" />
                    Inviter
                  </button>
                </div>
              </div>

              {/* Demandes spontanées reçues */}
              <div>
                <MockupSectionTitle title={`Demandes reçues (${demandes.length})`} />
                <div className="space-y-2.5">
                  {demandes.map((dem) => {
                    const meta = badgeMeta(dem.statut);
                    return (
                      <div
                        key={dem.id}
                        className="rounded-2xl bg-white border border-[#E6ECF4] p-3.5 shadow-[0_3px_12px_rgba(8,26,51,0.04)] space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[14px] font-extrabold text-[#081A33]">
                              {dem.demandeurNom}
                              {dem.estUtilisateurCourant && (
                                <span className="ml-1.5 text-[10px] font-bold text-[#1D4ED8] bg-[#EEF4FC] px-2 py-0.5 rounded-full">
                                  Client actuel
                                </span>
                              )}
                            </p>
                            <p className="text-[11px] text-[#64748B] flex items-center gap-1.5 tabular-nums">
                              <Phone className="w-3 h-3 text-[#D9951B]" />
                              {dem.demandeurTel} · {dem.dateLabel}
                            </p>
                            <p className="text-[11px] font-semibold text-[#334155] mt-0.5">
                              {dem.salonNom} · {dem.specialite}
                            </p>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border shrink-0 ${meta.cls}`}
                          >
                            {meta.label}
                          </span>
                        </div>
                        <p className="text-[12px] text-[#334155] leading-snug">
                          {dem.message}
                        </p>
                        {dem.statut === 'EN_ATTENTE' && (
                          <div className="space-y-1.5">
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => onDecisionDemande(dem.id, 'ACCEPTEE')}
                                className="h-[38px] rounded-full bg-[#081A33] text-[#F4C852] text-[12px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Accepter
                              </button>
                              <button
                                type="button"
                                onClick={() => onDecisionDemande(dem.id, 'REFUSEE')}
                                className="h-[38px] rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[12px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                Refuser
                              </button>
                            </div>
                            <p className="text-[10.5px] text-[#64748B] text-center">
                              Accepter fait passer son profil à{' '}
                              <strong>Coiffeur / Apprenti</strong> dans votre salon.
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Invitations envoyées */}
              <div>
                <MockupSectionTitle
                  title={`Invitations envoyées (${invitations.length})`}
                />
                <div className="space-y-2">
                  {invitations.map((inv) => {
                    const meta = badgeMeta(inv.statut);
                    return (
                      <div
                        key={inv.id}
                        className="rounded-2xl bg-white border border-[#E6ECF4] p-3.5 flex items-center justify-between gap-2 shadow-[0_3px_12px_rgba(8,26,51,0.04)]"
                      >
                        <div>
                          <p className="text-[13.5px] font-extrabold text-[#081A33] tabular-nums">
                            {inv.telephone}
                          </p>
                          <p className="text-[11px] text-[#64748B] flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {inv.dateExpiration}
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${meta.cls}`}
                        >
                          {meta.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ========== VUE MON SALON (Coiffeur déjà rattaché) ========== */}
          {viewMode === 'COIFFEUR_RATTACHE' && (
            <div className="space-y-3">
              <MockupSectionTitle title="Mon salon actuel" />
              <div className="rounded-2xl bg-white border border-[#E6ECF4] p-4 shadow-[0_4px_14px_rgba(8,26,51,0.05)] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-10 h-10 rounded-full bg-[#081A33] text-[#F4C852] flex items-center justify-center shrink-0">
                      <Store className="w-5 h-5" />
                    </span>
                    <div>
                      <p className="text-[14.5px] font-extrabold text-[#081A33]">
                        {salons[0]?.nom ?? 'Salon BarberBook'}
                      </p>
                      <p className="text-[11.5px] text-[#64748B]">
                        {salons[0]?.commune ?? 'Kaloum'}, Conakry
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#DCFCE7] border border-[#86EFAC] text-[#15803D] text-[10px] font-extrabold">
                    Rattaché
                  </span>
                </div>
                <p className="text-[11.5px] text-[#475569] flex items-center gap-1.5 pt-1">
                  <Crown className="w-3.5 h-3.5 text-[#D9951B]" />
                  Responsable : {salons[0]?.responsableNom ?? 'Mamadou Diallo'}
                </p>
              </div>
              <div className="rounded-2xl bg-[#EEF4FC] border border-[#DCE6F5] p-3.5 flex items-start gap-2.5 text-[11.5px] text-[#1E3A5F]">
                <ShieldCheck className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                <span>
                  En mode coiffeur, vos prestations autorisées et les horaires
                  généraux du salon sont pilotés par le responsable.
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      <OtpVerificationModal
        open={otpOpen}
        onClose={() => setOtpOpen(false)}
        motif={otpMotif}
        telephone={
          otpMotif === 'ACCEPTATION_INVITATION'
            ? invitePhone || '+224 622 00 00 00'
            : '+224 621 00 00 01'
        }
        contextLabel={
          otpMotif === 'DEMANDE_RATTACHEMENT'
            ? `Demande spontanée · ${selectedSalon?.nom ?? 'Salon'}`
            : 'Invitation coiffeur · Salon BarberBook'
        }
        onVerified={() => {
          setOtpOpen(false);
          if (otpMotif === 'DEMANDE_RATTACHEMENT' && selectedSalon) {
            onSubmitDemande({
              salon: selectedSalon,
              specialite: specialite.trim() || 'Coiffeur / Apprenti',
              message: candidatMessage.trim(),
            });
            setCandidatMessage('');
            showToast(
              'success',
              'Demande envoyée au responsable',
              'Si le responsable accepte, votre profil passera à Coiffeur / Apprenti.'
            );
            return;
          }
          setInvitations((prev) => [
            {
              id: `inv-${Date.now()}`,
              telephone: invitePhone,
              salonNom: salons[0]?.nom ?? 'Salon BarberBook',
              inviteurNom: salons[0]?.responsableNom ?? 'Mamadou Diallo',
              dateExpiration: 'Expire dans 7 jours',
              statut: 'EN_ATTENTE',
            },
            ...prev,
          ]);
          setInvitePhone('');
          showToast(
            'success',
            'Invitation envoyée',
            'Le coiffeur pourra accepter son rattachement depuis son compte.'
          );
        }}
      />

      <BarberBottomNav
        activeTab="coiffeurs"
        secondTab="prestations"
        centerLabel="Horaires"
        centerIcon="book"
        onHome={onNavigateHome}
        onSecond={onNavigatePrestations}
        onCenter={onNavigateHoraires}
        onCoiffeurs={onNavigateCoiffeurs}
        onAccount={onNavigateAccount}
      />
    </div>
  );
}
