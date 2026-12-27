import { useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  FileCheck2,
  FileText,
  Lock,
  MapPin,
  Phone,
  Plus,
  Power,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { SalonV3 } from '../types';
import { useBarberToast } from '../components/BarberToast';
import { MockupPageHeader, MockupPageHero, MockupSectionTitle } from '../components/BarberGoldWave';
import { BarberBottomNav } from '../components/BarberBottomNav';
import { OtpVerificationModal } from '../components/OtpVerificationModal';

type DossierStatut =
  | 'EN_ATTENTE'
  | 'VERIFICATION_AUTOMATIQUE'
  | 'A_COMPLETER'
  | 'COMPLET';

type PieceIdentiteType = 'CNI' | 'CARTE_ELECTEUR';

interface DossierSalonScreenProps {
  salon: SalonV3;
  phoneVerified: boolean;
  onPhoneVerified: () => void;
  onToggleSalonActive: () => void;
  onUpdateSalonInfo: (patch: Partial<SalonV3>) => void;
  onBack: () => void;
  onNavigateHome: () => void;
  onNavigateSalons: () => void;
  onNavigateCoiffeurs: () => void;
  onNavigateAccount: () => void;
  onDeclareNewSalon?: () => void;
}

const STATUT_META: Record<
  DossierStatut,
  { label: string; desc: string; badgeClass: string }
> = {
  EN_ATTENTE: {
    label: 'EN_ATTENTE',
    desc: 'Déclaration créée ; certaines informations ou pièces manquent encore.',
    badgeClass: 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]',
  },
  VERIFICATION_AUTOMATIQUE: {
    label: 'VERIFICATION_AUTOMATIQUE',
    desc: 'Contrôles techniques automatiques (format, lisibilité, présence) en cours.',
    badgeClass: 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1D4ED8]',
  },
  A_COMPLETER: {
    label: 'A_COMPLETER',
    desc: 'Au moins une pièce obligatoire est absente ou illisible : complétez le dossier.',
    badgeClass: 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]',
  },
  COMPLET: {
    label: 'COMPLET',
    desc: 'Toutes les informations et pièces exigées sont présentes et conformes aux contrôles techniques.',
    badgeClass: 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]',
  },
};

