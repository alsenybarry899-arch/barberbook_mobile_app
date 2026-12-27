import { useMemo, useState } from 'react';
import {
  Bell,
  CalendarCheck2,
  CheckCheck,
  ChevronRight,
  UserPlus,
  XCircle,
} from 'lucide-react';
import type { ActiveProfileMode, NotificationV3 } from '../types';
import { MockupPageHeader, MockupPageHero, MockupSectionTitle } from '../components/BarberGoldWave';
import { BarberBottomNav } from '../components/BarberBottomNav';

type NotifFilter = 'all' | 'unread' | 'reservations' | 'rattachements';

interface NotificationsScreenProps {
  activeProfile: ActiveProfileMode;
  notifications: NotificationV3[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onBack: () => void;
  onNavigateHome: () => void;
  onNavigatePrestations: () => void;
  onNavigateCoiffeurs: () => void;
  onNavigateAccount: () => void;
}

export function NotificationsScreen({
  activeProfile,
  notifications,
  onMarkRead,
  onMarkAllRead,
  onBack,
  onNavigateHome,
  onNavigatePrestations,
  onNavigateCoiffeurs,
  onNavigateAccount,
}: NotificationsScreenProps) {
  const [filter, setFilter] = useState<NotifFilter>('all');

  const scoped = useMemo(
    () =>
      notifications.filter(
        (n) =>
          n.cibleProfil === activeProfile ||
          activeProfile === 'PROPRIETAIRE_SALON'
      ),
    [notifications, activeProfile]
  );

  const visible = useMemo(() => {
    switch (filter) {
      case 'unread':
        return scoped.filter((n) => !n.lu);
      case 'reservations':
        return scoped.filter(
          (n) =>
            n.type === 'CONFIRMATION_RESERVATION' ||
            n.type === 'NOUVELLE_RESERVATION' ||
            n.type === 'ANNULATION'
        );
      case 'rattachements':
        return scoped.filter(
          (n) =>
            n.type === 'DEMANDE_RATTACHEMENT' ||
            n.type === 'REPONSE_RATTACHEMENT'
        );
      case 'all':
      default:
        return scoped;
    }
  }, [scoped, filter]);

  const unreadCount = scoped.filter((n) => !n.lu).length;

  const badgeMeta = (type: NotificationV3['type']) => {
    switch (type) {
      case 'CONFIRMATION_RESERVATION':
      case 'NOUVELLE_RESERVATION':
        return {
          bg: 'bg-[#2563EB]',
          icon: <CalendarCheck2 className="w-5 h-5 text-white" strokeWidth={2.2} />,
        };
      case 'ANNULATION':
        return {
          bg: 'bg-[#DC2626]',
          icon: <XCircle className="w-5 h-5 text-white" strokeWidth={2.2} />,
        };
      case 'REPONSE_RATTACHEMENT':
        return {
          bg: 'bg-[#16A34A]',
          icon: <UserPlus className="w-5 h-5 text-white" strokeWidth={2.2} />,
        };
      case 'DEMANDE_RATTACHEMENT':
      default:
        return {
          bg: 'bg-[#EA580C]',
          icon: <UserPlus className="w-5 h-5 text-white" strokeWidth={2.2} />,
        };
    }
  };

  return (
    <div className="flex flex-col h-full bg-white text-[#081A33] overflow-hidden">
      <MockupPageHeader onBack={onBack} showLogo />

      <div className="flex-1 overflow-y-auto no-scrollbar bg-white">
        <MockupPageHero
          title="Notifications"
          subtitle="Suivi de vos réservations et rattachements"
        />
        <div className="max-w-3xl mx-auto px-4 pt-3 pb-6 space-y-3.5">
          <MockupSectionTitle
            title="Fil d'activité"
            action={
              unreadCount > 0 ? (
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F1F5FA] hover:bg-[#E4ECF6] border border-[#D7E2F0] text-[#081A33] text-[10.5px] font-bold cursor-pointer transition-colors"
                >
                  <CheckCheck className="w-3.5 h-3.5 text-[#081A33]" />
                  <span>Tout marquer comme lu</span>
                </button>
              ) : null
            }
          />

          {/* Segmented pill filters matching PDF page 8 & 9 */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {(
              [
                ['all', 'Toutes'],
                ['unread', `Non lues (${unreadCount})`],
                ['reservations', 'Réservations'],
                ['rattachements', 'Rattachements'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                className={`px-3.5 py-1.5 rounded-full text-[11.5px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  filter === id
                    ? 'bg-[#081A33] text-white shadow-sm'
                    : 'bg-[#F4F7FC] text-[#334155] border border-[#E2E8F0] hover:border-[#D7AE68]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {visible.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E6ECF4] p-7 text-center shadow-[0_4px_16px_rgba(8,26,51,0.05)]">
              <Bell className="w-8 h-8 text-[#CBD5E1] mx-auto mb-2" />
              <p className="text-[13.5px] font-bold text-[#081A33]">
                Aucune notification dans ce filtre
              </p>
              <p className="text-[11.5px] text-[#64748B] mt-1">
                Vos confirmations, annulations et rattachements apparaîtront ici.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#EEF2F7] rounded-2xl border border-[#E6ECF4] bg-white shadow-[0_4px_18px_rgba(8,26,51,0.06)] overflow-hidden">
              {visible.map((notif) => {
                const meta = badgeMeta(notif.type);
                return (
                  <button
                    key={notif.id}
                    type="button"
                    onClick={() => onMarkRead(notif.id)}
                    className={`w-full text-left px-3.5 py-3.5 flex items-start gap-3 transition-colors cursor-pointer ${
                      notif.lu ? 'bg-white hover:bg-[#F9FBFE]' : 'bg-[#FFFDF5] hover:bg-[#FFF9E6]'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-full ${meta.bg} flex items-center justify-center shrink-0 shadow-sm mt-0.5`}
                    >
                      {meta.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[13px] font-extrabold text-[#081A33] leading-snug">
                          {notif.titre}
                        </p>
                        <span className="text-[10px] font-medium text-[#64748B] whitespace-nowrap shrink-0 mt-0.5">
                          {notif.dateLabel}
                        </span>
                      </div>
                      <p className="text-[11.5px] text-[#334155] mt-0.5 leading-snug">
                        {notif.message}
                      </p>
                      {(notif.auteur || notif.motif) && (
                        <p className="text-[10.5px] font-semibold text-[#B91C1C] mt-1">
                          {notif.auteur ? `Par ${notif.auteur}` : ''}
                          {notif.auteur && notif.motif ? ' · ' : ''}
                          {notif.motif ?? ''}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col items-center gap-1.5 shrink-0 pt-1">
                      {!notif.lu && (
                        <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
                      )}
                      <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <BarberBottomNav
        activeTab="compte"
        secondTab="prestations"
        centerLabel="Réserver"
        centerIcon="book"
        surfaceClassName="bg-white"
        onHome={onNavigateHome}
        onSecond={onNavigatePrestations}
        onCenter={onNavigatePrestations}
        onCoiffeurs={onNavigateCoiffeurs}
        onAccount={onNavigateAccount}
      />
    </div>
  );
}
