import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Eye,
  FileText,
  Lock,
  MapPin,
  Phone,
  Scissors,
  Search,
  ShieldCheck,
  Store,
  TrendingUp,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import type {
  AuditLogEntryV3,
  CoiffeurV3,
  PlatformUserV3,
  SalonDossierDocument,
  SalonDossierV3,
  SalonV3,
  SalonValidationStatus,
} from '../../types';
import type { ReservationItem } from '../MesReservationsScreen';
import { MockupPageHeader, MockupPageHero } from '../../components/BarberGoldWave';
import { BarberBottomNav } from '../../components/BarberBottomNav';
import { useBarberToast } from '../../components/BarberToast';
import heroSalonsBrightImg from '../../assets/images/hero_salons_bright_1798193211784.jpg';

const GOLD_BTN_STYLE = {
  background: 'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
};

function statusBadgeMeta(status: SalonValidationStatus): {
  label: string;
  classes: string;
} {
  switch (status) {
    case 'APPROUVE':
      return {
        label: 'Actif',
        classes: 'bg-[#ECFDF5] border-[#6EE7B7] text-[#047857]',
      };
    case 'CORRECTIONS_DEMANDEES':
      return {
        label: 'Corrections',
        classes: 'bg-[#FFFBEB] border-[#FCD34D] text-[#B45309]',
      };
    case 'REJETE':
      return {
        label: 'Rejeté',
        classes: 'bg-[#FEF2F2] border-[#FCA5A5] text-[#B91C1C]',
      };
    case 'SUSPENDU':
      return {
        label: 'Suspendu',
        classes: 'bg-[#F1F5F9] border-[#CBD5E1] text-[#334155]',
      };
    case 'EN_ATTENTE':
    default:
      return {
        label: 'En attente',
        classes: 'bg-[#FEF3C7] border-[#F59E0B]/60 text-[#92400E]',
      };
  }
}

/* ============================================================
 * ÉCRAN 2 : TABLEAU DE BORD GÉNÉRAL (ADMIN_SYSTEME)
 * ============================================================ */
interface AdminDashboardScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  salons: SalonV3[];
  coiffeurs: CoiffeurV3[];
  users: PlatformUserV3[];
  reservations: ReservationItem[];
  dossiers: SalonDossierV3[];
  auditLogs: AuditLogEntryV3[];
  unreadAlertsCount: number;
  onNavigate: (dest: string) => void;
  onOpenDossier: (dossierId: string) => void;
}

