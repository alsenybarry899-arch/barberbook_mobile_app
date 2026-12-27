import { useState } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  Briefcase,
  Calendar,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Crown,
  FileCheck2,
  HelpCircle,
  History,
  Home,
  Lock,
  LogOut,
  Monitor,
  Scissors,
  Settings,
  ShieldCheck,
  Smartphone,
  Star,
  Store,
  Tablet,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import drawerAvatarImg from './assets/images/coiffeur_mamadou_diallo_1797811347688.jpg';
import drawerLuxuryBgImg from './assets/images/drawer_luxury_bg_1798193211888.jpg';
import { AccueilScreen } from './screens/AccueilScreen';
import { ClientDashboardScreen } from './screens/ClientDashboardScreen';
import { ClientProfileScreen } from './screens/ClientProfileScreen';
import { CoiffeursScreen } from './screens/CoiffeursScreen';
import {
  ConfirmationScreen,
  type PendingBooking,
} from './screens/ConfirmationScreen';
import { DateHeureScreen } from './screens/DateHeureScreen';
import { HorairesScreen } from './screens/HorairesScreen';
import { LoginScreen } from './screens/LoginScreen';
import {
  MesReservationsScreen,
  type ReservationItem,
} from './screens/MesReservationsScreen';
import { PrestationsScreen } from './screens/PrestationsScreen';
import { PlanningCoiffeurScreen } from './screens/PlanningCoiffeurScreen';
import { RattachementsScreen } from './screens/RattachementsScreen';
import { RegisterScreen } from './screens/RegisterScreen';
import { SplashScreen } from './screens/SplashScreen';
import { SalonsScreen } from './screens/SalonsScreen';
import { GestionPrestationsScreen } from './screens/GestionPrestationsScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { DossierSalonScreen } from './screens/DossierSalonScreen';
import { DeclarerSalonScreen } from './screens/DeclarerSalonScreen';
import { BarberBookEmblem } from './components/BarberGoldWave';
import { ResponsableDashboardScreen } from './screens/responsable/ResponsableDashboardScreen';
import { ResponsableReservationsScreen } from './screens/responsable/ResponsableReservationsScreen';
import {
  ResponsableAddBarberScreen,
  ResponsableAddPrestationScreen,
  ResponsableAuthorizationsScreen,
} from './screens/responsable/ResponsableFormsScreens';
import {
  ResponsableAvailabilityScreen,
  ResponsableSettingsScreen,
  ResponsableStatsScreen,
} from './screens/responsable/ResponsableTeamStatsSettingsScreens';
import {
  CoiffeurDashboardScreen,
  CoiffeurPlanningScreen,
} from './screens/coiffeur/CoiffeurHomePlanningScreens';
import {
  CoiffeurAppointmentDetailScreen,
  CoiffeurAvailabilityScreen,
  CoiffeurProProfileScreen,
  CoiffeurUpdateStatusScreen,
} from './screens/coiffeur/CoiffeurDetailStatusProfileScreens';
import {
  AdminDashboardScreen,
  AdminDossiersScreen,
  AdminSalonsScreen,
} from './screens/admin/AdminCoreScreens';
import {
  AdminAuditScreen,
  AdminNotificationsScreen,
  AdminReservationsScreen,
  AdminSettingsScreen,
  AdminStatsScreen,
  AdminUsersScreen,
} from './screens/admin/AdminOpsScreens';
import {
  AccessDeniedView,
  LoadingStateView,
  NetworkErrorView,
} from './components/AppStateViews';
import type {
  ActiveProfileMode,
  AuditLogEntryV3,
  AuditSeverity,
  CoiffeurV3,
  DemandeRattachementV3,
  NotificationV3,
  PlatformSettingsV3,
  PlatformUserStatus,
  PlatformUserV3,
  PrestationV3,
  SalonDossierV3,
  SalonV3,
} from './types';
import {
  INITIAL_COIFFEURS_V3,
  INITIAL_NOTIFICATIONS_V3,
  INITIAL_PRESTATIONS_V3,
  INITIAL_SALONS_V3,
  OWNER_SALON_ID,
  OWNER_USER_ID,
  OWNER_USER_PHONE,
  isSamePhoneNumber,
  isSelfBarber,
  normalizePhoneDigits,
} from './data/mockV3Data';
import {
  INITIAL_ADMIN_DOSSIERS,
  INITIAL_ADMIN_NOTIFICATIONS,
  INITIAL_AUDIT_LOGS,
  INITIAL_PLATFORM_SETTINGS,
  INITIAL_PLATFORM_USERS,
  SYSTEM_ADMIN_ID,
  SYSTEM_ADMIN_NAME,
  SYSTEM_ADMIN_PHONE,
} from './data/mockAdminData';
import {
  BarberToastHost,
  BarberToastProvider,
  useBarberToast,
} from './components/BarberToast';
import { BarberNavProvider } from './components/BarberNavContext';

type ScreenId =
  | 'salons'
  | 'accueil'
  | 'splash'
  | 'register'
  | 'login'
  | 'dashboard'
  | 'profile'
  | 'prestations'
  | 'coiffeurs'
  | 'horaires'
  | 'dateHeure'
  | 'confirmation'
  | 'reservations'
  | 'planning'
  | 'rattachements'
  | 'gestionPrestations'
  | 'notifications'
  | 'dossierSalon'
  | 'declarerSalon'
  | 'respDashboard'
  | 'respReservations'
  | 'respAddBarber'
  | 'respAddPrestation'
  | 'respAuthorizations'
  | 'respAvailability'
  | 'respStats'
  | 'respSettings'
  | 'coifDashboard'
  | 'coifPlanning'
  | 'coifDetail'
  | 'coifStatus'
  | 'coifAvailability'
  | 'coifProfile'
  | 'adminDashboard'
  | 'adminSalons'
  | 'adminDossiers'
  | 'adminUsers'
  | 'adminReservations'
  | 'adminAudit'
  | 'adminNotifications'
  | 'adminStats'
  | 'adminSettings';
type ViewportMode = 'mobile' | 'tablet' | 'desktop';

