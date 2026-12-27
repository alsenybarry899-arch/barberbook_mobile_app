import type {
  CoiffeurV3,
  NotificationV3,
  PrestationV3,
  SalonV3,
  TacheCoiffeurV3,
} from '../types';
import salonKaloumImg from '../assets/images/barber_salon_header_chairs_1797332889671.jpg';
import salonKipeImg from '../assets/images/hero_barber_salon_lounge_1798193724952.jpg';
import salonMatamImg from '../assets/images/horaires_bg_conakry_1797855422273.jpg';
import mamadouImg from '../assets/images/coiffeur_mamadou_diallo_1797811347688.jpg';
import ibrahimaImg from '../assets/images/coiffeur_ibrahima_barry_1797811350011.jpg';
import amadouImg from '../assets/images/coiffeur_amadou_camara_1797811348830.jpg';
import ousmaneImg from '../assets/images/coiffeur_ousmane_bah_1797811348036.jpg';

export const BARBER_AVATARS: Record<string, string> = {
  'c-bb-1': mamadouImg,
  'c-bb-2': ibrahimaImg,
  'c-bb-3': amadouImg,
  'c-kp-1': ousmaneImg,
  'c-mt-1': ibrahimaImg,
};

export const OWNER_SALON_ID = 'afa16169-1f1a-4466-b39c-3a72034fb429';
export const OWNER_USER_ID = '0b974c4b-34d3-4479-ac43-c69fbdda972b';
export const OWNER_USER_PHONE = '+224 621 00 00 01';

export const INITIAL_SALONS_V3: SalonV3[] = [
  {
    id: OWNER_SALON_ID,
    nom: 'Salon BarberBook',
    commune: 'Kaloum',
    quartier: 'Boulbinet',
    adresse: 'Avenue de la République, immeuble B',
    telephone: '+224 621 00 00 01',
    horairesResume: 'Lun–Sam · 08:30 – 20:00',
    estActif: true,
    dossierComplet: true,
    responsableNom: 'Mamadou Diallo',
    responsableId: OWNER_USER_ID,
    couvertureImage: salonKaloumImg,
    description:
      'Salon de référence à Kaloum : dégradés de précision, soins barbe et accueil sur rendez-vous confirmé instantanément.',
  },
  {
    id: 'salon-kipe-002',
    nom: 'Prestige Cut Kipé',
    commune: 'Ratoma',
    quartier: 'Kipé',
    adresse: 'Carrefour Kipé Centre, rez-de-chaussée',
    telephone: '+224 622 14 55 80',
    horairesResume: 'Mar–Dim · 09:00 – 21:00',
    estActif: true,
    dossierComplet: true,
    responsableNom: 'Sékou Touré',
    responsableId: 'owner-kipe-002',
    couvertureImage: salonKipeImg,
    description:
      'Coupes modernes, contours rasoir et soins visage dans un cadre climatisé au cœur de Kipé.',
  },
  {
    id: 'salon-matam-003',
    nom: 'Conakry Fade Studio',
    commune: 'Matam',
    quartier: 'Bonfi',
    adresse: 'Route du Niger, près du marché Bonfi',
    telephone: '+224 628 90 12 34',
    horairesResume: 'Lun–Sam · 09:00 – 19:30',
    estActif: true,
    dossierComplet: true,
    responsableNom: 'Abdoulaye Sow',
    responsableId: 'owner-matam-003',
    couvertureImage: salonMatamImg,
    description:
      'Studio urbain spécialisé fade, twists et entretien barbe pour hommes et jeunes.',
  },
];

