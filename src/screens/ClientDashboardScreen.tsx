import {
  ArrowRight,
  Building2,
  Calendar,
  CalendarClock,
  CalendarPlus,
  Clock,
  Crown,
  Eye,
  Heart,
  History,
  MapPin,
  Scissors,
  Store,
  User,
  UserPlus,
  Users,
} from 'lucide-react';
import type { ActiveProfileMode } from '../types';
import { useBarberToast } from '../components/BarberToast';
import { MockupPageHeader, MockupPageHero, MockupSectionTitle } from '../components/BarberGoldWave';
import { BarberBottomNav } from '../components/BarberBottomNav';
import salonKaloumImg from '../assets/images/barber_salon_header_chairs_1797332889671.jpg';
import salonKipeImg from '../assets/images/hero_barber_salon_lounge_1798193724952.jpg';
import salonMatamImg from '../assets/images/horaires_bg_conakry_1797855422273.jpg';

interface ClientDashboardScreenProps {
  viewportMode: 'mobile' | 'tablet' | 'desktop';
  activeProfile: ActiveProfileMode;
  unreadCount: number;
  onNavigateProfile: () => void;
  onNavigateHome: () => void;
  onNavigateLogin: () => void;
  onNavigateSalons?: () => void;
  onNavigatePrestations?: () => void;
  onNavigateGestionPrestations?: () => void;
  onNavigateCoiffeurs?: () => void;
  onNavigateHoraires?: () => void;
  onNavigateDateHeure?: () => void;
  onNavigateReservations?: () => void;
  onNavigatePlanning?: () => void;
  onNavigateRattachements?: () => void;
  onNavigateNotifications?: () => void;
  onNavigateDossierSalon?: () => void;
}

const DISCOVER_SALONS = [
  {
    name: 'Salon BarberBook',
    location: 'Kaloum',
    img: salonKaloumImg,
  },
  {
    name: 'Prestige Cut Kipé',
    location: 'Ratoma',
    img: salonKipeImg,
  },
  {
    name: 'Conakry Fade Studio',
    location: 'Matam',
    img: salonMatamImg,
  },
];

