import type {
  CategorieDocumentSalonPrisma,
  MethodePaiementPrisma,
  PrestationV3,
  SalonDocumentType,
  SalonDossierDocument,
  SalonV3,
  SalonValidationStatus,
  StatutDocumentSalonPrisma,
  StatutReservationPrisma,
  StatutVerificationPrisma,
} from '../types';
import type { ReservationItem, ReservationStatus } from '../screens/MesReservationsScreen';

/**
 * Registre centralisé des endpoints API (corrige la dispersion d'URL détectée
 * dans l'audit frontend Flutter : accueil_page.dart vs api_endpoints.dart).
 *
 * Les routes marquées [EXISTANT] correspondent aux modules NestJS 12 déjà
 * présents dans barberbook_backend/src/modules/.
 * Les routes marquées [À CRÉER] correspondent aux modèles Prisma déjà définis
 * ou à l'extension Admin Système V3.0.
 */
export const BACKEND_ENDPOINTS = {
  // Préfixe API global du backend NestJS 12
  apiPrefix: '/api/v1',
  // [EXISTANT] Module authentification
  authLogin: '/authentification/connexion',
  authRegister: '/authentification/inscription',
  authMe: '/authentification/profil',
  authLogout: '/authentification/deconnexion',
  // [EXISTANT] Modules utilisateurs & rôles
  utilisateurs: '/utilisateurs',
  roles: '/roles',
  // [EXISTANT] Modules métier principaux
  coiffeurs: '/coiffeurs',
  demandesRattachement: '/coiffeurs/demandes-rattachement',
  prestations: '/prestations',
  disponibilites: '/disponibilites',
  creneaux: '/disponibilites/creneaux',
  reservations: '/reservations',
  rattachements: '/rattachements',
  invitations: '/rattachements/invitations',
  otpDemander: '/otp/demander',
  otpVerifier: '/otp/verifier',
  taches: '/taches',
  // [CRÉÉS — Étapes 6, 8, 9, 10] Salons, dossiers privés, notifications, paiements
  salons: '/salons',
  monSalon: '/salons/mon-salon',
  declarerSalon: '/salons/declarer',
  dossiersVerification: '/dossiers-verification',
  notifications: '/notifications',
  notificationsToutLire: '/notifications/tout-lire',
  paiements: '/paiements',
  // [À CRÉER CÔTÉ NESTJS] Avis & favoris
  avis: '/avis',
  favoris: '/favoris',
  // [CRÉÉ — Étape 7] Extension V3.0 Admin Système (rôle ADMINISTRATEUR_SYSTEME)
  adminDashboard: '/admin/dashboard',
  adminSalons: '/admin/salons',
  adminDossiers: '/admin/dossiers',
  adminUsers: '/admin/utilisateurs',
  adminReservations: '/admin/reservations',
  adminAudit: '/admin/audit',
  adminStats: '/admin/statistiques',
  adminSettings: '/admin/parametres',
} as const;

export const METHODE_PAIEMENT_LABELS: Record<MethodePaiementPrisma, string> = {
  ESPECES: 'Espèces (sur place)',
  ORANGE_MONEY: 'Orange Money',
  MTN_MOBILE_MONEY: 'MTN Mobile Money',
};

/** Alignement exact avec ROLES_AUTORISES dans barberbook_backend/src/modules/roles/role.utils.ts */
export const BACKEND_ROLE_CODES = {
  CLIENT: 'CLIENT',
  COIFFEUR: 'COIFFEUR',
  PROPRIETAIRE_SALON: 'PROPRIETAIRE_SALON',
  ADMIN_SYSTEME: 'ADMINISTRATEUR_SYSTEME',
} as const;

export function getApiBaseUrl(): string {
  const raw = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';
  return raw.replace(/\/+$/, '');
}

export function buildApiUrl(endpoint: string): string {
  const base = getApiBaseUrl();
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return base ? `${base}${path}` : path;
}

/**
 * Conversion des 5 types exclusifs de justificatifs privés vers l'enum Prisma
 * `CategorieDocumentSalon` actuellement défini dans schema.prisma.
 */
export function mapSalonDocToPrisma(
  type: SalonDocumentType
): CategorieDocumentSalonPrisma {
  switch (type) {
    case 'CNI_ELECTEUR':
      return 'IDENTITE_RESPONSABLE';
    case 'FACTURE_ELECTRICITE':
      return 'FACTURE_ELECTRICITE';
    case 'PHOTO_FACADE':
    case 'PHOTO_ENSEIGNE':
    case 'PHOTOS_INTERIEUR':
    default:
      return 'PHOTO_SALON';
  }
}

export function mapDocStatusToPrisma(
  statut: SalonDossierDocument['statut']
): StatutDocumentSalonPrisma {
  switch (statut) {
    case 'VALIDE':
      return 'ACCEPTE';
    case 'A_CORRIGER':
      return 'REFUSE';
    case 'RECU':
    default:
      return 'TRANSMIS';
  }
}

export function mapDossierStatusToPrisma(
  statut: SalonValidationStatus
): StatutVerificationPrisma {
  switch (statut) {
    case 'APPROUVE':
      return 'VALIDE';
    case 'REJETE':
    case 'SUSPENDU':
      return 'REFUSE';
    case 'CORRECTIONS_DEMANDEES':
    case 'EN_ATTENTE':
    default:
      return 'A_VERIFIER';
  }
}

export function mapPrismaReservationStatusToUi(
  statut: StatutReservationPrisma
): ReservationStatus {
  switch (statut) {
    case 'CONFIRMEE':
      return 'CONFIRMEE';
    case 'EN_ATTENTE':
    case 'EN_COURS':
      return 'EN_COURS';
    case 'TERMINEE':
      return 'TERMINEE';
    case 'REFUSEE':
    case 'ANNULEE':
    case 'ABSENT':
    default:
      return 'ANNULEE';
  }
}

export function toPrismaSalonPayload(salon: SalonV3) {
  return {
    id: salon.id,
    nom: salon.nom,
    description: salon.description,
    adresse: salon.adresse,
    ville: salon.ville ?? salon.commune,
    quartier: salon.quartier,
    telephone: salon.telephone,
    email: salon.email ?? null,
    est_actif: salon.estActif,
    responsable_id: salon.responsableId,
  };
}

export function toPrismaPrestationPayload(prestation: PrestationV3) {
  return {
    id: prestation.id,
    salon_id: prestation.salonId,
    nom: prestation.nom,
    sous_titre: prestation.sousTitre ?? null,
    description: prestation.description,
    categorie: prestation.categorie ?? 'COUPE',
    prix: prestation.prixGnf,
    duree_minutes: prestation.dureeMinutes,
    est_actif: prestation.estActive,
  };
}

export function toPrismaReservationPayload(
  reservation: ReservationItem,
  clientId: string,
  coiffeurId: string,
  prestationId: string
) {
  return {
    client_id: clientId,
    coiffeur_id: coiffeurId,
    prestation_id: prestationId,
    date_reservation: reservation.dateIso,
    heure_debut: reservation.startTime,
    heure_fin: reservation.endTime,
    price_snapshot_gnf: reservation.priceGnf,
    commentaire: reservation.comment ?? null,
  };
}