export const INITIAL_PRESTATIONS_V3: PrestationV3[] = [
  {
    id: 'p-bb-1',
    salonId: OWNER_SALON_ID,
    nom: 'Coupe classique',
    categorie: 'COUPE',
    description: 'Coupe ciseaux/tondeuse avec finitions contour naturel.',
    prixGnf: 30000,
    dureeMinutes: 30,
    estActive: true,
  },
  {
    id: 'p-bb-2',
    salonId: OWNER_SALON_ID,
    nom: 'Dégradé (Fade)',
    categorie: 'COUPE',
    description: 'Fade bas, moyen ou haut avec ligne au rasoir.',
    prixGnf: 40000,
    dureeMinutes: 45,
    estActive: true,
  },
  {
    id: 'p-bb-3',
    salonId: OWNER_SALON_ID,
    nom: 'Taille de barbe',
    categorie: 'BARBE',
    description: 'Sculpture barbe, vapeur chaude et huile nourrissante.',
    prixGnf: 20000,
    dureeMinutes: 20,
    estActive: true,
  },
  {
    id: 'p-bb-4',
    salonId: OWNER_SALON_ID,
    nom: 'Coupe + Barbe complète',
    categorie: 'BARBE',
    description: 'Forfait complet dégradé précision + barbe soignée.',
    prixGnf: 50000,
    dureeMinutes: 60,
    estActive: true,
  },
  {
    id: 'p-kp-1',
    salonId: 'salon-kipe-002',
    nom: 'Signature Fade Kipé',
    categorie: 'COUPE',
    description: 'Dégradé peau haute précision avec lavage.',
    prixGnf: 55000,
    dureeMinutes: 45,
    estActive: true,
  },
  {
    id: 'p-kp-2',
    salonId: 'salon-kipe-002',
    nom: 'Soin visage & barbe',
    categorie: 'SOINS',
    description: 'Gommage doux, serviette chaude et traçage barbe.',
    prixGnf: 45000,
    dureeMinutes: 40,
    estActive: true,
  },
  {
    id: 'p-mt-1',
    salonId: 'salon-matam-003',
    nom: 'Dégradé urbain',
    categorie: 'COUPE',
    description: 'Style taper ou fade adapté à votre morphologie.',
    prixGnf: 35000,
    dureeMinutes: 40,
    estActive: true,
  },
  {
    id: 'p-mt-2',
    salonId: 'salon-matam-003',
    nom: 'Coupe junior',
    categorie: 'COUPE',
    description: 'Coupe nette et confortable pour enfants.',
    prixGnf: 20000,
    dureeMinutes: 25,
    estActive: true,
  },
];

export const INITIAL_TACHES_COIFFEUR: TacheCoiffeurV3[] = [
  {
    id: 'tache-1',
    salonId: OWNER_SALON_ID,
    coiffeurId: 'c-bb-2',
    createurId: OWNER_USER_ID,
    titre: 'Stériliser les tondeuses & lames',
    description: 'Préparation hygiène avant ouverture.',
    heureEcheance: '08:30',
    priorite: 'HAUTE',
    statut: 'TERMINEE',
  },
  {
    id: 'tache-2',
    salonId: OWNER_SALON_ID,
    coiffeurId: 'c-bb-2',
    createurId: OWNER_USER_ID,
    titre: 'Réassort serviettes chaudes',
    description: 'Vérifier le chauffe-serviettes poste 2.',
    heureEcheance: '11:00',
    priorite: 'NORMALE',
    statut: 'EN_COURS',
  },
  {
    id: 'tache-3',
    salonId: OWNER_SALON_ID,
    coiffeurId: 'c-bb-3',
    createurId: OWNER_USER_ID,
    titre: 'Inventaire huiles & lotions barbe',
    heureEcheance: '16:30',
    priorite: 'BASSE',
    statut: 'A_FAIRE',
  },
];

export const INITIAL_COIFFEURS_V3: CoiffeurV3[] = [
  {
    id: 'c-bb-1',
    utilisateurId: OWNER_USER_ID,
    salonId: OWNER_SALON_ID,
    prenom: 'Mamadou',
    nom: 'Diallo',
    telephone: '+224 621 00 00 01',
    specialite: 'Dégradé précision & barbe',
    estResponsable: true,
    estActif: true,
    accepteReservations: true,
    prestationsAutoriseesIds: ['p-bb-1', 'p-bb-2', 'p-bb-4'],
    prochainCreneau: '10:30',
  },
  {
    id: 'c-bb-2',
    utilisateurId: 'u-ibrahima',
    salonId: OWNER_SALON_ID,
    prenom: 'Ibrahima',
    nom: 'Barry',
    telephone: '+224 622 33 44 55',
    specialite: 'Fade & contour rasoir',
    estResponsable: false,
    estActif: true,
    accepteReservations: true,
    prestationsAutoriseesIds: ['p-bb-1', 'p-bb-2', 'p-bb-3', 'p-bb-4'],
    prochainCreneau: '11:00',
  },
  {
    id: 'c-bb-3',
    utilisateurId: 'u-amadou',
    salonId: OWNER_SALON_ID,
    prenom: 'Amadou',
    nom: 'Camara',
    telephone: '+224 623 55 66 77',
    specialite: 'Apprenti — Coupes classiques',
    estResponsable: false,
    estActif: true,
    accepteReservations: true,
    prestationsAutoriseesIds: ['p-bb-1', 'p-bb-3'],
    prochainCreneau: '09:30',
  },
  {
    id: 'c-kp-1',
    utilisateurId: 'owner-kipe-002',
    salonId: 'salon-kipe-002',
    prenom: 'Sékou',
    nom: 'Touré',
    telephone: '+224 622 14 55 80',
    specialite: 'Signature Fade & soins',
    estResponsable: true,
    estActif: true,
    accepteReservations: true,
    prestationsAutoriseesIds: ['p-kp-1', 'p-kp-2'],
    prochainCreneau: '12:00',
  },
  {
    id: 'c-mt-1',
    utilisateurId: 'owner-matam-003',
    salonId: 'salon-matam-003',
    prenom: 'Abdoulaye',
    nom: 'Sow',
    telephone: '+224 628 90 12 34',
    specialite: 'Taper & coupes junior',
    estResponsable: true,
    estActif: true,
    accepteReservations: true,
    prestationsAutoriseesIds: ['p-mt-1', 'p-mt-2'],
    prochainCreneau: '14:00',
  },
];

