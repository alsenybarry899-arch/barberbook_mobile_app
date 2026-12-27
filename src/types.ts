/**
 * 3 profils standards (CLIENT, COIFFEUR, PROPRIETAIRE_SALON) +
 * 4e profil système (ADMIN_SYSTEME — extension V3.0).
 * ADMIN_SYSTEME ne peut jamais être créé depuis l'interface graphique :
 * il est provisionné et géré exclusivement par le système.
 */
export type UserRoleCode =
  | 'CLIENT'
  | 'COIFFEUR'
  | 'PROPRIETAIRE_SALON'
  | 'ADMIN_SYSTEME';

export type ActiveProfileMode =
  | 'CLIENT'
  | 'PROPRIETAIRE_SALON'
  | 'COIFFEUR'
  | 'ADMIN_SYSTEME';

export interface RegistrationPayload {
  lastName: string;
  firstName: string;
  countryCode: string;
  phone: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
}

export type SalonValidationStatus =
  | 'EN_ATTENTE'
  | 'APPROUVE'
  | 'CORRECTIONS_DEMANDEES'
  | 'REJETE'
  | 'SUSPENDU';

export interface SalonV3 {
  id: string;
  nom: string;
  commune: string;
  quartier: string;
  adresse: string;
  telephone: string;
  horairesResume: string;
  estActif: boolean;
  dossierComplet: boolean;
  statutValidation?: SalonValidationStatus;
  motifDecision?: string;
  responsableNom: string;
  responsableId: string;
  couvertureImage: string;
  ville?: string;
  email?: string;
  description: string;
}

export interface CoiffeurV3 {
  id: string;
  utilisateurId: string;
  salonId: string;
  prenom: string;
  nom: string;
  telephone: string;
  specialite: string;
  estResponsable: boolean;
  estActif: boolean;
  accepteReservations: boolean;
  prestationsAutoriseesIds: string[];
  prochainCreneau: string;
}

export type CategoriePrestationPrisma = 'COUPE' | 'BARBE' | 'SOINS';

export interface PrestationV3 {
  id: string;
  salonId: string;
  nom: string;
  sousTitre?: string;
  categorie?: CategoriePrestationPrisma;
  description: string;
  prixGnf: number;
  dureeMinutes: number;
  estActive: boolean;
}

export type NotificationType =
  | 'CONFIRMATION_RESERVATION'
  | 'NOUVELLE_RESERVATION'
  | 'ANNULATION'
  | 'DEMANDE_RATTACHEMENT'
  | 'REPONSE_RATTACHEMENT'
  | 'DECLARATION_SALON'
  | 'DECISION_DOSSIER_SALON'
  | 'ALERTE_SECURITE'
  | 'STATUT_COMPTE';

export interface NotificationV3 {
  id: string;
  dedupKey: string;
  type: NotificationType;
  titre: string;
  message: string;
  cibleProfil: ActiveProfileMode;
  salonNom?: string;
  dateLabel: string;
  lu: boolean;
  auteur?: string;
  motif?: string;
}

export interface DemandeRattachementV3 {
  id: string;
  demandeurNom: string;
  demandeurTel: string;
  salonId: string;
  salonNom: string;
  specialite: string;
  message: string;
  dateLabel: string;
  statut: 'EN_ATTENTE' | 'ACCEPTEE' | 'REFUSEE';
  estUtilisateurCourant?: boolean;
}

/** Types exclusifs de justificatifs privés autorisés dans un dossier de salon */
export type SalonDocumentType =
  | 'CNI_ELECTEUR'
  | 'FACTURE_ELECTRICITE'
  | 'PHOTO_FACADE'
  | 'PHOTO_ENSEIGNE'
  | 'PHOTOS_INTERIEUR';

/** Catégories exactes du modèle Prisma DocumentJustificatifSalon */
export type CategorieDocumentSalonPrisma =
  | 'IDENTITE_RESPONSABLE'
  | 'FACTURE_ELECTRICITE'
  | 'PHOTO_SALON';

export type StatutDocumentSalonPrisma =
  | 'TRANSMIS'
  | 'ACCEPTE'
  | 'REFUSE'
  | 'REMPLACE';

export type StatutVerificationPrisma =
  | 'NON_SOUMIS'
  | 'A_VERIFIER'
  | 'VALIDE'
  | 'REFUSE';

/** Énumérations cibles après application du patch V3.0 Admin dans schema.prisma */
export type StatutVerificationV3Target =
  | StatutVerificationPrisma
  | 'CORRECTIONS_DEMANDEES';

export type CategorieDocumentSalonV3Target =
  | 'IDENTITE_RESPONSABLE'
  | 'FACTURE_ELECTRICITE'
  | 'PHOTO_FACADE'
  | 'PHOTO_ENSEIGNE'
  | 'PHOTOS_INTERIEUR';

