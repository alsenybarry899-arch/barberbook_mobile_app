import accueilHeroImg from '../assets/images/accueil_hero_barber_plain_1797358881200.jpg';
import accueilBarberShaveImg from '../assets/images/accueil_hero_barber_1797358650098.jpg';
import heroSalonsBrightImg from '../assets/images/hero_salons_bright_1798193211784.jpg';
import heroBookingToolsImg from '../assets/images/hero_booking_tools_1798193211215.jpg';
import heroGroomingEditorialImg from '../assets/images/hero_grooming_editorial_1798193211175.jpg';
import heroBarberFadeCutImg from '../assets/images/hero_barber_fade_cut_1798193723878.jpg';
import heroBarberSalonLoungeImg from '../assets/images/hero_barber_salon_lounge_1798193724952.jpg';
import heroBarberBeardTrimImg from '../assets/images/hero_barber_beard_trim_1798193725114.jpg';
import heroBarberTeamActionImg from '../assets/images/hero_barber_team_action_1798193724766.jpg';
import heroBarberHotTowelImg from '../assets/images/hero_barber_hot_towel_1798193725197.jpg';
import heroBarberScissorsFinishImg from '../assets/images/hero_barber_scissors_finish_1798193726463.jpg';
import salonChairsImg from '../assets/images/barber_salon_header_chairs_1797332889671.jpg';
import prestationsBgCleanImg from '../assets/images/prestations_bg_clean_1797842926955.jpg';
import prestationsPoleImg from '../assets/images/prestations_hero_pole_1797800666020.jpg';
import coupeClassiqueImg from '../assets/images/prestation_coupe_classique_1797800668704.jpg';
import degradeFadeImg from '../assets/images/prestation_degrade_fade_1797800667560.jpg';
import barbeStyliseeImg from '../assets/images/prestation_barbe_stylisee_1797800666788.jpg';
import soinsVisageImg from '../assets/images/prestation_soins_visage_1797800668276.jpg';
import coupeEnfantImg from '../assets/images/prestation_coupe_enfant_1797800669143.jpg';
import coiffeursBgCleanImg from '../assets/images/coiffeurs_bg_clean_1797842926588.jpg';
import coiffeursTeamImg from '../assets/images/coiffeurs_hero_team_1797811349185.jpg';
import horairesBgCleanImg from '../assets/images/horaires_bg_clean_1797854857388.jpg';
import horairesConakryImg from '../assets/images/horaires_bg_conakry_1797855422273.jpg';
import mamadouImg from '../assets/images/coiffeur_mamadou_diallo_1797811347688.jpg';
import ibrahimaImg from '../assets/images/coiffeur_ibrahima_barry_1797811350011.jpg';
import amadouImg from '../assets/images/coiffeur_amadou_camara_1797811348830.jpg';
import ousmaneImg from '../assets/images/coiffeur_ousmane_bah_1797811348036.jpg';
import splashBgImg from '../assets/images/splash_background_1797354452439.jpg';

/**
 * Une image de fond distincte et cohérente pour chaque écran de BarberBook :
 * uniquement des coiffeurs noirs en action, clients noirs et salons de coiffure modernes
 * (aucune photo de modèle blanc ni ancien logo).
 */
export const PAGE_HERO_IMAGES: Record<string, string> = {
  accueil: accueilHeroImg,
  dashboard: heroGroomingEditorialImg,
  salons: heroSalonsBrightImg,
  prestations: prestationsBgCleanImg,
  coiffeurs: coiffeursBgCleanImg,
  horaires: horairesBgCleanImg,
  dateHeure: heroBookingToolsImg,
  confirmation: coupeClassiqueImg,
  reservations: heroBarberFadeCutImg,
  planning: horairesConakryImg,
  rattachements: coiffeursTeamImg,
  notifications: prestationsPoleImg,
  dossierSalon: salonChairsImg,
  declarerSalon: heroBarberSalonLoungeImg,
  gestionPrestations: degradeFadeImg,
  profile: mamadouImg,
  respDashboard: heroBarberScissorsFinishImg,
  respReservations: barbeStyliseeImg,
  respAddBarber: ousmaneImg,
  respAddPrestation: soinsVisageImg,
  respAuthorizations: heroBarberBeardTrimImg,
  respAvailability: amadouImg,
  respStats: coupeEnfantImg,
  respSettings: heroBarberTeamActionImg,
  coifDashboard: ibrahimaImg,
  coifPlanning: accueilBarberShaveImg,
  coifDetail: splashBgImg,
  coifStatus: heroBarberFadeCutImg,
  coifAvailability: heroBarberSalonLoungeImg,
  coifProfile: heroBarberHotTowelImg,
  adminDashboard: heroBarberTeamActionImg,
  adminSalons: heroBarberSalonLoungeImg,
  adminDossiers: heroBarberScissorsFinishImg,
  adminUsers: coiffeursTeamImg,
  adminReservations: heroBarberFadeCutImg,
  adminAudit: horairesBgCleanImg,
  adminNotifications: prestationsPoleImg,
  adminStats: heroBarberBeardTrimImg,
  adminSettings: heroBookingToolsImg,
};

/**
 * Retourne une image de fond dédiée à la page courante (sans jamais tomber sur un écran vide).
 */
export function getPageHeroImage(screenId?: string): string {
  if (screenId && PAGE_HERO_IMAGES[screenId]) {
    return PAGE_HERO_IMAGES[screenId];
  }
  return heroBarberSalonLoungeImg;
}
