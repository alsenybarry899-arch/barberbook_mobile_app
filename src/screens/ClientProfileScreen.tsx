import { useState } from 'react';
import {
  BadgeCheck,
  Bell,
  Building2,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronRight,
  Clock,
  Info,
  LogOut,
  Mail,
  Phone,
  Settings,
  Shield,
  ShieldCheck,
  User,
} from 'lucide-react';
import type { ActiveProfileMode } from '../types';
import { useBarberToast } from '../components/BarberToast';
import { MockupPageHeader, MockupPageHero, MockupSectionTitle } from '../components/BarberGoldWave';
import { BarberBottomNav } from '../components/BarberBottomNav';
import { OtpVerificationModal } from '../components/OtpVerificationModal';

interface ClientProfileScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  activeProfile: ActiveProfileMode;
  currentUserPhone?: string;
  phoneVerified: boolean;
  onPhoneVerified: () => void;
  onBack: () => void;
  onNavigateDashboard: () => void;
  onNavigateSalons?: () => void;
  onNavigatePrestations?: () => void;
  onNavigateCoiffeurs?: () => void;
  onNavigateHoraires?: () => void;
  onNavigateDateHeure?: () => void;
  onNavigateReservations?: () => void;
  onNavigateNotifications?: () => void;
  onNavigateDossierSalon?: () => void;
  onNavigateRattachements?: () => void;
  onNavigateDeclarerSalon?: () => void;
  onLogout: () => void;
}

const PROFILE_LABELS: Record<ActiveProfileMode, string> = {
  CLIENT: 'Client',
  PROPRIETAIRE_SALON: 'Responsable salon',
  COIFFEUR: 'Coiffeur',
  ADMIN_SYSTEME: 'Administrateur Système',
};