export type TypeNotificationPrisma =
  | 'NOUVELLE_RESERVATION'
  | 'RESERVATION_CONFIRMEE'
  | 'RESERVATION_ANNULEE'
  | 'RAPPEL_RENDEZ_VOUS'
  | 'PAIEMENT_CONFIRME'
  | 'PAIEMENT_ENREGISTRE_PAR_COIFFEUR'
  | 'NOUVEL_AVIS'
  | 'MODIFICATION_RESERVATION'
  | 'INVITATION_COIFFEUR_RECUE'
  | 'INVITATION_COIFFEUR_ACCEPTEE'
  | 'INVITATION_COIFFEUR_REFUSEE'
  | 'DEMANDE_RATTACHEMENT_RECUE'
  | 'DEMANDE_RATTACHEMENT_ACCEPTEE'
  | 'DEMANDE_RATTACHEMENT_REFUSEE'
  | 'INFORMATION_GENERALE'
  // Extension V3.0 Admin Système
  | 'DECLARATION_SALON'
  | 'DECISION_DOSSIER_SALON'
  | 'ALERTE_SECURITE'
  | 'STATUT_COMPTE';

export interface SalonDossierDocument {
  id: string;
  type: SalonDocumentType;
  categoriePrisma?: CategorieDocumentSalonPrisma;
  statutPrisma?: StatutDocumentSalonPrisma;
  label: string;
  fileName: string;
  previewUrl?: string;
  uploadedAt: string;
  estPrive: true;
  statut: 'RECU' | 'VALIDE' | 'A_CORRIGER';
}

export interface SalonDossierV3 {
  id: string;
  salonId: string;
  salonNom: string;
  commune: string;
  quartier: string;
  adresse: string;
  telephone: string;
  responsableId: string;
  responsableNom: string;
  responsableTel: string;
  soumisLe: string;
  statut: SalonValidationStatus;
  motifDecision?: string;
  photosInterieurCount: number;
  documents: SalonDossierDocument[];
}

export type PlatformUserStatus = 'ACTIF' | 'SUSPENDU' | 'DESACTIVE';

export interface PlatformUserV3 {
  id: string;
  nom: string;
  prenom: string;
  telephone: string;
  email: string;
  role: ActiveProfileMode;
  statut: PlatformUserStatus;
  creeLe: string;
  salonNom?: string;
  motifSuspension?: string;
  estSysteme?: boolean;
}

export type AuditSeverity = 'INFO' | 'ATTENTION' | 'CRITIQUE';

export interface AuditLogEntryV3 {
  id: string;
  action: string;
  cible: string;
  auteur: string;
  roleAuteur: ActiveProfileMode;
  dateLabel: string;
  gravite: AuditSeverity;
  details: string;
}

export interface PlatformSettingsV3 {
  validationHumaineObligatoire: boolean;
  otpObligatoire: boolean;
  accesPriveDocuments: boolean;
  notificationsAlertesAdmin: boolean;
  delaiExamenHeures: number;
  maxPhotosInterieur: number;
  maintenanceMode: boolean;
  messageAlertePlateforme: string;
}

/* ============================================================
 * CONTRATS PRISMA 7 / NESTJS 12 ALIGNÉS SUR L'AUDIT BACKEND
 * ============================================================ */

export type StatutReservationPrisma =
  | 'EN_ATTENTE'
  | 'CONFIRMEE'
  | 'REFUSEE'
  | 'EN_COURS'
  | 'TERMINEE'
  | 'ANNULEE'
  | 'ABSENT';

export type ModePaiementPrisma = 'SUR_PLACE';

export type MethodePaiementPrisma =
  | 'ESPECES'
  | 'ORANGE_MONEY'
  | 'MTN_MOBILE_MONEY';

export type StatutPaiementPrisma =
  | 'EN_ATTENTE'
  | 'REUSSI'
  | 'ECHOUE'
  | 'REMBOURSE';

export type MotifVerificationOTPPrisma =
  | 'RESERVATION'
  | 'DEMANDE_RATTACHEMENT'
  | 'ACCEPTATION_INVITATION'
  | 'DECLARATION_SALON';

export type StatutInvitationCoiffeurPrisma =
  | 'EN_ATTENTE'
  | 'ACCEPTEE'
  | 'REFUSEE'
  | 'EXPIREE'
  | 'ANNULEE'
  | 'CONFIRMEE';

export type StatutDemandeRattachementPrisma =
  | 'EN_ATTENTE'
  | 'ACCEPTEE'
  | 'REFUSEE'
  | 'ANNULEE'
  | 'EXPIREE';

export type StatutTachePrisma = 'A_FAIRE' | 'EN_COURS' | 'TERMINEE';
export type PrioriteTachePrisma = 'HAUTE' | 'NORMALE' | 'BASSE';

export interface TacheCoiffeurV3 {
  id: string;
  salonId: string;
  coiffeurId: string;
  createurId: string;
  titre: string;
  description?: string;
  heureEcheance: string;
  priorite: PrioriteTachePrisma;
  statut: StatutTachePrisma;
}

export interface PaiementV3 {
  id: string;
  reservationId: string;
  enregistreParId: string;
  montantGnf: number;
  mode: ModePaiementPrisma;
  methode: MethodePaiementPrisma;
  statut: StatutPaiementPrisma;
  reference?: string;
  datePaiement: string;
}

