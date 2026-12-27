import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Info,
  Mail,
  Map as MapIcon,
  MapPin,
  Paperclip,
  Phone,
  Plus,
  Users,
  X,
  Zap,
} from 'lucide-react';
import type { SalonDossierV3, SalonV3 } from '../types';
import { useBarberToast } from '../components/BarberToast';
import { BarberBottomNav } from '../components/BarberBottomNav';
import { BarberBookEmblem, MockupPageHeader, MockupPageHero } from '../components/BarberGoldWave';
import { OtpVerificationModal } from '../components/OtpVerificationModal';
import heroSalonImg from '../assets/images/hero_barber_salon_lounge_1798193724952.jpg';
import salonChairsImg from '../assets/images/barber_salon_header_chairs_1797332889671.jpg';

type WizardView =
  | 'list'
  | 'step1'
  | 'step2'
  | 'step3'
  | 'step4'
  | 'success'
  | 'tracking';

interface SalonRequestItem {
  id: string;
  nom: string;
  commune: string;
  quartier: string;
  adresse: string;
  coordinatesLabel: string;
  telephone: string;
  email: string;
  description: string;
  photoPreview: string;
  docsCount: number;
  status: 'EN_ATTENTE' | 'ACTIF';
  submittedAt: string;
  coiffeursEstimes: number;
}

interface DeclarerSalonScreenProps {
  currentUserId: string;
  defaultResponsableNom?: string;
  defaultResponsableTel?: string;
  phoneVerified: boolean;
  onPhoneVerified: () => void;
  onSalonCreated: (newSalon: SalonV3, dossier: SalonDossierV3) => void;
  onBack: () => void;
  onNavigateHome: () => void;
  onNavigateSalons: () => void;
  onNavigateCoiffeurs: () => void;
  onNavigateAccount: () => void;
}

const GOLD_BTN_STYLE = {
  background: 'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
};

const CONAKRY_LOCATIONS = [
  { commune: 'Kaloum', quartier: 'Boulbinet', coords: '9.5092° N, 13.7122° O' },
  { commune: 'Dixinn', quartier: 'Camayenne', coords: '9.5370° N, 13.6819° O' },
  { commune: 'Matam', quartier: 'Madina', coords: '9.5469° N, 13.6612° O' },
  { commune: 'Ratoma', quartier: 'Kipé', coords: '9.6054° N, 13.6497° O' },
  { commune: 'Ratoma', quartier: 'Lambanyi', coords: '9.6228° N, 13.6352° O' },
  { commune: 'Matoto', quartier: 'Sangoyah', coords: '9.5892° N, 13.5976° O' },
];

const CONFETTI_DOTS = [
  { x: '16%', y: '18%', color: '#F4C038', size: 'w-2 h-2', rot: 'rotate-12' },
  { x: '26%', y: '34%', color: '#081A33', size: 'w-2.5 h-1.5', rot: '-rotate-45' },
  { x: '32%', y: '12%', color: '#22C55E', size: 'w-2 h-2', rot: 'rotate-45' },
  { x: '68%', y: '14%', color: '#F4C038', size: 'w-2.5 h-1.5', rot: 'rotate-12' },
  { x: '76%', y: '28%', color: '#EF4444', size: 'w-2 h-2', rot: '-rotate-12' },
  { x: '84%', y: '20%', color: '#22C55E', size: 'w-2.5 h-1.5', rot: 'rotate-45' },
  { x: '21%', y: '48%', color: '#EF4444', size: 'w-2 h-2', rot: 'rotate-12' },
  { x: '79%', y: '46%', color: '#F4C038', size: 'w-2 h-2', rot: '-rotate-45' },
];

