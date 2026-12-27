import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShieldX,
  WifiOff,
} from 'lucide-react';
import type { ActiveProfileMode } from '../types';

interface LoadingStateViewProps {
  title?: string;
  message?: string;
}

export const LoadingStateView: React.FC<LoadingStateViewProps> = ({
  title = 'Chargement en cours',
  message = 'Récupération des salons, prestations et disponibilités…',
}) => (
  <div className="w-full h-full min-h-[320px] flex flex-col items-center justify-center p-6 text-center bg-white text-[#081A33]">
    <div className="relative w-16 h-16 rounded-full bg-[#07162C] border-2 border-[#F4C852]/70 flex items-center justify-center shadow-[0_8px_24px_rgba(7,22,44,0.18)] mb-4">
      <Loader2 className="w-8 h-8 text-[#F4C852] animate-spin" strokeWidth={2.4} />
    </div>
    <h3 className="text-[17px] font-extrabold text-[#081A33]">{title}</h3>
    <p className="mt-1.5 text-[12.5px] text-[#475569] max-w-[270px] leading-relaxed">
      {message}
    </p>
  </div>
);

interface NetworkErrorViewProps {
  title?: string;
  message?: string;
  onRetry: () => void;
  onBack?: () => void;
}

export const NetworkErrorView: React.FC<NetworkErrorViewProps> = ({
  title = 'Connexion interrompue',
  message = 'Impossible de joindre le serveur BarberBook pour le moment. Vérifiez votre connexion internet puis réessayez.',
  onRetry,
  onBack,
}) => (
  <div className="w-full h-full min-h-[320px] flex flex-col items-center justify-center p-6 text-center bg-white text-[#081A33]">
    <div className="w-16 h-16 rounded-full bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-center mb-4">
      <WifiOff className="w-8 h-8 text-[#DC2626]" strokeWidth={2.2} />
    </div>
    <h3 className="text-[18px] font-extrabold text-[#081A33]">{title}</h3>
    <p className="mt-1.5 text-[12.5px] text-[#475569] max-w-[280px] leading-relaxed">
      {message}
    </p>
    <div className="mt-5 w-full max-w-[240px] space-y-2">
      <button
        type="button"
        onClick={onRetry}
        className="w-full h-[44px] rounded-full text-[13px] font-extrabold text-[#081528] border border-[#FFF2BE] shadow-[0_6px_16px_rgba(244,200,82,0.34)] inline-flex items-center justify-center gap-2 cursor-pointer"
        style={{
          background:
            'linear-gradient(180deg, #FCE79A 0%, #F4C041 55%, #D9951B 100%)',
        }}
      >
        <RefreshCw className="w-4 h-4" strokeWidth={2.5} />
        <span>Réessayer</span>
      </button>
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="w-full h-[40px] rounded-full border border-[#CBD5E1] text-[12.5px] font-bold text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
        >
          Retour
        </button>
      )}
    </div>
  </div>
);

interface AccessDeniedViewProps {
  requiredLabel: string;
  activeProfile: ActiveProfileMode;
  onSwitchProfile?: () => void;
  onBack: () => void;
}

const PROFILE_TEXT: Record<ActiveProfileMode, string> = {
  CLIENT: 'Client',
  COIFFEUR: 'Coiffeur',
  PROPRIETAIRE_SALON: 'Responsable salon',
  ADMIN_SYSTEME: 'Administrateur Système',
};

export const AccessDeniedView: React.FC<AccessDeniedViewProps> = ({
  requiredLabel,
  activeProfile,
  onSwitchProfile,
  onBack,
}) => (
  <div className="w-full h-full min-h-[320px] flex flex-col items-center justify-center p-6 text-center bg-white text-[#081A33]">
    <div className="w-16 h-16 rounded-full bg-[#FFFBEB] border border-[#FDE68A] flex items-center justify-center mb-4">
      <ShieldX className="w-8 h-8 text-[#B45309]" strokeWidth={2.2} />
    </div>
    <h3 className="text-[18px] font-extrabold text-[#081A33]">
      Accès réservé
    </h3>
    <p className="mt-1.5 text-[12.5px] text-[#475569] max-w-[290px] leading-relaxed">
      Cet écran est réservé au profil <strong>{requiredLabel}</strong>. Votre profil actif est actuellement{' '}
      <strong>{PROFILE_TEXT[activeProfile]}</strong>.
    </p>
    <div className="mt-5 w-full max-w-[260px] space-y-2">
      {onSwitchProfile && (
        <button
          type="button"
          onClick={onSwitchProfile}
          className="w-full h-[44px] rounded-full bg-[#081A33] hover:bg-[#132E55] text-[#F4C852] text-[13px] font-extrabold cursor-pointer transition-colors"
        >
          Basculer vers {requiredLabel}
        </button>
      )}
      <button
        type="button"
        onClick={onBack}
        className="w-full h-[40px] rounded-full border border-[#CBD5E1] text-[12.5px] font-bold text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
      >
        Retour à mon espace
      </button>
    </div>
  </div>
);

interface OperationResultCardProps {
  variant: 'success' | 'error';
  title: string;
  message: string;
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

export const OperationResultCard: React.FC<OperationResultCardProps> = ({
  variant,
  title,
  message,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
}) => (
  <div className="w-full h-full min-h-[320px] flex flex-col items-center justify-center p-6 text-center bg-white text-[#081A33]">
    <div
      className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 border ${
        variant === 'success'
          ? 'bg-[#ECFDF5] border-[#A7F3D0]'
          : 'bg-[#FEF2F2] border-[#FECACA]'
      }`}
    >
      {variant === 'success' ? (
        <CheckCircle2 className="w-9 h-9 text-[#059669]" strokeWidth={2.4} />
      ) : (
        <AlertTriangle className="w-9 h-9 text-[#DC2626]" strokeWidth={2.4} />
      )}
    </div>
    <h3 className="text-[19px] font-extrabold text-[#081A33]">{title}</h3>
    <p className="mt-1.5 text-[12.5px] text-[#475569] max-w-[290px] leading-relaxed">
      {message}
    </p>
    <div className="mt-5 w-full max-w-[260px] space-y-2">
      <button
        type="button"
        onClick={onPrimary}
        className="w-full h-[44px] rounded-full text-[13px] font-extrabold text-[#081528] border border-[#FFF2BE] shadow-[0_6px_16px_rgba(244,200,82,0.34)] cursor-pointer"
        style={{
          background:
            'linear-gradient(180deg, #FCE79A 0%, #F4C041 55%, #D9951B 100%)',
        }}
      >
        {primaryLabel}
      </button>
      {secondaryLabel && onSecondary && (
        <button
          type="button"
          onClick={onSecondary}
          className="w-full h-[40px] rounded-full border border-[#CBD5E1] text-[12.5px] font-bold text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
        >
          {secondaryLabel}
        </button>
      )}
    </div>
  </div>
);