export const AdminDashboardScreen: React.FC<AdminDashboardScreenProps> = ({
  viewportMode,
  salons,
  coiffeurs,
  users,
  reservations,
  dossiers,
  unreadAlertsCount,
  onNavigate,
  onOpenDossier,
}) => {
  const isDesktop = viewportMode === 'desktop';
  const pendingDossiers = dossiers.filter((d) => d.statut === 'EN_ATTENTE');
  const activeSalonsCount = salons.filter((s) => s.estActif).length;
  const clientsCount = users.filter((u) => u.role === 'CLIENT').length;

  const navActions = {
    onHome: () => onNavigate('adminDashboard'),
    onSecond: () => onNavigate('adminSalons'),
    onCenter: () => onNavigate('adminDossiers'),
    onCoiffeurs: () => onNavigate('adminStats'),
    onAccount: () => onNavigate('adminSettings'),
  };

  return (
    <div className="relative flex flex-col w-full h-full bg-[#F4F7FC] text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader
        showLogo
        rightAction={
          <button
            type="button"
            onClick={() => onNavigate('adminNotifications')}
            aria-label="Notifications administrateur"
            className="relative w-10 h-10 rounded-full bg-[#0A1F3D]/85 border border-[#F4C852]/55 flex items-center justify-center text-white cursor-pointer hover:bg-[#143059] transition-colors"
          >
            <Bell className="w-[19px] h-[19px]" />
            {unreadAlertsCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-[#EF4444] text-white text-[10px] font-extrabold flex items-center justify-center shadow">
                {unreadAlertsCount}
              </span>
            )}
          </button>
        }
      />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-[#F4F7FC]">
        <MockupPageHero
          title="Bonjour, Admin !"
          subtitle="Voici l’état global de la plateforme"
        />

        <div
          className={`mx-auto px-4 pt-3 pb-6 space-y-3.5 ${
            isDesktop ? 'max-w-[1000px] px-7' : 'max-w-[640px]'
          }`}
        >
          {/* 2×2 Cartes KPI blanches fidèles à la maquette #2 */}
          <div className="grid grid-cols-2 gap-3">
            {[
              {
                label: 'Salons actifs',
                value: activeSalonsCount,
                trend: '+2.1%',
                icon: Store,
                dest: 'adminSalons',
              },
              {
                label: 'Réservations',
                value: reservations.length,
                trend: '+7.5%',
                icon: Calendar,
                dest: 'adminReservations',
              },
              {
                label: 'Clients inscrits',
                value: clientsCount,
                trend: '+6.3%',
                icon: Users,
                dest: 'adminUsers',
              },
              {
                label: 'Coiffeurs',
                value: coiffeurs.length,
                trend: '+1.8%',
                icon: Scissors,
                dest: 'adminSalons',
              },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <button
                  key={kpi.label}
                  type="button"
                  onClick={() => onNavigate(kpi.dest)}
                  className="rounded-2xl bg-white border border-[#DCE5F2] p-3.5 text-center shadow-[0_6px_18px_rgba(8,26,51,0.06)] hover:border-[#F4C852] transition-all cursor-pointer flex flex-col items-center justify-center gap-1"
                >
                  <Icon className="w-6 h-6 text-[#0A254E]" strokeWidth={2.2} />
                  <p className="text-[11.5px] font-bold text-[#334155]">
                    {kpi.label}
                  </p>
                  <p className="text-[26px] font-black text-[#081A33] leading-none tracking-tight">
                    {kpi.value}
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] text-[10px] font-extrabold">
                    <TrendingUp className="w-3 h-3" />
                    {kpi.trend}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Carte graphique sombre : Activité des 30 derniers jours */}
          <div className="rounded-3xl bg-gradient-to-br from-[#06142A] via-[#0A1F3D] to-[#040E1F] text-white p-4 border border-[#F4C852]/35 shadow-[0_14px_30px_rgba(5,16,35,0.28)]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-[14px] font-extrabold text-white">
                  Activité des 30 derniers jours
                </h3>
                <div className="mt-1.5 flex items-center gap-3 text-[10.5px] font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-[#FDE68A]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F4C041]" />
                    Réservations
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#93C5FD]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8]" />
                    Clients
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-[#E2E8F0]">
                En direct
              </span>
            </div>

            <div className="mt-2 h-[126px] w-full">
              <svg
                viewBox="0 0 320 120"
                className="w-full h-full overflow-visible"
                aria-label="Courbe d'activité des 30 derniers jours"
              >
                <defs>
                  <linearGradient id="admGoldArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F4C041" stopOpacity="0.48" />
                    <stop offset="100%" stopColor="#F4C041" stopOpacity="0.02" />
                  </linearGradient>
                  <linearGradient id="admBlueArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.42" />
                    <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                {/* Lignes de repère */}
                {[
                  ['3k', 18],
                  ['2k', 48],
                  ['1k', 78],
                  ['0k', 106],
                ].map(([label, y]) => (
                  <g key={label}>
                    <text
                      x="0"
                      y={Number(y) + 3}
                      fill="#94A3B8"
                      fontSize="9"
                      fontWeight="600"
                    >
                      {label}
                    </text>
                    <line
                      x1="22"
                      y1={y}
                      x2="314"
                      y2={y}
                      stroke="rgba(148,163,184,0.2)"
                      strokeDasharray="3 3"
                    />
                  </g>
                ))}
                {/* Aire Clients (Bleue) */}
                <path
                  d="M24,96 L64,90 L104,94 L144,80 L184,84 L224,62 L264,54 L312,38 L312,106 L24,106 Z"
                  fill="url(#admBlueArea)"
                />
                <path
                  d="M24,96 L64,90 L104,94 L144,80 L184,84 L224,62 L264,54 L312,38"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Aire Réservations (Or) */}
                <path
                  d="M24,84 L64,70 L104,76 L144,58 L184,64 L224,42 L264,34 L312,18 L312,106 L24,106 Z"
                  fill="url(#admGoldArea)"
                />
                <path
                  d="M24,84 L64,70 L104,76 L144,58 L184,64 L224,42 L264,34 L312,18"
                  fill="none"
                  stroke="#F4C041"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div className="mt-2 flex items-center justify-between">
              <span className="text-[10.5px] text-[#CBD5E1]">
                {pendingDossiers.length} dossier{pendingDossiers.length > 1 ? 's' : ''} en attente
              </span>
              <button
                type="button"
                onClick={() => onNavigate('adminStats')}
                className="px-3.5 h-[30px] rounded-full bg-white/10 hover:bg-white/20 border border-[#F4C852]/55 text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>Voir plus</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#F4C852]" />
              </button>
            </div>
          </div>

          {/* Alerte rapide vers la liste des dossiers en attente */}
          {pendingDossiers.length > 0 && (
            <div className="rounded-2xl bg-white border border-[#FCD34D] p-3.5 shadow-[0_6px_16px_rgba(8,26,51,0.05)] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-[#FEF3C7] text-[#B45309] flex items-center justify-center shrink-0">
                    <ClipboardCheck className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-[12.5px] font-extrabold text-[#081A33]">
                      Dossiers à vérifier ({pendingDossiers.length})
                    </p>
                    <p className="text-[10.5px] text-[#64748B]">
                      Justificatifs privés en attente de décision
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenDossier(pendingDossiers[0].id)}
                  className="px-3 h-[30px] rounded-full text-[11px] font-extrabold text-[#081528] cursor-pointer shrink-0"
                  style={GOLD_BTN_STYLE}
                >
                  Examiner →
                </button>
              </div>
            </div>
          )}

          {/* Raccourcis rapides vers les autres modules admin */}
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { label: 'Dossiers', sub: `${pendingDossiers.length} à traiter`, icon: ClipboardCheck, dest: 'adminDossiers' },
              { label: 'Utilisateurs', sub: `${users.length} comptes`, icon: Users, dest: 'adminUsers' },
              { label: 'Réservations', sub: `${reservations.length} suivies`, icon: Calendar, dest: 'adminReservations' },
              { label: 'Activités & Audit', sub: 'Journal complet', icon: ShieldCheck, dest: 'adminAudit' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.dest}
                  type="button"
                  onClick={() => onNavigate(item.dest)}
                  className="rounded-2xl bg-white border border-[#DCE5F2] hover:border-[#F4C852] px-3 py-2.5 flex items-center gap-2.5 text-left cursor-pointer transition-colors"
                >
                  <span className="w-8 h-8 rounded-full bg-[#EEF4FC] text-[#081A33] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-extrabold text-[#081A33] truncate">
                      {item.label}
                    </p>
                    <p className="text-[10px] text-[#64748B] truncate">{item.sub}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <BarberBottomNav {...navActions} />
    </div>
  );
};

/* ============================================================
 * ÉCRAN 5 : GESTION DES SALONS (ADMIN_SYSTEME)
 * ============================================================ */
interface AdminSalonsScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  salons: SalonV3[];
  dossiers: SalonDossierV3[];
  onToggleSalonStatus: (salonId: string, nextActive: boolean, motif?: string) => void;
  onOpenDossierBySalon: (salonId: string) => void;
  onBack: () => void;
  onNavigate: (dest: string) => void;
}