function formatNowFrench(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} à ${hh}:${min}`;
}

export const DeclarerSalonScreen: React.FC<DeclarerSalonScreenProps> = ({
  currentUserId,
  defaultResponsableNom = 'Mamadou Diallo',
  defaultResponsableTel = '+224 621 00 00 01',
  phoneVerified,
  onPhoneVerified,
  onSalonCreated,
  onBack,
  onNavigateHome,
  onNavigateSalons,
  onNavigateCoiffeurs,
  onNavigateAccount,
}) => {
  const { showToast } = useBarberToast();

  const [view, setView] = useState<WizardView>('step1');
  const [requests, setRequests] = useState<SalonRequestItem[]>([
    {
      id: 'req-demo-1',
      nom: 'Urban Cut',
      commune: 'Matoto',
      quartier: 'Sangoyah',
      adresse: 'Matoto, Conakry',
      coordinatesLabel: '9.5892° N, 13.5976° O',
      telephone: '+224 655 55 55 55',
      email: 'contact@urbancut.gn',
      description: 'Salon moderne spécialisé en dégradé américain et barbe.',
      photoPreview: salonChairsImg,
      docsCount: 3,
      status: 'ACTIF',
      submittedAt: '12/05/2025 à 10:15',
      coiffeursEstimes: 2,
    },
  ]);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);

  // Étape 1 : Informations générales
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoName, setPhotoName] = useState<string>('');
  const [nom, setNom] = useState('');
  const [adresse, setAdresse] = useState('');
  const [commune, setCommune] = useState('Kaloum');
  const [quartier, setQuartier] = useState('Boulbinet');
  const [coordinatesLabel, setCoordinatesLabel] = useState('');
  const [mapModalOpen, setMapModalOpen] = useState(false);

  // Étape 2 : Informations de contact
  const [telephone, setTelephone] = useState(defaultResponsableTel);
  const [email, setEmail] = useState('');
  const [description, setDescription] = useState('');

  // Étape 3 : Justificatifs privés requis (EXCLUSIVEMENT les 5 pièces du dossier)
  const [idDocFile, setIdDocFile] = useState<string>('');
  const [factureDocFile, setFactureDocFile] = useState<string>('');
  const [facadeDocFile, setFacadeDocFile] = useState<string>('');
  const [enseigneDocFile, setEnseigneDocFile] = useState<string>('');
  const [salonPhotosFile, setSalonPhotosFile] = useState<string>('');
  const [salonPhotosCount, setSalonPhotosCount] = useState<number>(0);

  // Erreurs & OTP
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [otpOpen, setOtpOpen] = useState(false);

  // File input refs
  const mainPhotoRef = useRef<HTMLInputElement | null>(null);
  const idDocRef = useRef<HTMLInputElement | null>(null);
  const factureRef = useRef<HTMLInputElement | null>(null);
  const facadeRef = useRef<HTMLInputElement | null>(null);
  const enseigneRef = useRef<HTMLInputElement | null>(null);
  const photosRef = useRef<HTMLInputElement | null>(null);

  const attachedDocsCount = useMemo(
    () =>
      [idDocFile, factureDocFile, facadeDocFile, enseigneDocFile, salonPhotosFile].filter(
        Boolean
      ).length,
    [idDocFile, factureDocFile, facadeDocFile, enseigneDocFile, salonPhotosFile]
  );

  const trackedRequest = useMemo(() => {
    if (selectedRequestId) {
      return requests.find((r) => r.id === selectedRequestId) ?? requests[0];
    }
    return requests[0];
  }, [requests, selectedRequestId]);

  const handleMainPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('error', 'Fichier trop volumineux', 'Maximum autorisé : 5 Mo.');
      return;
    }
    const url = URL.createObjectURL(file);
    setPhotoPreview(url);
    setPhotoName(file.name);
    showToast('success', 'Photo ajoutée', file.name);
  };

  const handleDocPick = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (name: string) => void,
    label: string
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('error', 'Fichier trop volumineux', 'Maximum autorisé : 5 Mo.');
      return;
    }
    setter(file.name);
    setErrors((prev) => ({ ...prev, docs: '' }));
    showToast('success', `${label} joint`, file.name);
  };

  const validateStep1 = () => {
    const next: Record<string, string> = {};
    if (nom.trim().length < 2) next.nom = 'Veuillez saisir le nom du salon.';
    if (adresse.trim().length < 4) next.adresse = 'Veuillez saisir l’adresse complète.';
    if (!coordinatesLabel) next.location = 'Sélectionnez une localisation sur la carte.';
    setErrors(next);
    if (Object.keys(next).length > 0) {
      showToast('warning', 'Champs requis', 'Complétez les informations générales.');
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    const next: Record<string, string> = {};
    if (telephone.replace(/\D/g, '').length < 8)
      next.telephone = 'Numéro de téléphone valide requis.';
    if (email.trim() && !email.includes('@'))
      next.email = 'Adresse e-mail invalide.';
    setErrors(next);
    if (Object.keys(next).length > 0) {
      showToast('warning', 'Coordonnées invalides', 'Vérifiez votre téléphone et e-mail.');
      return false;
    }
    return true;
  };

  const validateStep3 = () => {
    if (attachedDocsCount < 5) {
      setErrors({
        docs: 'Veuillez joindre les 5 justificatifs privés obligatoires avant de continuer.',
      });
      showToast(
        'warning',
        'Documents incomplets',
        'CNI/électeur, facture d’électricité, photo de façade, photo d’enseigne et 2 à 3 photos intérieures.'
      );
      return false;
    }
    setErrors({});
    return true;
  };

  const finalizeDeclaration = () => {
    const nowLabel = formatNowFrench();
    const requestId = `req-${Date.now()}`;
    const imgUrl = photoPreview || heroSalonImg;

    const newReq: SalonRequestItem = {
      id: requestId,
      nom: nom.trim(),
      commune,
      quartier,
      adresse: adresse.trim(),
      coordinatesLabel,
      telephone: telephone.trim(),
      email: email.trim() || 'Non renseigné',
      description: description.trim() || 'Salon moderne et élégant.',
      photoPreview: imgUrl,
      docsCount: attachedDocsCount,
      status: 'EN_ATTENTE',
      submittedAt: nowLabel,
      coiffeursEstimes: 1,
    };

    const newSalonId = `salon-decl-${Date.now()}`;
    const newSalon: SalonV3 = {
      id: newSalonId,
      nom: newReq.nom,
      commune: newReq.commune,
      quartier: newReq.quartier,
      adresse: newReq.adresse,
      telephone: newReq.telephone,
      horairesResume: 'Lun–Sam · 09:00 – 20:00',
      estActif: false,
      dossierComplet: true,
      statutValidation: 'EN_ATTENTE',
      responsableNom: defaultResponsableNom,
      responsableId: currentUserId,
      couvertureImage: imgUrl,
      description: newReq.description,
    };

    const newDossier: SalonDossierV3 = {
      id: `dos-${Date.now()}`,
      salonId: newSalonId,
      salonNom: newReq.nom,
      commune: newReq.commune,
      quartier: newReq.quartier,
      adresse: newReq.adresse,
      telephone: newReq.telephone,
      responsableId: currentUserId,
      responsableNom: defaultResponsableNom,
      responsableTel: defaultResponsableTel,
      soumisLe: nowLabel,
      statut: 'EN_ATTENTE',
      photosInterieurCount: Math.max(2, Math.min(3, salonPhotosCount || 2)),
      documents: [
        {
          id: `doc-cni-${Date.now()}`,
          type: 'CNI_ELECTEUR',
          label: 'CNI ou carte d’électeur',
          fileName: idDocFile,
          uploadedAt: nowLabel,
          estPrive: true,
          statut: 'RECU',
        },
        {
          id: `doc-edg-${Date.now()}`,
          type: 'FACTURE_ELECTRICITE',
          label: 'Facture d’électricité',
          fileName: factureDocFile,
          uploadedAt: nowLabel,
          estPrive: true,
          statut: 'RECU',
        },
        {
          id: `doc-fac-${Date.now()}`,
          type: 'PHOTO_FACADE',
          label: 'Photo de façade',
          fileName: facadeDocFile,
          previewUrl: imgUrl,
          uploadedAt: nowLabel,
          estPrive: true,
          statut: 'RECU',
        },
        {
          id: `doc-ens-${Date.now()}`,
          type: 'PHOTO_ENSEIGNE',
          label: 'Photo d’enseigne',
          fileName: enseigneDocFile,
          previewUrl: imgUrl,
          uploadedAt: nowLabel,
          estPrive: true,
          statut: 'RECU',
        },
        {
          id: `doc-int-${Date.now()}`,
          type: 'PHOTOS_INTERIEUR',
          label: '2 à 3 photos intérieures',
          fileName: salonPhotosFile,
          previewUrl: imgUrl,
          uploadedAt: nowLabel,
          estPrive: true,
          statut: 'RECU',
        },
      ],
    };

    setRequests((prev) => [newReq, ...prev]);
    setSelectedRequestId(requestId);
    onSalonCreated(newSalon, newDossier);
    setView('success');

    // Reset form for future declarations
    setNom('');
    setAdresse('');
    setCoordinatesLabel('');
    setEmail('');
    setDescription('');
    setPhotoPreview(null);
    setPhotoName('');
    setIdDocFile('');
    setFactureDocFile('');
    setFacadeDocFile('');
    setEnseigneDocFile('');
    setSalonPhotosFile('');
    setSalonPhotosCount(0);

    showToast(
      'success',
      'Dossier transmis à l’administration !',
      'Votre salon sera activé après vérification humaine des justificatifs.'
    );
  };

  const handleSubmit = () => {
    if (!phoneVerified) {
      setOtpOpen(true);
      return;
    }
    finalizeDeclaration();
  };

  const handleHeaderBack = () => {
    if (view === 'step1') {
      if (requests.length > 0) setView('list');
      else onBack();
      return;
    }
    if (view === 'step2') setView('step1');
    else if (view === 'step3') setView('step2');
    else if (view === 'step4') setView('step3');
    else if (view === 'tracking' || view === 'success') setView('list');
    else onBack();
  };

  const headerMeta: { title: string; subtitle: string } = (() => {
    switch (view) {
      case 'list':
        return {
          title: 'Mes demandes de salon',
          subtitle: 'Suivez vos dossiers et déclarez un nouveau salon',
        };
      case 'step1':
        return {
          title: 'Ajouter un salon – Étape 1/4',
          subtitle: 'Informations générales · Espace Client uniquement',
        };
      case 'step2':
        return {
          title: 'Ajouter un salon – Étape 2/4',
          subtitle: 'Informations de contact',
        };
      case 'step3':
        return {
          title: 'Ajouter un salon – Étape 3/4',
          subtitle: 'Documents requis pour validation',
        };
      case 'step4':
        return {
          title: 'Ajouter un salon – Étape 4/4',
          subtitle: 'Récapitulatif avant envoi',
        };
      case 'tracking':
        return {
          title: 'Suivi de ma demande',
          subtitle: trackedRequest?.nom || 'Dossier en cours de validation',
        };
      case 'success':
      default:
        return { title: '', subtitle: '' };
    }
  })();

  /* -------------------- ÉCRAN SUCCÈS (Demande envoyée !) -------------------- */
  if (view === 'success') {
    return (
      <div className="relative flex flex-col h-full bg-white text-[#081A33] overflow-hidden select-none">
        {/* Barre supérieure simple avec flèche retour */}
        <div className="relative z-20 px-4 pt-3.5 pb-1 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setView('list')}
            aria-label="Retour"
            className="w-9 h-9 rounded-full bg-[#F4F7FC] hover:bg-[#E6ECF4] border border-[#DCE5F2] flex items-center justify-center text-[#081A33] cursor-pointer"
          >
            <ArrowLeft className="w-4.5 h-4.5" strokeWidth={2.4} />
          </button>
        </div>

        <div className="relative flex-1 flex flex-col items-center justify-center px-6 text-center overflow-hidden">
          {CONFETTI_DOTS.map((d, i) => (
            <span
              key={i}
              aria-hidden="true"
              className={`absolute rounded-xs ${d.size} ${d.rot} opacity-90 pointer-events-none`}
              style={{ left: d.x, top: d.y, backgroundColor: d.color }}
            />
          ))}

          <div className="w-[92px] h-[92px] rounded-full bg-[#16A34A] flex items-center justify-center shadow-[0_14px_34px_rgba(22,163,74,0.3)] mb-6 relative z-10">
            <Check className="w-12 h-12 text-white" strokeWidth={3.4} />
          </div>

          <h1 className="text-[24px] font-extrabold text-[#081A33] leading-tight relative z-10">
            Demande envoyée !
          </h1>
          <p className="text-[13.5px] text-[#334155] mt-2.5 max-w-[300px] leading-relaxed relative z-10">
            Votre salon a été enregistré avec succès. Notre équipe va examiner
            votre dossier sous <strong>24 à 48h</strong>.
          </p>

          <div className="w-full max-w-[320px] space-y-2.5 mt-7 relative z-10">
            <button
              type="button"
              onClick={() => setView('tracking')}
              className="w-full h-[48px] rounded-full text-[14.5px] font-extrabold text-[#081A33] border border-[#FFF2BE] shadow-[0_8px_20px_rgba(244,190,56,0.35)] cursor-pointer"
              style={GOLD_BTN_STYLE}
            >
              Suivre ma demande
            </button>
            <button
              type="button"
              onClick={() => setView('list')}
              className="w-full h-[42px] rounded-full bg-[#F4F7FC] hover:bg-[#E6ECF4] border border-[#DCE5F2] text-[13px] font-bold text-[#081A33] cursor-pointer"
            >
              Retour à mes demandes
            </button>
          </div>
        </div>

        {/* Footer courbe bleu nuit + emblème BarberBook */}
        <div className="relative bg-[#051126] text-white pt-10 pb-8 px-4 flex flex-col items-center justify-center overflow-hidden shrink-0">
          <svg
            viewBox="0 0 430 40"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 w-full h-[32px]"
          >
            <path d="M0,0 L430,0 L430,12 C280,44 150,44 0,12 Z" fill="#FFFFFF" />
            <path
              d="M0,12 C150,44 280,44 430,12 L430,18 C280,50 150,50 0,18 Z"
              fill="#F4C038"
            />
          </svg>
          <div className="flex flex-col items-center gap-1 mt-2">
            <BarberBookEmblem className="h-[56px] w-auto object-contain" />
            <p className="text-[10.5px] text-[#DCE6F5]">
              Réservez. Coiffez. Profitez.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col h-full bg-white text-[#081A33] overflow-hidden select-none">
      {/* UNIQUE barre d'en-tête avec flèche retour intégrée */}
      <MockupPageHeader onBack={handleHeaderBack} />

      {/* Hidden real file inputs */}
      <input
        ref={mainPhotoRef}
        type="file"
        accept="image/png,image/jpeg"
        className="hidden"
        onChange={handleMainPhotoChange}
      />
      <input
        ref={idDocRef}
        type="file"
        accept="image/png,image/jpeg,application/pdf"
        className="hidden"
        onChange={(e) => handleDocPick(e, setIdDocFile, 'Pièce d’identité')}
      />
      <input
        ref={factureRef}
        type="file"
        accept="image/png,image/jpeg,application/pdf"
        className="hidden"
        onChange={(e) => handleDocPick(e, setFactureDocFile, 'Facture d’électricité')}
      />
      <input
        ref={facadeRef}
        type="file"
        accept="image/png,image/jpeg"
        className="hidden"
        onChange={(e) => handleDocPick(e, setFacadeDocFile, 'Photo de façade')}
      />
      <input
        ref={enseigneRef}
        type="file"
        accept="image/png,image/jpeg"
        className="hidden"
        onChange={(e) => handleDocPick(e, setEnseigneDocFile, 'Photo d’enseigne')}
      />
      <input
        ref={photosRef}
        type="file"
        accept="image/png,image/jpeg"
        multiple
        className="hidden"
        onChange={(e) => {
          const files = e.target.files;
          if (!files || files.length === 0) return;
          if (files.length < 2 || files.length > 3) {
            setSalonPhotosCount(files.length);
            setSalonPhotosFile(
              `${files.length} photo(s) sélectionnée(s) : ${files[0].name}`
            );
            setErrors((prev) => ({ ...prev, docs: '' }));
            showToast(
              'info',
              'Photos intérieures jointes',
              `${files.length} photo(s) ajoutée(s) (recommandé : 2 à 3).`
            );
            return;
          }
          setSalonPhotosCount(files.length);
          setSalonPhotosFile(`${files.length} photos intérieures (${files[0].name}…)`);
          setErrors((prev) => ({ ...prev, docs: '' }));
          showToast('success', 'Photos intérieures jointes', `${files.length} fichiers ajoutés.`);
        }}
      />

      {/* Contenu principal défilant */}
      <div className="flex-1 overflow-y-auto no-scrollbar bg-white">
        <MockupPageHero
          title={headerMeta.title}
          subtitle={headerMeta.subtitle}
        />
        <div className="max-w-xl mx-auto px-4 pt-3.5 pb-6 space-y-4">
          {/* Petite barre de progression pour les étapes 1..4 */}
          {['step1', 'step2', 'step3', 'step4'].includes(view) && (
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4].map((num) => {
                const currentNum = Number(view.replace('step', ''));
                const active = currentNum === num;
                const done = currentNum > num;
                return (
                  <div key={num} className="flex-1 flex flex-col gap-1">
                    <div
                      className={`h-1.5 rounded-full transition-colors ${
                        done
                          ? 'bg-[#16A34A]'
                          : active
                            ? 'bg-[#F4C038]'
                            : 'bg-[#E2E8F0]'
                      }`}
                    />
                    <span
                      className={`text-[10px] font-bold text-center ${
                        active
                          ? 'text-[#081A33]'
                          : done
                            ? 'text-[#15803D]'
                            : 'text-[#94A3B8]'
                      }`}
                    >
                      Étape {num}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* -------------------- VUE LISTE : Mes demandes -------------------- */}
          {view === 'list' && (
            <div className="space-y-3.5">
              <div className="rounded-xl bg-[#EEF4FC] border border-[#DCE5F2] p-3 flex items-start gap-2.5 text-[11.5px] text-[#1E3A5F]">
                <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                <p>
                  Seul un compte <strong>Client</strong> peut déclarer un salon.
                  Une fois validé par l&apos;équipe, vous basculerez vers
                  l&apos;espace <strong>Responsable</strong>.
                </p>
              </div>

              <div className="space-y-3">
                {requests.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedRequestId(item.id);
                      setView('tracking');
                    }}
                    className="w-full text-left bg-white rounded-2xl border border-[#E6ECF4] hover:border-[#F2B834] p-3 shadow-[0_4px_14px_rgba(8,26,51,0.05)] flex items-center gap-3 cursor-pointer transition-colors"
                  >
                    <img
                      src={item.photoPreview}
                      alt={item.nom}
                      className="w-[78px] h-[72px] rounded-xl object-cover shrink-0 border border-[#E6ECF4]"
                    />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-[14.5px] font-extrabold text-[#081A33] truncate">
                          {item.nom}
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                            item.status === 'ACTIF'
                              ? 'bg-[#DCFCE7] text-[#15803D]'
                              : 'bg-[#FEF3C7] text-[#B45309]'
                          }`}
                        >
                          {item.status === 'ACTIF' ? 'Actif' : 'En attente'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#475569] flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 text-[#081A33] shrink-0" />
                        <span>{item.adresse}</span>
                      </p>
                      <p className="text-[11px] text-[#475569] flex items-center gap-1 tabular-nums">
                        <Phone className="w-3 h-3 text-[#081A33] shrink-0" />
                        <span>{item.telephone}</span>
                      </p>
                      <div className="flex items-center justify-between text-[10.5px] text-[#64748B] pt-0.5">
                        <span className="inline-flex items-center gap-1">
                          {item.status === 'ACTIF' ? (
                            <>
                              <Users className="w-3 h-3" />
                              {item.coiffeursEstimes} coiffeur(s)
                            </>
                          ) : (
                            <>
                              <Clock className="w-3 h-3 text-[#D97706]" />
                              <span className="text-[#B45309] font-semibold">
                                En cours de validation
                              </span>
                            </>
                          )}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-4.5 h-4.5 text-[#081A33] shrink-0" />
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setView('step1')}
                className="w-full h-[48px] rounded-full text-[14.5px] font-extrabold text-[#081A33] border border-[#FFF2BE] shadow-[0_8px_20px_rgba(244,190,56,0.35)] inline-flex items-center justify-center gap-2 cursor-pointer"
                style={GOLD_BTN_STYLE}
              >
                <Plus className="w-4.5 h-4.5" strokeWidth={2.6} />
                <span>Ajouter un salon</span>
              </button>
            </div>
          )}

          {/* -------------------- ÉTAPE 1/4 : Informations générales -------------------- */}
          {view === 'step1' && (
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-1 h-5 rounded-full bg-[#F4C038]" />
                  <h2 className="text-[17px] font-extrabold text-[#081A33]">
                    Informations générales
                  </h2>
                </div>
                <p className="text-[12px] text-[#64748B] mt-0.5">
                  Renseignez les informations de votre salon
                </p>
              </div>

              {/* Zone upload photo principale */}
              <button
                type="button"
                onClick={() => mainPhotoRef.current?.click()}
                className="w-full rounded-2xl border-2 border-dashed border-[#CBD5E1] hover:border-[#F4C038] bg-[#F4F7FC] overflow-hidden cursor-pointer transition-colors"
              >
                {photoPreview ? (
                  <div className="relative h-36">
                    <img
                      src={photoPreview}
                      alt="Aperçu du salon"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-2 right-2 px-2.5 py-1 rounded-full bg-[#081A33]/90 text-[#F4C852] text-[10.5px] font-bold">
                      Changer · {photoName}
                    </span>
                  </div>
                ) : (
                  <div className="py-7 px-4 flex flex-col items-center justify-center gap-1.5">
                    <div className="w-11 h-11 rounded-full bg-white border border-[#DCE5F2] flex items-center justify-center text-[#081A33]">
                      <Camera className="w-5 h-5" />
                    </div>
                    <p className="text-[13.5px] font-extrabold text-[#081A33]">
                      Ajouter une photo du salon
                    </p>
                    <p className="text-[11px] text-[#64748B]">
                      JPG ou PNG · Max 5 Mo
                    </p>
                  </div>
                )}
              </button>

              {/* Champs Nom, Adresse, Localisation */}
              <div className="space-y-3">
                <div className="rounded-xl border border-[#DCE5F2] bg-white px-3.5 py-2.5 flex items-center gap-3 focus-within:border-[#F4C038]">
                  <Building2 className="w-5 h-5 text-[#081A33] shrink-0" />
                  <div className="flex-1 min-w-0">
                    <label className="block text-[11px] font-extrabold text-[#081A33]">
                      Nom du salon <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      value={nom}
                      onChange={(e) => {
                        setNom(e.target.value);
                        setErrors((p) => ({ ...p, nom: '' }));
                      }}
                      placeholder="Ex : Salon Prestige"
                      className="w-full text-[13px] text-[#081A33] placeholder:text-[#94A3B8] outline-none bg-transparent mt-0.5"
                    />
                  </div>
                </div>
                {errors.nom && (
                  <p className="text-[11px] font-semibold text-[#DC2626] -mt-2 px-1">
                    {errors.nom}
                  </p>
                )}

                <div className="rounded-xl border border-[#DCE5F2] bg-white px-3.5 py-2.5 flex items-center gap-3 focus-within:border-[#F4C038]">
                  <MapPin className="w-5 h-5 text-[#081A33] shrink-0" />
                  <div className="flex-1 min-w-0">
                    <label className="block text-[11px] font-extrabold text-[#081A33]">
                      Adresse complète <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      value={adresse}
                      onChange={(e) => {
                        setAdresse(e.target.value);
                        setErrors((p) => ({ ...p, adresse: '' }));
                      }}
                      placeholder="Ex : Kaloum, Conakry"
                      className="w-full text-[13px] text-[#081A33] placeholder:text-[#94A3B8] outline-none bg-transparent mt-0.5"
                    />
                  </div>
                </div>
                {errors.adresse && (
                  <p className="text-[11px] font-semibold text-[#DC2626] -mt-2 px-1">
                    {errors.adresse}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => setMapModalOpen(true)}
                  className="w-full rounded-xl border border-[#DCE5F2] hover:border-[#F4C038] bg-white px-3.5 py-2.5 flex items-center gap-3 text-left cursor-pointer transition-colors"
                >
                  <MapIcon className="w-5 h-5 text-[#081A33] shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="block text-[11px] font-extrabold text-[#081A33]">
                      Localisation sur la carte{' '}
                      <span className="text-[#DC2626]">*</span>
                    </span>
                    <span
                      className={`block text-[13px] mt-0.5 truncate ${
                        coordinatesLabel
                          ? 'text-[#081A33] font-semibold'
                          : 'text-[#94A3B8]'
                      }`}
                    >
                      {coordinatesLabel
                        ? `${quartier}, ${commune} · ${coordinatesLabel}`
                        : 'Sélectionner sur la carte'}
                    </span>
                  </div>
                  <ChevronRight className="w-4.5 h-4.5 text-[#081A33] shrink-0" />
                </button>
                {errors.location && (
                  <p className="text-[11px] font-semibold text-[#DC2626] -mt-2 px-1">
                    {errors.location}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleHeaderBack}
                  className="h-[46px] rounded-full border border-[#94A3B8] bg-white hover:bg-[#F8FAFC] text-[13.5px] font-extrabold text-[#081A33] cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (validateStep1()) setView('step2');
                  }}
                  className="h-[46px] rounded-full text-[13.5px] font-extrabold text-[#081A33] border border-[#FFF2BE] shadow-[0_6px_16px_rgba(244,190,56,0.34)] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  style={GOLD_BTN_STYLE}
                >
                  <span>Suivant</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2.6} />
                </button>
              </div>
            </div>
          )}

          {/* -------------------- ÉTAPE 2/4 : Informations de contact -------------------- */}
          {view === 'step2' && (
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-1 h-5 rounded-full bg-[#F4C038]" />
                  <h2 className="text-[17px] font-extrabold text-[#081A33]">
                    Informations de contact
                  </h2>
                </div>
                <p className="text-[12px] text-[#64748B] mt-0.5">
                  Indiquez vos coordonnées
                </p>
              </div>

              <div className="space-y-3">
                <div className="rounded-xl border border-[#DCE5F2] bg-white px-3.5 py-2.5 flex items-center gap-3 focus-within:border-[#F4C038]">
                  <Phone className="w-5 h-5 text-[#081A33] shrink-0" />
                  <div className="flex-1 min-w-0">
                    <label className="block text-[11px] font-extrabold text-[#081A33]">
                      Téléphone <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      value={telephone}
                      onChange={(e) => {
                        setTelephone(e.target.value);
                        setErrors((p) => ({ ...p, telephone: '' }));
                      }}
                      placeholder="+224 666 66 66 66"
                      className="w-full text-[13px] text-[#081A33] tabular-nums outline-none bg-transparent mt-0.5"
                    />
                  </div>
                </div>
                {errors.telephone && (
                  <p className="text-[11px] font-semibold text-[#DC2626] -mt-2 px-1">
                    {errors.telephone}
                  </p>
                )}

                <div className="rounded-xl border border-[#DCE5F2] bg-white px-3.5 py-2.5 flex items-center gap-3 focus-within:border-[#F4C038]">
                  <Mail className="w-5 h-5 text-[#081A33] shrink-0" />
                  <div className="flex-1 min-w-0">
                    <label className="block text-[11px] font-extrabold text-[#081A33]">
                      Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setErrors((p) => ({ ...p, email: '' }));
                      }}
                      placeholder="contact@salonprestige.com"
                      className="w-full text-[13px] text-[#081A33] placeholder:text-[#94A3B8] outline-none bg-transparent mt-0.5"
                    />
                  </div>
                </div>
                {errors.email && (
                  <p className="text-[11px] font-semibold text-[#DC2626] -mt-2 px-1">
                    {errors.email}
                  </p>
                )}

                <div className="pt-1">
                  <label className="block text-[14px] font-extrabold text-[#081A33] mb-1.5">
                    Description du salon
                  </label>
                  <div className="relative rounded-xl border border-[#DCE5F2] bg-white p-3 focus-within:border-[#F4C038]">
                    <textarea
                      rows={4}
                      maxLength={300}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Décrivez votre salon... (Services, ambiance, etc.)"
                      className="w-full text-[13px] text-[#081A33] placeholder:text-[#94A3B8] outline-none bg-transparent resize-none"
                    />
                    <span className="block text-right text-[10.5px] font-semibold text-[#64748B] tabular-nums">
                      {description.length}/300
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setView('step1')}
                  className="h-[46px] rounded-full border border-[#94A3B8] bg-white hover:bg-[#F8FAFC] text-[13.5px] font-extrabold text-[#081A33] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Retour</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (validateStep2()) setView('step3');
                  }}
                  className="h-[46px] rounded-full text-[13.5px] font-extrabold text-[#081A33] border border-[#FFF2BE] shadow-[0_6px_16px_rgba(244,190,56,0.34)] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  style={GOLD_BTN_STYLE}
                >
                  <span>Suivant</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2.6} />
                </button>
              </div>
            </div>
          )}

          {/* -------------------- ÉTAPE 3/4 : Documents requis -------------------- */}
          {view === 'step3' && (
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-1 h-5 rounded-full bg-[#F4C038]" />
                  <h2 className="text-[17px] font-extrabold text-[#081A33]">
                    Documents requis
                  </h2>
                </div>
                <p className="text-[12px] text-[#64748B] mt-0.5">
                  Justificatifs privés requis pour vérification administrateur ({attachedDocsCount}/5)
                </p>
              </div>

              <div className="space-y-3">
                {[
                  {
                    icon: FileText,
                    title: 'CNI ou carte d’électeur',
                    hint: 'Pièce d’identité du responsable · JPG, PNG ou PDF (privé)',
                    fileName: idDocFile,
                    onPick: () => idDocRef.current?.click(),
                  },
                  {
                    icon: Zap,
                    title: 'Facture d’électricité',
                    hint: 'Justificatif d’adresse EDG · PDF ou JPG (privé)',
                    fileName: factureDocFile,
                    onPick: () => factureRef.current?.click(),
                  },
                  {
                    icon: Building2,
                    title: 'Photo de façade',
                    hint: 'Vue extérieure complète du local · JPG ou PNG (privé)',
                    fileName: facadeDocFile,
                    onPick: () => facadeRef.current?.click(),
                  },
                  {
                    icon: CheckCircle2,
                    title: 'Photo d’enseigne',
                    hint: 'Enseigne visible de jour · JPG ou PNG (privé)',
                    fileName: enseigneDocFile,
                    onPick: () => enseigneRef.current?.click(),
                  },
                  {
                    icon: Camera,
                    title: '2 à 3 photos intérieures',
                    hint: 'Fauteuils, miroirs et espace de travail (privé)',
                    fileName: salonPhotosFile,
                    onPick: () => photosRef.current?.click(),
                  },
                ].map(({ icon: Icon, title, hint, fileName, onPick }) => (
                  <div
                    key={title}
                    className={`rounded-2xl border p-3.5 flex items-center gap-3 transition-colors ${
                      fileName
                        ? 'bg-[#F0FDF4] border-[#86EFAC]'
                        : 'bg-[#F4F7FC] border-[#DCE5F2]'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        fileName
                          ? 'bg-[#16A34A] text-white'
                          : 'bg-white text-[#081A33] border border-[#DCE5F2]'
                      }`}
                    >
                      {fileName ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <Icon className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-extrabold text-[#081A33] leading-snug">
                        {title} <span className="text-[#DC2626]">*</span>
                      </p>
                      <p
                        className={`text-[10.5px] truncate mt-0.5 ${
                          fileName ? 'text-[#15803D] font-bold' : 'text-[#64748B]'
                        }`}
                      >
                        {fileName ? fileName : hint}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onPick}
                      className="px-3.5 h-[36px] rounded-full bg-[#081A33] hover:bg-[#132E55] text-white text-[12px] font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
                    >
                      <Paperclip className="w-3.5 h-3.5" />
                      <span>{fileName ? 'Modifier' : 'Choisir'}</span>
                    </button>
                  </div>
                ))}
              </div>

              {errors.docs && (
                <p className="text-[11.5px] font-semibold text-[#DC2626] px-1">
                  {errors.docs}
                </p>
              )}

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setView('step2')}
                  className="h-[46px] rounded-full border border-[#94A3B8] bg-white hover:bg-[#F8FAFC] text-[13.5px] font-extrabold text-[#081A33] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Retour</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (validateStep3()) setView('step4');
                  }}
                  className="h-[46px] rounded-full text-[13.5px] font-extrabold text-[#081A33] border border-[#FFF2BE] shadow-[0_6px_16px_rgba(244,190,56,0.34)] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  style={GOLD_BTN_STYLE}
                >
                  <span>Suivant</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2.6} />
                </button>
              </div>
            </div>
          )}

          {/* -------------------- ÉTAPE 4/4 : Récapitulatif -------------------- */}
          {view === 'step4' && (
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-1 h-5 rounded-full bg-[#F4C038]" />
                  <h2 className="text-[17px] font-extrabold text-[#081A33]">
                    Récapitulatif
                  </h2>
                </div>
                <p className="text-[12px] text-[#64748B] mt-0.5">
                  Vérifiez vos informations avant de valider
                </p>
              </div>

              <div className="rounded-2xl border border-[#DCE5F2] bg-white p-4 shadow-[0_6px_18px_rgba(8,26,51,0.06)] space-y-3">
                <div className="flex items-start gap-3">
                  <img
                    src={photoPreview || heroSalonImg}
                    alt={nom}
                    className="w-[82px] h-[72px] rounded-xl object-cover shrink-0 border border-[#E6ECF4]"
                  />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[15.5px] font-extrabold text-[#081A33] truncate">
                        {nom || 'Votre salon'}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] text-[10px] font-extrabold shrink-0">
                        En attente
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#475569] flex items-center gap-1 truncate">
                      <MapPin className="w-3.5 h-3.5 text-[#081A33] shrink-0" />
                      <span>{adresse}</span>
                    </p>
                    <p className="text-[11.5px] text-[#475569] flex items-center gap-1 tabular-nums">
                      <Phone className="w-3.5 h-3.5 text-[#081A33] shrink-0" />
                      <span>{telephone}</span>
                    </p>
                    <p className="text-[11px] text-[#64748B] truncate">
                      {description || 'Salon moderne et élégant.'}
                    </p>
                  </div>
                </div>

                <div className="border-t border-[#EEF2F7] pt-3 space-y-2 text-[12px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#475569] inline-flex items-center gap-1.5 font-semibold">
                      <Mail className="w-3.5 h-3.5 text-[#081A33]" />
                      Contact :
                    </span>
                    <span className="font-bold text-[#081A33] truncate">
                      {email || 'Non renseigné'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#475569] inline-flex items-center gap-1.5 font-semibold">
                      <FileText className="w-3.5 h-3.5 text-[#081A33]" />
                      Documents :
                    </span>
                    <span className="font-bold text-[#15803D]">
                      {attachedDocsCount} fichiers joints
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#475569] inline-flex items-center gap-1.5 font-semibold">
                      <Clock className="w-3.5 h-3.5 text-[#081A33]" />
                      Statut :
                    </span>
                    <span className="font-bold text-[#B45309]">
                      En attente de validation
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-[#EEF4FC] border border-[#DCE5F2] p-3 flex items-start gap-2.5 text-[11.5px] text-[#1E3A5F]">
                <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                <p>
                  Votre demande sera examinée par notre équipe sous{' '}
                  <strong>24 à 48h</strong>.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setView('step3')}
                  className="h-[46px] rounded-full border border-[#94A3B8] bg-white hover:bg-[#F8FAFC] text-[13.5px] font-extrabold text-[#081A33] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Retour</span>
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="h-[46px] rounded-full text-[13px] font-extrabold text-[#081A33] border border-[#FFF2BE] shadow-[0_6px_16px_rgba(244,190,56,0.34)] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  style={GOLD_BTN_STYLE}
                >
                  <span>Valider ma demande</span>
                  <Check className="w-4 h-4" strokeWidth={2.8} />
                </button>
              </div>
            </div>
          )}

          {/* -------------------- SUIVI DE MA DEMANDE (Timeline) -------------------- */}
          {view === 'tracking' && trackedRequest && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#DCE5F2] bg-white p-4 shadow-[0_4px_16px_rgba(8,26,51,0.05)] space-y-5">
                {[
                  {
                    title: 'Demande envoyée',
                    date: trackedRequest.submittedAt,
                    desc: 'Votre dossier a été transmis avec succès.',
                    done: true,
                    active: false,
                  },
                  {
                    title: 'En cours d’examen',
                    date:
                      trackedRequest.status === 'ACTIF'
                        ? trackedRequest.submittedAt
                        : 'En cours',
                    desc: 'Notre équipe analyse votre dossier.',
                    done: trackedRequest.status === 'ACTIF',
                    active: trackedRequest.status === 'EN_ATTENTE',
                  },
                  {
                    title: 'Validation finale',
                    date:
                      trackedRequest.status === 'ACTIF'
                        ? 'Validé'
                        : 'En attente',
                    desc:
                      trackedRequest.status === 'ACTIF'
                        ? 'Votre salon est actif sur BarberBook.'
                        : 'Votre salon sera activé après validation.',
                    done: trackedRequest.status === 'ACTIF',
                    active: false,
                  },
                ].map((stepItem, idx, arr) => (
                  <div key={stepItem.title} className="relative flex gap-3.5">
                    {idx < arr.length - 1 && (
                      <span
                        aria-hidden="true"
                        className={`absolute left-[15px] top-8 bottom-[-20px] w-[2px] ${
                          stepItem.done ? 'bg-[#16A34A]' : 'bg-[#CBD5E1]'
                        }`}
                      />
                    )}
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 relative z-10 ${
                        stepItem.done
                          ? 'bg-[#16A34A] text-white'
                          : stepItem.active
                            ? 'bg-[#FEF3C7] text-[#B45309] border border-[#F59E0B]'
                            : 'bg-[#E2E8F0] text-[#64748B]'
                      }`}
                    >
                      {stepItem.done ? (
                        <Check className="w-4 h-4" strokeWidth={3} />
                      ) : (
                        <Clock className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 pb-1">
                      <p className="text-[14px] font-extrabold text-[#081A33]">
                        {stepItem.title}
                      </p>
                      <p className="text-[11px] font-semibold text-[#64748B]">
                        {stepItem.date}
                      </p>
                      <p className="text-[12px] text-[#334155] mt-0.5">
                        {stepItem.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-[#EEF4FC] border border-[#DCE5F2] p-3 flex items-start gap-2.5 text-[11.5px] text-[#1E3A5F]">
                <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                <p>Vous serez notifié dès que votre salon sera approuvé.</p>
              </div>

              <button
                type="button"
                onClick={() => setView('list')}
                className="w-full h-[46px] rounded-full bg-[#081A33] hover:bg-[#132E55] text-[#F4C852] text-[13.5px] font-extrabold cursor-pointer"
              >
                Voir toutes mes demandes
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modal Sélection de localisation (Conakry) */}
      {mapModalOpen && (
        <div
          className="absolute inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-4"
          onClick={() => setMapModalOpen(false)}
        >
          <div
            className="w-full max-w-[400px] rounded-3xl bg-white p-5 shadow-2xl border border-[#E6ECF4] space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-extrabold text-[#081A33]">
                Choisir la localisation
              </h3>
              <button
                type="button"
                onClick={() => setMapModalOpen(false)}
                className="p-1 rounded-full hover:bg-[#F1F5F9] cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-4.5 h-4.5 text-[#081A33]" />
              </button>
            </div>
            <div className="space-y-2 max-h-[300px] overflow-y-auto no-scrollbar">
              {CONAKRY_LOCATIONS.map((loc) => {
                const selected = coordinatesLabel === loc.coords;
                return (
                  <button
                    key={loc.coords}
                    type="button"
                    onClick={() => {
                      setCommune(loc.commune);
                      setQuartier(loc.quartier);
                      setCoordinatesLabel(loc.coords);
                      if (!adresse.trim()) {
                        setAdresse(`${loc.quartier}, ${loc.commune}, Conakry`);
                      }
                      setErrors((p) => ({ ...p, location: '', adresse: '' }));
                      setMapModalOpen(false);
                    }}
                    className={`w-full text-left p-3 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      selected
                        ? 'bg-[#081A33] text-white border-[#F4C038]'
                        : 'bg-[#F4F7FC] text-[#081A33] border-[#DCE5F2] hover:border-[#F4C038]'
                    }`}
                  >
                    <div>
                      <p className="text-[13px] font-extrabold">
                        {loc.quartier}, {loc.commune}
                      </p>
                      <p
                        className={`text-[10.5px] tabular-nums ${
                          selected ? 'text-[#DCE6F5]' : 'text-[#64748B]'
                        }`}
                      >
                        Conakry · {loc.coords}
                      </p>
                    </div>
                    <MapPin
                      className={`w-4 h-4 shrink-0 ${
                        selected ? 'text-[#F4C852]' : 'text-[#081A33]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <BarberBottomNav
        activeTab="compte"
        secondTab="salons"
        centerLabel="Réserver"
        onHome={onNavigateHome}
        onSecond={onNavigateSalons}
        onCenter={onNavigateSalons}
        onCoiffeurs={onNavigateCoiffeurs}
        onAccount={onNavigateAccount}
      />

      <OtpVerificationModal
        open={otpOpen}
        onClose={() => setOtpOpen(false)}
        telephone={telephone}
        motif="DECLARATION_SALON"
        contextLabel={nom || 'Déclaration de salon'}
        onVerified={() => {
          setOtpOpen(false);
          onPhoneVerified();
          finalizeDeclaration();
        }}
      />
    </div>
  );
};