function isoOffset(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const DEFAULT_PENDING_BOOKING: PendingBooking = {
  prestationId: 'degrade-fade',
  prestationName: 'Dégradé (Fade)',
  salonName: 'Salon BarberBook · Kaloum, Conakry',
  durationMinutes: 45,
  priceGnf: 40000,
  priceLabel: '40 000 GNF',
  barberId: 'c-bb-2',
  barberUserId: 'u-ibrahima',
  barberPhone: '+224 622 33 44 55',
  barberName: 'Ibrahima Barry',
  dateIso: isoOffset(1),
  startTime: '14:30',
  endTime: '15:15',
  phoneVerified: true,
};

const INITIAL_RESERVATIONS: ReservationItem[] = [
  {
    id: 'res-1',
    clientName: 'Amadou Diallo',
    prestationName: 'Coupe classique',
    durationMinutes: 30,
    barberName: 'Mamadou Diallo',
    salonName: 'Salon BarberBook · Kaloum, Conakry',
    dateIso: isoOffset(0),
    startTime: '09:00',
    endTime: '09:30',
    priceGnf: 30000,
    status: 'CONFIRMEE',
    comment: 'Contour naturel',
  },
  {
    id: 'res-4',
    clientName: 'Sékou Keita',
    prestationName: 'Dégradé (Fade)',
    durationMinutes: 45,
    barberName: 'Ibrahima Barry',
    salonName: 'Salon BarberBook · Kaloum, Conakry',
    dateIso: isoOffset(0),
    startTime: '10:00',
    endTime: '10:45',
    priceGnf: 40000,
    status: 'CONFIRMEE',
  },
  {
    id: 'res-5',
    clientName: 'Mamadou Barry',
    prestationName: 'Coupe + Barbe complète',
    durationMinutes: 30,
    barberName: 'Amadou Camara',
    salonName: 'Salon BarberBook · Kaloum, Conakry',
    dateIso: isoOffset(0),
    startTime: '11:00',
    endTime: '11:30',
    priceGnf: 50000,
    status: 'EN_COURS',
  },
  {
    id: 'res-6',
    clientName: 'Ibrahima Camara',
    prestationName: 'Coupe classique',
    durationMinutes: 30,
    barberName: 'Ibrahima Barry',
    salonName: 'Salon BarberBook · Kaloum, Conakry',
    dateIso: isoOffset(0),
    startTime: '14:00',
    endTime: '14:30',
    priceGnf: 30000,
    status: 'TERMINEE',
  },
  {
    id: 'res-2',
    clientName: 'Fodé Soumah',
    prestationName: 'Dégradé (Fade)',
    durationMinutes: 45,
    barberName: 'Ibrahima Barry',
    salonName: 'Salon BarberBook · Kaloum, Conakry',
    dateIso: isoOffset(-5),
    startTime: '15:00',
    endTime: '15:45',
    priceGnf: 40000,
    status: 'TERMINEE',
  },
  {
    id: 'res-3',
    clientName: 'Moussa Kouyaté',
    prestationName: 'Barbe stylisée',
    durationMinutes: 20,
    barberName: 'Amadou Camara',
    salonName: 'Salon BarberBook · Kaloum, Conakry',
    dateIso: isoOffset(-10),
    startTime: '11:30',
    endTime: '11:50',
    priceGnf: 25000,
    status: 'ANNULEE',
  },
];

function AppContent() {
  const [activeScreen, setActiveScreen] = useState<ScreenId>('accueil');
  const [activeProfile, setActiveProfile] = useState<ActiveProfileMode>('CLIENT');
  const [isClientAuthenticated, setIsClientAuthenticated] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string>(OWNER_USER_ID);
  const [currentUserPhone, setCurrentUserPhone] = useState<string>(OWNER_USER_PHONE);
  const [salonsHomeKey, setSalonsHomeKey] = useState(0);
  const [selectedSalonIdForNav, setSelectedSalonIdForNav] = useState<string | null>(
    null
  );
  const [showLogoutSuccess, setShowLogoutSuccess] = useState(false);
  const [previewState, setPreviewState] = useState<
    'none' | 'loading' | 'networkError' | 'accessDenied'
  >('none');
  const [viewportMode, setViewportMode] = useState<ViewportMode>('mobile');
  const [prestationsOrigin, setPrestationsOrigin] = useState<
    'accueil' | 'dashboard' | 'profile'
  >('accueil');
  const [pendingBooking, setPendingBooking] = useState<PendingBooking>(
    DEFAULT_PENDING_BOOKING
  );
  const [bookingAutoConfirmed, setBookingAutoConfirmed] = useState(false);
  const [bookingRefId, setBookingRefId] = useState('');
  const [bookingInitialStep, setBookingInitialStep] = useState<1 | 2 | 3>(1);
  const [reservations, setReservations] = useState<ReservationItem[]>(
    INITIAL_RESERVATIONS
  );
  const [salonsV3, setSalonsV3] = useState<SalonV3[]>(() => {
    const existingIds = new Set(INITIAL_SALONS_V3.map((s) => s.id));
    const seededPending: SalonV3[] = INITIAL_ADMIN_DOSSIERS.filter(
      (d) => !existingIds.has(d.salonId)
    ).map((d) => ({
      id: d.salonId,
      nom: d.salonNom,
      commune: d.commune,
      quartier: d.quartier,
      adresse: d.adresse,
      telephone: d.telephone,
      horairesResume: 'Lun – Sam · 08:30 – 20:30',
      estActif: d.statut === 'APPROUVE',
      dossierComplet: true,
      statutValidation: d.statut,
      motifDecision: d.motifDecision,
      responsableNom: d.responsableNom,
      responsableId: d.responsableId,
      couvertureImage:
        d.documents.find((doc) => doc.previewUrl)?.previewUrl ??
        INITIAL_SALONS_V3[0].couvertureImage,
      description: `Dossier soumis le ${d.soumisLe} — en attente de validation administrative.`,
    }));
    return [
      ...INITIAL_SALONS_V3.map((s) => ({
        ...s,
        statutValidation: s.statutValidation ?? ('APPROUVE' as const),
      })),
      ...seededPending,
    ];
  });
  const [phoneVerified, setPhoneVerified] = useState<boolean>(false);
  const [prestationsV3, setPrestationsV3] = useState<PrestationV3[]>(
    INITIAL_PRESTATIONS_V3
  );
  const [coiffeursV3, setCoiffeursV3] = useState<CoiffeurV3[]>(
    INITIAL_COIFFEURS_V3
  );
  const [notificationsV3, setNotificationsV3] = useState<NotificationV3[]>([
    ...INITIAL_NOTIFICATIONS_V3,
    ...INITIAL_ADMIN_NOTIFICATIONS,
  ]);
  const [adminDossiers, setAdminDossiers] = useState<SalonDossierV3[]>(
    INITIAL_ADMIN_DOSSIERS
  );
  const [selectedAdminDossierId, setSelectedAdminDossierId] = useState<
    string | null
  >(null);
  const [platformUsers, setPlatformUsers] = useState<PlatformUserV3[]>(
    INITIAL_PLATFORM_USERS
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntryV3[]>(
    INITIAL_AUDIT_LOGS
  );
  const [platformSettings, setPlatformSettings] = useState<PlatformSettingsV3>(
    INITIAL_PLATFORM_SETTINGS
  );
  const [showRespQuickAdd, setShowRespQuickAdd] = useState(false);
  const [showMenuDrawer, setShowMenuDrawer] = useState(false);
  const [selectedCoifResId, setSelectedCoifResId] = useState<string>('res-1');
  const [demandesRattachement, setDemandesRattachement] = useState<
    DemandeRattachementV3[]
  >([
    {
      id: 'dem-1',
      demandeurNom: 'Alhassane Barry',
      demandeurTel: '+224 610 10 10 10',
      salonId: OWNER_SALON_ID,
      salonNom: 'Salon BarberBook · Kaloum',
      specialite: 'Dégradé & barbe',
      message: 'Je travaille au salon du lundi au samedi.',
      dateLabel: "Aujourd'hui · 09:15",
      statut: 'EN_ATTENTE',
    },
    {
      id: 'dem-2',
      demandeurNom: 'Ousmane Bah',
      demandeurTel: '+224 624 88 21 03',
      salonId: OWNER_SALON_ID,
      salonNom: 'Salon BarberBook · Kaloum',
      specialite: 'Apprenti coiffeur',
      message: 'Disponible à temps plein.',
      dateLabel: 'Hier · 16:40',
      statut: 'ACCEPTEE',
    },
  ]);
  const { showToast } = useBarberToast();

  const adminUnreadAlertsCount = notificationsV3.filter(
    (n) => !n.lu && n.cibleProfil === 'ADMIN_SYSTEME'
  ).length;

  const unreadNotifCount = notificationsV3.filter((n) => {
    if (n.lu) return false;
    if (activeProfile === 'ADMIN_SYSTEME') {
      return n.cibleProfil === 'ADMIN_SYSTEME';
    }
    return (
      n.cibleProfil !== 'ADMIN_SYSTEME' &&
      (n.cibleProfil === activeProfile || activeProfile === 'PROPRIETAIRE_SALON')
    );
  }).length;

  const ownerSalon =
    salonsV3.find((s) => s.id === OWNER_SALON_ID) ?? salonsV3[0];

  const pushNotificationDedup = (notif: NotificationV3) => {
    setNotificationsV3((prev) =>
      prev.some((existing) => existing.dedupKey === notif.dedupKey)
        ? prev
        : [notif, ...prev]
    );
  };

  const appendAuditLog = (
    action: string,
    cible: string,
    gravite: AuditSeverity,
    details: string,
    auteur = 'Administrateur Système',
    roleAuteur: ActiveProfileMode = 'ADMIN_SYSTEME'
  ) => {
    setAuditLogs((prev) => [
      {
        id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        action,
        cible,
        auteur,
        roleAuteur,
        dateLabel: 'À l’instant',
        gravite,
        details,
      },
      ...prev,
    ]);
  };

  const handleAdminDossierDecision = (
    dossierId: string,
    decision: 'APPROUVE' | 'CORRECTIONS_DEMANDEES' | 'REJETE',
    motif?: string
  ) => {
    const target = adminDossiers.find((d) => d.id === dossierId);
    if (!target) return;

    setAdminDossiers((prev) =>
      prev.map((d) =>
        d.id === dossierId
          ? {
              ...d,
              statut: decision,
              motifDecision: motif ?? (decision === 'APPROUVE' ? undefined : d.motifDecision),
              documents: d.documents.map((doc) => ({
                ...doc,
                statut:
                  decision === 'APPROUVE'
                    ? 'VALIDE'
                    : decision === 'CORRECTIONS_DEMANDEES'
                      ? 'A_CORRIGER'
                      : 'RECU',
              })),
            }
          : d
      )
    );

    setSalonsV3((prev) => {
      const exists = prev.some((s) => s.id === target.salonId);
      if (exists) {
        return prev.map((s) =>
          s.id === target.salonId
            ? {
                ...s,
                estActif: decision === 'APPROUVE',
                statutValidation: decision,
                motifDecision: motif,
              }
            : s
        );
      }
      return [
        {
          id: target.salonId,
          nom: target.salonNom,
          commune: target.commune,
          quartier: target.quartier,
          adresse: target.adresse,
          telephone: target.telephone,
          horairesResume: 'Lun – Sam · 08:30 – 20:30',
          estActif: decision === 'APPROUVE',
          dossierComplet: true,
          statutValidation: decision,
          motifDecision: motif,
          responsableNom: target.responsableNom,
          responsableId: target.responsableId,
          couvertureImage:
            target.documents.find((doc) => doc.previewUrl)?.previewUrl ??
            INITIAL_SALONS_V3[0].couvertureImage,
          description: `Salon déclaré par ${target.responsableNom}.`,
        },
        ...prev,
      ];
    });

    const decisionLabel =
      decision === 'APPROUVE'
        ? 'Dossier salon approuvé'
        : decision === 'CORRECTIONS_DEMANDEES'
          ? 'Corrections demandées sur votre dossier'
          : 'Dossier salon rejeté';

    const decisionMsg =
      decision === 'APPROUVE'
        ? `Félicitations ! ${target.salonNom} est désormais actif et visible par tous les clients.`
        : decision === 'CORRECTIONS_DEMANDEES'
          ? `Merci de corriger votre dossier ${target.salonNom}. Motif : ${motif ?? 'Pièces à compléter.'}`
          : `Votre dossier ${target.salonNom} n’a pas été retenu. Motif : ${motif ?? 'Justificatifs non conformes.'}`;

    pushNotificationDedup({
      id: `notif-dec-${dossierId}-${Date.now()}`,
      dedupKey: `dec-${dossierId}-${decision}-${Date.now()}`,
      type: 'DECISION_DOSSIER_SALON',
      titre: decisionLabel,
      message: decisionMsg,
      cibleProfil: 'CLIENT',
      salonNom: target.salonNom,
      dateLabel: 'À l’instant',
      lu: false,
      auteur: 'Administrateur Système',
      motif,
    });

    appendAuditLog(
      decision === 'APPROUVE'
        ? 'APPROBATION_SALON'
        : decision === 'CORRECTIONS_DEMANDEES'
          ? 'CORRECTIONS_DEMANDEES'
          : 'REJET_SALON',
      target.salonNom,
      decision === 'APPROUVE'
        ? 'INFO'
        : decision === 'CORRECTIONS_DEMANDEES'
          ? 'ATTENTION'
          : 'CRITIQUE',
      decision === 'APPROUVE'
        ? `Dossier approuvé après contrôle des justificatifs privés. Salon activé.`
        : `Motif transmis au responsable : ${motif ?? 'Non précisé'}.`
    );
  };

  const handleToggleSalonStatus = (
    salonId: string,
    nextActive: boolean,
    motif?: string
  ) => {
    const salon = salonsV3.find((s) => s.id === salonId);
    if (!salon) return;
    setSalonsV3((prev) =>
      prev.map((s) =>
        s.id === salonId
          ? {
              ...s,
              estActif: nextActive,
              statutValidation: nextActive ? 'APPROUVE' : 'SUSPENDU',
              motifDecision: motif,
            }
          : s
      )
    );
    appendAuditLog(
      nextActive ? 'ACTIVATION_SALON' : 'SUSPENSION_SALON',
      salon.nom,
      nextActive ? 'INFO' : 'ATTENTION',
      nextActive
        ? `Salon réactivé et visible publiquement.`
        : `Salon suspendu. ${motif ? `Motif : ${motif}` : ''}`
    );
  };

  const handleChangeUserStatus = (
    userId: string,
    status: PlatformUserStatus,
    motif?: string
  ) => {
    const target = platformUsers.find((u) => u.id === userId);
    if (!target || target.estSysteme) return;
    setPlatformUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,
              statut: status,
              motifSuspension: status === 'ACTIF' ? undefined : motif,
            }
          : u
      )
    );
    pushNotificationDedup({
      id: `notif-usr-${userId}-${Date.now()}`,
      dedupKey: `usr-${userId}-${status}-${Date.now()}`,
      type: 'STATUT_COMPTE',
      titre:
        status === 'ACTIF'
          ? 'Compte réactivé'
          : status === 'SUSPENDU'
            ? 'Compte temporairement suspendu'
            : 'Compte désactivé',
      message:
        status === 'ACTIF'
          ? `Votre compte BarberBook est de nouveau actif.`
          : `Motif : ${motif ?? 'Décision administrative.'}`,
      cibleProfil: 'CLIENT',
      dateLabel: 'À l’instant',
      lu: false,
      auteur: 'Administrateur Système',
      motif,
    });
    appendAuditLog(
      status === 'ACTIF'
        ? 'ACTIVATION_COMPTE'
        : status === 'SUSPENDU'
          ? 'SUSPENSION_COMPTE'
          : 'DESACTIVATION_COMPTE',
      `${target.prenom} ${target.nom} (${target.telephone})`,
      status === 'ACTIF' ? 'INFO' : status === 'SUSPENDU' ? 'ATTENTION' : 'CRITIQUE',
      motif ?? `Statut du compte basculé vers ${status}.`
    );
  };

  const handleSaveSettings = (next: PlatformSettingsV3) => {
    setPlatformSettings(next);
    appendAuditLog(
      'MODIFICATION_PARAMETRES',
      'Configuration plateforme',
      next.maintenanceMode ? 'ATTENTION' : 'INFO',
      `Validation humaine: ${next.validationHumaineObligatoire ? 'ON' : 'OFF'} · Accès privé docs: ${next.accesPriveDocuments ? 'ON' : 'OFF'} · Maintenance: ${next.maintenanceMode ? 'ON' : 'OFF'}`
    );
  };

  const navigateAdmin = (dest: string) => {
    setPreviewState('none');
    setActiveScreen(dest as ScreenId);
  };

  const handleLogout = () => {
    setActiveProfile('CLIENT');
    setIsClientAuthenticated(false);
    setPrestationsOrigin('accueil');
    setCurrentUserId(OWNER_USER_ID);
    setCurrentUserPhone(OWNER_USER_PHONE);
    setSelectedSalonIdForNav(null);
    setShowMenuDrawer(false);
    setShowLogoutSuccess(true);
  };

  const openSalonDetail = (salonId: string | null) => {
    setSelectedSalonIdForNav(salonId);
    setSalonsHomeKey((k) => k + 1);
    setActiveScreen('salons');
  };

  const openPrestationsFrom = (origin: 'accueil' | 'dashboard' | 'profile') => {
    setPrestationsOrigin(origin);
    setActiveScreen('prestations');
  };

  const openCoiffeursFrom = (origin: 'accueil' | 'dashboard' | 'profile') => {
    setPrestationsOrigin(origin);
    setActiveScreen('coiffeurs');
  };

  const frameClassName =
    viewportMode === 'desktop'
      ? 'w-full max-w-[1240px] h-[calc(100vh-88px)] min-h-[600px] rounded-2xl border border-[#22324B] shadow-[0_24px_70px_rgba(0,0,0,0.75)]'
      : viewportMode === 'tablet'
        ? 'w-full max-w-[768px] h-[calc(100vh-88px)] min-h-[640px] rounded-[28px] border-[4px] border-[#222B3B] shadow-[0_24px_70px_rgba(0,0,0,0.78)]'
        : 'w-full max-w-[398px] h-[calc(100vh-88px)] min-h-[620px] max-h-[820px] rounded-[36px] border-[5px] border-[#222B3B] shadow-[0_24px_70px_rgba(0,0,0,0.78)]';

  return (
    <main className="min-h-screen w-full bg-[#040B16] flex flex-col items-center justify-start py-3 px-3 gap-3">
      {/* Top Bar: Screen Selector + Responsive Device Switcher */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <div className="flex flex-wrap items-center gap-1.5 bg-[#0A172B] p-1 rounded-full border border-[#1E314D]">
          <button
            type="button"
            onClick={() => setActiveScreen('splash')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeScreen === 'splash'
                ? 'bg-[#D7AE68] text-[#0A1629]'
                : 'text-[#C6D1E2] hover:text-white'
            }`}
          >
            1. Splash
          </button>
          <button
            type="button"
            onClick={() => setActiveScreen('accueil')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeScreen === 'accueil'
                ? 'bg-[#D7AE68] text-[#0A1629]'
                : 'text-[#C6D1E2] hover:text-white'
            }`}
          >
            2. Accueil
          </button>
          <button
            type="button"
            onClick={() => setActiveScreen('register')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeScreen === 'register'
                ? 'bg-[#D7AE68] text-[#0A1629]'
                : 'text-[#C6D1E2] hover:text-white'
            }`}
          >
            7. Inscription
          </button>
          <button
            type="button"
            onClick={() => setActiveScreen('login')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeScreen === 'login'
                ? 'bg-[#D7AE68] text-[#0A1629]'
                : 'text-[#C6D1E2] hover:text-white'
            }`}
          >
            8. Connexion
          </button>
          <button
            type="button"
            onClick={() => {
              setIsClientAuthenticated(true);
              setPrestationsOrigin('dashboard');
              setActiveScreen('dashboard');
            }}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeScreen === 'dashboard'
                ? 'bg-[#D7AE68] text-[#0A1629]'
                : 'text-[#C6D1E2] hover:text-white'
            }`}
          >
            9. Espace client
          </button>
          <button
            type="button"
            onClick={() => setActiveScreen('profile')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeScreen === 'profile'
                ? 'bg-[#D7AE68] text-[#0A1629]'
                : 'text-[#C6D1E2] hover:text-white'
            }`}
          >
            10. Profil
          </button>
          <button
            type="button"
            onClick={() => setActiveScreen('prestations')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeScreen === 'prestations'
                ? 'bg-[#D7AE68] text-[#0A1629]'
                : 'text-[#C6D1E2] hover:text-white'
            }`}
          >
            11. Prestations
          </button>
          <button
            type="button"
            onClick={() => setActiveScreen('coiffeurs')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeScreen === 'coiffeurs'
                ? 'bg-[#D7AE68] text-[#0A1629]'
                : 'text-[#C6D1E2] hover:text-white'
            }`}
          >
            12. Coiffeurs
          </button>
          <button
            type="button"
            onClick={() => setActiveScreen('horaires')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeScreen === 'horaires'
                ? 'bg-[#D7AE68] text-[#0A1629]'
                : 'text-[#C6D1E2] hover:text-white'
            }`}
          >
            13. Horaires
          </button>
          <button
            type="button"
            onClick={() => setActiveScreen('dateHeure')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeScreen === 'dateHeure'
                ? 'bg-[#D7AE68] text-[#0A1629]'
                : 'text-[#C6D1E2] hover:text-white'
            }`}
          >
            14. Date & Heure
          </button>
          <button
            type="button"
            onClick={() => setActiveScreen('confirmation')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeScreen === 'confirmation'
                ? 'bg-[#D7AE68] text-[#0A1629]'
                : 'text-[#C6D1E2] hover:text-white'
            }`}
          >
            15. Confirmation
          </button>
          <button
            type="button"
            onClick={() => setActiveScreen('reservations')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeScreen === 'reservations'
                ? 'bg-[#D7AE68] text-[#0A1629]'
                : 'text-[#C6D1E2] hover:text-white'
            }`}
          >
            16. Mes réservations
          </button>
          <button
            type="button"
            onClick={() => setActiveScreen('planning')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeScreen === 'planning'
                ? 'bg-[#D7AE68] text-[#0A1629]'
                : 'text-[#C6D1E2] hover:text-white'
            }`}
          >
            17. Planning coiffeur
          </button>
          <button
            type="button"
            onClick={() => setActiveScreen('rattachements')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeScreen === 'rattachements'
                ? 'bg-[#D7AE68] text-[#0A1629]'
                : 'text-[#C6D1E2] hover:text-white'
            }`}
          >
            18. Rattachements
          </button>
          <button
            type="button"
            onClick={() => setActiveScreen('salons')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeScreen === 'salons'
                ? 'bg-[#D7AE68] text-[#0A1629]'
                : 'text-[#C6D1E2] hover:text-white'
            }`}
          >
            V3 · Salons
          </button>
          <button
            type="button"
            onClick={() => setActiveScreen('gestionPrestations')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeScreen === 'gestionPrestations'
                ? 'bg-[#D7AE68] text-[#0A1629]'
                : 'text-[#C6D1E2] hover:text-white'
            }`}
          >
            V3 · Autorisations
          </button>
          <button
            type="button"
            onClick={() => setActiveScreen('notifications')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeScreen === 'notifications'
                ? 'bg-[#D7AE68] text-[#0A1629]'
                : 'text-[#C6D1E2] hover:text-white'
            }`}
          >
            V3 · Notifications{unreadNotifCount > 0 ? ` (${unreadNotifCount})` : ''}
          </button>
          <button
            type="button"
            onClick={() => setActiveScreen('dossierSalon')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeScreen === 'dossierSalon'
                ? 'bg-[#D7AE68] text-[#0A1629]'
                : 'text-[#C6D1E2] hover:text-white'
            }`}
          >
            V3 · Dossier salon
          </button>
          <button
            type="button"
            onClick={() => {
              setPreviewState('none');
              setActiveScreen('declarerSalon');
            }}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeScreen === 'declarerSalon'
                ? 'bg-[#D7AE68] text-[#0A1629]'
                : 'text-[#C6D1E2] hover:text-white'
            }`}
          >
            V3 · Déclarer salon
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveProfile('PROPRIETAIRE_SALON');
              setPreviewState('none');
              setActiveScreen('respDashboard');
            }}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-colors whitespace-nowrap cursor-pointer border border-[#F4C852]/50 ${
              activeScreen.startsWith('resp')
                ? 'bg-[#F4C852] text-[#0A1629]'
                : 'text-[#F4C852] hover:bg-[#1D3557]'
            }`}
          >
            ★ Espace Responsable
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveProfile('COIFFEUR');
              setPreviewState('none');
              setActiveScreen('coifDashboard');
            }}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-colors whitespace-nowrap cursor-pointer border border-[#60A5FA]/50 ${
              activeScreen.startsWith('coif')
                ? 'bg-[#60A5FA] text-[#0A1629]'
                : 'text-[#93C5FD] hover:bg-[#1D3557]'
            }`}
          >
            ★ Espace Coiffeur
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveProfile('ADMIN_SYSTEME');
              setCurrentUserId(SYSTEM_ADMIN_ID);
              setCurrentUserPhone(SYSTEM_ADMIN_PHONE);
              setPreviewState('none');
              setActiveScreen('adminDashboard');
            }}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-colors whitespace-nowrap cursor-pointer border border-[#F87171]/60 ${
              activeScreen.startsWith('admin')
                ? 'bg-[#EF4444] text-white'
                : 'text-[#FCA5A5] hover:bg-[#2B141E]'
            }`}
          >
            🛡 Admin Système
          </button>
        </div>

        {/* Aperçu des états transversaux (PDF p. 19 #41–#47) — barre externe uniquement */}
        <div className="flex items-center gap-1 bg-[#0A172B] p-1 rounded-full border border-[#1E314D]">
          {(
            [
              ['none', 'Normal'],
              ['loading', 'Chargement'],
              ['networkError', 'Hors-ligne'],
              ['accessDenied', 'Accès refusé'],
            ] as const
          ).map(([st, label]) => (
            <button
              key={st}
              type="button"
              onClick={() => setPreviewState(st)}
              className={`px-2 py-1 rounded-full text-[10.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                previewState === st
                  ? 'bg-[#1D3557] text-[#F4CC63] border border-[#D7AE68]/50'
                  : 'text-[#9FB2CC] hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Sélecteur explicite de profil actif (V3.0 + Extension Admin Système) */}
        <div className="flex items-center gap-1 bg-[#0A172B] p-1 rounded-full border border-[#D7AE68]/45">
          {(
            [
              ['CLIENT', 'CLIENT'],
              ['PROPRIETAIRE_SALON', 'RESPONSABLE'],
              ['COIFFEUR', 'COIFFEUR'],
              ['ADMIN_SYSTEME', 'ADMIN'],
            ] as const
          ).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              onClick={() => {
                if (mode === 'CLIENT') {
                  if (activeProfile !== 'CLIENT') {
                    showToast(
                      'warning',
                      'Déconnexion requise',
                      'Un coiffeur, responsable ou administrateur doit se déconnecter pour revenir à l’accueil principal en profil Client.'
                    );
                    return;
                  }
                  setActiveScreen('accueil');
                  return;
                }
                setActiveProfile(mode);
                if (mode === 'PROPRIETAIRE_SALON') {
                  setActiveScreen('respDashboard');
                } else if (mode === 'COIFFEUR') {
                  setActiveScreen('coifDashboard');
                } else if (mode === 'ADMIN_SYSTEME') {
                  setCurrentUserId(SYSTEM_ADMIN_ID);
                  setCurrentUserPhone(SYSTEM_ADMIN_PHONE);
                  setActiveScreen('adminDashboard');
                }
                showToast(
                  'info',
                  `Profil actif : ${label}`,
                  'Mode protégé : déconnexion requise pour revenir en profil Client.'
                );
              }}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                activeProfile === mode
                  ? 'bg-[#F4C852] text-[#061326]'
                  : 'text-[#C6D1E2] hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Viewport Simulator: Smartphone / Tablette / Grand écran */}
        <div className="flex items-center gap-1 bg-[#0A172B] p-1 rounded-full border border-[#1E314D]">
          <button
            type="button"
            onClick={() => setViewportMode('mobile')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              viewportMode === 'mobile'
                ? 'bg-[#1D3557] text-[#F4CC63] border border-[#D7AE68]/50'
                : 'text-[#9FB2CC] hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Mobile</span>
          </button>
          <button
            type="button"
            onClick={() => setViewportMode('tablet')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              viewportMode === 'tablet'
                ? 'bg-[#1D3557] text-[#F4CC63] border border-[#D7AE68]/50'
                : 'text-[#9FB2CC] hover:text-white'
            }`}
          >
            <Tablet className="w-3.5 h-3.5" />
            <span>Tablette</span>
          </button>
          <button
            type="button"
            onClick={() => setViewportMode('desktop')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              viewportMode === 'desktop'
                ? 'bg-[#1D3557] text-[#F4CC63] border border-[#D7AE68]/50'
                : 'text-[#9FB2CC] hover:text-white'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Grand écran</span>
          </button>
        </div>
      </div>

      {/* Live Responsive Viewport Frame */}
      <BarberNavProvider
        value={{
          viewportMode,
          activeScreen,
          activeProfile,
          unreadCount: unreadNotifCount,
          openQuickAdd: () => setShowRespQuickAdd(true),
          openMenu: () => setShowMenuDrawer(true),
          navigate: (dest) => {
            setPreviewState('none');
            setShowMenuDrawer(false);
            if (dest === 'dateHeure') {
              setBookingInitialStep(1);
            }
            setActiveScreen(dest);
          },
        }}
      >
      <div className={`relative overflow-hidden bg-[#06101F] flex flex-col transition-all duration-200 ${frameClassName}`}>
        <BarberToastHost />

        {activeScreen === 'accueil' && (
          <AccueilScreen
            viewportMode={viewportMode}
            salons={salonsV3}
            prestations={prestationsV3}
            coiffeurs={coiffeursV3}
            onSelectSalon={(salonId) => openSalonDetail(salonId)}
            onSelectPrestation={(salonId, prestationId) => {
              const salon = salonsV3.find((s) => s.id === salonId);
              const prest = prestationsV3.find((p) => p.id === prestationId);
              if (salon && prest) {
                const eligible = coiffeursV3.find(
                  (c) =>
                    c.salonId === salon.id &&
                    c.estActif &&
                    c.accepteReservations &&
                    !isSelfBarber(c, currentUserId, currentUserPhone) &&
                    c.prestationsAutoriseesIds.includes(prest.id)
                );
                setPendingBooking((prev) => ({
                  ...prev,
                  salonId: salon.id,
                  salonName: `${salon.nom} · ${salon.quartier}, ${salon.commune}`,
                  prestationId: prest.id,
                  prestationName: prest.nom,
                  durationMinutes: prest.dureeMinutes,
                  priceGnf: prest.prixGnf,
                  priceLabel: `${prest.prixGnf.toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g, ' ')} GNF`,
                  barberId: eligible?.id ?? '',
                  barberUserId: eligible?.utilisateurId ?? '',
                  barberPhone: eligible?.telephone ?? '',
                  barberName: eligible
                    ? `${eligible.prenom} ${eligible.nom}`
                    : '',
                }));
              }
              setBookingInitialStep(3);
              setActiveScreen('dateHeure');
            }}
            onNavigateSalons={() => openSalonDetail(null)}
            onNavigateRegister={() => setActiveScreen('register')}
            onNavigateLogin={() => setActiveScreen('login')}
            onNavigatePrestations={() => openPrestationsFrom('accueil')}
            onNavigateCoiffeurs={() => openCoiffeursFrom('accueil')}
          />
        )}

        {activeScreen === 'splash' && (
          <SplashScreen onComplete={() => setActiveScreen('accueil')} />
        )}

        {activeScreen === 'register' && (
          <RegisterScreen
            viewportMode={viewportMode}
            onBack={() => setActiveScreen('accueil')}
            onNavigateLogin={() => setActiveScreen('login')}
            onRegistered={(payload) => {
              const fullPhone = `${payload.countryCode} ${payload.phone}`;
              setCurrentUserPhone(fullPhone);
              const matchedBarber = coiffeursV3.find((c) =>
                isSamePhoneNumber(c.telephone, fullPhone)
              );
              const resolvedUserId = matchedBarber
                ? matchedBarber.utilisateurId
                : isSamePhoneNumber(fullPhone, OWNER_USER_PHONE)
                  ? OWNER_USER_ID
                  : `u-phone-${normalizePhoneDigits(fullPhone)}`;
              setCurrentUserId(resolvedUserId);
              setPlatformUsers((prev) =>
                prev.some(
                  (u) =>
                    u.id === resolvedUserId ||
                    isSamePhoneNumber(u.telephone, fullPhone)
                )
                  ? prev
                  : [
                      {
                        id: resolvedUserId,
                        prenom: payload.firstName.trim(),
                        nom: payload.lastName.trim(),
                        telephone: fullPhone,
                        email: payload.email.trim(),
                        role: 'CLIENT',
                        statut: 'ACTIF',
                        creeLe: 'Aujourd’hui',
                      },
                      ...prev,
                    ]
              );
              appendAuditLog(
                'INSCRIPTION_CLIENT',
                `${payload.firstName.trim()} ${payload.lastName.trim()} (${fullPhone})`,
                'INFO',
                'Nouveau compte client enregistré automatiquement et visible dans l’espace administrateur.',
                `${payload.firstName.trim()} ${payload.lastName.trim()}`,
                'CLIENT'
              );
              setActiveProfile('CLIENT');
              setIsClientAuthenticated(true);
              setPrestationsOrigin('dashboard');
              setActiveScreen('salons');
            }}
          />
        )}

        {activeScreen === 'login' && (
          <LoginScreen
            viewportMode={viewportMode}
            onBack={() => setActiveScreen('accueil')}
            onNavigateRegister={() => setActiveScreen('register')}
            onAuthenticated={(fullPhone) => {
              setCurrentUserPhone(fullPhone);
              if (isSamePhoneNumber(fullPhone, SYSTEM_ADMIN_PHONE)) {
                setCurrentUserId(SYSTEM_ADMIN_ID);
                setActiveProfile('ADMIN_SYSTEME');
                setActiveScreen('adminDashboard');
                appendAuditLog(
                  'CONNEXION_ADMIN',
                  SYSTEM_ADMIN_NAME,
                  'INFO',
                  'Authentification réussie sur le compte Administrateur Système.'
                );
                return;
              }
              const matchedBarber = coiffeursV3.find((c) =>
                isSamePhoneNumber(c.telephone, fullPhone)
              );
              setCurrentUserId(
                matchedBarber
                  ? matchedBarber.utilisateurId
                  : isSamePhoneNumber(fullPhone, OWNER_USER_PHONE)
                    ? OWNER_USER_ID
                    : `u-phone-${normalizePhoneDigits(fullPhone)}`
              );
              setActiveProfile('CLIENT');
              setIsClientAuthenticated(true);
              setPrestationsOrigin('dashboard');
              setActiveScreen('dashboard');
            }}
          />
        )}

        {activeScreen === 'dashboard' && (
          <ClientDashboardScreen
            viewportMode={viewportMode}
            activeProfile={activeProfile}
            unreadCount={unreadNotifCount}
            onNavigateProfile={() => setActiveScreen('profile')}
            onNavigateHome={() => setActiveScreen('dashboard')}
            onNavigateLogin={() => setActiveScreen('login')}
            onNavigateSalons={() => setActiveScreen('salons')}
            onNavigatePrestations={() => openPrestationsFrom('dashboard')}
            onNavigateGestionPrestations={() => setActiveScreen('gestionPrestations')}
            onNavigateCoiffeurs={() => openCoiffeursFrom('dashboard')}
            onNavigateHoraires={() => setActiveScreen('horaires')}
            onNavigateDateHeure={() => setActiveScreen('dateHeure')}
            onNavigateReservations={() => setActiveScreen('reservations')}
            onNavigatePlanning={() => setActiveScreen('planning')}
            onNavigateRattachements={() => setActiveScreen('rattachements')}
            onNavigateNotifications={() => setActiveScreen('notifications')}
            onNavigateDossierSalon={() => setActiveScreen('dossierSalon')}
          />
        )}

        {activeScreen === 'profile' && (
          <ClientProfileScreen
            viewportMode={viewportMode}
            activeProfile={activeProfile}
            currentUserPhone={currentUserPhone}
            phoneVerified={phoneVerified}
            onPhoneVerified={() => setPhoneVerified(true)}
            onBack={() =>
              setActiveScreen(
                activeProfile === 'ADMIN_SYSTEME'
                  ? 'adminDashboard'
                  : activeProfile === 'PROPRIETAIRE_SALON'
                    ? 'respDashboard'
                    : activeProfile === 'COIFFEUR'
                      ? 'coifDashboard'
                      : 'dashboard'
              )
            }
            onNavigateDashboard={() =>
              setActiveScreen(
                activeProfile === 'ADMIN_SYSTEME'
                  ? 'adminDashboard'
                  : activeProfile === 'PROPRIETAIRE_SALON'
                    ? 'respDashboard'
                    : activeProfile === 'COIFFEUR'
                      ? 'coifDashboard'
                      : 'dashboard'
              )
            }
            onNavigateSalons={() => setActiveScreen('salons')}
            onNavigatePrestations={() => openPrestationsFrom('profile')}
            onNavigateCoiffeurs={() => openCoiffeursFrom('profile')}
            onNavigateHoraires={() => setActiveScreen('horaires')}
            onNavigateDateHeure={() => setActiveScreen('dateHeure')}
            onNavigateReservations={() => setActiveScreen('reservations')}
            onNavigateNotifications={() => setActiveScreen('notifications')}
            onNavigateDossierSalon={() => setActiveScreen('dossierSalon')}
            onNavigateRattachements={() => setActiveScreen('rattachements')}
            onNavigateDeclarerSalon={() => setActiveScreen('declarerSalon')}
            onLogout={handleLogout}
          />
        )}

        {activeScreen === 'prestations' && (
          <PrestationsScreen
            viewportMode={viewportMode}
            salons={salonsV3}
            prestations={prestationsV3}
            onSelectBooking={(salonId, prestationId) => {
              const salon = salonsV3.find((s) => s.id === salonId);
              const prest = prestationsV3.find((p) => p.id === prestationId);
              if (salon && prest) {
                const eligible = coiffeursV3.find(
                  (c) =>
                    c.salonId === salon.id &&
                    c.estActif &&
                    c.accepteReservations &&
                    !isSelfBarber(c, currentUserId, currentUserPhone) &&
                    c.prestationsAutoriseesIds.includes(prest.id)
                );
                setPendingBooking((prev) => ({
                  ...prev,
                  salonId: salon.id,
                  salonName: `${salon.nom} · ${salon.quartier}, ${salon.commune}`,
                  prestationId: prest.id,
                  prestationName: prest.nom,
                  durationMinutes: prest.dureeMinutes,
                  priceGnf: prest.prixGnf,
                  priceLabel: `${prest.prixGnf.toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g, ' ')} GNF`,
                  barberId: eligible?.id ?? '',
                  barberUserId: eligible?.utilisateurId ?? '',
                  barberPhone: eligible?.telephone ?? '',
                  barberName: eligible
                    ? `${eligible.prenom} ${eligible.nom}`
                    : '',
                }));
              }
              setBookingInitialStep(3);
              setActiveScreen('dateHeure');
            }}
            onBack={() =>
              setActiveScreen(
                isClientAuthenticated && prestationsOrigin === 'accueil'
                  ? 'dashboard'
                  : prestationsOrigin
              )
            }
            onNavigateHome={() =>
              setActiveScreen(
                isClientAuthenticated || prestationsOrigin !== 'accueil'
                  ? 'dashboard'
                  : 'accueil'
              )
            }
            onNavigateSalons={() => setActiveScreen('salons')}
            onNavigateCoiffeurs={() => setActiveScreen('coiffeurs')}
            onNavigateAccount={() =>
              setActiveScreen(
                isClientAuthenticated || prestationsOrigin !== 'accueil'
                  ? 'profile'
                  : 'login'
              )
            }
          />
        )}

        {activeScreen === 'coiffeurs' && (
          <CoiffeursScreen
            viewportMode={viewportMode}
            salons={salonsV3}
            prestations={prestationsV3}
            coiffeurs={coiffeursV3}
            currentUserId={currentUserId}
            currentUserPhone={currentUserPhone}
            activeProfile={activeProfile}
            onSelectSalon={(salonId) => openSalonDetail(salonId)}
            onBack={() =>
              setActiveScreen(
                isClientAuthenticated && prestationsOrigin === 'accueil'
                  ? 'dashboard'
                  : prestationsOrigin
              )
            }
            onNavigateHome={() =>
              setActiveScreen(
                isClientAuthenticated || prestationsOrigin !== 'accueil'
                  ? 'dashboard'
                  : 'accueil'
              )
            }
            onNavigateSalons={() => setActiveScreen('salons')}
            onNavigatePrestations={() => setActiveScreen('prestations')}
            onNavigateAccount={() =>
              setActiveScreen(
                isClientAuthenticated || prestationsOrigin !== 'accueil'
                  ? 'profile'
                  : 'login'
              )
            }
            onNavigateRattachements={() => setActiveScreen('rattachements')}
          />
        )}

        {activeScreen === 'horaires' && (
          <HorairesScreen
            viewportMode={viewportMode}
            activeProfile={activeProfile}
            currentBarberId={activeProfile === 'COIFFEUR' ? 'ibrahima' : 'mamadou'}
            onBack={() => setActiveScreen('coiffeurs')}
            onNavigateHome={() =>
              setActiveScreen(
                isClientAuthenticated || prestationsOrigin !== 'accueil'
                  ? 'dashboard'
                  : 'accueil'
              )
            }
            onNavigatePrestations={() => setActiveScreen('prestations')}
            onNavigateCoiffeurs={() => setActiveScreen('coiffeurs')}
            onNavigateDateHeure={() => setActiveScreen('dateHeure')}
            onNavigateAccount={() =>
              setActiveScreen(
                isClientAuthenticated || prestationsOrigin !== 'accueil'
                  ? 'profile'
                  : 'login'
              )
            }
          />
        )}

        {activeScreen === 'dateHeure' && (
          <DateHeureScreen
            viewportMode={viewportMode}
            salons={salonsV3}
            prestations={prestationsV3}
            coiffeurs={coiffeursV3}
            activeProfile={activeProfile}
            currentUserId={currentUserId}
            currentUserPhone={currentUserPhone}
            phoneVerified={phoneVerified}
            onPhoneVerified={() => setPhoneVerified(true)}
            initialSalonId={pendingBooking.salonId ?? null}
            initialPrestationId={pendingBooking.prestationId}
            initialStep={bookingInitialStep}
            onBack={() => setActiveScreen('dashboard')}
            onNavigateHome={() =>
              setActiveScreen(
                isClientAuthenticated || prestationsOrigin !== 'accueil'
                  ? 'dashboard'
                  : 'accueil'
              )
            }
            onNavigatePrestations={() => setActiveScreen('prestations')}
            onNavigateCoiffeurs={() => setActiveScreen('coiffeurs')}
            onNavigateHoraires={() => setActiveScreen('horaires')}
            onNavigateReservations={() => setActiveScreen('reservations')}
            onNavigateAccount={() =>
              setActiveScreen(
                isClientAuthenticated || prestationsOrigin !== 'accueil'
                  ? 'profile'
                  : 'login'
              )
            }
            onProceedToConfirmation={(booking, autoConfirmed) => {
              setPendingBooking(booking);
              if (autoConfirmed) {
                const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
                const arr = new Uint8Array(6);
                crypto.getRandomValues(arr);
                const refId =
                  'BB-' + Array.from(arr, (b) => chars[b % chars.length]).join('');
                const salonLabel =
                  booking.salonName ?? 'Salon BarberBook · Kaloum, Conakry';
                setBookingRefId(refId);
                setBookingAutoConfirmed(true);
                setReservations((prev) => [
                  {
                    id: refId,
                    prestationName: booking.prestationName,
                    durationMinutes: booking.durationMinutes,
                    barberName: booking.barberName,
                    salonName: salonLabel,
                    dateIso: booking.dateIso,
                    startTime: booking.startTime,
                    endTime: booking.endTime,
                    priceGnf: booking.priceGnf,
                    status: 'CONFIRMEE',
                  },
                  ...prev,
                ]);
                pushNotificationDedup({
                  id: `notif-conf-${refId}`,
                  dedupKey: `conf-${refId}`,
                  type: 'CONFIRMATION_RESERVATION',
                  titre: 'Réservation confirmée automatiquement',
                  message: `${booking.prestationName} (${booking.durationMinutes} min · ${booking.priceLabel}) avec ${booking.barberName} le ${booking.dateIso} à ${booking.startTime}.`,
                  cibleProfil: 'CLIENT',
                  salonNom: salonLabel,
                  dateLabel: 'À l’instant',
                  lu: false,
                });
                pushNotificationDedup({
                  id: `notif-new-${refId}`,
                  dedupKey: `new-${refId}`,
                  type: 'NOUVELLE_RESERVATION',
                  titre: 'Nouveau rendez-vous',
                  message: `${booking.prestationName} réservé avec ${booking.barberName} le ${booking.dateIso} à ${booking.startTime}.`,
                  cibleProfil: 'PROPRIETAIRE_SALON',
                  salonNom: salonLabel,
                  dateLabel: 'À l’instant',
                  lu: false,
                });
                showToast(
                  'success',
                  'Réservation confirmée !',
                  `Référence ${refId} enregistrée avec succès.`
                );
              } else {
                setBookingAutoConfirmed(false);
                setBookingRefId('');
              }
              setActiveScreen('confirmation');
            }}
          />
        )}

        {activeScreen === 'confirmation' && (
          <ConfirmationScreen
            key={`${bookingRefId}-${bookingAutoConfirmed}`}
            viewportMode={viewportMode}
            activeProfile={activeProfile}
            currentUserId={currentUserId}
            currentUserPhone={currentUserPhone}
            booking={pendingBooking}
            initialConfirmed={bookingAutoConfirmed}
            initialRef={bookingRefId}
            onLogout={handleLogout}
            onBack={() => {
              setBookingAutoConfirmed(false);
              setActiveScreen('dateHeure');
            }}
            onNavigateHome={() =>
              setActiveScreen(
                isClientAuthenticated || prestationsOrigin !== 'accueil'
                  ? 'dashboard'
                  : 'accueil'
              )
            }
            onNavigatePrestations={() => setActiveScreen('prestations')}
            onNavigateCoiffeurs={() => setActiveScreen('coiffeurs')}
            onNavigateHoraires={() => setActiveScreen('horaires')}
            onNavigateDateHeure={() => setActiveScreen('dateHeure')}
            onNavigateReservations={() => setActiveScreen('reservations')}
            onConfirmedBooking={(booking, refId) => {
              const salonLabel =
                booking.salonName ?? 'Salon BarberBook · Kaloum, Conakry';
              setReservations((prev) => [
                {
                  id: refId,
                  prestationName: booking.prestationName,
                  durationMinutes: booking.durationMinutes,
                  barberName: booking.barberName,
                  salonName: salonLabel,
                  dateIso: booking.dateIso,
                  startTime: booking.startTime,
                  endTime: booking.endTime,
                  priceGnf: booking.priceGnf,
                  status: 'CONFIRMEE',
                },
                ...prev,
              ]);
              pushNotificationDedup({
                id: `notif-conf-${refId}`,
                dedupKey: `conf-${refId}`,
                type: 'CONFIRMATION_RESERVATION',
                titre: 'Réservation confirmée automatiquement',
                message: `${booking.prestationName} (${booking.durationMinutes} min · ${booking.priceLabel}) avec ${booking.barberName} le ${booking.dateIso} à ${booking.startTime}.`,
                cibleProfil: 'CLIENT',
                salonNom: salonLabel,
                dateLabel: 'À l’instant',
                lu: false,
              });
              pushNotificationDedup({
                id: `notif-new-${refId}`,
                dedupKey: `new-${refId}`,
                type: 'NOUVELLE_RESERVATION',
                titre: 'Nouveau rendez-vous',
                message: `${booking.prestationName} réservé avec ${booking.barberName} le ${booking.dateIso} à ${booking.startTime}.`,
                cibleProfil: 'PROPRIETAIRE_SALON',
                salonNom: salonLabel,
                dateLabel: 'À l’instant',
                lu: false,
              });
            }}
            onCancelBooking={(refId) => {
              setReservations((prev) =>
                prev.map((item) =>
                  item.id === refId ? { ...item, status: 'ANNULEE' } : item
                )
              );
              pushNotificationDedup({
                id: `notif-cancel-${refId}`,
                dedupKey: `cancel-${refId}`,
                type: 'ANNULATION',
                titre: 'Rendez-vous annulé par le client',
                message:
                  'La réservation a été annulée dans le délai de 30 min. Le créneau est libéré.',
                cibleProfil: 'PROPRIETAIRE_SALON',
                salonNom:
                  pendingBooking.salonName ?? 'Salon BarberBook',
                dateLabel: 'À l’instant',
                lu: false,
                auteur: 'Client',
                motif: 'Annulation client (>= 30 min avant le RDV)',
              });
            }}
            onNavigateAccount={() =>
              setActiveScreen(
                isClientAuthenticated || prestationsOrigin !== 'accueil'
                  ? 'profile'
                  : 'login'
              )
            }
          />
        )}

        {activeScreen === 'reservations' && (
          <MesReservationsScreen
            viewportMode={viewportMode}
            activeProfile={activeProfile}
            reservations={reservations}
            onLogout={handleLogout}
            onCancelReservation={(id) => {
              setReservations((prev) =>
                prev.map((item) =>
                  item.id === id ? { ...item, status: 'ANNULEE' } : item
                )
              );
              pushNotificationDedup({
                id: `notif-cancel-${id}`,
                dedupKey: `cancel-${id}`,
                type: 'ANNULATION',
                titre: 'Rendez-vous annulé par le client',
                message:
                  'La réservation a été annulée. Le créneau est de nouveau disponible.',
                cibleProfil: 'PROPRIETAIRE_SALON',
                salonNom: 'Salon BarberBook',
                dateLabel: 'À l’instant',
                lu: false,
                auteur: 'Client',
                motif: 'Annulation effectuée dans le délai autorisé (30 min)',
              });
            }}
            onBack={() => setActiveScreen('dashboard')}
            onNavigateHome={() => setActiveScreen('dashboard')}
            onNavigatePrestations={() => setActiveScreen('prestations')}
            onNavigateCoiffeurs={() => setActiveScreen('coiffeurs')}
            onNavigateDateHeure={() => setActiveScreen('dateHeure')}
            onNavigateAccount={() => setActiveScreen('profile')}
          />
        )}

        {activeScreen === 'planning' && (
          <PlanningCoiffeurScreen
            viewportMode={viewportMode}
            activeProfile={activeProfile}
            onProCancelReservation={({
              id,
              clientName,
              prestationName,
              startTime,
              auteur,
              motif,
            }) => {
              setReservations((prev) =>
                prev.map((item) =>
                  item.id === id
                    ? {
                        ...item,
                        status: 'ANNULEE',
                        annulationAuteur: auteur,
                        annulationMotif: motif,
                      }
                    : item
                )
              );
              pushNotificationDedup({
                id: `notif-pro-cancel-${id}`,
                dedupKey: `pro-cancel-${id}`,
                type: 'ANNULATION',
                titre: 'Rendez-vous annulé par le salon',
                message: `Votre prestation ${prestationName} de ${startTime} (${clientName}) a été annulée. Le créneau est libéré.`,
                cibleProfil: 'CLIENT',
                salonNom: 'Salon BarberBook',
                dateLabel: 'À l’instant',
                lu: false,
                auteur,
                motif,
              });
            }}
            onBack={() => setActiveScreen('dashboard')}
            onNavigateHome={() => setActiveScreen('dashboard')}
            onNavigatePrestations={() => setActiveScreen('prestations')}
            onNavigateCoiffeurs={() => setActiveScreen('coiffeurs')}
            onNavigateHoraires={() => setActiveScreen('horaires')}
            onNavigateAccount={() => setActiveScreen('profile')}
          />
        )}

        {activeScreen === 'rattachements' && (
          <RattachementsScreen
            viewportMode={viewportMode}
            initialViewMode={
              activeProfile === 'PROPRIETAIRE_SALON'
                ? 'RESPONSABLE'
                : activeProfile === 'COIFFEUR'
                  ? 'COIFFEUR_RATTACHE'
                  : 'CANDIDAT'
            }
            salons={salonsV3}
            demandes={demandesRattachement}
            onSubmitDemande={({ salon, specialite, message }) => {
              const newId = `dem-${Date.now()}`;
              setDemandesRattachement((prev) => [
                {
                  id: newId,
                  demandeurNom: 'Mamadou Diallo',
                  demandeurTel: '+224 621 00 00 01',
                  salonId: salon.id,
                  salonNom: `${salon.nom} · ${salon.commune}`,
                  specialite,
                  message,
                  dateLabel: "À l'instant",
                  statut: 'EN_ATTENTE',
                  estUtilisateurCourant: true,
                },
                ...prev,
              ]);
              pushNotificationDedup({
                id: `notif-dem-${newId}`,
                dedupKey: `dem-${newId}`,
                type: 'DEMANDE_RATTACHEMENT',
                titre: 'Nouvelle demande spontanée',
                message: `Mamadou Diallo souhaite rejoindre ${salon.nom} (${specialite}).`,
                cibleProfil: 'PROPRIETAIRE_SALON',
                salonNom: salon.nom,
                dateLabel: "À l'instant",
                lu: false,
              });
            }}
            onDecisionDemande={(id, next) => {
              const target = demandesRattachement.find((d) => d.id === id);
              setDemandesRattachement((prev) =>
                prev.map((d) => (d.id === id ? { ...d, statut: next } : d))
              );
              if (target && next === 'ACCEPTEE') {
                const parts = target.demandeurNom.trim().split(/\s+/);
                const barberUserId = target.estUtilisateurCourant
                  ? currentUserId
                  : `u-rat-${Date.now()}`;
                setCoiffeursV3((prev) => [
                  ...prev,
                  {
                    id: `c-rat-${Date.now()}`,
                    utilisateurId: barberUserId,
                    salonId: target.salonId,
                    prenom: parts[0],
                    nom: parts.slice(1).join(' ') || 'Coiffeur',
                    telephone: target.demandeurTel,
                    specialite: target.specialite,
                    estResponsable: false,
                    estActif: true,
                    accepteReservations: true,
                    prestationsAutoriseesIds: ['p-bb-1'],
                    prochainCreneau: '10:00',
                  },
                ]);
                setPlatformUsers((prev) => {
                  const exists = prev.some(
                    (u) =>
                      u.id === barberUserId ||
                      isSamePhoneNumber(u.telephone, target.demandeurTel)
                  );
                  if (exists) {
                    return prev.map((u) =>
                      u.id === barberUserId ||
                      isSamePhoneNumber(u.telephone, target.demandeurTel)
                        ? { ...u, role: 'COIFFEUR', salonNom: target.salonNom }
                        : u
                    );
                  }
                  return [
                    {
                      id: barberUserId,
                      prenom: parts[0],
                      nom: parts.slice(1).join(' ') || 'Coiffeur',
                      telephone: target.demandeurTel,
                      email: `${parts[0].toLowerCase()}@barberbook.gn`,
                      role: 'COIFFEUR',
                      statut: 'ACTIF',
                      creeLe: 'Aujourd’hui',
                      salonNom: target.salonNom,
                    },
                    ...prev,
                  ];
                });
                pushNotificationDedup({
                  id: `notif-rep-${id}`,
                  dedupKey: `rep-${id}`,
                  type: 'REPONSE_RATTACHEMENT',
                  titre: 'Demande acceptée !',
                  message: `Vous êtes désormais Coiffeur / Apprenti chez ${target.salonNom}.`,
                  cibleProfil: 'CLIENT',
                  salonNom: target.salonNom,
                  dateLabel: "À l'instant",
                  lu: false,
                });
                if (target.estUtilisateurCourant) {
                  setActiveProfile('COIFFEUR');
                  showToast(
                    'success',
                    'Profil promu Coiffeur / Apprenti !',
                    `Rattachement validé pour ${target.salonNom}.`
                  );
                } else {
                  showToast(
                    'success',
                    'Demande acceptée',
                    `${target.demandeurNom} passe en Coiffeur / Apprenti dans votre salon.`
                  );
                }
              } else if (target) {
                pushNotificationDedup({
                  id: `notif-rep-${id}`,
                  dedupKey: `rep-${id}`,
                  type: 'REPONSE_RATTACHEMENT',
                  titre: 'Demande refusée',
                  message: `Votre demande pour ${target.salonNom} n’a pas été retenue.`,
                  cibleProfil: 'CLIENT',
                  salonNom: target.salonNom,
                  dateLabel: "À l'instant",
                  lu: false,
                });
                showToast(
                  'info',
                  'Demande refusée',
                  'La demande a été clôturée.'
                );
              }
            }}
            onOpenCoiffeurSpace={() => {
              setActiveProfile('COIFFEUR');
              setActiveScreen('coifDashboard');
            }}
            onBack={() =>
              setActiveScreen(
                activeProfile === 'COIFFEUR'
                  ? 'coifDashboard'
                  : activeProfile === 'PROPRIETAIRE_SALON'
                    ? 'respDashboard'
                    : 'profile'
              )
            }
            onNavigateHome={() =>
              setActiveScreen(
                activeProfile === 'COIFFEUR'
                  ? 'coifDashboard'
                  : activeProfile === 'PROPRIETAIRE_SALON'
                    ? 'respDashboard'
                    : 'dashboard'
              )
            }
            onNavigatePrestations={() => setActiveScreen('prestations')}
            onNavigateCoiffeurs={() => setActiveScreen('coiffeurs')}
            onNavigateHoraires={() => setActiveScreen('horaires')}
            onNavigateAccount={() =>
              setActiveScreen(
                activeProfile === 'COIFFEUR' ? 'coifProfile' : 'profile'
              )
            }
          />
        )}

        {activeScreen === 'salons' && (
          <SalonsScreen
            key={salonsHomeKey}
            viewportMode={viewportMode}
            activeProfile={activeProfile}
            currentUserId={currentUserId}
            currentUserPhone={currentUserPhone}
            salons={salonsV3}
            prestations={prestationsV3}
            coiffeurs={coiffeursV3}
            unreadCount={unreadNotifCount}
            initialSalonId={selectedSalonIdForNav}
            onLogout={handleLogout}
            onSelectBooking={(salon, prestation, coiffeur) => {
              setPendingBooking((prev) => ({
                ...prev,
                salonId: salon.id,
                prestationId: prestation.id,
                prestationName: prestation.nom,
                salonName: `${salon.nom} · ${salon.quartier}, ${salon.commune}`,
                durationMinutes: prestation.dureeMinutes,
                priceGnf: prestation.prixGnf,
                priceLabel: `${prestation.prixGnf.toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g, ' ')} GNF`,
                barberId: coiffeur.id,
                barberUserId: coiffeur.utilisateurId,
                barberPhone: coiffeur.telephone,
                barberName: `${coiffeur.prenom} ${coiffeur.nom}`,
              }));
              setBookingInitialStep(3);
              setActiveScreen('dateHeure');
            }}
            onBack={() => setActiveScreen('dashboard')}
            onNavigateHome={() => setActiveScreen('dashboard')}
            onNavigatePrestations={() => setActiveScreen('gestionPrestations')}
            onNavigateCoiffeurs={() => setActiveScreen('coiffeurs')}
            onNavigateNotifications={() => setActiveScreen('notifications')}
            onNavigateAccount={() => setActiveScreen('profile')}
          />
        )}

        {activeScreen === 'gestionPrestations' && (
          <GestionPrestationsScreen
            salon={ownerSalon}
            prestations={prestationsV3}
            coiffeurs={coiffeursV3}
            onCreatePrestation={(payload) => {
              const newId = `p-custom-${Date.now()}`;
              setPrestationsV3((prev) => [
                {
                  id: newId,
                  salonId: ownerSalon.id,
                  nom: payload.nom,
                  description: payload.description,
                  prixGnf: payload.prixGnf,
                  dureeMinutes: payload.dureeMinutes,
                  estActive: true,
                },
                ...prev,
              ]);
            }}
            onTogglePrestationActive={(prestationId) => {
              setPrestationsV3((prev) =>
                prev.map((p) =>
                  p.id === prestationId ? { ...p, estActive: !p.estActive } : p
                )
              );
            }}
            onToggleAuthorization={(coiffeurId, prestationId) => {
              setCoiffeursV3((prev) =>
                prev.map((c) => {
                  if (c.id !== coiffeurId) return c;
                  const exists = c.prestationsAutoriseesIds.includes(prestationId);
                  return {
                    ...c,
                    prestationsAutoriseesIds: exists
                      ? c.prestationsAutoriseesIds.filter((id) => id !== prestationId)
                      : [...c.prestationsAutoriseesIds, prestationId],
                  };
                })
              );
            }}
            onBack={() => setActiveScreen('salons')}
            onNavigateHome={() => setActiveScreen('dashboard')}
            onNavigateSalons={() => setActiveScreen('salons')}
            onNavigateCoiffeurs={() => setActiveScreen('coiffeurs')}
            onNavigateAccount={() => setActiveScreen('profile')}
          />
        )}

        {activeScreen === 'notifications' && (
          <NotificationsScreen
            activeProfile={activeProfile}
            notifications={notificationsV3.filter((n) =>
              activeProfile === 'ADMIN_SYSTEME'
                ? n.cibleProfil === 'ADMIN_SYSTEME'
                : n.cibleProfil !== 'ADMIN_SYSTEME'
            )}
            onMarkRead={(id) => {
              setNotificationsV3((prev) =>
                prev.map((n) => (n.id === id ? { ...n, lu: true } : n))
              );
            }}
            onMarkAllRead={() => {
              setNotificationsV3((prev) =>
                prev.map((n) =>
                  activeProfile === 'ADMIN_SYSTEME'
                    ? n.cibleProfil === 'ADMIN_SYSTEME'
                      ? { ...n, lu: true }
                      : n
                    : n.cibleProfil !== 'ADMIN_SYSTEME'
                      ? { ...n, lu: true }
                      : n
                )
              );
            }}
            onBack={() =>
              setActiveScreen(
                activeProfile === 'ADMIN_SYSTEME' ? 'adminDashboard' : 'salons'
              )
            }
            onNavigateHome={() =>
              setActiveScreen(
                activeProfile === 'ADMIN_SYSTEME'
                  ? 'adminDashboard'
                  : 'dashboard'
              )
            }
            onNavigatePrestations={() => setActiveScreen('gestionPrestations')}
            onNavigateCoiffeurs={() => setActiveScreen('coiffeurs')}
            onNavigateAccount={() => setActiveScreen('profile')}
          />
        )}

        {activeScreen === 'dossierSalon' &&
          (activeProfile !== 'PROPRIETAIRE_SALON' ? (
            <AccessDeniedView
              requiredLabel="Responsable salon"
              activeProfile={activeProfile}
              onBack={() =>
                setActiveScreen(
                  activeProfile === 'ADMIN_SYSTEME'
                    ? 'adminDashboard'
                    : activeProfile === 'COIFFEUR'
                      ? 'coifDashboard'
                      : 'dashboard'
                )
              }
            />
          ) : (
            <DossierSalonScreen
              salon={ownerSalon}
              phoneVerified={phoneVerified}
              onPhoneVerified={() => setPhoneVerified(true)}
              onToggleSalonActive={() => {
                setSalonsV3((prev) =>
                  prev.map((s) =>
                    s.id === ownerSalon.id ? { ...s, estActif: !s.estActif } : s
                  )
                );
              }}
              onUpdateSalonInfo={(patch) => {
                setSalonsV3((prev) =>
                  prev.map((s) =>
                    s.id === ownerSalon.id ? { ...s, ...patch } : s
                  )
                );
              }}
              onBack={() => setActiveScreen('dashboard')}
              onNavigateHome={() => setActiveScreen('dashboard')}
              onNavigateSalons={() => setActiveScreen('salons')}
              onNavigateCoiffeurs={() => setActiveScreen('coiffeurs')}
              onNavigateAccount={() => setActiveScreen('profile')}
            />
          ))}

        {activeScreen === 'declarerSalon' &&
          (activeProfile !== 'CLIENT' ? (
            <AccessDeniedView
              requiredLabel="Client (déconnectez-vous de votre compte professionnel pour y accéder)"
              activeProfile={activeProfile}
              onBack={() =>
                setActiveScreen(
                  activeProfile === 'ADMIN_SYSTEME'
                    ? 'adminDashboard'
                    : activeProfile === 'PROPRIETAIRE_SALON'
                      ? 'respDashboard'
                      : 'coifDashboard'
                )
              }
            />
          ) : (
            <DeclarerSalonScreen
              currentUserId={currentUserId}
              phoneVerified={phoneVerified}
              onPhoneVerified={() => setPhoneVerified(true)}
              onSalonCreated={(newSalon, newDossier) => {
                setSalonsV3((prev) => [
                  {
                    ...newSalon,
                    estActif: false,
                    statutValidation: 'EN_ATTENTE',
                  },
                  ...prev,
                ]);
                setAdminDossiers((prev) => [newDossier, ...prev]);
                pushNotificationDedup({
                  id: `notif-salon-${newSalon.id}`,
                  dedupKey: `salon-created-${newSalon.id}`,
                  type: 'DECISION_DOSSIER_SALON',
                  titre: 'Demande de salon envoyée',
                  message: `Votre dossier pour ${newSalon.nom} (${newSalon.quartier}, ${newSalon.commune}) est en attente de vérification par l’administrateur système.`,
                  cibleProfil: 'CLIENT',
                  salonNom: newSalon.nom,
                  dateLabel: 'À l’instant',
                  lu: false,
                });
                pushNotificationDedup({
                  id: `notif-adm-salon-${newSalon.id}`,
                  dedupKey: `adm-salon-created-${newSalon.id}`,
                  type: 'DECLARATION_SALON',
                  titre: 'Nouveau dossier de salon à vérifier',
                  message: `${newSalon.nom} (${newSalon.quartier}, ${newSalon.commune}) a transmis ses 5 justificatifs privés. Examen requis avant activation.`,
                  cibleProfil: 'ADMIN_SYSTEME',
                  salonNom: newSalon.nom,
                  dateLabel: 'À l’instant',
                  lu: false,
                  auteur: newDossier.responsableNom,
                });
                appendAuditLog(
                  'DECLARATION_SALON',
                  newSalon.nom,
                  'INFO',
                  `Nouvelle déclaration soumise avec les 5 catégories de justificatifs privés (${newDossier.photosInterieurCount} photos intérieures).`,
                  newDossier.responsableNom,
                  'CLIENT'
                );
              }}
              onBack={() => setActiveScreen('profile')}
              onNavigateHome={() => setActiveScreen('dashboard')}
              onNavigateSalons={() => openSalonDetail(null)}
              onNavigateCoiffeurs={() => setActiveScreen('coiffeurs')}
              onNavigateAccount={() => setActiveScreen('profile')}
            />
          ))}

        {/* ========== ESPACE RESPONSABLE (Responsable.png — 8 écrans) ========== */}
        {activeScreen === 'respDashboard' && (
          <ResponsableDashboardScreen
            viewportMode={viewportMode}
            salon={ownerSalon}
            coiffeurs={coiffeursV3}
            reservations={reservations}
            unreadCount={unreadNotifCount}
            onNavigateNotifications={() => setActiveScreen('notifications')}
            onNavigateReservations={() => setActiveScreen('respReservations')}
            onNavigateStats={() => setActiveScreen('respStats')}
            onNavigateAvailability={() => setActiveScreen('respAvailability')}
            onNavigateAuthorizations={() => setActiveScreen('respAuthorizations')}
            onNavigateAddBarber={() => setActiveScreen('respAddBarber')}
            onNavigateAddPrestation={() => setActiveScreen('respAddPrestation')}
            onNavigateSettings={() => setActiveScreen('respSettings')}
            pendingDemandesCount={
              demandesRattachement.filter((d) => d.statut === 'EN_ATTENTE').length
            }
            onNavigateRattachements={() => setActiveScreen('rattachements')}
          />
        )}

        {activeScreen === 'respReservations' && (
          <ResponsableReservationsScreen
            viewportMode={viewportMode}
            reservations={reservations}
            coiffeurs={coiffeursV3}
            onUpdateStatus={(id, status, motif) => {
              setReservations((prev) =>
                prev.map((item) =>
                  item.id === id
                    ? {
                        ...item,
                        status,
                        annulationAuteur:
                          status === 'ANNULEE' ? 'Responsable' : item.annulationAuteur,
                        annulationMotif: motif ?? item.annulationMotif,
                      }
                    : item
                )
              );
            }}
            onBack={() => setActiveScreen('respDashboard')}
            onNavigateDashboard={() => setActiveScreen('respDashboard')}
            onNavigateAvailability={() => setActiveScreen('respAvailability')}
            onNavigateAddPrestation={() => setActiveScreen('respAddPrestation')}
            onNavigateSettings={() => setActiveScreen('respSettings')}
          />
        )}

        {activeScreen === 'respAddBarber' && (
          <ResponsableAddBarberScreen
            viewportMode={viewportMode}
            salonId={ownerSalon.id}
            onSaveBarber={(barber) => {
              setCoiffeursV3((prev) => [...prev, barber]);
              setPlatformUsers((prev) =>
                prev.some((u) => isSamePhoneNumber(u.telephone, barber.telephone))
                  ? prev.map((u) =>
                      isSamePhoneNumber(u.telephone, barber.telephone)
                        ? { ...u, role: 'COIFFEUR', salonNom: ownerSalon.nom }
                        : u
                    )
                  : [
                      {
                        id: barber.utilisateurId,
                        prenom: barber.prenom,
                        nom: barber.nom,
                        telephone: barber.telephone,
                        email: `${barber.prenom.toLowerCase()}@barberbook.gn`,
                        role: 'COIFFEUR',
                        statut: 'ACTIF',
                        creeLe: 'Aujourd’hui',
                        salonNom: ownerSalon.nom,
                      },
                      ...prev,
                    ]
              );
            }}
            onBack={() => setActiveScreen('respDashboard')}
            onNavigateDashboard={() => setActiveScreen('respDashboard')}
            onNavigateReservations={() => setActiveScreen('respReservations')}
            onNavigateAvailability={() => setActiveScreen('respAvailability')}
            onNavigateSettings={() => setActiveScreen('respSettings')}
          />
        )}

        {activeScreen === 'respAddPrestation' && (
          <ResponsableAddPrestationScreen
            viewportMode={viewportMode}
            salonId={ownerSalon.id}
            onSavePrestation={(prest) =>
              setPrestationsV3((prev) => [prest, ...prev])
            }
            onBack={() => setActiveScreen('respDashboard')}
            onNavigateDashboard={() => setActiveScreen('respDashboard')}
            onNavigateReservations={() => setActiveScreen('respReservations')}
            onNavigateAvailability={() => setActiveScreen('respAvailability')}
            onNavigateSettings={() => setActiveScreen('respSettings')}
          />
        )}

        {activeScreen === 'respAuthorizations' && (
          <ResponsableAuthorizationsScreen
            viewportMode={viewportMode}
            salonId={ownerSalon.id}
            coiffeurs={coiffeursV3}
            prestations={prestationsV3}
            onToggleAuthorization={(coiffeurId, prestationId) => {
              setCoiffeursV3((prev) =>
                prev.map((c) => {
                  if (c.id !== coiffeurId) return c;
                  const exists = c.prestationsAutoriseesIds.includes(prestationId);
                  return {
                    ...c,
                    prestationsAutoriseesIds: exists
                      ? c.prestationsAutoriseesIds.filter((id) => id !== prestationId)
                      : [...c.prestationsAutoriseesIds, prestationId],
                  };
                })
              );
            }}
            onSetAllAuthorizations={(coiffeurId, prestationIds) => {
              setCoiffeursV3((prev) =>
                prev.map((c) =>
                  c.id === coiffeurId
                    ? { ...c, prestationsAutoriseesIds: prestationIds }
                    : c
                )
              );
            }}
            onBack={() => setActiveScreen('respAvailability')}
            onNavigateDashboard={() => setActiveScreen('respDashboard')}
            onNavigateReservations={() => setActiveScreen('respReservations')}
            onNavigateAvailability={() => setActiveScreen('respAvailability')}
            onNavigateAddPrestation={() => setActiveScreen('respAddPrestation')}
            onNavigateSettings={() => setActiveScreen('respSettings')}
          />
        )}

        {activeScreen === 'respAvailability' && (
          <ResponsableAvailabilityScreen
            viewportMode={viewportMode}
            salonId={ownerSalon.id}
            coiffeurs={coiffeursV3}
            onToggleBarberActive={(barberId) => {
              setCoiffeursV3((prev) =>
                prev.map((c) =>
                  c.id === barberId
                    ? {
                        ...c,
                        estActif: !c.estActif,
                        accepteReservations: !c.estActif,
                      }
                    : c
                )
              );
            }}
            onNavigateAuthorizations={() => setActiveScreen('respAuthorizations')}
            onNavigateAddBarber={() => setActiveScreen('respAddBarber')}
            onBack={() => setActiveScreen('respDashboard')}
            onNavigateDashboard={() => setActiveScreen('respDashboard')}
            onNavigateReservations={() => setActiveScreen('respReservations')}
            onNavigateAddPrestation={() => setActiveScreen('respAddPrestation')}
            onNavigateSettings={() => setActiveScreen('respSettings')}
          />
        )}

        {activeScreen === 'respStats' && (
          <ResponsableStatsScreen
            viewportMode={viewportMode}
            reservations={reservations}
            prestations={prestationsV3}
            onBack={() => setActiveScreen('respDashboard')}
            onNavigateDashboard={() => setActiveScreen('respDashboard')}
            onNavigateReservations={() => setActiveScreen('respReservations')}
            onNavigateAvailability={() => setActiveScreen('respAvailability')}
            onNavigateAddPrestation={() => setActiveScreen('respAddPrestation')}
            onNavigateSettings={() => setActiveScreen('respSettings')}
          />
        )}

        {activeScreen === 'respSettings' && (
          <ResponsableSettingsScreen
            viewportMode={viewportMode}
            salon={ownerSalon}
            onUpdateSalon={(patch) => {
              setSalonsV3((prev) =>
                prev.map((s) =>
                  s.id === ownerSalon.id ? { ...s, ...patch } : s
                )
              );
            }}
            onNavigateDossierSalon={() => setActiveScreen('dossierSalon')}
            onNavigateGestionPrestations={() =>
              setActiveScreen('gestionPrestations')
            }
            onNavigateProfile={() => setActiveScreen('profile')}
            onBack={() => setActiveScreen('respDashboard')}
            onNavigateDashboard={() => setActiveScreen('respDashboard')}
            onNavigateReservations={() => setActiveScreen('respReservations')}
            onNavigateAvailability={() => setActiveScreen('respAvailability')}
            onNavigateAddPrestation={() => setActiveScreen('respAddPrestation')}
          />
        )}

        {/* Tiroir de navigation latéral (exactement fidèle à b100aa6f-32ed-4a4b-9d12-2a3ecd87b5c8_17538668.png) */}
        {showMenuDrawer && (
          <div
            className="absolute inset-0 z-50 bg-black/70 backdrop-blur-[3px] flex justify-start"
            onClick={() => setShowMenuDrawer(false)}
          >
            <aside
              className="relative w-[328px] max-w-[87%] h-full text-white border-r border-[#F4C852]/70 shadow-[16px_0_48px_rgba(0,0,0,0.85)] flex flex-col justify-between overflow-hidden bg-[#010716]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Fond photoréaliste fidèle à la maquette : enseigne barbier haut gauche, ruban or supérieur, pochette cuir + ciseaux droite, satin bleu nuit + arcs dorés gauche & bas */}
              <img
                src={drawerLuxuryBgImg}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover object-left-top select-none"
              />
              {/* Voile très léger uniquement au centre pour garantir une lisibilité parfaite sans masquer les rubans or ni l'enseigne */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(1,7,22,0.18) 0%, rgba(1,7,22,0.12) 22%, rgba(1,7,22,0.34) 55%, rgba(1,7,22,0.22) 100%)',
                }}
              />

              {/* Contenu du tiroir (calibré pour que TOUT s'affiche proprement à l'écran sans scroll sur mobile) */}
              <div className="relative z-20 flex-1 overflow-y-auto no-scrollbar flex flex-col justify-between">
                <div>
                  {/* Haut du drawer : Logo officiel placé à droite de l'enseigne barbier + bouton fermer X cerclé d'or */}
                  <div className="pl-[62px] pr-3.5 pt-3.5 pb-1 flex items-center justify-between gap-2">
                    <div className="flex flex-col items-start min-w-0">
                      <BarberBookEmblem className="h-[46px] w-auto object-contain shrink-0 drop-shadow-[0_2px_12px_rgba(244,200,82,0.45)]" />
                      <p className="text-[9.5px] font-medium text-[#E5ECF7] tracking-wide truncate -mt-0.5 drop-shadow">
                        Réservez. Coiffez. Profitez.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowMenuDrawer(false)}
                      className="w-[42px] h-[42px] rounded-full bg-[#040E21]/90 hover:bg-[#11264A] border-[2px] border-[#F5C544] shadow-[0_0_16px_rgba(245,197,68,0.45)] flex items-center justify-center text-white shrink-0 cursor-pointer transition-colors"
                      aria-label="Fermer le menu"
                    >
                      <X className="w-5 h-5" strokeWidth={2.6} />
                    </button>
                  </div>

                  {/* Bandeau profil (avatar avec double halo or + pastille couronne + Voir mon profil >) */}
                  <div className="relative pl-6 pr-3.5 pt-3.5 pb-3 flex items-center gap-3">
                    <div className="relative shrink-0">
                      <div className="w-[76px] h-[76px] rounded-full p-[3px] bg-gradient-to-tr from-[#9E6510] via-[#FFF6C8] to-[#F4BC30] shadow-[0_0_24px_rgba(244,200,82,0.6)]">
                        <img
                          src={drawerAvatarImg}
                          alt="Profil"
                          className="w-full h-full rounded-full object-cover object-top"
                        />
                      </div>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-0.5 left-3.5 w-5 h-2.5 rounded-full bg-white/85 blur-[2.5px]"
                      />
                      <span className="absolute -bottom-0.5 -right-0.5 w-[27px] h-[27px] rounded-full bg-[#051126] border-[1.8px] border-[#F5C544] flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.75)]">
                        <Crown className="w-3.5 h-3.5 text-[#F5C544] fill-[#F5C544]" />
                      </span>
                    </div>

                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="text-[15px] font-extrabold tracking-wide text-white uppercase truncate drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
                        {activeProfile === 'ADMIN_SYSTEME'
                          ? 'Administrateur Système'
                          : 'Mamadou Diallo'}
                      </p>
                      <p className="text-[12px] font-bold text-[#FFE57A] flex items-center gap-1.5 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                        <Crown className="w-3.5 h-3.5 text-[#F5C544] fill-[#F5C544] shrink-0" />
                        <span>
                          {activeProfile === 'ADMIN_SYSTEME'
                            ? 'Supervision plateforme'
                            : activeProfile === 'PROPRIETAIRE_SALON'
                              ? 'Responsable salon'
                              : activeProfile === 'COIFFEUR'
                                ? 'Coiffeur / Apprenti'
                                : 'Client'}
                        </span>
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setShowMenuDrawer(false);
                          setActiveScreen(
                            activeProfile === 'ADMIN_SYSTEME'
                              ? 'adminSettings'
                              : activeProfile === 'PROPRIETAIRE_SALON'
                                ? 'respSettings'
                                : activeProfile === 'COIFFEUR'
                                  ? 'coifProfile'
                                  : 'profile'
                          );
                        }}
                        className="mt-1 inline-flex items-center gap-1.5 px-3.5 h-[28px] rounded-full bg-[#030D20]/92 border-[1.5px] border-[#F5C544] text-[#FFE88F] text-[11px] font-bold hover:bg-[#F5C544]/15 shadow-[0_0_12px_rgba(245,197,68,0.22)] cursor-pointer transition-colors"
                      >
                        <span>
                          {activeProfile === 'ADMIN_SYSTEME'
                            ? 'Paramètres système'
                            : 'Voir mon profil'}
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#FFE88F]" strokeWidth={2.6} />
                      </button>
                    </div>
                  </div>

                  {/* Liste des liens en pilules (exactement fidèle à la maquette) */}
                  <nav className="pl-5 pr-3.5 py-0.5 space-y-[6px]">
                    {(activeProfile === 'ADMIN_SYSTEME'
                      ? [
                          { label: 'Tableau de bord', dest: 'adminDashboard' as const, icon: Home },
                          { label: 'Salons', dest: 'adminSalons' as const, icon: Store },
                          {
                            label: 'Dossiers à vérifier',
                            dest: 'adminDossiers' as const,
                            icon: ClipboardCheck,
                            badge: adminDossiers.filter((d) => d.statut === 'EN_ATTENTE').length,
                          },
                          { label: 'Utilisateurs', dest: 'adminUsers' as const, icon: Users },
                          { label: 'Réservations', dest: 'adminReservations' as const, icon: Calendar },
                          { label: 'Activités & Audit', dest: 'adminAudit' as const, icon: Activity },
                          {
                            label: 'Notifications',
                            dest: 'adminNotifications' as const,
                            icon: Bell,
                            badge: adminUnreadAlertsCount,
                          },
                          { label: 'Statistiques', dest: 'adminStats' as const, icon: BarChart3 },
                          { label: 'Paramètres', dest: 'adminSettings' as const, icon: Settings },
                        ]
                      : activeProfile === 'PROPRIETAIRE_SALON'
                      ? [
                          { label: 'Tableau de bord', dest: 'respDashboard' as const, icon: Home },
                          { label: 'Gestion des réservations', dest: 'respReservations' as const, icon: Calendar },
                          { label: 'Disponibilités équipe', dest: 'respAvailability' as const, icon: Users },
                          { label: 'Autorisations coiffeurs', dest: 'respAuthorizations' as const, icon: ShieldCheck },
                          { label: 'Ajouter un coiffeur', dest: 'respAddBarber' as const, icon: UserPlus },
                          { label: 'Ajouter une prestation', dest: 'respAddPrestation' as const, icon: Scissors },
                          { label: 'Demandes de rattachement', dest: 'rattachements' as const, icon: Briefcase, badge: demandesRattachement.filter((d) => d.statut === 'EN_ATTENTE').length },
                          { label: 'Statistiques', dest: 'respStats' as const, icon: BarChart3 },
                          { label: 'Paramètres du salon', dest: 'respSettings' as const, icon: Settings },
                          { label: 'Notifications', dest: 'notifications' as const, icon: Bell, badge: unreadNotifCount },
                        ]
                      : activeProfile === 'COIFFEUR'
                        ? [
                            { label: 'Accueil', dest: 'coifDashboard' as const, icon: Home },
                            { label: 'Mon planning', dest: 'coifPlanning' as const, icon: Calendar },
                            { label: 'Mes disponibilités', dest: 'coifAvailability' as const, icon: Clock },
                            { label: 'Mon salon', dest: 'rattachements' as const, icon: Briefcase },
                            { label: 'Notifications', dest: 'notifications' as const, icon: Bell, badge: unreadNotifCount },
                            { label: 'Mon profil professionnel', dest: 'coifProfile' as const, icon: User },
                          ]
                        : [
                            {
                              label: 'Accueil',
                              dest: isClientAuthenticated
                                ? ('dashboard' as const)
                                : ('accueil' as const),
                              icon: Home,
                            },
                            { label: 'Réserver un rendez-vous', dest: 'dateHeure' as const, icon: Calendar },
                            { label: 'Prestations', dest: 'prestations' as const, icon: Star },
                            { label: 'Salons', dest: 'salons' as const, icon: Scissors },
                            { label: 'Historique & rendez-vous', dest: 'reservations' as const, icon: History },
                            { label: 'Je travaille dans un salon', dest: 'rattachements' as const, icon: Briefcase },
                            { label: 'Déclarer un salon', dest: 'declarerSalon' as const, icon: ShieldCheck },
                            { label: 'Notifications', dest: 'notifications' as const, icon: Bell, badge: unreadNotifCount },
                            { label: 'Mon profil', dest: 'profile' as const, icon: User },
                          ]
                    ).map((item) => {
                      const Icon = item.icon;
                      const isActive =
                        activeScreen === item.dest ||
                        ((item.dest === 'accueil' || item.dest === 'dashboard') &&
                          activeScreen === 'dashboard');
                      const isFilledGold =
                        item.dest === 'prestations' ||
                        item.dest === 'notifications' ||
                        item.dest === 'adminNotifications' ||
                        item.dest === 'profile' ||
                        item.dest === 'accueil' ||
                        item.dest === 'coifDashboard' ||
                        item.dest === 'respDashboard' ||
                        item.dest === 'adminDashboard' ||
                        item.dest === 'declarerSalon';
                      return (
                        <button
                          key={item.dest}
                          type="button"
                          onClick={() => {
                            setShowMenuDrawer(false);
                            setPreviewState('none');
                            if (item.dest === 'dateHeure') setBookingInitialStep(1);
                            setActiveScreen(item.dest);
                          }}
                          className={`relative w-full px-3.5 rounded-full flex items-center gap-3 text-left transition-all cursor-pointer overflow-hidden ${
                            isActive
                              ? 'h-[43px] text-[#040B16] font-extrabold border-[1.5px] border-[#FFF6C8] shadow-[0_0_22px_rgba(244,192,56,0.58)]'
                              : 'h-[37px] bg-[#030B1B]/88 hover:bg-[#0D2144]/95 border border-[#6C90C9]/50 hover:border-[#F5C544]/80 text-white font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                          }`}
                          style={
                            isActive
                              ? {
                                  background:
                                    'linear-gradient(180deg, #FFF1AD 0%, #F7C63E 32%, #E19D1C 68%, #F8CC4E 100%)',
                                }
                              : undefined
                          }
                        >
                          {isActive && (
                            <>
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[54%] h-[6px] bg-white/75 blur-[4px]"
                              />
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-[46%] h-[5px] bg-[#FFF8C8]/90 blur-[3px]"
                              />
                            </>
                          )}
                          <Icon
                            className={`w-[19px] h-[19px] shrink-0 relative z-10 ${
                              isActive
                                ? 'text-[#040B16]'
                                : 'text-[#F6C43C] drop-shadow-[0_1px_4px_rgba(245,197,68,0.45)]'
                            }`}
                            strokeWidth={2.2}
                            fill={isFilledGold ? 'currentColor' : 'none'}
                          />
                          <span className="text-[13px] truncate flex items-center gap-2 flex-1 min-w-0 relative z-10">
                            <span className="truncate">{item.label}</span>
                            {item.badge && item.badge > 0 ? (
                              <span className="min-w-[19px] h-[19px] px-1 rounded-full bg-[#EF4444] text-white text-[10px] font-extrabold flex items-center justify-center shrink-0 shadow-[0_2px_6px_rgba(239,68,68,0.68)]">
                                {item.badge}
                              </span>
                            ) : null}
                          </span>
                          <ChevronRight
                            className={`w-4 h-4 shrink-0 relative z-10 ${
                              isActive ? 'text-[#040B16]' : 'text-[#F5C544]'
                            }`}
                            strokeWidth={2.8}
                          />
                        </button>
                      );
                    })}
                    {activeProfile === 'ADMIN_SYSTEME' && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowMenuDrawer(false);
                          showToast(
                            'info',
                            'Aide & Support Administrateur',
                            'Support technique système BarberBook : support-admin@barberbook.gn · (+224) 620 00 00 00.'
                          );
                        }}
                        className="relative w-full h-[37px] px-3.5 rounded-full flex items-center gap-3 text-left transition-all cursor-pointer bg-[#030B1B]/88 hover:bg-[#0D2144]/95 border border-[#6C90C9]/50 hover:border-[#F5C544]/80 text-white font-semibold"
                      >
                        <HelpCircle
                          className="w-[19px] h-[19px] shrink-0 text-[#F6C43C]"
                          strokeWidth={2.2}
                        />
                        <span className="text-[13px] truncate flex-1">Aide & Support</span>
                        <ChevronRight className="w-4 h-4 shrink-0 text-[#F5C544]" strokeWidth={2.8} />
                      </button>
                    )}
                  </nav>
                </div>

                {/* Pied du drawer : ligne dorée lumineuse + Se déconnecter + devise BarberBook */}
                <div className="relative z-20 pl-5 pr-3.5 pt-2.5 pb-4 space-y-2.5 shrink-0">
                  <div className="relative h-[2px] w-full">
                    <div
                      className="h-[1.8px] w-full rounded-full"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(244,200,82,0.18) 0%, #FFE68A 46%, #FFFFFF 50%, #F4C038 56%, rgba(244,200,82,0.18) 100%)',
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-1 left-[44%] -translate-x-1/2 w-16 h-3 rounded-full bg-[#FFE68A]/80 blur-[4px]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full h-[42px] rounded-full bg-[#030C1E]/90 hover:bg-[#0F264A] border-[1.7px] border-[#F5C544] shadow-[0_0_16px_rgba(245,197,68,0.24)] text-[#FFE88F] text-[13px] font-bold inline-flex items-center justify-center gap-2.5 cursor-pointer transition-colors"
                  >
                    <LogOut className="w-4 h-4 text-[#F5C544]" strokeWidth={2.4} />
                    <span>Se déconnecter</span>
                  </button>

                  <div className="flex items-center justify-center gap-2.5 pt-0.5">
                    <span
                      className="h-[1.2px] w-9"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(244,200,82,0) 0%, rgba(245,197,68,0.95) 100%)',
                      }}
                    />
                    <p className="text-[10.5px] text-center text-[#E8EEF8] italic leading-snug drop-shadow">
                      Avec <strong className="text-white not-italic">BarberBook</strong>,
                      <br />
                      votre style est notre{' '}
                      <strong className="text-[#F5C544] not-italic">priorité</strong>
                    </p>
                    <span
                      className="h-[1.2px] w-9"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(245,197,68,0.95) 0%, rgba(244,200,82,0) 100%)',
                      }}
                    />
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* Menu rapide du bouton central « + Ajouter » (Espace Responsable) */}
        {showRespQuickAdd && (
          <div
            className="absolute inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end justify-center p-4"
            onClick={() => setShowRespQuickAdd(false)}
          >
            <div
              className="w-full max-w-[400px] rounded-3xl bg-white p-5 shadow-2xl border border-[#E6ECF4] space-y-2.5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-[16px] font-extrabold text-[#081A33]">
                  Actions rapides · Responsable
                </h3>
                <button
                  type="button"
                  onClick={() => setShowRespQuickAdd(false)}
                  className="p-1.5 rounded-full hover:bg-[#F1F5F9] cursor-pointer"
                  aria-label="Fermer"
                >
                  <X className="w-4 h-4 text-[#081A33]" />
                </button>
              </div>
              {[
                {
                  label: 'Ajouter un coiffeur',
                  sub: 'Intégrer un nouveau membre',
                  icon: UserPlus,
                  dest: 'respAddBarber' as const,
                },
                {
                  label: 'Ajouter une prestation',
                  sub: 'Tarif GNF & durée',
                  icon: Scissors,
                  dest: 'respAddPrestation' as const,
                },
                {
                  label: 'Autorisations des coiffeurs',
                  sub: 'Prestations autorisées par membre',
                  icon: ShieldCheck,
                  dest: 'respAuthorizations' as const,
                },
                {
                  label: 'Disponibilités de l’équipe',
                  sub: 'Créneaux horaires & statuts',
                  icon: Clock,
                  dest: 'respAvailability' as const,
                },
                {
                  label: 'Statistiques du salon',
                  sub: 'Activité & top prestations',
                  icon: BarChart3,
                  dest: 'respStats' as const,
                },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.dest}
                    type="button"
                    onClick={() => {
                      setShowRespQuickAdd(false);
                      setActiveScreen(action.dest);
                    }}
                    className="w-full flex items-center gap-3 p-3 rounded-2xl bg-[#F4F7FC] hover:bg-[#E7EFFA] border border-[#DCE5F2] text-left transition-colors cursor-pointer"
                  >
                    <span className="w-10 h-10 rounded-full bg-[#081A33] text-[#F4C852] flex items-center justify-center shrink-0">
                      <Icon className="w-4.5 h-4.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13.5px] font-extrabold text-[#081A33]">
                        {action.label}
                      </p>
                      <p className="text-[11px] text-[#64748B]">{action.sub}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Overlays d'états transversaux pilotés par la barre externe (PDF p. 19 #41–#47) */}
        {previewState === 'loading' && (
          <div className="absolute inset-0 z-40">
            <LoadingStateView />
          </div>
        )}
        {previewState === 'networkError' && (
          <div className="absolute inset-0 z-40">
            <NetworkErrorView
              onRetry={() => {
                setPreviewState('none');
                showToast('success', 'Connexion rétablie', 'Données synchronisées.');
              }}
              onBack={() => setPreviewState('none')}
            />
          </div>
        )}
        {previewState === 'accessDenied' && (
          <div className="absolute inset-0 z-40">
            <AccessDeniedView
              requiredLabel="Responsable salon"
              activeProfile={activeProfile}
              onBack={() => setPreviewState('none')}
            />
          </div>
        )}

        {/* ========== ESPACE COIFFEUR / APPRENTI (Espace_coiffeur.png) ========== */}
        {(() => {
          const activeBarber =
            coiffeursV3.find((c) => c.id === 'c-bb-2') ?? coiffeursV3[0];
          const selectedCoifRes =
            reservations.find((r) => r.id === selectedCoifResId) ??
            reservations[0];

          return (
            <>
              {activeScreen === 'coifDashboard' && (
                <CoiffeurDashboardScreen
                  viewportMode={viewportMode}
                  barber={activeBarber}
                  salon={ownerSalon}
                  reservations={reservations}
                  unreadCount={unreadNotifCount}
                  onSelectReservation={(item) => {
                    setSelectedCoifResId(item.id);
                    setActiveScreen('coifDetail');
                  }}
                  onNavigatePlanning={() => setActiveScreen('coifPlanning')}
                  onNavigateNotifications={() => setActiveScreen('notifications')}
                  onNavigateRattachements={() => setActiveScreen('rattachements')}
                  onNavigateProfile={() => setActiveScreen('coifProfile')}
                />
              )}

              {activeScreen === 'coifPlanning' && (
                <CoiffeurPlanningScreen
                  viewportMode={viewportMode}
                  reservations={reservations}
                  onSelectReservation={(item) => {
                    setSelectedCoifResId(item.id);
                    setActiveScreen('coifDetail');
                  }}
                  onNavigateAvailability={() =>
                    setActiveScreen('coifAvailability')
                  }
                  onBack={() => setActiveScreen('coifDashboard')}
                  onNavigateDashboard={() => setActiveScreen('coifDashboard')}
                  onNavigateProfile={() => setActiveScreen('coifProfile')}
                />
              )}

              {activeScreen === 'coifDetail' && selectedCoifRes && (
                <CoiffeurAppointmentDetailScreen
                  viewportMode={viewportMode}
                  reservation={selectedCoifRes}
                  barber={activeBarber}
                  onMarkDone={(id) => {
                    setReservations((prev) =>
                      prev.map((item) =>
                        item.id === id ? { ...item, status: 'TERMINEE' } : item
                      )
                    );
                  }}
                  onOpenStatusUpdate={() => setActiveScreen('coifStatus')}
                  onBack={() => setActiveScreen('coifPlanning')}
                  onNavigateDashboard={() => setActiveScreen('coifDashboard')}
                  onNavigatePlanning={() => setActiveScreen('coifPlanning')}
                  onNavigateProfile={() => setActiveScreen('coifProfile')}
                />
              )}

              {activeScreen === 'coifStatus' && selectedCoifRes && (
                <CoiffeurUpdateStatusScreen
                  viewportMode={viewportMode}
                  reservation={selectedCoifRes}
                  onSaveStatus={(id, status, motif) => {
                    setReservations((prev) =>
                      prev.map((item) =>
                        item.id === id
                          ? {
                              ...item,
                              status,
                              annulationAuteur:
                                status === 'ANNULEE'
                                  ? 'Coiffeur'
                                  : item.annulationAuteur,
                              annulationMotif: motif ?? item.annulationMotif,
                            }
                          : item
                      )
                    );
                  }}
                  onBack={() => setActiveScreen('coifDetail')}
                  onNavigateDashboard={() => setActiveScreen('coifDashboard')}
                  onNavigatePlanning={() => setActiveScreen('coifPlanning')}
                  onNavigateProfile={() => setActiveScreen('coifProfile')}
                />
              )}

              {activeScreen === 'coifAvailability' && (
                <CoiffeurAvailabilityScreen
                  viewportMode={viewportMode}
                  onBack={() => setActiveScreen('coifPlanning')}
                  onNavigateDashboard={() => setActiveScreen('coifDashboard')}
                  onNavigatePlanning={() => setActiveScreen('coifPlanning')}
                  onNavigateProfile={() => setActiveScreen('coifProfile')}
                />
              )}

              {activeScreen === 'coifProfile' && (
                <CoiffeurProProfileScreen
                  viewportMode={viewportMode}
                  barber={activeBarber}
                  salon={ownerSalon}
                  onNavigateRattachements={() => setActiveScreen('rattachements')}
                  onNavigateAvailability={() =>
                    setActiveScreen('coifAvailability')
                  }
                  onNavigateProfile={() => setActiveScreen('profile')}
                  onLogout={() => {
                    setActiveProfile('CLIENT');
                    setSelectedSalonIdForNav(null);
                    setShowLogoutSuccess(true);
                  }}
                  onBack={() => setActiveScreen('coifDashboard')}
                  onNavigateDashboard={() => setActiveScreen('coifDashboard')}
                  onNavigatePlanning={() => setActiveScreen('coifPlanning')}
                />
              )}
            </>
          );
        })()}

        {/* ========== ESPACE ADMINISTRATEUR SYSTÈME (Extension V3.0 — 8 modules) ========== */}
        {activeScreen.startsWith('admin') && activeProfile !== 'ADMIN_SYSTEME' ? (
          <AccessDeniedView
            requiredLabel="Administrateur Système (compte géré exclusivement par le système)"
            activeProfile={activeProfile}
            onBack={() =>
              setActiveScreen(
                activeProfile === 'PROPRIETAIRE_SALON'
                  ? 'respDashboard'
                  : activeProfile === 'COIFFEUR'
                    ? 'coifDashboard'
                    : 'dashboard'
              )
            }
          />
        ) : (
          <>
            {activeScreen === 'adminDashboard' && (
              <AdminDashboardScreen
                viewportMode={viewportMode}
                salons={salonsV3}
                coiffeurs={coiffeursV3}
                users={platformUsers}
                reservations={reservations}
                dossiers={adminDossiers}
                auditLogs={auditLogs}
                unreadAlertsCount={adminUnreadAlertsCount}
                onNavigate={navigateAdmin}
                onOpenDossier={(dossierId) => {
                  setSelectedAdminDossierId(dossierId);
                  setActiveScreen('adminDossiers');
                }}
              />
            )}

            {activeScreen === 'adminSalons' && (
              <AdminSalonsScreen
                viewportMode={viewportMode}
                salons={salonsV3}
                dossiers={adminDossiers}
                onToggleSalonStatus={handleToggleSalonStatus}
                onOpenDossierBySalon={(salonId) => {
                  const found = adminDossiers.find((d) => d.salonId === salonId);
                  setSelectedAdminDossierId(found?.id ?? null);
                  setActiveScreen('adminDossiers');
                }}
                onBack={() => setActiveScreen('adminDashboard')}
                onNavigate={navigateAdmin}
              />
            )}

            {activeScreen === 'adminDossiers' && (
              <AdminDossiersScreen
                viewportMode={viewportMode}
                dossiers={adminDossiers}
                initialSelectedDossierId={selectedAdminDossierId}
                onDecision={handleAdminDossierDecision}
                onBack={() => setActiveScreen('adminDashboard')}
                onNavigate={navigateAdmin}
              />
            )}

            {activeScreen === 'adminUsers' && (
              <AdminUsersScreen
                viewportMode={viewportMode}
                users={platformUsers}
                onChangeUserStatus={handleChangeUserStatus}
                onBack={() => setActiveScreen('adminDashboard')}
                onNavigate={navigateAdmin}
              />
            )}

            {activeScreen === 'adminReservations' && (
              <AdminReservationsScreen
                viewportMode={viewportMode}
                reservations={reservations}
                onBack={() => setActiveScreen('adminDashboard')}
                onNavigate={navigateAdmin}
              />
            )}

            {activeScreen === 'adminAudit' && (
              <AdminAuditScreen
                viewportMode={viewportMode}
                auditLogs={auditLogs}
                onBack={() => setActiveScreen('adminDashboard')}
                onNavigate={navigateAdmin}
              />
            )}

            {activeScreen === 'adminNotifications' && (
              <AdminNotificationsScreen
                viewportMode={viewportMode}
                notifications={notificationsV3.filter(
                  (n) => n.cibleProfil === 'ADMIN_SYSTEME'
                )}
                onMarkRead={(id) => {
                  setNotificationsV3((prev) =>
                    prev.map((n) => (n.id === id ? { ...n, lu: true } : n))
                  );
                }}
                onMarkAllRead={() => {
                  setNotificationsV3((prev) =>
                    prev.map((n) =>
                      n.cibleProfil === 'ADMIN_SYSTEME' ? { ...n, lu: true } : n
                    )
                  );
                }}
                onBack={() => setActiveScreen('adminDashboard')}
                onNavigate={navigateAdmin}
              />
            )}

            {activeScreen === 'adminStats' && (
              <AdminStatsScreen
                viewportMode={viewportMode}
                salons={salonsV3}
                users={platformUsers}
                reservations={reservations}
                onBack={() => setActiveScreen('adminDashboard')}
                onNavigate={navigateAdmin}
              />
            )}

            {activeScreen === 'adminSettings' && (
              <AdminSettingsScreen
                viewportMode={viewportMode}
                settings={platformSettings}
                onSaveSettings={handleSaveSettings}
                onLogout={handleLogout}
                onBack={() => setActiveScreen('adminDashboard')}
                onNavigate={navigateAdmin}
              />
            )}
          </>
        )}

        {/* Écran de confirmation de déconnexion (Espace_coiffeur.png — blanc + vague or + footer bleu nuit) */}
        {showLogoutSuccess && (
          <div className="absolute inset-0 z-50 bg-white text-[#081A33] flex flex-col justify-between overflow-hidden">
            {/* Bande supérieure bleu nuit compacte */}
            <div className="relative h-[86px] bg-[#06142A] shrink-0 overflow-hidden">
              <svg
                viewBox="0 0 430 34"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 w-full h-[26px]"
              >
                <path
                  d="M0,10 C120,34 300,34 430,8 L430,34 L0,34 Z"
                  fill="#FFFFFF"
                />
                <path
                  d="M0,4 C120,28 300,28 430,2 L430,8 C300,34 120,34 0,10 Z"
                  fill="#F4C041"
                />
              </svg>
            </div>

            {/* Contenu central avec confettis dorés */}
            <div className="relative flex-1 flex flex-col items-center justify-center px-6 text-center">
              <div className="relative mb-5">
                <span className="absolute -top-3 -left-6 w-2.5 h-2.5 rotate-12 rounded-[2px] bg-[#F4C041]" />
                <span className="absolute -top-4 right-0 w-2 h-2 rounded-full bg-[#FDE68A]" />
                <span className="absolute top-2 -right-8 w-3 h-1.5 -rotate-45 rounded-[2px] bg-[#D9951B]" />
                <span className="absolute bottom-1 -left-8 w-2 h-3 rotate-45 rounded-[2px] bg-[#FCE28D]" />
                <span className="absolute -bottom-2 right-1 w-2.5 h-2.5 rotate-12 rounded-[2px] bg-[#F4C041]" />
                <div className="w-[88px] h-[88px] rounded-full bg-[#22C55E] flex items-center justify-center shadow-[0_12px_28px_rgba(34,197,94,0.35)]">
                  <CheckCircle2 className="w-12 h-12 text-white" strokeWidth={2.8} />
                </div>
              </div>

              <h2 className="text-[24px] font-extrabold text-[#081A33]">
                Déconnexion réussie !
              </h2>
              <p className="mt-1.5 text-[13.5px] font-medium text-[#475569] max-w-[290px]">
                Merci d’avoir utilisé BarberBook. Vous pouvez maintenant revenir
                à l’accueil principal en profil <strong>Client</strong> pour
                réserver ou vous reconnecter.
              </p>

              <div className="mt-6 w-full max-w-[300px] space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowLogoutSuccess(false);
                    setActiveProfile('CLIENT');
                    setActiveScreen('accueil');
                  }}
                  className="w-full h-[48px] rounded-full text-[14px] font-extrabold text-[#081528] border border-[#FFF2BE] shadow-[0_8px_20px_rgba(244,200,82,0.38)] cursor-pointer"
                  style={{
                    background:
                      'linear-gradient(180deg, #FCE79A 0%, #F4C041 55%, #D9951B 100%)',
                  }}
                >
                  Accueil principal (Client) →
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowLogoutSuccess(false);
                    setActiveScreen('login');
                  }}
                  className="w-full h-[42px] rounded-full bg-white border border-[#94A3B8] hover:border-[#081A33] text-[#081A33] text-[12.5px] font-bold cursor-pointer"
                >
                  Se reconnecter
                </button>
              </div>
            </div>

            {/* Footer bleu nuit avec vague dorée et logo BarberBook */}
            <div className="relative bg-[#06142A] text-white pt-10 pb-8 px-6 shrink-0 flex items-center justify-center gap-3 overflow-hidden">
              <svg
                viewBox="0 0 430 34"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 w-full h-[28px]"
              >
                <path
                  d="M0,0 L430,0 L430,22 C300,0 130,36 0,14 Z"
                  fill="#FFFFFF"
                />
                <path
                  d="M0,14 C130,36 300,0 430,22 L430,28 C300,6 130,42 0,20 Z"
                  fill="#F4C041"
                />
              </svg>
              <div className="flex flex-col items-center gap-1 relative z-10">
                <img
                  src="/assets/aistudio/barberbook_logo_03b92fc1.png"
                  alt="BarberBook"
                  className="h-[56px] w-auto object-contain"
                />
                <p className="text-[10.5px] text-[#DCE5F2]">
                  Réservez. Stylisez. Recommencez.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
      </BarberNavProvider>
    </main>
  );
}

export default function App() {
  return (
    <BarberToastProvider>
      <AppContent />
    </BarberToastProvider>
  );
}
