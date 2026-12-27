import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bell,
  Calendar,
  CheckCheck,
  ChevronRight,
  Clock,
  Cloud,
  Info,
  Lock,
  LogOut,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Store,
  UserCheck,
  UserX,
  Users,
  X,
} from 'lucide-react';
import type {
  ActiveProfileMode,
  AuditLogEntryV3,
  AuditSeverity,
  NotificationV3,
  PlatformSettingsV3,
  PlatformUserStatus,
  PlatformUserV3,
  SalonV3,
} from '../../types';
import { formatGnf } from '../../data/mockV3Data';
import type { ReservationItem } from '../MesReservationsScreen';
import { MockupPageHeader, MockupPageHero } from '../../components/BarberGoldWave';
import { BarberBottomNav } from '../../components/BarberBottomNav';
import { useBarberToast } from '../../components/BarberToast';

const GOLD_BTN_STYLE = {
  background: 'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
};

function roleLabel(role: ActiveProfileMode): string {
  switch (role) {
    case 'ADMIN_SYSTEME':
      return 'Admin Système';
    case 'PROPRIETAIRE_SALON':
      return 'Responsable';
    case 'COIFFEUR':
      return 'Coiffeur';
    case 'CLIENT':
    default:
      return 'Client';
  }
}

function initialsOf(prenom: string, nom: string): string {
  return `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase();
}

/* ============================================================
 * ÉCRAN 6 : GESTION DES UTILISATEURS (ADMIN_SYSTEME)
 * ============================================================ */
interface AdminUsersScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  users: PlatformUserV3[];
  onChangeUserStatus: (
    userId: string,
    status: PlatformUserStatus,
    motif?: string
  ) => void;
  onBack: () => void;
  onNavigate: (dest: string) => void;
}

export const AdminUsersScreen: React.FC<AdminUsersScreenProps> = ({
  viewportMode,
  users,
  onChangeUserStatus,
  onBack,
  onNavigate,
}) => {
  const { showToast } = useBarberToast();
  const isDesktop = viewportMode === 'desktop';
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'TOUS' | ActiveProfileMode>('TOUS');
  const [selectedUser, setSelectedUser] = useState<PlatformUserV3 | null>(null);
  const [actionMotif, setActionMotif] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'TOUS' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        `${u.prenom} ${u.nom}`.toLowerCase().includes(q) ||
        u.telephone.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.salonNom ?? '').toLowerCase().includes(q)
      );
    });
  }, [users, query, roleFilter]);

  return (
    <div className="relative flex flex-col w-full h-full bg-[#F4F7FC] text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo onBack={onBack} />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-[#F4F7FC]">
        <MockupPageHero
          title="Gestion des utilisateurs"
          subtitle="Recherche et supervision des comptes inscrits"
        />

        <div
          className={`mx-auto px-4 pt-3 pb-6 space-y-3 ${
            isDesktop ? 'max-w-[960px] px-7' : 'max-w-[640px]'
          }`}
        >
          {/* Recherche directe dans la base des comptes inscrits */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher par nom, téléphone, email ou salon..."
              className="w-full h-[42px] pl-10 pr-4 rounded-full bg-white border border-[#DCE5F2] text-[12.5px] font-medium focus:outline-none focus:border-[#0A254E] shadow-sm"
            />
          </div>

          {/* Onglets de filtre fidèles à la maquette #6 */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {(
              [
                ['TOUS', 'Tous'],
                ['CLIENT', 'Clients'],
                ['COIFFEUR', 'Coiffeurs'],
                ['PROPRIETAIRE_SALON', 'Responsables'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setRoleFilter(id)}
                className={`px-3.5 py-1.5 rounded-full text-[11.5px] font-bold whitespace-nowrap cursor-pointer border transition-colors ${
                  roleFilter === id
                    ? 'bg-[#F4C041] text-[#081528] border-[#F4C041]'
                    : 'bg-white text-[#334155] border-[#DCE5F2]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            {filtered.map((user) => {
              const statusBadge =
                user.statut === 'ACTIF'
                  ? 'bg-[#DCFCE7] text-[#15803D]'
                  : user.statut === 'SUSPENDU'
                    ? 'bg-[#FFEDD5] text-[#C2410C]'
                    : 'bg-[#FEE2E2] text-[#B91C1C]';
              return (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => {
                    setSelectedUser(user);
                    setActionMotif('');
                  }}
                  className="w-full rounded-2xl bg-white border border-[#DCE5F2] hover:border-[#F4C852] px-3 py-2.5 flex items-center gap-3 text-left shadow-[0_4px_12px_rgba(8,26,51,0.04)] cursor-pointer transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0A254E] to-[#1D4ED8] text-[#F4C852] font-extrabold text-[12.5px] flex items-center justify-center shrink-0">
                    {user.estSysteme ? (
                      <Lock className="w-4 h-4" />
                    ) : (
                      initialsOf(user.prenom, user.nom)
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-extrabold text-[#081A33] truncate">
                      {user.prenom} {user.nom}
                    </p>
                    <p className="text-[11px] text-[#64748B] truncate">
                      {roleLabel(user.role)} · {user.telephone}
                      {user.salonNom ? ` · ${user.salonNom}` : ''}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${statusBadge}`}
                  >
                    {user.statut === 'ACTIF'
                      ? 'Actif'
                      : user.statut === 'SUSPENDU'
                        ? 'Suspendu'
                        : 'Désactivé'}
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div className="rounded-2xl bg-white border border-[#DCE5F2] p-6 text-center text-[12px] text-[#64748B]">
                Aucun compte inscrit ne correspond à votre recherche.
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-[#EEF4FC] border border-[#DCE5F2] p-3 text-[11px] text-[#1E3A5F] flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#0A254E] shrink-0" />
            <span>
              Tout nouvel utilisateur inscrit (client, coiffeur rattaché ou responsable) apparaît ici automatiquement pour recherche et contrôle d’accès. Le compte Administrateur Système est protégé et géré par le système.
            </span>
          </div>
        </div>
      </div>

      {/* Modale de gestion du compte sélectionné */}
      {selectedUser && (
        <div
          className="absolute inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-4"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="w-full max-w-[380px] rounded-3xl bg-white p-5 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-[15px] font-extrabold text-[#081A33]">
                  {selectedUser.prenom} {selectedUser.nom}
                </h3>
                <p className="text-[11px] text-[#64748B]">
                  {roleLabel(selectedUser.role)} · {selectedUser.telephone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="p-1.5 rounded-full hover:bg-[#F1F5F9] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedUser.estSysteme ? (
              <div className="rounded-2xl bg-[#EEF4FC] border border-[#DCE5F2] p-3.5 text-[11.5px] text-[#1E3A5F] flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-[#081A33] shrink-0 mt-0.5" />
                <span>
                  Ce compte <strong>Administrateur Système</strong> est protégé et géré
                  exclusivement par le système : il ne peut pas être suspendu ni désactivé.
                </span>
              </div>
            ) : (
              <>
                {selectedUser.statut !== 'ACTIF' && (
                  <button
                    type="button"
                    onClick={() => {
                      onChangeUserStatus(selectedUser.id, 'ACTIF');
                      showToast('success', 'Compte réactivé', `${selectedUser.prenom} ${selectedUser.nom} a de nouveau accès.`);
                      setSelectedUser(null);
                    }}
                    className="w-full h-[42px] rounded-full bg-[#16A34A] text-white text-[12.5px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Réactiver le compte</span>
                  </button>
                )}

                <input
                  type="text"
                  value={actionMotif}
                  onChange={(e) => setActionMotif(e.target.value)}
                  placeholder="Motif de suspension ou désactivation..."
                  className="w-full h-[38px] px-3 rounded-xl border border-[#CBD5E1] text-[12px]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (actionMotif.trim().length < 4) {
                        showToast('warning', 'Motif requis', 'Précisez la raison.');
                        return;
                      }
                      onChangeUserStatus(selectedUser.id, 'SUSPENDU', actionMotif.trim());
                      showToast('warning', 'Compte suspendu', `${selectedUser.prenom} ${selectedUser.nom} a été notifié.`);
                      setSelectedUser(null);
                    }}
                    className="h-[40px] rounded-full bg-[#EA580C] text-white text-[12px] font-extrabold cursor-pointer"
                  >
                    Suspendre
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (actionMotif.trim().length < 4) {
                        showToast('warning', 'Motif requis', 'Précisez la raison.');
                        return;
                      }
                      onChangeUserStatus(selectedUser.id, 'DESACTIVE', actionMotif.trim());
                      showToast('error', 'Compte désactivé', `Accès retiré pour ${selectedUser.prenom}.`);
                      setSelectedUser(null);
                    }}
                    className="h-[40px] rounded-full bg-[#DC2626] text-white text-[12px] font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <UserX className="w-3.5 h-3.5" />
                    <span>Désactiver</span>
                  </button>
                </div>
              </>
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
 * ÉCRAN 7 : GESTION DES RÉSERVATIONS (ADMIN_SYSTEME)
 * ============================================================ */
interface AdminReservationsScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  reservations: ReservationItem[];
  onBack: () => void;
  onNavigate: (dest: string) => void;
}

export const AdminReservationsScreen: React.FC<AdminReservationsScreenProps> = ({
  viewportMode,
  reservations,
  onBack,
  onNavigate,
}) => {
  const isDesktop = viewportMode === 'desktop';
  const [statusFilter, setStatusFilter] = useState<'TOUS' | ReservationItem['status']>('TOUS');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reservations.filter((r) => {
      if (statusFilter !== 'TOUS' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        (r.clientName ?? '').toLowerCase().includes(q) ||
        r.barberName.toLowerCase().includes(q) ||
        r.salonName.toLowerCase().includes(q) ||
        r.prestationName.toLowerCase().includes(q)
      );
    });
  }, [reservations, statusFilter, query]);

  const statusPill = (status: ReservationItem['status']) => {
    switch (status) {
      case 'CONFIRMEE':
        return { label: 'Confirmée', cls: 'bg-[#DCFCE7] text-[#15803D]' };
      case 'EN_COURS':
        return { label: 'En attente', cls: 'bg-[#DBEAFE] text-[#1D4ED8]' };
      case 'TERMINEE':
        return { label: 'Terminée', cls: 'bg-[#E0F2FE] text-[#0369A1]' };
      case 'ANNULEE':
      default:
        return { label: 'Annulée', cls: 'bg-[#FEE2E2] text-[#B91C1C]' };
    }
  };

  return (
    <div className="relative flex flex-col w-full h-full bg-[#F4F7FC] text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo onBack={onBack} />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-[#F4F7FC]">
        <MockupPageHero
          title="Gestion des réservations"
          subtitle="Supervision globale de tous les rendez-vous"
        />

        <div
          className={`mx-auto px-4 pt-3 pb-6 space-y-3 ${
            isDesktop ? 'max-w-[960px] px-7' : 'max-w-[640px]'
          }`}
        >
          {/* Onglets fidèles à la maquette #7 */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {(
              [
                ['TOUS', 'Toutes'],
                ['EN_COURS', 'En attente'],
                ['CONFIRMEE', 'Confirmées'],
                ['TERMINEE', 'Terminées'],
                ['ANNULEE', 'Annulées'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setStatusFilter(id)}
                className={`px-3.5 py-1.5 rounded-full text-[11.5px] font-bold whitespace-nowrap cursor-pointer border transition-colors ${
                  statusFilter === id
                    ? 'bg-[#F4C041] text-[#081528] border-[#F4C041]'
                    : 'bg-white text-[#334155] border-[#DCE5F2]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Client, coiffeur, salon..."
              className="w-full h-[40px] pl-10 pr-4 rounded-full bg-white border border-[#DCE5F2] text-[12px]"
            />
          </div>

          <div className="space-y-2">
            {filtered.map((res) => {
              const pill = statusPill(res.status);
              const name = res.clientName || 'Client BarberBook';
              return (
                <div
                  key={res.id}
                  className="rounded-2xl bg-white border border-[#DCE5F2] p-3 flex items-center gap-3 shadow-[0_4px_12px_rgba(8,26,51,0.04)]"
                >
                  <div className="w-10 h-10 rounded-full bg-[#0A254E] text-[#F4C852] text-[12px] font-extrabold flex items-center justify-center shrink-0">
                    {name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="text-[13px] font-extrabold text-[#081A33] truncate">
                      {name}
                    </p>
                    <p className="text-[11px] text-[#475569] truncate">
                      {res.salonName}
                    </p>
                    <p className="text-[10.5px] text-[#64748B]">
                      {res.dateIso} · {res.startTime} · <strong>{formatGnf(res.priceGnf)}</strong>
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold shrink-0 ${pill.cls}`}
                  >
                    {pill.label}
                  </span>
                </div>
              );
            })}
          </div>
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

/* ============================================================
 * JOURNAL D'AUDIT & ACTIVITÉS (ADMIN_SYSTEME)
 * ============================================================ */
interface AdminAuditScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  auditLogs: AuditLogEntryV3[];
  onBack: () => void;
  onNavigate: (dest: string) => void;
}

export const AdminAuditScreen: React.FC<AdminAuditScreenProps> = ({
  viewportMode,
  auditLogs,
  onBack,
  onNavigate,
}) => {
  const isDesktop = viewportMode === 'desktop';
  const [severity, setSeverity] = useState<'TOUS' | AuditSeverity>('TOUS');

  const filtered = useMemo(
    () => auditLogs.filter((l) => (severity === 'TOUS' ? true : l.gravite === severity)),
    [auditLogs, severity]
  );

  return (
    <div className="relative flex flex-col w-full h-full bg-[#F4F7FC] text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo onBack={onBack} />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-[#F4F7FC]">
        <MockupPageHero
          title="Activités & Audit"
          subtitle="Traçabilité complète des opérations sensibles"
        />

        <div
          className={`mx-auto px-4 pt-3 pb-6 space-y-3 ${
            isDesktop ? 'max-w-[960px] px-7' : 'max-w-[640px]'
          }`}
        >
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            {(
              [
                ['TOUS', 'Toutes'],
                ['INFO', 'Info'],
                ['ATTENTION', 'Attention'],
                ['CRITIQUE', 'Critique'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSeverity(id)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer border ${
                  severity === id
                    ? 'bg-[#F4C041] text-[#081528] border-[#F4C041]'
                    : 'bg-white text-[#334155] border-[#DCE5F2]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            {filtered.map((entry) => {
              const badgeCls =
                entry.gravite === 'CRITIQUE'
                  ? 'bg-[#FEE2E2] text-[#B91C1C]'
                  : entry.gravite === 'ATTENTION'
                    ? 'bg-[#FEF3C7] text-[#B45309]'
                    : 'bg-[#DBEAFE] text-[#1D4ED8]';
              return (
                <div
                  key={entry.id}
                  className="rounded-2xl bg-white border border-[#DCE5F2] p-3.5 space-y-1 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${badgeCls}`}>
                      {entry.gravite}
                    </span>
                    <span className="text-[10px] text-[#64748B] flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {entry.dateLabel}
                    </span>
                  </div>
                  <p className="text-[12.5px] font-extrabold text-[#081A33]">
                    {entry.action.replace(/_/g, ' ')} · {entry.cible}
                  </p>
                  <p className="text-[11.5px] text-[#475569]">{entry.details}</p>
                  <p className="text-[10px] font-semibold text-[#64748B]">
                    Par : {entry.auteur} ({roleLabel(entry.roleAuteur)})
                  </p>
                </div>
              );
            })}
          </div>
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

/* ============================================================
 * ÉCRAN 8 : NOTIFICATIONS (ADMIN_SYSTEME)
 * ============================================================ */
interface AdminNotificationsScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  notifications: NotificationV3[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onBack: () => void;
  onNavigate: (dest: string) => void;
}

export const AdminNotificationsScreen: React.FC<AdminNotificationsScreenProps> = ({
  viewportMode,
  notifications,
  onMarkRead,
  onMarkAllRead,
  onBack,
  onNavigate,
}) => {
  const isDesktop = viewportMode === 'desktop';
  const [filter, setFilter] = useState<'TOUTES' | 'NON_LUES' | 'DOSSIERS' | 'ALERTES'>('TOUTES');
  const unreadCount = notifications.filter((n) => !n.lu).length;

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (filter === 'NON_LUES') return !n.lu;
      if (filter === 'DOSSIERS') return n.type === 'DECLARATION_SALON' || n.type === 'DECISION_DOSSIER_SALON';
      if (filter === 'ALERTES') return n.type === 'ALERTE_SECURITE' || n.type === 'STATUT_COMPTE';
      return true;
    });
  }, [notifications, filter]);

  const iconForType = (type: NotificationV3['type']) => {
    if (type === 'DECLARATION_SALON') {
      return { Icon: Bell, bg: 'bg-[#FEF3C7] text-[#D97706]' };
    }
    if (type === 'ALERTE_SECURITE') {
      return { Icon: AlertTriangle, bg: 'bg-[#FEE2E2] text-[#DC2626]' };
    }
    if (type === 'DECISION_DOSSIER_SALON') {
      return { Icon: Calendar, bg: 'bg-[#DBEAFE] text-[#2563EB]' };
    }
    return { Icon: Info, bg: 'bg-[#E2E8F0] text-[#0A254E]' };
  };

  return (
    <div className="relative flex flex-col w-full h-full bg-[#F4F7FC] text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader
        showLogo
        onBack={onBack}
        rightAction={
          unreadCount > 0 ? (
            <span className="min-w-[26px] h-[26px] px-2 rounded-full bg-[#EF4444] text-white text-[11px] font-extrabold flex items-center justify-center shadow">
              {unreadCount}
            </span>
          ) : undefined
        }
      />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-[#F4F7FC]">
        <MockupPageHero
          title="Notifications"
          subtitle="Alertes sécurité, nouveaux dossiers et événements"
        />

        <div
          className={`mx-auto px-4 pt-3 pb-6 space-y-3 ${
            isDesktop ? 'max-w-[960px] px-7' : 'max-w-[640px]'
          }`}
        >
          {/* Sélecteur de filtre aligné à droite (fidèle à la maquette #8) */}
          <div className="flex justify-end">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as typeof filter)}
              className="h-[34px] px-3 rounded-full bg-white border border-[#93C5FD] text-[11.5px] font-bold text-[#0A254E] cursor-pointer focus:outline-none"
            >
              <option value="TOUTES">Toutes</option>
              <option value="NON_LUES">Non lues ({unreadCount})</option>
              <option value="DOSSIERS">Dossiers salons</option>
              <option value="ALERTES">Alertes sécurité</option>
            </select>
          </div>

          <div className="space-y-2.5">
            {filtered.map((notif) => {
              const { Icon, bg } = iconForType(notif.type);
              return (
                <button
                  key={notif.id}
                  type="button"
                  onClick={() => {
                    onMarkRead(notif.id);
                    if (notif.type === 'DECLARATION_SALON') {
                      onNavigate('adminDossiers');
                    }
                  }}
                  className={`w-full rounded-2xl p-3 flex items-start gap-3 text-left border shadow-sm cursor-pointer transition-colors ${
                    notif.lu
                      ? 'bg-white border-[#E2E8F0]'
                      : 'bg-[#FFFDF5] border-[#F4C852]'
                  }`}
                >
                  <span className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${bg}`}>
                    <Icon className="w-5 h-5" />
                  </span>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[12.5px] font-extrabold text-[#081A33] truncate">
                        {notif.titre}
                      </p>
                      {!notif.lu && (
                        <span className="w-2 h-2 rounded-full bg-[#EF4444] shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#475569] leading-snug">
                      {notif.message}
                    </p>
                    <p className="text-[10px] font-semibold text-[#94A3B8]">
                      {notif.salonNom ? `${notif.salonNom} · ` : ''}{notif.dateLabel}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Bouton or fidèle à la maquette #8 */}
          <button
            type="button"
            onClick={onMarkAllRead}
            className="w-full h-[46px] rounded-full text-[#081528] text-[13px] font-extrabold inline-flex items-center justify-center gap-2 border border-[#FFF2BE] shadow-[0_8px_18px_rgba(244,192,65,0.34)] cursor-pointer"
            style={GOLD_BTN_STYLE}
          >
            <span>Tout marquer comme lu</span>
            <CheckCheck className="w-4.5 h-4.5" />
          </button>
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

/* ============================================================
 * ÉCRAN 9 : STATISTIQUES GLOBALES (ADMIN_SYSTEME)
 * ============================================================ */
interface AdminStatsScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  salons: SalonV3[];
  users: PlatformUserV3[];
  reservations: ReservationItem[];
  onBack: () => void;
  onNavigate: (dest: string) => void;
}

export const AdminStatsScreen: React.FC<AdminStatsScreenProps> = ({
  viewportMode,
  salons,
  users,
  reservations,
  onBack,
  onNavigate,
}) => {
  const isDesktop = viewportMode === 'desktop';
  const [period, setPeriod] = useState<'30J' | '3M' | '1A'>('30J');

  const multiplier = period === '30J' ? 1 : period === '3M' ? 3 : 12;
  const occupancy = period === '30J' ? '78%' : period === '3M' ? '82%' : '86%';

  const bars = useMemo(() => {
    if (period === '30J') {
      return [
        { label: 'S1', gold: 38, blue: 52 },
        { label: 'S2', gold: 56, blue: 68 },
        { label: 'S3', gold: 66, blue: 78 },
        { label: 'S4', gold: 82, blue: 92 },
      ];
    }
    if (period === '3M') {
      return [
        { label: 'M1', gold: 50, blue: 62 },
        { label: 'M2', gold: 70, blue: 80 },
        { label: 'M3', gold: 88, blue: 96 },
      ];
    }
    return [
      { label: 'T1', gold: 44, blue: 56 },
      { label: 'T2', gold: 64, blue: 72 },
      { label: 'T3', gold: 78, blue: 86 },
      { label: 'T4', gold: 90, blue: 98 },
    ];
  }, [period]);

  const activeSalons = salons.filter((s) => s.estActif).length;
  const totalClients = users.filter((u) => u.role === 'CLIENT').length;

  return (
    <div className="relative flex flex-col w-full h-full bg-[#F4F7FC] text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo onBack={onBack} />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-[#F4F7FC]">
        <MockupPageHero
          title="Statistiques"
          subtitle="Performance globale et évolution de la plateforme"
        />

        <div
          className={`mx-auto px-4 pt-3 pb-6 space-y-3.5 ${
            isDesktop ? 'max-w-[960px] px-7' : 'max-w-[640px]'
          }`}
        >
          {/* Sélecteur période fidèle à la maquette #9 */}
          <div className="rounded-full bg-white border border-[#DCE5F2] p-1 grid grid-cols-3 gap-1 shadow-sm">
            {(
              [
                ['30J', '30 jours'],
                ['3M', '3 mois'],
                ['1A', '1 an'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setPeriod(id)}
                className={`h-[34px] rounded-full text-[12px] font-extrabold cursor-pointer transition-colors ${
                  period === id
                    ? 'bg-[#F4C041] text-[#081528]'
                    : 'text-[#334155] hover:bg-[#F1F5F9]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Grille 2×2 KPI */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Salons', value: activeSalons, icon: Store },
              { label: 'Clients', value: totalClients * multiplier, icon: Users },
              { label: 'Réservations', value: reservations.length * multiplier, icon: Calendar },
              { label: 'Taux d’occupation', value: occupancy, icon: Activity },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className="rounded-2xl bg-white border border-[#DCE5F2] p-3.5 text-center shadow-[0_6px_16px_rgba(8,26,51,0.05)] flex flex-col items-center gap-1"
                >
                  <Icon className="w-5.5 h-5.5 text-[#0A254E]" strokeWidth={2.2} />
                  <p className="text-[11px] font-bold text-[#475569]">{kpi.label}</p>
                  <p className="text-[24px] font-black text-[#081A33] leading-none">
                    {kpi.value}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Graphique barres verticales bleu nuit fidèle à la maquette #9 */}
          <div className="rounded-3xl bg-gradient-to-br from-[#06142A] via-[#0A1F3D] to-[#040E1F] text-white p-4 border border-[#F4C852]/35 shadow-lg space-y-3">
            <h3 className="text-[13.5px] font-extrabold text-white">
              Évolution des réservations
            </h3>
            <div className="relative h-[150px] flex items-end justify-around gap-3 pt-4 pb-6 px-3">
              {/* Grille horizontale */}
              {[0, 33, 66, 100].map((pct) => (
                <div
                  key={pct}
                  className="pointer-events-none absolute left-2 right-2 border-t border-white/10"
                  style={{ bottom: `${24 + pct * 1.1}px` }}
                />
              ))}
              {bars.map((b) => (
                <div key={b.label} className="relative z-10 flex flex-col items-center gap-1.5 flex-1">
                  <div className="flex items-end justify-center gap-1.5 h-[112px] w-full">
                    <div
                      className="w-3.5 sm:w-5 rounded-t-md"
                      style={{
                        height: `${b.gold}%`,
                        background:
                          'linear-gradient(180deg, #FFE484 0%, #F4BE38 100%)',
                      }}
                    />
                    <div
                      className="w-3.5 sm:w-5 rounded-t-md"
                      style={{
                        height: `${b.blue}%`,
                        background:
                          'linear-gradient(180deg, #60A5FA 0%, #1D4ED8 100%)',
                      }}
                    />
                  </div>
                  <span className="text-[11px] font-bold text-[#CBD5E1]">
                    {b.label}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-center gap-4 text-[10.5px] font-semibold">
              <span className="inline-flex items-center gap-1.5 text-[#FDE68A]">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#F4BE38]" /> Confirmées
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#93C5FD]">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#3B82F6]" /> Total
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('adminAudit')}
            className="w-full h-[44px] rounded-full bg-white border border-[#DCE5F2] hover:border-[#F4C852] text-[#081A33] text-[12.5px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShieldAlert className="w-4 h-4 text-[#0A254E]" />
            <span>Consulter le journal d’audit</span>
          </button>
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

/* ============================================================
 * ÉCRAN 10 : PARAMÈTRES & SÉCURITÉ (ADMIN_SYSTEME)
 * ============================================================ */
interface AdminSettingsScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  settings: PlatformSettingsV3;
  onSaveSettings: (next: PlatformSettingsV3) => void;
  onLogout: () => void;
  onBack: () => void;
  onNavigate: (dest: string) => void;
}

export const AdminSettingsScreen: React.FC<AdminSettingsScreenProps> = ({
  viewportMode,
  settings,
  onSaveSettings,
  onLogout,
  onBack,
  onNavigate,
}) => {
  const { showToast } = useBarberToast();
  const isDesktop = viewportMode === 'desktop';
  const [draft, setDraft] = useState<PlatformSettingsV3>(settings);
  const [lastBackup, setLastBackup] = useState('Aujourd’hui à 02:00');
  const [showAbout, setShowAbout] = useState(false);

  const toggle = (key: keyof Pick<
    PlatformSettingsV3,
    'validationHumaineObligatoire' | 'otpObligatoire' | 'accesPriveDocuments' | 'maintenanceMode'
  >) => {
    const next = { ...draft, [key]: !draft[key] };
    setDraft(next);
    onSaveSettings(next);
  };

  return (
    <div className="relative flex flex-col w-full h-full bg-[#F4F7FC] text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo onBack={onBack} />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-[#F4F7FC]">
        <MockupPageHero
          title="Paramètres"
          subtitle="Sécurité globale, accès privés et maintenance"
        />

        <div
          className={`mx-auto px-4 pt-3 pb-6 space-y-2.5 ${
            isDesktop ? 'max-w-[920px] px-7' : 'max-w-[640px]'
          }`}
        >
          {/* Ligne Informations système */}
          <div className="rounded-2xl bg-white border border-[#DCE5F2] p-3.5 flex items-center gap-3 shadow-sm">
            <span className="w-10 h-10 rounded-full bg-[#EEF4FC] text-[#0A254E] flex items-center justify-center shrink-0">
              <Info className="w-5 h-5" />
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-extrabold text-[#081A33]">
                Informations système
              </p>
              <p className="text-[11px] text-[#64748B]">
                Version 3.0 · Aligné NestJS 12 + Prisma 7 · Paiement sur place (Espèces, Orange Money, MTN MoMo)
              </p>
            </div>
          </div>

          {/* Ligne Sécurité (OTP & validation humaine) */}
          <button
            type="button"
            onClick={() => toggle('otpObligatoire')}
            className="w-full rounded-2xl bg-white border border-[#DCE5F2] p-3.5 flex items-center gap-3 text-left shadow-sm cursor-pointer"
          >
            <span className="w-10 h-10 rounded-full bg-[#EEF4FC] text-[#0A254E] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-extrabold text-[#081A33]">
                Sécurité & OTP obligatoire
              </p>
              <p className="text-[11px] text-[#64748B]">
                {draft.otpObligatoire
                  ? 'Vérification SMS active sur les comptes'
                  : 'OTP temporairement désactivé'}
              </p>
            </div>
            <span
              className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                draft.otpObligatoire ? 'bg-[#16A34A] justify-end' : 'bg-[#CBD5E1] justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow" />
            </span>
          </button>

          {/* Ligne Gestion des accès / documents privés */}
          <button
            type="button"
            onClick={() => toggle('accesPriveDocuments')}
            className="w-full rounded-2xl bg-white border border-[#DCE5F2] p-3.5 flex items-center gap-3 text-left shadow-sm cursor-pointer"
          >
            <span className="w-10 h-10 rounded-full bg-[#EEF4FC] text-[#0A254E] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-extrabold text-[#081A33]">
                Gestion des accès privés
              </p>
              <p className="text-[11px] text-[#64748B]">
                Justificatifs verrouillés à l’administrateur système
              </p>
            </div>
            <span
              className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                draft.accesPriveDocuments ? 'bg-[#16A34A] justify-end' : 'bg-[#CBD5E1] justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow" />
            </span>
          </button>

          {/* Ligne Maintenance (interrupteur fidèle à la maquette #10) */}
          <button
            type="button"
            onClick={() => {
              toggle('maintenanceMode');
              showToast(
                draft.maintenanceMode ? 'success' : 'warning',
                draft.maintenanceMode ? 'Plateforme en ligne' : 'Mode maintenance activé',
                draft.maintenanceMode
                  ? 'Les réservations sont de nouveau ouvertes.'
                  : 'Accès client temporairement restreint.'
              );
            }}
            className="w-full rounded-2xl bg-white border border-[#DCE5F2] p-3.5 flex items-center gap-3 text-left shadow-sm cursor-pointer"
          >
            <span className="w-10 h-10 rounded-full bg-[#EEF4FC] text-[#0A254E] flex items-center justify-center shrink-0">
              <Settings className="w-5 h-5" />
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-extrabold text-[#081A33]">
                Maintenance
              </p>
              <p className="text-[11px] text-[#64748B]">
                Mode maintenance global
              </p>
            </div>
            <span
              className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                draft.maintenanceMode ? 'bg-[#DC2626] justify-end' : 'bg-[#CBD5E1] justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow" />
            </span>
          </button>

          {/* Ligne Sauvegarde */}
          <button
            type="button"
            onClick={() => {
              setLastBackup('À l’instant');
              showToast('success', 'Sauvegarde effectuée', 'Instantané de configuration sécurisé.');
            }}
            className="w-full rounded-2xl bg-white border border-[#DCE5F2] p-3.5 flex items-center gap-3 text-left shadow-sm cursor-pointer"
          >
            <span className="w-10 h-10 rounded-full bg-[#EEF4FC] text-[#0A254E] flex items-center justify-center shrink-0">
              <Cloud className="w-5 h-5" />
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-extrabold text-[#081A33]">
                Sauvegarde
              </p>
              <p className="text-[11px] text-[#64748B]">
                Dernière sauvegarde : {lastBackup}
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
          </button>

          {/* Raccourci Journal d'audit */}
          <button
            type="button"
            onClick={() => onNavigate('adminAudit')}
            className="w-full rounded-2xl bg-white border border-[#DCE5F2] p-3.5 flex items-center gap-3 text-left shadow-sm cursor-pointer"
          >
            <span className="w-10 h-10 rounded-full bg-[#EEF4FC] text-[#0A254E] flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5" />
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-extrabold text-[#081A33]">
                Activités & Journal d’audit
              </p>
              <p className="text-[11px] text-[#64748B]">
                Historique des décisions et accès sensibles
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
          </button>

          {/* Bouton or fidèle à la maquette #10 */}
          <button
            type="button"
            onClick={() => setShowAbout(true)}
            className="w-full h-[46px] rounded-full text-[#081528] text-[13.5px] font-extrabold border border-[#FFF2BE] shadow-[0_8px_18px_rgba(244,192,65,0.34)] cursor-pointer mt-1"
            style={GOLD_BTN_STYLE}
          >
            À propos de BarberBook
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="w-full h-[42px] rounded-full bg-white border border-[#EF4444]/60 text-[#B91C1C] text-[12.5px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Se déconnecter</span>
          </button>
        </div>
      </div>

      {showAbout && (
        <div
          className="absolute inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowAbout(false)}
        >
          <div
            className="w-full max-w-[360px] rounded-3xl bg-white p-5 space-y-3 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src="/assets/aistudio/barberbook_logo_03b92fc1.png"
              alt="BarberBook"
              className="h-14 mx-auto object-contain"
            />
            <h3 className="text-[16px] font-black text-[#081A33]">
              BarberBook · Administration Système
            </h3>
            <p className="text-[12px] text-[#475569]">
              Plateforme multi-salons & multi-coiffeurs en Guinée (GNF). Espace de supervision sécurisé V3.0 avec validation humaine obligatoire des dossiers de salons.
            </p>
            <button
              type="button"
              onClick={() => setShowAbout(false)}
              className="w-full h-[42px] rounded-full text-[#081528] text-[12.5px] font-extrabold cursor-pointer"
              style={GOLD_BTN_STYLE}
            >
              Fermer
            </button>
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
