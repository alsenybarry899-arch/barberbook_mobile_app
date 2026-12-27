import React, { createContext, useContext } from 'react';
import type { ActiveProfileMode } from '../types';

export type NavDestination =
  | 'accueil'
  | 'dashboard'
  | 'salons'
  | 'prestations'
  | 'gestionPrestations'
  | 'coiffeurs'
  | 'reservations'
  | 'dateHeure'
  | 'planning'
  | 'horaires'
  | 'rattachements'
  | 'dossierSalon'
  | 'profile'
  | 'login'
  | 'notifications'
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

interface BarberNavContextValue {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  activeScreen: string;
  activeProfile: ActiveProfileMode;
  unreadCount: number;
  navigate: (dest: NavDestination) => void;
  openQuickAdd?: () => void;
  openMenu?: () => void;
}

const BarberNavContext = createContext<BarberNavContextValue | null>(null);

export const BarberNavProvider: React.FC<{
  value: BarberNavContextValue;
  children: React.ReactNode;
}> = ({ value, children }) => (
  <BarberNavContext.Provider value={value}>{children}</BarberNavContext.Provider>
);

export function useBarberNav(): BarberNavContextValue | null {
  return useContext(BarberNavContext);
}