export function ClientDashboardScreen({
  viewportMode,
  activeProfile,
  onNavigateProfile,
  onNavigateHome,
  onNavigateSalons,
  onNavigatePrestations,
  onNavigateGestionPrestations,
  onNavigateCoiffeurs,
  onNavigateHoraires,
  onNavigateDateHeure,
  onNavigateReservations,
  onNavigatePlanning,
  onNavigateRattachements,
  onNavigateDossierSalon,
}: ClientDashboardScreenProps) {
  const { showToast } = useBarberToast();
  const isDesktop = viewportMode === 'desktop';

  const goReserve = () => {
    if (activeProfile !== 'CLIENT') {
      showToast(
        'warning',
        'Réservation bloquée en profil pro',
        'Déconnectez-vous de votre compte professionnel puis revenez à l’accueil principal en profil Client pour réserver.'
      );
      return;
    }
    if (onNavigateDateHeure) onNavigateDateHeure();
    else if (onNavigateSalons) onNavigateSalons();
  };

  const goPrestations = () => {
    if (onNavigatePrestations) onNavigatePrestations();
  };

  const goCoiffeurs = () => {
    if (onNavigateCoiffeurs) onNavigateCoiffeurs();
  };

  const goReservations = () => {
    if (onNavigateReservations) onNavigateReservations();
  };

  const profileLabel =
    activeProfile === 'PROPRIETAIRE_SALON'
      ? 'Responsable'
      : activeProfile === 'COIFFEUR'
        ? 'Coiffeur'
        : 'Client';

  return (
    <div className="relative flex flex-col w-full h-full bg-white text-[#081A33] overflow-hidden select-none">
      <MockupPageHeader showLogo />

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar bg-white">
        <MockupPageHero
          title="Tableau de bord"
          subtitle="Retrouvez vos rendez-vous et vos salons favoris."
        />
        <div
          className={`mx-auto px-4 pt-3 pb-6 space-y-4 ${
            isDesktop ? 'max-w-[1040px] px-7' : 'max-w-[580px]'
          }`}
        >
          {/* Salutation */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-[22px] sm:text-[26px] font-extrabold text-[#081A33] leading-tight">
                Bonjour, Mamadou
              </h1>
              <p className="text-[12.5px] text-[#475569]">
                Votre style, notre priorité · Profil actif :{' '}
                <strong className="text-[#081A33]">{profileLabel}</strong>
              </p>
            </div>
          </div>

          {/* Carte : Votre prochain rendez-vous (Maquette reservation.png ligne 1, écran 1) */}
          <section className="space-y-2">
            <MockupSectionTitle
              title="Votre prochain rendez-vous"
              action={
                <button
                  type="button"
                  onClick={goReservations}
                  className="text-[11.5px] font-bold text-[#D9951B] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Voir tout</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              }
            />

            <div className="rounded-2xl bg-white border border-[#E6ECF4] p-3.5 shadow-[0_6px_18px_rgba(8,26,51,0.06)] space-y-3">
              <div className="flex items-start gap-3">
                <img
                  src={salonKaloumImg}
                  alt="Salon BarberBook"
                  className="w-24 h-24 rounded-xl object-cover shrink-0 border border-[#E6ECF4]"
                />
                <div className="min-w-0 flex-1 space-y-1 text-[12px]">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[15px] font-extrabold text-[#081A33] truncate">
                      Salon BarberBook
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#DCFCE7] border border-[#86EFAC] text-[#15803D] text-[10px] font-extrabold shrink-0">
                      Confirmé
                    </span>
                  </div>
                  <p className="text-[#475569] flex items-center gap-1.5 truncate">
                    <MapPin className="w-3.5 h-3.5 text-[#D9951B] shrink-0" />
                    <span>Kaloum, Conakry</span>
                  </p>
                  <p className="text-[#081A33] font-semibold flex items-center gap-1.5 truncate">
                    <Scissors className="w-3.5 h-3.5 text-[#081A33] shrink-0" />
                    <span>Coupe classique</span>
                  </p>
                  <p className="text-[#475569] flex items-center gap-1.5 truncate">
                    <User className="w-3.5 h-3.5 text-[#081A33] shrink-0" />
                    <span>Ibrahima Barry</span>
                  </p>
                  <p className="text-[#081A33] font-bold flex items-center gap-1.5 tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-[#D9951B] shrink-0" />
                    <span>Demain · 09:00 · 30 min · 30 000 GNF</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={goReservations}
                className="w-full h-[42px] rounded-full bg-[#081A33] hover:bg-[#132E55] text-white text-[13px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Eye className="w-4 h-4" />
                <span>Voir le détail</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </section>

          {/* 4 actions rapides (Maquette reservation.png ligne 1, écran 1) */}
          <div className="grid grid-cols-4 gap-2">
            {[
              { icon: CalendarPlus, label: 'Réserver', onClick: goReserve },
              { icon: Calendar, label: 'Mes RDV', onClick: goReservations },
              { icon: History, label: 'Historique', onClick: goReservations },
              {
                icon: Heart,
                label: 'Favoris',
                onClick: () =>
                  showToast(
                    'info',
                    'Favoris',
                    'Vos salons favoris seront bientôt accessibles.'
                  ),
              },
            ].map(({ icon: Icon, label, onClick }) => (
              <button
                key={label}
                type="button"
                onClick={onClick}
                className="rounded-2xl bg-[#EEF4FC] hover:bg-[#FFF8E1] border border-[#DCE6F5] hover:border-[#F2B834] py-3 px-1.5 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Icon className="w-5 h-5 text-[#081A33]" strokeWidth={2.1} />
                <span className="text-[11px] font-bold text-[#081A33] leading-tight text-center">
                  {label}
                </span>
              </button>
            ))}
          </div>

          {/* Raccourcis métier lorsque Responsable ou Coiffeur */}
          {activeProfile !== 'CLIENT' && (
            <section className="space-y-2">
              <MockupSectionTitle
                title={
                  activeProfile === 'PROPRIETAIRE_SALON'
                    ? 'Espace responsable salon'
                    : 'Espace coiffeur'
                }
                action={
                  <Crown className="w-4 h-4 text-[#D9951B]" />
                }
              />
              <div className="grid grid-cols-2 gap-2.5">
                {activeProfile === 'PROPRIETAIRE_SALON' && (
                  <>
                    <button
                      type="button"
                      onClick={() => onNavigateDossierSalon?.()}
                      className="rounded-2xl bg-white border border-[#E6ECF4] hover:border-[#F2B834] p-3 flex items-center gap-2.5 text-left shadow-sm cursor-pointer"
                    >
                      <span className="w-9 h-9 rounded-full bg-[#081A33] text-[#F4C852] flex items-center justify-center shrink-0">
                        <Building2 className="w-4 h-4" />
                      </span>
                      <span className="text-[12px] font-extrabold text-[#081A33]">
                        Dossier salon
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateGestionPrestations?.()}
                      className="rounded-2xl bg-white border border-[#E6ECF4] hover:border-[#F2B834] p-3 flex items-center gap-2.5 text-left shadow-sm cursor-pointer"
                    >
                      <span className="w-9 h-9 rounded-full bg-[#081A33] text-[#F4C852] flex items-center justify-center shrink-0">
                        <Scissors className="w-4 h-4" />
                      </span>
                      <span className="text-[12px] font-extrabold text-[#081A33]">
                        Prestations & droits
                      </span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => onNavigatePlanning?.()}
                  className="rounded-2xl bg-white border border-[#E6ECF4] hover:border-[#F2B834] p-3 flex items-center gap-2.5 text-left shadow-sm cursor-pointer"
                >
                  <span className="w-9 h-9 rounded-full bg-[#081A33] text-[#F4C852] flex items-center justify-center shrink-0">
                    <CalendarClock className="w-4 h-4" />
                  </span>
                  <span className="text-[12px] font-extrabold text-[#081A33]">
                    Planning du jour
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateHoraires?.()}
                  className="rounded-2xl bg-white border border-[#E6ECF4] hover:border-[#F2B834] p-3 flex items-center gap-2.5 text-left shadow-sm cursor-pointer"
                >
                  <span className="w-9 h-9 rounded-full bg-[#081A33] text-[#F4C852] flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </span>
                  <span className="text-[12px] font-extrabold text-[#081A33]">
                    Horaires & absences
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateRattachements?.()}
                  className="rounded-2xl bg-white border border-[#E6ECF4] hover:border-[#F2B834] p-3 flex items-center gap-2.5 text-left shadow-sm cursor-pointer"
                >
                  <span className="w-9 h-9 rounded-full bg-[#081A33] text-[#F4C852] flex items-center justify-center shrink-0">
                    <UserPlus className="w-4 h-4" />
                  </span>
                  <span className="text-[12px] font-extrabold text-[#081A33]">
                    Rattachements
                  </span>
                </button>
                <button
                  type="button"
                  onClick={goCoiffeurs}
                  className="rounded-2xl bg-white border border-[#E6ECF4] hover:border-[#F2B834] p-3 flex items-center gap-2.5 text-left shadow-sm cursor-pointer"
                >
                  <span className="w-9 h-9 rounded-full bg-[#081A33] text-[#F4C852] flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4" />
                  </span>
                  <span className="text-[12px] font-extrabold text-[#081A33]">
                    Équipe coiffeurs
                  </span>
                </button>
              </div>
            </section>
          )}

          {/* Salons à découvrir (Maquette reservation.png ligne 1, écran 1) */}
          <section className="space-y-2">
            <MockupSectionTitle
              title="Salons à découvrir"
              action={
                <button
                  type="button"
                  onClick={() => onNavigateSalons?.()}
                  className="text-[11.5px] font-bold text-[#D9951B] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Voir tous</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              }
            />
            <div className="grid grid-cols-3 gap-2.5">
              {DISCOVER_SALONS.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => onNavigateSalons?.()}
                  className="text-left rounded-2xl bg-white border border-[#E6ECF4] hover:border-[#F2B834] overflow-hidden shadow-[0_3px_10px_rgba(8,26,51,0.05)] transition-all cursor-pointer"
                >
                  <img
                    src={s.img}
                    alt={s.name}
                    className="w-full h-20 object-cover"
                  />
                  <div className="p-2">
                    <p className="text-[11.5px] font-extrabold text-[#081A33] leading-tight">
                      {s.name}
                    </p>
                    <p className="text-[10.5px] text-[#64748B] flex items-center gap-1 mt-0.5">
                      <Store className="w-3 h-3 text-[#D9951B] shrink-0" />
                      <span>{s.location}</span>
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>

      <BarberBottomNav
        activeTab="accueil"
        secondTab="prestations"
        centerLabel="Réserver"
        centerIcon="book"
        onHome={onNavigateHome}
        onSecond={goPrestations}
        onCenter={goReserve}
        onCoiffeurs={goCoiffeurs}
        onAccount={onNavigateProfile}
      />
    </div>
  );
}