export function ClientProfileScreen({
  viewportMode,
  activeProfile,
  currentUserPhone = '+224 621 00 00 01',
  phoneVerified,
  onPhoneVerified,
  onBack,
  onNavigateDashboard,
  onNavigateSalons,
  onNavigateCoiffeurs,
  onNavigateHoraires,
  onNavigateReservations,
  onNavigateNotifications,
  onNavigateDossierSalon,
  onNavigateRattachements,
  onNavigateDeclarerSalon,
  onLogout,
}: ClientProfileScreenProps) {
  const { showToast } = useBarberToast();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [otpOpen, setOtpOpen] = useState(false);

  const isDesktop = viewportMode === 'desktop';
  const isTablet = viewportMode === 'tablet';

  const triggerNotice = (msg: string) => {
    showToast('info', 'Information', msg);
  };

  const phoneNumber = currentUserPhone;

  const menuRows = [
    {
      icon: Calendar,
      title: 'Mes réservations',
      subtitle: 'Suivi, historique & annulation (30 min avant)',
      highlight: activeProfile === 'CLIENT',
      show: true,
      action: () => {
        if (onNavigateReservations) onNavigateReservations();
        else triggerNotice('Mes réservations');
      },
    },
    {
      icon: Building2,
      title: 'Dossier du salon (V3.0)',
      subtitle: 'Pièces privées, statut COMPLET & activation',
      highlight: activeProfile === 'PROPRIETAIRE_SALON',
      show: activeProfile === 'PROPRIETAIRE_SALON',
      action: () => {
        if (onNavigateDossierSalon) onNavigateDossierSalon();
        else triggerNotice('Dossier du salon');
      },
    },
    {
      icon: ShieldCheck,
      title: 'Je travaille dans un salon',
      subtitle: 'Demande spontanée pour devenir Coiffeur / Apprenti',
      highlight: activeProfile === 'CLIENT',
      show: activeProfile === 'CLIENT',
      action: () => {
        if (onNavigateRattachements) onNavigateRattachements();
        else triggerNotice('Demande spontanée de rattachement');
      },
    },
    {
      icon: Building2,
      title: 'Déclarer mon salon',
      subtitle: 'Ouvrir votre salon sur BarberBook (réservé aux clients)',
      highlight: activeProfile === 'CLIENT',
      show: activeProfile === 'CLIENT',
      action: () => {
        if (onNavigateDeclarerSalon) onNavigateDeclarerSalon();
        else triggerNotice('Déclaration de salon');
      },
    },
    {
      icon: Clock,
      title: 'Horaires & indisponibilités',
      subtitle:
        activeProfile === 'COIFFEUR'
          ? 'Déclarer vos propres indisponibilités'
          : 'Gérer les jours, heures et fermetures',
      highlight: activeProfile === 'COIFFEUR',
      show: true,
      action: () => {
        if (onNavigateHoraires) onNavigateHoraires();
        else triggerNotice('Gestion des horaires & indisponibilités');
      },
    },
    {
      icon: Bell,
      title: 'Centre de notifications',
      subtitle: 'Confirmations, annulations & rattachements',
      highlight: false,
      show: true,
      action: () => {
        if (onNavigateNotifications) onNavigateNotifications();
        else triggerNotice('Centre de notifications');
      },
    },
    {
      icon: Shield,
      title: 'Sécurité du compte',
      subtitle: 'Mot de passe haché & sessions protégées',
      highlight: false,
      show: true,
      action: () => triggerNotice('Paramètres de sécurité du compte'),
    },
    {
      icon: Info,
      title: 'À propos de BarberBook',
      subtitle: 'Cahier des charges V3.0 · Guinée (GNF)',
      highlight: false,
      show: true,
      action: () =>
        triggerNotice('BarberBook V3.0 — Catalogue multi-salons en Guinée'),
    },
  ].filter((r) => r.show);

  return (
    <div className="relative flex flex-col w-full h-full bg-white text-[#081A33] overflow-hidden select-none">
      {/* Logout Confirmation Dialog */}
      {showLogoutConfirm && (
        <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-[340px] rounded-2xl bg-[#081A33] border border-[#F2B834]/65 p-5 shadow-2xl text-white">
            <h3 className="text-base font-extrabold text-[#F4C852]">
              Se déconnecter ?
            </h3>
            <p className="text-xs text-[#DCE5F2] mt-2 leading-relaxed">
              Votre session active sera fermée et vous serez redirigé vers
              l&apos;accueil public.
            </p>
            <div className="flex items-center justify-end gap-2 mt-5">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="px-4 py-2 rounded-full text-xs font-semibold text-[#C4D0E2] hover:text-white cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowLogoutConfirm(false);
                  onLogout();
                }}
                className="px-4 py-2 rounded-full text-xs font-bold bg-[#D93848] text-white hover:brightness-110 cursor-pointer"
              >
                Se déconnecter
              </button>
            </div>
          </div>
        </div>
      )}

      <MockupPageHeader showLogo onBack={onBack} />

      {/* Scrollable White Body */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-white">
        <MockupPageHero
          title="Mon profil"
          subtitle={`Profil actif : ${PROFILE_LABELS[activeProfile]}`}
          rightAction={
            <button
              type="button"
              onClick={() => triggerNotice('Paramètres')}
              aria-label="Paramètres"
              className="w-9 h-9 rounded-full bg-[#081A33] hover:bg-[#112A4E] border border-[#F4C852]/80 shadow-sm flex items-center justify-center text-[#F4C852] cursor-pointer transition-colors"
            >
              <Settings className="w-4 h-4" />
            </button>
          }
        />
        <div
          className={`mx-auto ${
            isDesktop
              ? 'max-w-[1040px] px-8 pt-3 pb-6'
              : isTablet
                ? 'max-w-[660px] px-6 pt-3 pb-5'
                : 'px-4 pt-3 pb-6'
          }`}
        >
          <div className={isDesktop ? 'grid grid-cols-12 gap-6 items-start' : 'space-y-4'}>
            {/* Colonne Identité + Switch Profil + Infos */}
            <div className={`${isDesktop ? 'col-span-6' : ''} space-y-4`}>
              {/* Identité centrée (maquette reservation.png — Mon profil) */}
              <div className="rounded-2xl bg-white border border-[#E6ECF4] px-4 py-5 shadow-[0_6px_18px_rgba(8,26,51,0.05)] flex flex-col items-center text-center">
                <div className="relative shrink-0">
                  <div className="w-[88px] h-[88px] rounded-full p-[3px] bg-gradient-to-tr from-[#C9912B] via-[#FFE484] to-[#D9951B] shadow-md">
                    <img
                      src="/assets/aistudio/image_inscription_connexion_b7f43b33.png"
                      alt="Photo de profil"
                      className="w-full h-full rounded-full object-cover object-[48%_32%]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => triggerNotice('Changer la photo de profil')}
                    aria-label="Modifier la photo"
                    className="absolute -bottom-0.5 -right-0.5 w-7 h-7 rounded-full bg-[#081A33] border-2 border-white flex items-center justify-center text-white shadow cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-center gap-1.5">
                  <h2 className="text-[19px] font-extrabold text-[#081A33] leading-tight">
                    Mamadou Diallo
                  </h2>
                  <BadgeCheck className="w-4.5 h-4.5 text-[#D9951B] shrink-0" />
                </div>
                <p className="text-[12.5px] font-semibold text-[#475569] tabular-nums mt-0.5">
                  {phoneNumber}
                </p>
                <span
                  className="inline-flex items-center mt-2 px-3.5 py-0.5 rounded-full text-[#081A33] text-[10.5px] font-extrabold border border-[#FFF2BE]"
                  style={{
                    background:
                      'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
                  }}
                >
                  {PROFILE_LABELS[activeProfile]}
                </span>
              </div>

              {/* Information de séparation des profils (pas de bascule directe vers Client) */}
              {activeProfile !== 'CLIENT' && (
                <div>
                  <MockupSectionTitle title="Profil actif" />
                  <div className="rounded-2xl bg-[#FFFBEB] p-3.5 border border-[#FDE68A] space-y-1.5">
                    <p className="text-[12px] font-extrabold text-[#78350F]">
                      Compte {PROFILE_LABELS[activeProfile]} actif
                    </p>
                    <p className="text-[11px] text-[#92400E] leading-snug">
                      Il n&apos;est pas possible de basculer directement vers le
                      profil Client depuis votre compte professionnel. Pour
                      réserver, cliquez sur <strong>Se déconnecter</strong> puis
                      revenez à l&apos;accueil principal avec le profil Client.
                    </p>
                  </div>
                </div>
              )}

              {/* Mes informations */}
              <div>
                <MockupSectionTitle title="Mes informations" />
                <div className="rounded-2xl bg-white px-4 py-2 border border-[#E6ECF4] shadow-[0_3px_12px_rgba(8,26,51,0.04)] divide-y divide-[#EEF2F7]">
                  <div className="flex items-center gap-3 py-2.5">
                    <div className="w-9 h-9 rounded-full bg-[#081A33] flex items-center justify-center text-[#F4C852] shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10.5px] text-[#64748B]">
                        Nom complet
                      </div>
                      <div className="text-[13px] font-bold text-[#081A33] truncate">
                        Mamadou Diallo
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-2.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-[#081A33] flex items-center justify-center text-[#F4C852] shrink-0">
                        <Phone className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[10.5px] text-[#64748B]">
                          Téléphone (international)
                        </div>
                        <div className="text-[13px] font-bold text-[#081A33] tabular-nums truncate">
                          {phoneNumber}
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 mt-0.5 text-[10.5px] font-bold ${
                            phoneVerified ? 'text-[#047857]' : 'text-[#B45309]'
                          }`}
                        >
                          {phoneVerified ? (
                            <>
                              <CheckCircle2 className="w-3 h-3" />
                              Numéro vérifié (OTP)
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="w-3 h-3" />
                              Non vérifié (OTP progressif)
                            </>
                          )}
                        </span>
                      </div>
                    </div>
                    {!phoneVerified && (
                      <button
                        type="button"
                        onClick={() => setOtpOpen(true)}
                        className="px-3 py-1.5 rounded-full text-[11px] font-extrabold text-[#081A33] border border-[#FFF2BE] shrink-0 cursor-pointer"
                        style={{
                          background:
                            'linear-gradient(180deg, #FFE484 0%, #F4BE38 55%, #D9951B 100%)',
                        }}
                      >
                        Vérifier
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-3 py-2.5">
                    <div className="w-9 h-9 rounded-full bg-[#081A33] flex items-center justify-center text-[#F4C852] shrink-0">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10.5px] text-[#64748B]">
                        Adresse e-mail (facultative)
                      </div>
                      <div className="text-[13px] font-bold text-[#081A33] truncate">
                        mamadou.diallo@barberbook.gn
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Colonne Menu + Déconnexion */}
            <div className={`${isDesktop ? 'col-span-6' : ''} space-y-2.5`}>
              <MockupSectionTitle title="Accès rapides" />

              <div className="rounded-2xl bg-white border border-[#E6ECF4] shadow-[0_3px_12px_rgba(8,26,51,0.04)] overflow-hidden divide-y divide-[#EEF2F7]">
                {menuRows.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.title}
                      type="button"
                      onClick={item.action}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#F7F9FC] transition-colors text-left cursor-pointer"
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                          item.highlight
                            ? 'bg-[#081A33] text-[#F4C852]'
                            : 'bg-[#F4F7FC] text-[#081A33]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[13.5px] font-bold text-[#081A33] leading-tight">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-[#64748B] leading-tight mt-0.5 truncate">
                          {item.subtitle}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#081A33] shrink-0" />
                    </button>
                  );
                })}
              </div>

              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => setShowLogoutConfirm(true)}
                  className="w-full h-[46px] rounded-full bg-white border border-[#94A3B8] hover:border-[#081A33] hover:bg-[#F8FAFC] text-[#081A33] text-[13.5px] font-extrabold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Se déconnecter</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <OtpVerificationModal
        open={otpOpen}
        motif="RESERVATION"
        telephone={phoneNumber}
        contextLabel="Vérification progressive du numéro"
        onClose={() => setOtpOpen(false)}
        onVerified={() => {
          onPhoneVerified();
          setOtpOpen(false);
        }}
      />

      <BarberBottomNav
        activeTab="compte"
        secondTab="salons"
        centerLabel="Salons"
        centerIcon="book"
        onHome={onNavigateDashboard}
        onSecond={() => onNavigateSalons?.()}
        onCenter={() => onNavigateSalons?.()}
        onCoiffeurs={() => onNavigateCoiffeurs?.()}
        onAccount={() => {}}
      />
    </div>
  );
}