export const INITIAL_NOTIFICATIONS_V3: NotificationV3[] = [
  {
    id: 'n-1',
    dedupKey: 'conf-res-1',
    type: 'CONFIRMATION_RESERVATION',
    titre: 'Réservation confirmée automatiquement',
    message:
      'Votre Coupe classique (30 min · 30 000 GNF) avec Mamadou Diallo est confirmée demain à 09:00.',
    cibleProfil: 'CLIENT',
    salonNom: 'Salon BarberBook',
    dateLabel: 'Il y a 12 min',
    lu: false,
  },
  {
    id: 'n-2',
    dedupKey: 'new-res-pl1',
    type: 'NOUVELLE_RESERVATION',
    titre: 'Nouveau rendez-vous reçu',
    message:
      'Moussa Kouyaté a réservé un Dégradé (Fade) avec Ibrahima Barry pour demain à 14:30.',
    cibleProfil: 'PROPRIETAIRE_SALON',
    salonNom: 'Salon BarberBook',
    dateLabel: 'Il y a 25 min',
    lu: false,
  },
  {
    id: 'n-3',
    dedupKey: 'rat-dem-1',
    type: 'DEMANDE_RATTACHEMENT',
    titre: 'Nouvelle demande de rattachement',
    message:
      'Ousmane Bah souhaite rejoindre Salon BarberBook en qualité de coiffeur (double accord requis).',
    cibleProfil: 'PROPRIETAIRE_SALON',
    salonNom: 'Salon BarberBook',
    dateLabel: 'Il y a 2 h',
    lu: false,
  },
  {
    id: 'n-4',
    dedupKey: 'cancel-res-3',
    type: 'ANNULATION',
    titre: 'Rendez-vous annulé',
    message:
      'La réservation Barbe stylisée (11:30) a été annulée. Le créneau est de nouveau libre.',
    cibleProfil: 'COIFFEUR',
    salonNom: 'Salon BarberBook',
    dateLabel: 'Hier · 18:10',
    lu: true,
    auteur: 'Client',
    motif: 'Empêchement personnel (plus de 30 min avant le RDV)',
  },
];

export function formatGnf(amount: number): string {
  return `${amount.toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g, ' ')} GNF`;
}

/** Normalise un numéro de téléphone en chiffres uniquement pour comparer sans espaces/tirets/+ */
export function normalizePhoneDigits(phone?: string | null): string {
  if (!phone) return '';
  return phone.replace(/\D/g, '');
}

/** Vérifie si deux numéros correspondent (égalité complète ou même numéro national sur les derniers chiffres) */
export function isSamePhoneNumber(a?: string | null, b?: string | null): boolean {
  const da = normalizePhoneDigits(a);
  const db = normalizePhoneDigits(b);
  if (!da || !db) return false;
  if (da === db) return true;
  if (da.length >= 8 && db.length >= 8) {
    return da.slice(-9) === db.slice(-9) || da.slice(-8) === db.slice(-8);
  }
  return false;
}

/** Vrai si le coiffeur / apprenti / responsable correspond à l'utilisateur connecté (ID ou numéro de téléphone) */
export function isSelfBarber(
  coiffeur: Pick<CoiffeurV3, 'utilisateurId' | 'telephone'>,
  currentUserId?: string | null,
  currentUserPhone?: string | null
): boolean {
  if (currentUserId && coiffeur.utilisateurId === currentUserId) return true;
  if (
    currentUserPhone &&
    coiffeur.telephone &&
    isSamePhoneNumber(coiffeur.telephone, currentUserPhone)
  ) {
    return true;
  }
  return false;
}