export const AdminSalonsScreen: React.FC<AdminSalonsScreenProps> = ({
  viewportMode,
  salons,
  dossiers,
  onToggleSalonStatus,
  onOpenDossierBySalon,
  onBack,
  onNavigate,
}) => {
  const { showToast } = useBarberToast();
  const isDesktop = viewportMode === 'desktop';
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'TOUS' | SalonValidationStatus>('TOUS');
  const [selectedSalon, setSelectedSalon] = useState<SalonV3 | null>(null);
  const [suspendMotif, setSuspendMotif] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return salons.filter((s) => {
      const effectiveStatus: SalonValidationStatus =
        s.statutValidation ?? (s.estActif ? 'APPROUVE' : 'SUSPENDU');
      if (statusFilter !== 'TOUS' && effectiveStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        s.nom.toLowerCase().includes(q) ||
        s.commune.toLowerCase().includes(q) ||
        s.quartier.toLowerCase().includes(q) ||
        s.responsableNom.toLowerCase().includes(q)
      );
    });
  }, [salons, query, statusFilter]);

  return (
    <div className="relative flex flex-col w-full h-full bg-[#F4F7FC] text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo onBack={onBack} />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-[#F4F7FC]">
        <MockupPageHero
          title="Gestion des salons"
          subtitle="Supervision, validation et statut de chaque salon"
        />

        <div
          className={`mx-auto px-4 pt-3 pb-6 space-y-3 ${
            isDesktop ? 'max-w-[960px] px-7' : 'max-w-[640px]'
          }`}
        >
          {/* Barre de recherche fidèle à la maquette #5 */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un salon, quartier ou responsable..."
              className="w-full h-[42px] pl-10 pr-4 rounded-full bg-white border border-[#DCE5F2] text-[12.5px] font-medium focus:outline-none focus:border-[#0A254E] shadow-sm"
            />
          </div>

          {/* Filtres par état */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {(
              [
                ['TOUS', 'Tous'],
                ['APPROUVE', 'Actifs'],
                ['EN_ATTENTE', 'En attente'],
                ['CORRECTIONS_DEMANDEES', 'Corrections'],
                ['SUSPENDU', 'Suspendus'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setStatusFilter(id)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap cursor-pointer border transition-colors ${
                  statusFilter === id
                    ? 'bg-[#F4C041] text-[#081528] border-[#F4C041]'
                    : 'bg-white text-[#334155] border-[#DCE5F2]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            {filtered.map((salon) => {
              const effectiveStatus: SalonValidationStatus =
                salon.statutValidation ?? (salon.estActif ? 'APPROUVE' : 'SUSPENDU');
              const meta = statusBadgeMeta(effectiveStatus);
              return (
                <button
                  key={salon.id}
                  type="button"
                  onClick={() => {
                    setSelectedSalon(salon);
                    setSuspendMotif('');
                  }}
                  className="w-full rounded-2xl bg-white border border-[#DCE5F2] hover:border-[#F4C852] p-2.5 flex items-center gap-3 text-left shadow-[0_4px_14px_rgba(8,26,51,0.05)] transition-all cursor-pointer"
                >
                  <img
                    src={salon.couvertureImage}
                    alt={salon.nom}
                    className="w-[62px] h-[62px] rounded-xl object-cover shrink-0 border border-[#E2E8F0]"
                  />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="text-[13.5px] font-extrabold text-[#081A33] truncate">
                      {salon.nom}
                    </p>
                    <p className="text-[11px] text-[#64748B] truncate">
                      {salon.quartier}, {salon.commune} · {salon.responsableNom}
                    </p>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${meta.classes}`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      {meta.label}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div className="rounded-2xl bg-white border border-[#DCE5F2] p-6 text-center text-[12px] text-[#64748B]">
                Aucun salon ne correspond à votre recherche.
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-[#EEF4FC] border border-[#DCE5F2] p-3 text-[11px] text-[#1E3A5F] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#0A254E] shrink-0" />
            <span>
              Les salons apparaissent ici automatiquement dès leur déclaration par un responsable. L’administrateur les contrôle et les active après vérification des 5 justificatifs privés.
            </span>
          </div>
        </div>
      </div>

      {/* Modale d'actions sur un salon */}
      {selectedSalon && (
        <div
          className="absolute inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-4"
          onClick={() => setSelectedSalon(null)}
        >
          <div
            className="w-full max-w-[390px] rounded-3xl bg-white p-5 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={selectedSalon.couvertureImage}
                  alt={selectedSalon.nom}
                  className="w-12 h-12 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-[14.5px] font-extrabold text-[#081A33] truncate">
                    {selectedSalon.nom}
                  </p>
                  <p className="text-[11px] text-[#64748B] truncate">
                    {selectedSalon.quartier}, {selectedSalon.commune}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSalon(null)}
                className="p-1.5 rounded-full hover:bg-[#F1F5F9] cursor-pointer"
              >
                <X className="w-4 h-4 text-[#081A33]" />
              </button>
            </div>

            <div className="rounded-xl bg-[#F4F7FC] border border-[#E2E8F0] p-3 text-[11.5px] space-y-1 text-[#334155]">
              <p><strong>Responsable :</strong> {selectedSalon.responsableNom}</p>
              <p><strong>Téléphone :</strong> {selectedSalon.telephone}</p>
              <p><strong>Adresse :</strong> {selectedSalon.adresse}</p>
            </div>

            {dossiers.some((d) => d.salonId === selectedSalon.id) && (
              <button
                type="button"
                onClick={() => {
                  const sid = selectedSalon.id;
                  setSelectedSalon(null);
                  onOpenDossierBySalon(sid);
                }}
                className="w-full h-[42px] rounded-full bg-[#0A254E] text-white text-[12.5px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <FileText className="w-4 h-4 text-[#F4C852]" />
                <span>Ouvrir le dossier & justificatifs</span>
              </button>
            )}

            {selectedSalon.estActif ? (
              <>
                <input
                  type="text"
                  value={suspendMotif}
                  onChange={(e) => setSuspendMotif(e.target.value)}
                  placeholder="Motif de suspension (optionnel)..."
                  className="w-full h-[38px] px-3 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-[12px]"
                />
                <button
                  type="button"
                  onClick={() => {
                    onToggleSalonStatus(selectedSalon.id, false, suspendMotif.trim() || undefined);
                    showToast('warning', 'Salon suspendu', `${selectedSalon.nom} n’est plus visible côté client.`);
                    setSelectedSalon(null);
                  }}
                  className="w-full h-[42px] rounded-full bg-[#DC2626] text-white text-[12.5px] font-extrabold cursor-pointer"
                >
                  Suspendre le salon
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onToggleSalonStatus(selectedSalon.id, true);
                  showToast('success', 'Salon activé', `${selectedSalon.nom} est désormais visible publiquement.`);
                  setSelectedSalon(null);
                }}
                className="w-full h-[42px] rounded-full bg-[#16A34A] text-white text-[12.5px] font-extrabold cursor-pointer"
              >
                Activer le salon
              </button>
            )}
          </div>
        </div>
      )}

      <BarberBottomNav
        onHome={() => onNavigate('adminDashboard')}
        onSecond={() => onNavigate('adminSalons')}
        onCenter={() => onNavigate('adminDossiers')}
        onCoiffeurs={() => onNavigate('adminStats')}
        onAccount={() => onNavigate('adminSettings')}
      />
    </div>
  );
};

/* ============================================================
 * ÉCRANS 3 & 4 : LISTE DES DOSSIERS + DÉTAIL & VALIDATION
 * ============================================================ */
interface AdminDossiersScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  dossiers: SalonDossierV3[];
  initialSelectedDossierId?: string | null;
  onDecision: (
    dossierId: string,
    decision: 'APPROUVE' | 'CORRECTIONS_DEMANDEES' | 'REJETE',
    motif?: string
  ) => void;
  onBack: () => void;
  onNavigate: (dest: string) => void;
}

export const AdminDossiersScreen: React.FC<AdminDossiersScreenProps> = ({
  viewportMode,
  dossiers,
  initialSelectedDossierId = null,
  onDecision,
  onBack,
  onNavigate,
}) => {
  const { showToast } = useBarberToast();
  const isDesktop = viewportMode === 'desktop';
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'TOUS' | SalonValidationStatus>('TOUS');
  const [selectedId, setSelectedId] = useState<string | null>(initialSelectedDossierId);
  const [previewDoc, setPreviewDoc] = useState<SalonDossierDocument | null>(null);
  const [decisionModal, setDecisionModal] = useState<
    'CORRECTIONS_DEMANDEES' | 'REJETE' | null
  >(null);
  const [motif, setMotif] = useState('');

  const selectedDossier = useMemo(
    () => dossiers.find((d) => d.id === selectedId) ?? null,
    [dossiers, selectedId]
  );

  const pendingCount = dossiers.filter((d) => d.statut === 'EN_ATTENTE').length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return dossiers.filter((d) => {
      if (filter !== 'TOUS' && d.statut !== filter) return false;
      if (!q) return true;
      return (
        d.salonNom.toLowerCase().includes(q) ||
        d.commune.toLowerCase().includes(q) ||
        d.responsableNom.toLowerCase().includes(q)
      );
    });
  }, [dossiers, query, filter]);

  const firstPending = dossiers.find((d) => d.statut === 'EN_ATTENTE') ?? dossiers[0];

  /* ----- ÉCRAN 4 : DÉTAIL D'UN DOSSIER & VALIDATION DES 5 JUSTIFICATIFS PRIVÉS ----- */
  if (selectedDossier) {
    const coverImg =
      selectedDossier.documents.find((doc) => doc.previewUrl)?.previewUrl ??
      heroSalonsBrightImg;
    const isComplete = selectedDossier.documents.length >= 5;

    return (
      <div className="relative flex flex-col w-full h-full bg-[#F4F7FC] text-[#081A33] overflow-hidden select-none">
        <MockupPageHeader
          showLogo
          onBack={() => setSelectedId(null)}
        />

        <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-[#F4F7FC]">
          <div
            className={`mx-auto pb-6 ${
              isDesktop ? 'max-w-[920px] px-7 pt-3' : 'max-w-[640px]'
            }`}
          >
            {/* Grande bannière photo du salon + pastille "Dossier complet ✓" (fidèle maquette #4) */}
            <div className={`relative w-full h-[180px] overflow-hidden bg-[#0A1F3D] ${isDesktop ? 'rounded-2xl' : ''}`}>
              <img
                src={coverImg}
                alt={selectedDossier.salonNom}
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(6,20,42,0.18) 0%, rgba(6,20,42,0.72) 100%)',
                }}
              />
              <span
                className={`absolute top-3 right-3 px-3 py-1 rounded-full text-[11px] font-extrabold inline-flex items-center gap-1 shadow-lg ${
                  isComplete && selectedDossier.statut !== 'CORRECTIONS_DEMANDEES'
                    ? 'bg-[#16A34A] text-white'
                    : 'bg-[#F59E0B] text-[#081528]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {selectedDossier.statut === 'APPROUVE'
                  ? 'Dossier approuvé'
                  : selectedDossier.statut === 'CORRECTIONS_DEMANDEES'
                    ? 'Corrections demandées'
                    : selectedDossier.statut === 'REJETE'
                      ? 'Dossier rejeté'
                      : 'Dossier complet'}
              </span>
              <div className="absolute bottom-3 left-4 right-4 text-white">
                <p className="text-[18px] font-black drop-shadow">
                  {selectedDossier.salonNom}
                </p>
                <p className="text-[11.5px] text-[#E2E8F0]">
                  Soumis par {selectedDossier.responsableNom} · {selectedDossier.soumisLe}
                </p>
              </div>
            </div>

            <div className="px-4 pt-3.5 space-y-3.5">
              {/* Informations du salon */}
              <div className="rounded-2xl bg-white border border-[#DCE5F2] p-3.5 space-y-1.5 shadow-sm">
                <h3 className="text-[13px] font-extrabold text-[#081A33]">
                  Informations du salon
                </h3>
                <p className="text-[12px] text-[#334155] flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#0A254E] shrink-0" />
                  <span>{selectedDossier.quartier}, {selectedDossier.commune} — {selectedDossier.adresse}</span>
                </p>
                <p className="text-[12px] text-[#334155] flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#0A254E] shrink-0" />
                  <span>{selectedDossier.telephone}</span>
                </p>
                <p className="text-[11.5px] text-[#64748B] flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                  <span>Documents strictement privés · accès Administrateur Système</span>
                </p>
              </div>

              {selectedDossier.motifDecision && (
                <div className="rounded-2xl bg-[#FFFBEB] border border-[#FCD34D] p-3 text-[11.5px] text-[#92400E] flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    <strong>Motif précédent :</strong> {selectedDossier.motifDecision}
                  </span>
                </div>
              )}

              {/* Documents fournis (exactement les 5 catégories requises) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-[13px] font-extrabold text-[#081A33]">
                    Documents fournis ({selectedDossier.documents.length}/5)
                  </h3>
                  <span className="text-[10px] font-bold text-[#64748B] inline-flex items-center gap-1">
                    <Lock className="w-3 h-3" /> Privé
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {selectedDossier.documents.map((doc) => (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      className="rounded-2xl bg-white border border-[#DCE5F2] hover:border-[#F4C852] p-2 text-left cursor-pointer transition-all shadow-sm flex flex-col gap-1.5"
                    >
                      <div className="relative w-full h-[68px] rounded-xl overflow-hidden bg-[#EEF4FC] flex items-center justify-center">
                        {doc.previewUrl ? (
                          <img
                            src={doc.previewUrl}
                            alt={doc.label}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <FileText className="w-7 h-7 text-[#0A254E]" />
                        )}
                        <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-[#081A33]/85 text-[#F4C852] flex items-center justify-center">
                          <Eye className="w-3 h-3" />
                        </span>
                      </div>
                      <p className="text-[10.5px] font-extrabold text-[#081A33] leading-tight line-clamp-2">
                        {doc.label}
                      </p>
                      <span
                        className={`text-[9.5px] font-bold ${
                          doc.statut === 'VALIDE'
                            ? 'text-[#047857]'
                            : doc.statut === 'A_CORRIGER'
                              ? 'text-[#B45309]'
                              : 'text-[#1D4ED8]'
                        }`}
                      >
                        {doc.statut === 'VALIDE'
                          ? '✓ Vérifié'
                          : doc.statut === 'A_CORRIGER'
                            ? 'À corriger'
                            : 'Reçu'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Votre décision — 3 boutons empilés exactement comme la maquette #4 */}
              <div className="space-y-2 pt-1">
                <h3 className="text-[13px] font-extrabold text-[#081A33]">
                  Votre décision
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    onDecision(selectedDossier.id, 'APPROUVE');
                    showToast(
                      'success',
                      'Dossier approuvé !',
                      `${selectedDossier.salonNom} est activé et le responsable a été notifié.`
                    );
                    setSelectedId(null);
                  }}
                  className="w-full h-[46px] rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white text-[13.5px] font-extrabold inline-flex items-center justify-center gap-2 shadow-md cursor-pointer transition-colors"
                >
                  <span>Approuver</span>
                  <Check className="w-4.5 h-4.5" strokeWidth={3} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMotif('');
                    setDecisionModal('CORRECTIONS_DEMANDEES');
                  }}
                  className="w-full h-[46px] rounded-full text-[#081528] text-[13.5px] font-extrabold inline-flex items-center justify-center gap-2 border border-[#FFF2BE] shadow-md cursor-pointer"
                  style={GOLD_BTN_STYLE}
                >
                  <span>Demander des corrections</span>
                  <AlertTriangle className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMotif('');
                    setDecisionModal('REJETE');
                  }}
                  className="w-full h-[46px] rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[13.5px] font-extrabold inline-flex items-center justify-center gap-2 shadow-md cursor-pointer transition-colors"
                >
                  <span>Rejeter</span>
                  <XCircle className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Modale de prévisualisation privée d'un document */}
        {previewDoc && (
          <div
            className="absolute inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={() => setPreviewDoc(null)}
          >
            <div
              className="w-full max-w-[380px] rounded-3xl bg-white p-4 space-y-3 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[13.5px] font-extrabold text-[#081A33]">
                    {previewDoc.label}
                  </p>
                  <p className="text-[11px] text-[#64748B] truncate">
                    {previewDoc.fileName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="p-1.5 rounded-full hover:bg-[#F1F5F9] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="rounded-xl bg-[#EEF4FC] border border-[#DCE5F2] p-2 text-[10.5px] text-[#1E3A5F] flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>Document confidentiel — consultation tracée dans le journal d’audit.</span>
              </div>
              {previewDoc.previewUrl ? (
                <img
                  src={previewDoc.previewUrl}
                  alt={previewDoc.label}
                  className="w-full h-[210px] rounded-2xl object-cover border border-[#CBD5E1]"
                />
              ) : (
                <div className="w-full h-[160px] rounded-2xl bg-[#F8FAFC] border border-dashed border-[#94A3B8] flex flex-col items-center justify-center text-center p-4 gap-2">
                  <FileText className="w-10 h-10 text-[#0A254E]" />
                  <p className="text-[12px] font-bold text-[#081A33]">
                    Pièce PDF sécurisée
                  </p>
                  <p className="text-[10.5px] text-[#64748B]">
                    Transmise le {previewDoc.uploadedAt}
                  </p>
                </div>
              )}
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="w-full h-[40px] rounded-full bg-[#0A254E] text-white text-[12.5px] font-bold cursor-pointer"
              >
                Fermer l’aperçu sécurisé
              </button>
            </div>
          </div>
        )}

        {/* Modale motif obligatoire (Corrections / Rejet) */}
        {decisionModal && (
          <div
            className="absolute inset-0 z-50 bg-black/65 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={() => setDecisionModal(null)}
          >
            <div
              className="w-full max-w-[380px] rounded-3xl bg-white p-5 space-y-3 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-[15px] font-extrabold text-[#081A33]">
                {decisionModal === 'CORRECTIONS_DEMANDEES'
                  ? 'Demander des corrections'
                  : 'Rejeter le dossier'}
              </h3>
              <p className="text-[11.5px] text-[#64748B]">
                Indiquez le motif précis qui sera transmis par notification au responsable du salon.
              </p>
              <textarea
                rows={4}
                value={motif}
                onChange={(e) => setMotif(e.target.value)}
                placeholder="Ex : Facture d’électricité illisible ou photo d’enseigne manquante..."
                className="w-full p-3 rounded-xl border border-[#CBD5E1] text-[12.5px] focus:outline-none focus:border-[#0A254E]"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setDecisionModal(null)}
                  className="flex-1 h-[42px] rounded-full bg-[#F1F5F9] text-[#081A33] text-[12.5px] font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (motif.trim().length < 5) {
                      showToast('warning', 'Motif requis', 'Précisez la raison avant de valider.');
                      return;
                    }
                    onDecision(selectedDossier.id, decisionModal, motif.trim());
                    showToast(
                      decisionModal === 'CORRECTIONS_DEMANDEES' ? 'warning' : 'error',
                      decisionModal === 'CORRECTIONS_DEMANDEES'
                        ? 'Corrections demandées'
                        : 'Dossier rejeté',
                      'Le responsable a reçu une notification avec votre motif.'
                    );
                    setDecisionModal(null);
                    setSelectedId(null);
                  }}
                  className={`flex-1 h-[42px] rounded-full text-white text-[12.5px] font-extrabold cursor-pointer ${
                    decisionModal === 'CORRECTIONS_DEMANDEES'
                      ? 'bg-[#D97706]'
                      : 'bg-[#DC2626]'
                  }`}
                >
                  Confirmer
                </button>
              </div>
            </div>
          </div>
        )}

        <BarberBottomNav
          onHome={() => onNavigate('adminDashboard')}
          onSecond={() => onNavigate('adminSalons')}
          onCenter={() => onNavigate('adminDossiers')}
          onCoiffeurs={() => onNavigate('adminStats')}
          onAccount={() => onNavigate('adminSettings')}
        />
      </div>
    );
  }

  /* ----- ÉCRAN 3 : LISTE DES DOSSIERS À VÉRIFIER ----- */
  return (
    <div className="relative flex flex-col w-full h-full bg-[#F4F7FC] text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader
        showLogo
        onBack={onBack}
        rightAction={
          pendingCount > 0 ? (
            <span className="min-w-[26px] h-[26px] px-2 rounded-full bg-[#EF4444] text-white text-[11px] font-extrabold flex items-center justify-center shadow">
              {pendingCount}
            </span>
          ) : undefined
        }
      />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-[#F4F7FC]">
        <MockupPageHero
          title="Dossiers à vérifier"
          subtitle="Validation des déclarations et des 5 pièces privées"
        />

        <div
          className={`mx-auto px-4 pt-3 pb-6 space-y-3 ${
            isDesktop ? 'max-w-[960px] px-7' : 'max-w-[640px]'
          }`}
        >
          {/* Barre de recherche fidèle à la maquette #3 */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un dossier..."
              className="w-full h-[42px] pl-10 pr-4 rounded-full bg-white border border-[#DCE5F2] text-[12.5px] font-medium focus:outline-none focus:border-[#0A254E] shadow-sm"
            />
          </div>

          {/* Filtres rapides */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {(
              [
                ['TOUS', 'Tous'],
                ['EN_ATTENTE', 'En attente'],
                ['CORRECTIONS_DEMANDEES', 'Corrections'],
                ['APPROUVE', 'Approuvés'],
                ['REJETE', 'Rejetés'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap cursor-pointer border transition-colors ${
                  filter === id
                    ? 'bg-[#F4C041] text-[#081528] border-[#F4C041]'
                    : 'bg-white text-[#334155] border-[#DCE5F2]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Liste des dossiers */}
          <div className="space-y-2.5">
            {filtered.map((dossier) => {
              const thumb =
                dossier.documents.find((doc) => doc.previewUrl)?.previewUrl ??
                heroSalonsBrightImg;
              const meta = statusBadgeMeta(dossier.statut);
              return (
                <button
                  key={dossier.id}
                  type="button"
                  onClick={() => setSelectedId(dossier.id)}
                  className="w-full rounded-2xl bg-white border border-[#DCE5F2] hover:border-[#F4C852] p-2.5 flex items-center gap-3 text-left shadow-[0_4px_14px_rgba(8,26,51,0.05)] transition-all cursor-pointer"
                >
                  <img
                    src={thumb}
                    alt={dossier.salonNom}
                    className="w-[62px] h-[62px] rounded-xl object-cover shrink-0 border border-[#E2E8F0]"
                  />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="text-[13.5px] font-extrabold text-[#081A33] truncate">
                      {dossier.salonNom}
                    </p>
                    <p className="text-[11px] text-[#64748B] truncate">
                      {dossier.quartier}, {dossier.commune}
                    </p>
                    <p className="text-[10px] text-[#94A3B8] truncate">
                      {dossier.responsableNom} · {dossier.soumisLe}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border shrink-0 ${meta.classes}`}
                  >
                    {meta.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Bouton or fidèle à la maquette #3 */}
          {firstPending && (
            <button
              type="button"
              onClick={() => setSelectedId(firstPending.id)}
              className="w-full h-[46px] rounded-full text-[#081528] text-[13.5px] font-extrabold inline-flex items-center justify-center gap-2 border border-[#FFF2BE] shadow-[0_8px_18px_rgba(244,192,65,0.34)] cursor-pointer"
              style={GOLD_BTN_STYLE}
            >
              <span>Tout examiner</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2.6} />
            </button>
          )}
        </div>
      </div>

      <BarberBottomNav
        onHome={() => onNavigate('adminDashboard')}
        onSecond={() => onNavigate('adminSalons')}
        onCenter={() => onNavigate('adminDossiers')}
        onCoiffeurs={() => onNavigate('adminStats')}
        onAccount={() => onNavigate('adminSettings')}
      />
    </div>
  );
};
