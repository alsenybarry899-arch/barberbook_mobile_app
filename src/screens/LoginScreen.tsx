import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Lock,
  Phone,
  X,
} from 'lucide-react';
import { useBarberToast } from '../components/BarberToast';
import heroBarberLightImg from '../assets/images/accueil_hero_barber_plain_1797358881200.jpg';

const COUNTRY_CODES = [
  { code: '+224', label: 'Guinée', flag: 'gn' },
  { code: '+221', label: 'Sénégal', flag: 'sn' },
  { code: '+225', label: "Côte d'Ivoire", flag: 'ci' },
  { code: '+33', label: 'France', flag: 'fr' },
];

function CountryFlag({ code }: { code: string }) {
  if (code === 'gn') {
    return (
      <svg viewBox="0 0 24 16" className="w-[22px] h-[15px] rounded-[3px] shrink-0 shadow-sm" aria-hidden="true">
        <rect width="8" height="16" x="0" fill="#CE1126" />
        <rect width="8" height="16" x="8" fill="#FCD116" />
        <rect width="8" height="16" x="16" fill="#009460" />
      </svg>
    );
  }
  if (code === 'sn') {
    return (
      <svg viewBox="0 0 24 16" className="w-[22px] h-[15px] rounded-[3px] shrink-0 shadow-sm" aria-hidden="true">
        <rect width="8" height="16" x="0" fill="#00853F" />
        <rect width="8" height="16" x="8" fill="#FDEF42" />
        <rect width="8" height="16" x="16" fill="#E31B23" />
        <circle cx="12" cy="8" r="2" fill="#00853F" />
      </svg>
    );
  }
  if (code === 'ci') {
    return (
      <svg viewBox="0 0 24 16" className="w-[22px] h-[15px] rounded-[3px] shrink-0 shadow-sm" aria-hidden="true">
        <rect width="8" height="16" x="0" fill="#F77F00" />
        <rect width="8" height="16" x="8" fill="#FFFFFF" />
        <rect width="8" height="16" x="16" fill="#009E60" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 16" className="w-[22px] h-[15px] rounded-[3px] shrink-0 shadow-sm" aria-hidden="true">
      <rect width="8" height="16" x="0" fill="#002395" />
      <rect width="8" height="16" x="8" fill="#FFFFFF" />
      <rect width="8" height="16" x="16" fill="#ED2939" />
    </svg>
  );
}

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

interface LoginScreenProps {
  viewportMode?: 'mobile' | 'tablet' | 'desktop';
  onBack?: () => void;
  onNavigateRegister?: () => void;
  onAuthenticated?: (fullPhone: string) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  viewportMode = 'mobile',
  onBack,
  onNavigateRegister,
  onAuthenticated,
}) => {
  const { showToast } = useBarberToast();
  const isDesktop = viewportMode === 'desktop';
  const isTablet = viewportMode === 'tablet';

  const [countryCode, setCountryCode] = useState('+224');
  const [showCountryMenu, setShowCountryMenu] = useState(false);
  const [telephone, setTelephone] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotPhone, setForgotPhone] = useState('');
  const [errors, setErrors] = useState<{ telephone?: string; motDePasse?: string }>({});

  const selectedCountry =
    COUNTRY_CODES.find((c) => c.code === countryCode) ?? COUNTRY_CODES[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { telephone?: string; motDePasse?: string } = {};
    const digits = telephone.replace(/\D/g, '');
    if (digits.length < 8) {
      nextErrors.telephone = 'Veuillez saisir un numéro de téléphone valide.';
    }
    if (motDePasse.trim().length < 6) {
      nextErrors.motDePasse = 'Le mot de passe doit contenir au moins 6 caractères.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      showToast('error', 'Connexion impossible', 'Vérifiez vos identifiants.');
      return;
    }

    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      showToast(
        'success',
        'Connexion réussie',
        `Bienvenue sur BarberBook (${countryCode} ${digits}).`
      );
      onAuthenticated?.(`${countryCode} ${digits}`);
    }, 350);
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = forgotPhone.replace(/\D/g, '');
    if (digits.length < 8) {
      showToast('error', 'Numéro invalide', 'Saisissez un numéro de téléphone valide.');
      return;
    }
    setShowForgotModal(false);
    setForgotPhone('');
    showToast(
      'info',
      'Réinitialisation demandée',
      'Le code OTP de réinitialisation s’affichera dans l’application une fois l’API branchée.'
    );
  };

  const handleGoogleSignIn = () => {
    showToast(
      'info',
      'Connexion Google',
      'Le bouton est prêt dans l’interface ; la connexion OAuth Google sera activée une fois l’API branchée.'
    );
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-white text-[#0B1B34] overflow-hidden">
      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar flex flex-col">
        {/* Band 1: Dark Navy Brand Header with Gold Swooshes */}
        <section className="relative shrink-0 w-full bg-[#06142A] overflow-hidden">
          <svg
            viewBox="0 0 430 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            <defs>
              <linearGradient id="loginTopGoldArc" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFE693" />
                <stop offset="55%" stopColor="#F0B83A" />
                <stop offset="100%" stopColor="#B87A14" />
              </linearGradient>
              <linearGradient id="loginBottomGoldEdge" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#E6AE36" />
                <stop offset="32%" stopColor="#FFE9A3" />
                <stop offset="70%" stopColor="#E6AE36" />
                <stop offset="100%" stopColor="#F4C852" stopOpacity="0.45" />
              </linearGradient>
            </defs>
            <path
              d="M170,0 C188,28 232,58 310,72 L360,72 C262,54 218,26 202,0 Z"
              fill="url(#loginTopGoldArc)"
              opacity="0.96"
            />
            <path
              d="M202,0 C248,38 320,66 430,78 L430,0 Z"
              fill="#0A2040"
              opacity="0.45"
            />
          </svg>

          <div
            className={`relative z-10 mx-auto flex items-center gap-3.5 ${
              isDesktop
                ? 'max-w-[960px] px-8 pt-9 pb-14'
                : isTablet
                  ? 'max-w-[680px] px-6 pt-8 pb-12'
                  : 'px-4 pt-8 pb-12'
            }`}
          >
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                aria-label="Retour"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 flex items-center justify-center text-white shrink-0 cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="flex items-center gap-3 min-w-0">
              <img
                src="/assets/aistudio/barberbook_logo_03b92fc1.png"
                alt="BarberBook"
                className="h-[54px] sm:h-[60px] w-auto object-contain shrink-0 drop-shadow-[0_2px_8px_rgba(244,200,82,0.35)]"
              />
              <p className="text-[11px] sm:text-[12.5px] text-[#DCE6F5] tracking-wide truncate hidden sm:block">
                Réservez. Stylisez. Recommencez.
              </p>
            </div>
          </div>

          <svg
            viewBox="0 0 430 42"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 w-full h-[34px] sm:h-[42px] z-10"
          >
            <path
              d="M0,12 C110,44 235,44 355,6 L430,0 L430,42 L0,42 Z"
              fill="#F6F8FC"
            />
            <path
              d="M0,4 C108,38 232,38 355,0 L374,0 C246,44 114,44 0,14 Z"
              fill="url(#loginBottomGoldEdge)"
            />
          </svg>
        </section>

        {/* Band 2: Light Welcome Hero with Right Barber Photo */}
        <section className="relative shrink-0 w-full overflow-hidden bg-[#F6F8FC]">
          <img
            src={heroBarberLightImg}
            alt="Barbier BarberBook au travail"
            referrerPolicy="no-referrer"
            className={`absolute inset-y-0 right-0 h-full object-cover ${
              isDesktop
                ? 'w-[58%] object-[70%_20%]'
                : 'w-[74%] object-[78%_20%]'
            }`}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: isDesktop
                ? 'linear-gradient(90deg, #F6F8FC 0%, #F6F8FC 36%, rgba(246,248,252,0.88) 48%, rgba(246,248,252,0.2) 66%, rgba(246,248,252,0) 80%)'
                : 'linear-gradient(90deg, #F6F8FC 0%, rgba(246,248,252,0.97) 38%, rgba(246,248,252,0.72) 56%, rgba(246,248,252,0.08) 80%, rgba(246,248,252,0) 94%)',
            }}
          />
          <div
            className={`relative z-10 mx-auto ${
              isDesktop
                ? 'max-w-[960px] px-8 pt-10 pb-12 min-h-[210px]'
                : isTablet
                  ? 'max-w-[680px] px-6 pt-8 pb-10 min-h-[195px]'
                  : 'px-5 pt-6 pb-9 min-h-[185px]'
            } flex flex-col justify-center`}
          >
            <div className="max-w-[235px] sm:max-w-[380px]">
              <h1 className="text-[22px] sm:text-[30px] font-extrabold text-[#0A1A33] leading-[1.1] tracking-tight">
                Bienvenue sur
                <span className="block text-[30px] sm:text-[40px] mt-0.5">
                  <span className="text-[#081A33]">Barber</span>
                  <span className="text-[#E0A122]">Book</span>
                </span>
              </h1>
              <p className="mt-2.5 text-[12px] sm:text-[14px] text-[#22344D] leading-snug font-medium">
                Connectez-vous pour accéder à votre espace et réserver votre salon.
              </p>
            </div>
          </div>

          <svg
            viewBox="0 0 430 44"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-0 z-10 w-[55%] sm:w-[44%] h-[32px] sm:h-[42px]"
          >
            <path
              d="M0,44 C135,40 285,24 430,0 L430,14 C290,34 140,44 0,44 Z"
              fill="#F0B83A"
            />
            <path
              d="M42,44 C168,38 302,24 430,8 L430,44 Z"
              fill="#071934"
            />
            <path
              d="M120,44 C228,40 336,28 430,18 L430,26 C336,36 228,44 120,44 Z"
              fill="#E5AC34"
            />
          </svg>
        </section>

        {/* Band 3: Clean Light Form Card */}
        <div
          className={`flex-1 w-full mx-auto flex flex-col justify-between ${
            isDesktop
              ? 'max-w-[520px] px-8 pt-6 pb-6'
              : isTablet
                ? 'max-w-[500px] px-6 pt-5 pb-5'
                : 'px-5 pt-4 pb-4'
          }`}
        >
          <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
            {/* Telephone Pill with Guinea Flag */}
            <div className="relative">
              <div
                className={`flex items-center gap-2 rounded-full bg-white border ${
                  errors.telephone ? 'border-[#DC2626]' : 'border-[#D9E2EE]'
                } px-3.5 h-[50px] shadow-[0_2px_8px_rgba(10,26,51,0.04)] focus-within:border-[#D7AE68] transition-colors`}
              >
                <Phone className="w-4 h-4 text-[#0B1B34] shrink-0" />
                <span className="h-5 w-px bg-[#DDE4EE] shrink-0" />
                <button
                  type="button"
                  onClick={() => setShowCountryMenu((v) => !v)}
                  className="inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <CountryFlag code={selectedCountry.flag} />
                  <span className="text-[12.5px] font-bold text-[#0B1B34] tabular-nums">
                    ({selectedCountry.code})
                  </span>
                </button>
                <input
                  type="tel"
                  value={telephone}
                  onChange={(e) => {
                    setTelephone(e.target.value);
                    if (errors.telephone) {
                      setErrors((prev) => ({ ...prev, telephone: undefined }));
                    }
                  }}
                  placeholder="Téléphone"
                  aria-label="Numéro de téléphone"
                  className="flex-1 min-w-0 bg-transparent text-[13.5px] font-medium text-[#0B1B34] placeholder:text-[#64748B] focus:outline-none tabular-nums"
                />
                <button
                  type="button"
                  onClick={() => setShowCountryMenu((v) => !v)}
                  aria-label="Choisir l'indicatif"
                  className="text-[#0B1B34] hover:text-[#B87A14] cursor-pointer shrink-0"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
              {showCountryMenu && (
                <div className="absolute left-3 top-[54px] z-30 w-[190px] rounded-xl bg-white border border-[#D9E2EE] shadow-xl p-1">
                  {COUNTRY_CODES.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => {
                        setCountryCode(c.code);
                        setShowCountryMenu(false);
                      }}
                      className="w-full px-2.5 py-2 rounded-lg hover:bg-[#F3F6FA] flex items-center gap-2 text-left text-[12.5px] cursor-pointer"
                    >
                      <CountryFlag code={c.flag} />
                      <span className="font-semibold text-[#0B1B34] flex-1">{c.label}</span>
                      <span className="text-[#475569] tabular-nums">{c.code}</span>
                    </button>
                  ))}
                </div>
              )}
              {errors.telephone && (
                <p className="mt-1 pl-4 text-[11px] font-semibold text-[#DC2626]">
                  {errors.telephone}
                </p>
              )}
            </div>

            {/* Password Pill */}
            <div>
              <div
                className={`flex items-center gap-2 rounded-full bg-white border ${
                  errors.motDePasse ? 'border-[#DC2626]' : 'border-[#D9E2EE]'
                } px-3.5 h-[50px] shadow-[0_2px_8px_rgba(10,26,51,0.04)] focus-within:border-[#D7AE68] transition-colors`}
              >
                <Lock className="w-4 h-4 text-[#0B1B34] shrink-0" />
                <span className="h-5 w-px bg-[#DDE4EE] shrink-0" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={motDePasse}
                  onChange={(e) => {
                    setMotDePasse(e.target.value);
                    if (errors.motDePasse) {
                      setErrors((prev) => ({ ...prev, motDePasse: undefined }));
                    }
                  }}
                  placeholder="Mot de passe"
                  aria-label="Mot de passe"
                  className="flex-1 min-w-0 bg-transparent text-[13.5px] font-medium text-[#0B1B34] placeholder:text-[#64748B] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Masquer' : 'Afficher'}
                  className="text-[#334155] hover:text-[#0B1B34] cursor-pointer shrink-0"
                >
                  {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>
              {errors.motDePasse && (
                <p className="mt-1 pl-4 text-[11px] font-semibold text-[#DC2626]">
                  {errors.motDePasse}
                </p>
              )}
            </div>

            {/* Remember me & Forgot Password */}
            <div className="flex items-center justify-between gap-2 px-1 pt-0.5">
              <button
                type="button"
                onClick={() => setRememberMe((v) => !v)}
                className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#1E2E46] cursor-pointer"
              >
                <span
                  className={`w-4 h-4 rounded-[4px] border flex items-center justify-center transition-colors ${
                    rememberMe
                      ? 'bg-[#081A33] border-[#081A33] text-[#F4C852]'
                      : 'bg-white border-[#94A3B8]'
                  }`}
                >
                  {rememberMe && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
                <span>Se souvenir de moi</span>
              </button>

              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                className="text-[12.5px] font-bold text-[#D9971B] hover:text-[#B87A14] cursor-pointer whitespace-nowrap"
              >
                Mot de passe oublié ?
              </button>
            </div>

            {/* Primary Navy Pill Button with Golden Arrow Circle */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="relative w-full h-[50px] rounded-full bg-[#071830] hover:bg-[#0D2546] text-white text-[15px] font-bold flex items-center justify-center shadow-[0_8px_22px_rgba(7,24,48,0.28)] transition-all cursor-pointer disabled:opacity-60"
            >
              <span>{isSubmitting ? 'Connexion...' : 'Se connecter'}</span>
              <span
                className="absolute right-2 w-9 h-9 rounded-full flex items-center justify-center text-[#071830]"
                style={{
                  background:
                    'linear-gradient(180deg, #FCE79A 0%, #F4C041 55%, #D9951B 100%)',
                }}
              >
                <ArrowRight className="w-4 h-4 stroke-[2.6]" />
              </span>
            </button>

            {/* OU Divider */}
            <div className="flex items-center gap-3 py-1">
              <span className="flex-1 h-px bg-[#D7E0EC]" />
              <span className="text-[11.5px] font-extrabold tracking-wide text-[#0B1B34]">
                OU
              </span>
              <span className="flex-1 h-px bg-[#D7E0EC]" />
            </div>

            {/* Continuer avec Google Pill Button */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="w-full h-[46px] rounded-full bg-white hover:bg-[#F8FAFD] border border-[#D4DEEA] text-[#0B1B34] text-[13.5px] font-bold flex items-center justify-center gap-2.5 shadow-[0_2px_8px_rgba(10,26,51,0.05)] transition-colors cursor-pointer"
            >
              <GoogleGlyph />
              <span>Continuer avec Google</span>
            </button>
          </form>

          {/* Footer link to Register */}
          <p className="mt-4 text-center text-[12.5px] text-[#22344D]">
            Vous n’avez pas de compte ?{' '}
            <button
              type="button"
              onClick={onNavigateRegister}
              className="font-bold text-[#D9971B] underline underline-offset-2 hover:text-[#B87A14] cursor-pointer"
            >
              Créer un compte
            </button>
          </p>
          <p className="mt-2 text-center text-[10.5px] text-[#64748B]">
            Les comptes <strong>Administrateur Système</strong> sont gérés exclusivement
            par le système (aucune inscription publique).
          </p>
        </div>

        {/* Bottom Gold + Navy Decorative Wave Footer */}
        <div className="relative shrink-0 w-full h-[46px] mt-auto overflow-hidden pointer-events-none">
          <svg
            viewBox="0 0 430 48"
            preserveAspectRatio="none"
            className="w-full h-full"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="loginFooterGold" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#F5C346" />
                <stop offset="50%" stopColor="#FFE99F" />
                <stop offset="100%" stopColor="#D6951D" />
              </linearGradient>
            </defs>
            <path
              d="M0,4 C115,34 265,38 430,2 L430,48 L0,48 Z"
              fill="url(#loginFooterGold)"
            />
            <path
              d="M0,18 C128,44 272,42 430,10 L430,48 L0,48 Z"
              fill="#06142A"
            />
          </svg>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div
          className="absolute inset-0 z-40 bg-[#040D1C]/75 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowForgotModal(false)}
        >
          <form
            onSubmit={handleForgotSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[360px] rounded-2xl bg-white p-5 space-y-3.5 shadow-2xl border border-[#E2E8F0]"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-extrabold text-[#0B1B34]">
                Mot de passe oublié
              </h2>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                aria-label="Fermer"
                className="w-8 h-8 rounded-full bg-[#F1F5F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-[#0B1B34]" />
              </button>
            </div>
            <p className="text-[12px] text-[#475569] leading-relaxed">
              Saisissez votre numéro associé au compte pour recevoir un code de vérification.
            </p>
            <input
              type="tel"
              value={forgotPhone}
              onChange={(e) => setForgotPhone(e.target.value)}
              placeholder="+224 621 00 00 00"
              className="w-full h-[46px] px-4 rounded-full bg-[#F3F6FA] border border-[#D9E2EE] text-[13px] text-[#0B1B34] focus:outline-none focus:border-[#D7AE68]"
            />
            <button
              type="submit"
              className="w-full h-[46px] rounded-full text-[13.5px] font-extrabold text-[#071830] cursor-pointer"
              style={{
                background:
                  'linear-gradient(180deg, #FCE79A 0%, #F4C041 55%, #D9951B 100%)',
              }}
            >
              Continuer
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