export function DossierSalonScreen({
  salon,
  phoneVerified,
  onPhoneVerified,
  onToggleSalonActive,
  onUpdateSalonInfo,
  onBack,
  onNavigateHome,
  onNavigateSalons,
  onNavigateCoiffeurs,
  onNavigateAccount,
  onDeclareNewSalon,
}: DossierSalonScreenProps) {
  const { showToast } = useBarberToast();

  // Informations générales (V3.0 §18.6 & §20.4)
  const [nom, setNom] = useState(salon.nom);
  const [adresse, setAdresse] = useState(salon.adresse);
  const [commune, setCommune] = useState(salon.commune);
  const [quartier, setQuartier] = useState(salon.quartier);
  const [telephone, setTelephone] = useState(salon.telephone);

  // Justificatifs stricts V3.0 (aucun bail, RCCM, NIF)
  const [idType, setIdType] = useState<PieceIdentiteType>('CNI');
  const [hasIdDoc, setHasIdDoc] = useState(true);
  const [hasFactureElec, setHasFactureElec] = useState(true);
  const [hasPhotoFacade, setHasPhotoFacade] = useState(true);
  const [hasPhotoEnseigne, setHasPhotoEnseigne] = useState(true);
  const [interiorPhotosCount, setInteriorPhotosCount] = useState(2);

  const [checking, setChecking] = useState(false);
  const [otpOpen, setOtpOpen] = useState(false);
  const [confirmToggleActive, setConfirmToggleActive] = useState(false);

  const generalComplete =
    nom.trim().length >= 2 &&
    adresse.trim().length >= 5 &&
    commune.trim().length >= 2 &&
    quartier.trim().length >= 2 &&
    telephone.trim().length >= 8;

  const docsComplete =
    hasIdDoc &&
    hasFactureElec &&
    hasPhotoFacade &&
    hasPhotoEnseigne &&
    interiorPhotosCount >= 2;

  const completenessPercent = useMemo(() => {
    const checks = [
      generalComplete,
      hasIdDoc,
      hasFactureElec,
      hasPhotoFacade,
      hasPhotoEnseigne,
      interiorPhotosCount >= 2,
    ];
    return Math.round(
      (checks.filter(Boolean).length / checks.length) * 100
    );
  }, [
    generalComplete,
    hasIdDoc,
    hasFactureElec,
    hasPhotoFacade,
    hasPhotoEnseigne,
    interiorPhotosCount,
  ]);

  const computedStatus: DossierStatut = useMemo(() => {
    if (checking) return 'VERIFICATION_AUTOMATIQUE';
    if (!generalComplete || !docsComplete) {
      return !hasIdDoc && !hasFactureElec ? 'EN_ATTENTE' : 'A_COMPLETER';
    }
    return 'COMPLET';
  }, [checking, generalComplete, docsComplete, hasIdDoc, hasFactureElec]);

  const statusInfo = STATUT_META[computedStatus];

  const handleRunAutoCheck = () => {
    if (!phoneVerified) {
      setOtpOpen(true);
      return;
    }

    setChecking(true);
    setTimeout(() => {
      setChecking(false);
      if (generalComplete && docsComplete) {
        onUpdateSalonInfo({
          nom: nom.trim(),
          adresse: adresse.trim(),
          commune: commune.trim(),
          quartier: quartier.trim(),
          telephone: telephone.trim(),
          dossierComplet: true,
        });
        showToast(
          'success',
          'Dossier COMPLET',
          'Contrôles techniques réussis : aucune validation humaine requise (V3.0 §20.4).'
        );
      } else {
        onUpdateSalonInfo({ dossierComplet: false });
        showToast(
          'warning',
          'Dossier A_COMPLETER',
          'Complétez toutes les informations et pièces obligatoires.'
        );
      }
    }, 600);
  };

  const toggleDoc = (
    label: string,
    current: boolean,
    setter: (v: boolean) => void
  ) => {
    setter(!current);
    showToast(
      'info',
      !current ? 'Pièce ajoutée (privée)' : 'Pièce retirée',
      `${label} · Non visible publiquement par les clients.`
    );
  };

  return (
    <div className="flex flex-col h-full bg-white text-[#081A33] overflow-hidden">
      <MockupPageHeader showLogo onBack={onBack} />

      <div className="flex-1 overflow-y-auto no-scrollbar bg-white">
        <MockupPageHero
          title="Dossier de mon salon"
          subtitle={salon.nom}
          rightAction={
            <span
              className={`px-2.5 py-1 rounded-full text-[10.5px] font-extrabold border ${
                salon.estActif
                  ? 'bg-[#ECFDF5] border-[#6EE7B7] text-[#047857]'
                  : 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
              }`}
            >
              {salon.estActif ? 'Actif' : 'Inactif'}
            </span>
          }
        />
        <div className="max-w-4xl mx-auto px-4 pt-3 pb-6 space-y-4">
          {/* Carte résumé du salon (maquette PDF p. 8 bas-droite) */}
          <div className="rounded-2xl bg-white border border-[#E6ECF4] p-3.5 shadow-[0_6px_18px_rgba(8,26,51,0.06)] flex items-center gap-3.5">
            <img
              src={salon.couvertureImage}
              alt={salon.nom}
              className="w-20 h-20 rounded-xl object-cover shrink-0 border border-[#E6ECF4]"
            />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[15.5px] font-extrabold text-[#081A33] truncate">
                  {salon.nom}
                </h2>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border shrink-0 ${
                    salon.estActif
                      ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                      : 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
                  }`}
                >
                  {salon.estActif ? 'Actif' : 'Inactif'}
                </span>
              </div>
              <p className="text-[11.5px] text-[#475569] flex items-center gap-1.5 leading-snug">
                <MapPin className="w-3.5 h-3.5 text-[#D9951B] shrink-0" />
                <span className="truncate">
                  {adresse || salon.adresse} · {quartier}, {commune}
                </span>
              </p>
              <p className="text-[11.5px] text-[#475569] flex items-center gap-1.5 tabular-nums">
                <Phone className="w-3.5 h-3.5 text-[#D9951B] shrink-0" />
                <span>{telephone || salon.telephone}</span>
              </p>
            </div>
          </div>

          {/* Bannière de complétude verte */}
          <div
            className={`rounded-2xl border p-3.5 space-y-2 ${
              completenessPercent === 100
                ? 'bg-[#ECFDF5] border-[#A7F3D0]'
                : 'bg-[#FFFBEB] border-[#FDE68A]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles
                  className={`w-4 h-4 ${
                    completenessPercent === 100
                      ? 'text-[#059669]'
                      : 'text-[#B45309]'
                  }`}
                />
                <span className="text-[13.5px] font-extrabold text-[#081A33] tabular-nums">
                  Complétude du dossier : {completenessPercent}%
                </span>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${statusInfo.badgeClass}`}
              >
                {statusInfo.label}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/80 overflow-hidden border border-black/5">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${completenessPercent}%`,
                  background:
                    completenessPercent === 100
                      ? '#16A34A'
                      : 'linear-gradient(90deg, #F59E0B, #F4BE38)',
                }}
              />
            </div>
            <p className="text-[11px] text-[#334155] leading-snug">
              {statusInfo.desc} Aucune validation humaine ni certification
              juridique (V3.0 §18.7).
            </p>
          </div>

          {/* Section Documents requis */}
          <div>
            <MockupSectionTitle
              title="Documents requis"
              action={
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#081A33] text-[#F4C852] text-[10px] font-bold">
                  <ShieldCheck className="w-3 h-3" />
                  Privés
                </span>
              }
            />

            <div className="space-y-2.5">
              {/* 1. Identité du responsable */}
              <div className="rounded-2xl bg-white border border-[#E6ECF4] p-3.5 shadow-[0_3px_12px_rgba(8,26,51,0.04)] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-[#081A33]">
                      1. Identité du responsable
                    </p>
                    <p className="text-[11px] text-[#64748B]">
                      {idType === 'CNI'
                        ? 'Carte nationale d’identité valide'
                        : 'Carte d’électeur valide'}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold border shrink-0 ${
                      hasIdDoc
                        ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                        : 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
                    }`}
                  >
                    {hasIdDoc ? 'Validé' : 'À compléter'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {(['CNI', 'CARTE_ELECTEUR'] as PieceIdentiteType[]).map(
                    (t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setIdType(t)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold border cursor-pointer transition-colors ${
                          idType === t
                            ? 'bg-[#081A33] border-[#081A33] text-[#F4C852]'
                            : 'bg-[#F4F7FC] border-[#DCE5F2] text-[#475569]'
                        }`}
                      >
                        {t === 'CNI' ? 'CNI valide' : 'Carte d’électeur'}
                      </button>
                    )
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      toggleDoc(
                        idType === 'CNI' ? 'CNI' : 'Carte d’électeur',
                        hasIdDoc,
                        setHasIdDoc
                      )
                    }
                    className="ml-auto inline-flex items-center gap-1 px-3 py-1 rounded-full border border-[#F2B834] bg-[#FFF8E1] text-[#8A5A14] text-[10.5px] font-bold cursor-pointer"
                  >
                    <Upload className="w-3 h-3" />
                    {hasIdDoc ? 'Remplacer' : 'Ajouter'}
                  </button>
                </div>
              </div>

              {/* 2. Facture d'électricité */}
              <div className="rounded-2xl bg-white border border-[#E6ECF4] p-3.5 shadow-[0_3px_12px_rgba(8,26,51,0.04)] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#F4F7FC] border border-[#DCE5F2] flex items-center justify-center text-[#081A33] shrink-0">
                    <FileCheck2 className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-[#081A33]">
                      2. Facture d’électricité
                    </p>
                    <p className="text-[11px] text-[#64748B]">
                      Localisation associée au salon
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    toggleDoc(
                      'Facture d’électricité',
                      hasFactureElec,
                      setHasFactureElec
                    )
                  }
                  className={`px-3 py-1 rounded-full text-[10.5px] font-extrabold border cursor-pointer shrink-0 ${
                    hasFactureElec
                      ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                      : 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
                  }`}
                >
                  {hasFactureElec ? 'Validé' : 'À compléter'}
                </button>
              </div>

              {/* 3. Photos obligatoires */}
              <div className="rounded-2xl bg-white border border-[#E6ECF4] p-3.5 shadow-[0_3px_12px_rgba(8,26,51,0.04)] space-y-2.5">
                <div className="flex items-center gap-2">
                  <Camera className="w-4 h-4 text-[#D9951B]" />
                  <p className="text-[13px] font-bold text-[#081A33]">
                    3. Preuves photographiques
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      toggleDoc(
                        'Photo de la façade',
                        hasPhotoFacade,
                        setHasPhotoFacade
                      )
                    }
                    className={`px-3 py-2 rounded-xl border text-[11px] font-bold flex items-center justify-between cursor-pointer ${
                      hasPhotoFacade
                        ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                        : 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
                    }`}
                  >
                    <span>Façade</span>
                    <span>{hasPhotoFacade ? 'Validé' : 'À ajouter'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      toggleDoc(
                        'Photo de l’enseigne',
                        hasPhotoEnseigne,
                        setHasPhotoEnseigne
                      )
                    }
                    className={`px-3 py-2 rounded-xl border text-[11px] font-bold flex items-center justify-between cursor-pointer ${
                      hasPhotoEnseigne
                        ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                        : 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
                    }`}
                  >
                    <span>Enseigne</span>
                    <span>{hasPhotoEnseigne ? 'Validé' : 'À ajouter'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setInteriorPhotosCount((c) => (c >= 3 ? 2 : c + 1))
                    }
                    className={`px-3 py-2 rounded-xl border text-[11px] font-bold flex items-center justify-between cursor-pointer ${
                      interiorPhotosCount >= 2
                        ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                        : 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
                    }`}
                  >
                    <span>Intérieur</span>
                    <span>{interiorPhotosCount}/3 photos</span>
                  </button>
                </div>
              </div>

              <div className="rounded-xl bg-[#F4F7FC] border border-[#E6ECF4] px-3 py-2 flex items-start gap-2 text-[11px] text-[#475569]">
                <Lock className="w-3.5 h-3.5 text-[#081A33] shrink-0 mt-0.5" />
                <span>
                  Stockage strictement privé (jamais visible aux clients). Aucun
                  contrat de bail, titre de propriété, RCCM ou NIF exigé.
                </span>
              </div>
            </div>
          </div>

          {/* Informations générales */}
          <div>
            <MockupSectionTitle title="Informations du salon" />
            <div className="rounded-2xl bg-white border border-[#E6ECF4] p-3.5 shadow-[0_3px_12px_rgba(8,26,51,0.04)] grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="block">
                <span className="text-[11px] font-bold text-[#334155]">
                  Nom commercial *
                </span>
                <input
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  className="mt-1 w-full h-[40px] rounded-xl bg-[#F4F7FC] border border-[#DCE5F2] px-3 text-xs text-[#081A33] outline-none focus:border-[#F2B834]"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold text-[#334155]">
                  Téléphone du salon *
                </span>
                <input
                  value={telephone}
                  onChange={(e) => setTelephone(e.target.value)}
                  className="mt-1 w-full h-[40px] rounded-xl bg-[#F4F7FC] border border-[#DCE5F2] px-3 text-xs text-[#081A33] outline-none focus:border-[#F2B834] tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold text-[#334155]">
                  Commune *
                </span>
                <input
                  value={commune}
                  onChange={(e) => setCommune(e.target.value)}
                  className="mt-1 w-full h-[40px] rounded-xl bg-[#F4F7FC] border border-[#DCE5F2] px-3 text-xs text-[#081A33] outline-none focus:border-[#F2B834]"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold text-[#334155]">
                  Quartier *
                </span>
                <input
                  value={quartier}
                  onChange={(e) => setQuartier(e.target.value)}
                  className="mt-1 w-full h-[40px] rounded-xl bg-[#F4F7FC] border border-[#DCE5F2] px-3 text-xs text-[#081A33] outline-none focus:border-[#F2B834]"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-[11px] font-bold text-[#334155] flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-[#D9951B]" />
                  Adresse physique complète *
                </span>
                <input
                  value={adresse}
                  onChange={(e) => setAdresse(e.target.value)}
                  className="mt-1 w-full h-[40px] rounded-xl bg-[#F4F7FC] border border-[#DCE5F2] px-3 text-xs text-[#081A33] outline-none focus:border-[#F2B834]"
                />
              </label>
            </div>
          </div>

          {/* Actions principales */}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              disabled={checking}
              onClick={handleRunAutoCheck}
              className="w-full h-[46px] rounded-full text-[13px] font-extrabold text-[#081A33] shadow-[0_6px_18px_rgba(244,190,56,0.34)] border border-[#FFF2BE] cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-70"
              style={{
                background:
                  'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
              }}
            >
              <CheckCircle2 className="w-4 h-4" strokeWidth={2.5} />
              <span>
                {checking
                  ? 'Contrôle automatique…'
                  : phoneVerified
                    ? 'Enregistrer & vérifier le dossier'
                    : 'Vérifier mon numéro (OTP)'}
              </span>
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {onDeclareNewSalon && (
                <button
                  type="button"
                  onClick={onDeclareNewSalon}
                  className="w-full h-[44px] rounded-full bg-[#081A33] hover:bg-[#132E55] text-[#F4C852] text-[12.5px] font-extrabold border border-[#D7AE68]/60 cursor-pointer inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Plus className="w-4 h-4" strokeWidth={2.5} />
                  <span>Déclarer un nouveau salon</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setConfirmToggleActive(true)}
                className={`w-full h-[44px] rounded-full text-[12.5px] font-bold border cursor-pointer inline-flex items-center justify-center gap-2 ${
                  salon.estActif
                    ? 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
                    : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                }`}
              >
                <Power className="w-4 h-4" />
                <span>
                  {salon.estActif
                    ? 'Désactiver le salon'
                    : 'Réactiver le salon'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Désactivation / Réactivation */}
      {confirmToggleActive && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-2xl border border-[#E6ECF4] p-4 space-y-3 shadow-2xl">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-extrabold text-[#081A33]">
                  {salon.estActif
                    ? 'Désactiver temporairement le salon ?'
                    : 'Réactiver le salon ?'}
                </h3>
                <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                  {salon.estActif
                    ? 'Votre salon ne recevra plus de nouvelles réservations, mais toutes les réservations passées et son historique sont intégralement conservés (V3.0 §20.4).'
                    : 'Votre salon redeviendra visible dans le catalogue multi-salons et pourra de nouveau recevoir des réservations confirmées automatiquement.'}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfirmToggleActive(false)}
                className="h-[40px] rounded-full border border-[#DCE5F2] text-xs font-bold text-[#334155] cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleSalonActive();
                  setConfirmToggleActive(false);
                  showToast(
                    'info',
                    salon.estActif ? 'Salon désactivé' : 'Salon réactivé',
                    'Historique conservé et changement tracé dans le journal d’audit.'
                  );
                }}
                className={`h-[40px] rounded-full text-xs font-bold text-white cursor-pointer ${
                  salon.estActif ? 'bg-[#DC2626]' : 'bg-[#16A34A]'
                }`}
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}

      <OtpVerificationModal
        open={otpOpen}
        motif="DECLARATION_SALON"
        telephone={telephone}
        contextLabel={nom}
        onClose={() => setOtpOpen(false)}
        onVerified={() => {
          onPhoneVerified();
          setOtpOpen(false);
          showToast(
            'success',
            'Numéro vérifié',
            'Vous pouvez maintenant enregistrer et vérifier le dossier du salon.'
          );
        }}
      />

      <BarberBottomNav
        activeTab="compte"
        secondTab="salons"
        centerLabel="Salons"
        centerIcon="book"
        onHome={onNavigateHome}
        onSecond={onNavigateSalons}
        onCenter={onNavigateSalons}
        onCoiffeurs={onNavigateCoiffeurs}
        onAccount={onNavigateAccount}
      />
    </div>
  );
}
