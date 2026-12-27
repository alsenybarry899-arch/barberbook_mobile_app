import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  User,
  X,
} from 'lucide-react';
import { useBarberToast } from '../components/BarberToast';
import type { RegistrationPayload } from '../types';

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

interface RegisterScreenProps {
  viewportMode?: 'mobile' | 'tablet' | 'desktop';
  onBack?: () => void;
  onNavigateLogin?: () => void;
  onRegistered?: (payload: RegistrationPayload) => void;
}

export const RegisterScreen: React.FC<RegisterScreenProps> = ({
  viewportMode = 'mobile',
  onBack,
  onNavigateLogin,
  onRegistered,
}) => {
  const { showToast } = useBarberToast();
  const isDesktop = viewportMode === 'desktop';
  const isTablet = viewportMode === 'tablet';

  const [countryCode, setCountryCode] = useState('+224');
  const [showCountryMenu, setShowCountryMenu] = useState(false);
  const [fullName, setFullName] = useState('');
  const [telephone, setTelephone] = useState('');
  const [showPhone, setShowPhone] = useState(true);
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [legalModal, setLegalModal] = useState<'cgu' | 'privacy' | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const selectedCountry =
    COUNTRY_CODES.find((c) => c.code === countryCode) ?? COUNTRY_CODES[0];

  const clearError = (key: string) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  };

  const handleGoogleSignUp = () => {
    showToast(
      'info',
      'Inscription Google',
      'Le bouton est prêt dans l’interface ; la connexion OAuth Google sera activée une fois l’API branchée.'
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    const digits = telephone.replace(/\D/g, '');
    const parts = fullName.trim().split(/\s+/).filter(Boolean);

    if (parts.length < 1 || fullName.trim().length < 2) {
      next.fullName = 'Veuillez saisir votre nom complet.';
    }
    if (digits.length < 8) {
      next.telephone = 'Numéro de téléphone valide requis.';
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Adresse e-mail invalide.';
    }
    if (motDePasse.length < 6) {
      next.motDePasse = '6 caractères minimum.';
    }
    if (confirmation !== motDePasse) {
      next.confirmation = 'Les mots de passe ne correspondent pas.';
    }
    if (!acceptTerms) {
      next.terms = 'Acceptez les conditions pour continuer.';
    }

    setErrors(next);
    if (Object.keys(next).length > 0) {
      showToast('error', 'Formulaire incomplet', 'Vérifiez les champs indiqués.');
      return;
    }

    const firstName = parts[0] ?? '';
    const lastName = parts.slice(1).join(' ') || parts[0] || '';

    const payload: RegistrationPayload = {
      lastName,
      firstName,
      countryCode,
      phone: digits,
      email: email.trim(),
      password: motDePasse,
      confirmPassword: confirmation,
      acceptedTerms: acceptTerms,
    };

    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      showToast(
        'success',
        'Compte CLIENT créé',
        `Bienvenue ${payload.firstName} !`
      );
      onRegistered?.(payload);
    }, 350);
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-white text-[#0B1B34] overflow-hidden">
      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar flex flex-col">
        {/* Band 1: Dark Navy Brand Header with Back Arrow & Gold Swooshes */}
        <section className="relative shrink-0 w-full bg-[#06142A] overflow-hidden">
          <svg
            viewBox="0 0 430 96"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            <defs>
              <linearGradient id="regMockTopGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFE693" />
                <stop offset="55%" stopColor="#F0B83A" />
                <stop offset="100%" stopColor="#B87A14" />
              </linearGradient>
              <linearGradient id="regMockBottomGold" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#F0BC42" />
                <stop offset="35%" stopColor="#FFEAA6" />
                <stop offset="72%" stopColor="#E6AE36" />
                <stop offset="100%" stopColor="#F4C852" stopOpacity="0.4" />
              </linearGradient>
            </defs>
            <path
              d="M210,0 C235,28 282,56 355,68 L390,68 C306,52 260,26 242,0 Z"
              fill="url(#regMockTopGold)"
              opacity="0.95"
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
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/30 flex items-center justify-center text-white shrink-0 cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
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
            viewBox="0 0 430 38"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 w-full h-[32px] sm:h-[40px] z-10"
          >
            <path
              d="M0,10 C120,40 265,42 430,2 L430,38 L0,38 Z"
              fill="#FFFFFF"
            />
            <path
              d="M0,4 C120,34 265,36 430,0 L430,6 C265,42 120,40 0,12 Z"
              fill="url(#regMockBottomGold)"
            />
          </svg>
        </section>

        {/* Band 2: Exact Mockup Form Layout */}
        <div
          className={`flex-1 w-full mx-auto flex flex-col justify-between ${
            isDesktop
              ? 'max-w-[540px] px-8 pt-5 pb-4'
              : isTablet
                ? 'max-w-[500px] px-6 pt-4 pb-4'
                : 'px-5 pt-3 pb-3'
          }`}
        >
          <div>
            {/* Heading + Circular Glowing Gold User+ Emblem */}
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="min-w-0">
                <h1 className="text-[28px] sm:text-[34px] font-extrabold leading-[1.05] tracking-tight text-[#081A33]">
                  Créer votre
                  <span className="block text-[#F0B228]">compte</span>
                </h1>
                <p className="mt-2 text-[12px] sm:text-[13.5px] text-[#22344D] leading-snug max-w-[235px] sm:max-w-[300px]">
                  Rejoignez BarberBook et profitez d’une expérience unique.
                </p>
              </div>

              <div className="relative w-[92px] h-[92px] sm:w-[104px] sm:h-[104px] shrink-0 flex items-center justify-center">
                <span
                  aria-hidden="true"
                  className="absolute -left-3 inset-y-2 w-[78px] rounded-full bg-[#FDF3D1]/60"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full bg-[#FDF0C5]/65 border-[2.5px] border-[#F8D46B]/70"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-2 rounded-full bg-gradient-to-b from-[#FFFFFF] to-[#FFF9E6]"
                />
                <svg
                  viewBox="0 0 64 64"
                  className="relative z-10 w-14 h-14 sm:w-16 sm:h-16"
                  aria-hidden="true"
                >
                  <circle cx="28" cy="21" r="10.5" fill="#0B1F3A" />
                  <path
                    d="M11 49c0-9.5 7.6-15.5 17-15.5S45 39.5 45 49c0 1.4-1.1 2.5-2.5 2.5h-29C12.1 51.5 11 50.4 11 49Z"
                    fill="#0B1F3A"
                  />
                  <rect
                    x="44"
                    y="29"
                    width="6.5"
                    height="20"
                    rx="3.25"
                    fill="#F2B830"
                  />
                  <rect
                    x="37.25"
                    y="35.75"
                    width="20"
                    height="6.5"
                    rx="3.25"
                    fill="#F2B830"
                  />
                </svg>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-2.5" noValidate>
              {/* 1. Nom complet */}
              <div>
                <div
                  className={`flex items-center gap-2.5 rounded-full bg-[#F4F7FC] border ${
                    errors.fullName ? 'border-[#DC2626]' : 'border-[#D9E2EE]'
                  } px-3.5 h-[46px] focus-within:border-[#D7AE68] focus-within:bg-white transition-colors`}
                >
                  <User className="w-4 h-4 text-[#0B1B34] fill-[#0B1B34] shrink-0" />
                  <span className="h-5 w-px bg-[#DCE4F0] shrink-0" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      clearError('fullName');
                    }}
                    placeholder="Nom complet"
                    aria-label="Nom complet"
                    className="flex-1 min-w-0 bg-transparent text-[13.5px] font-medium text-[#0B1B34] placeholder:text-[#64748B] focus:outline-none"
                  />
                </div>
                {errors.fullName && (
                  <p className="mt-1 pl-4 text-[10.5px] font-semibold text-[#DC2626]">
                    {errors.fullName}
                  </p>
                )}
              </div>

              {/* 2. (+224) Téléphone */}
              <div className="relative">
                <div
                  className={`flex items-center gap-2 rounded-full bg-[#F4F7FC] border ${
                    errors.telephone ? 'border-[#DC2626]' : 'border-[#D9E2EE]'
                  } px-3.5 h-[46px] focus-within:border-[#D7AE68] focus-within:bg-white transition-colors`}
                >
                  <Phone className="w-4 h-4 text-[#0B1B34] fill-[#0B1B34] shrink-0" />
                  <span className="h-5 w-px bg-[#DCE4F0] shrink-0" />
                  <button
                    type="button"
                    onClick={() => setShowCountryMenu((v) => !v)}
                    className="inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <CountryFlag code={selectedCountry.flag} />
                    <span className="text-[12.5px] font-bold text-[#0B1B34] tabular-nums">
                      ({selectedCountry.code})
                    </span>
                    <ChevronDown className="w-3 h-3 text-[#475569]" />
                  </button>
                  <input
                    type={showPhone ? 'tel' : 'password'}
                    value={telephone}
                    onChange={(e) => {
                      setTelephone(e.target.value);
                      clearError('telephone');
                    }}
                    placeholder="Téléphone"
                    aria-label="Téléphone"
                    className="flex-1 min-w-0 bg-transparent text-[13.5px] font-medium text-[#0B1B34] placeholder:text-[#64748B] focus:outline-none tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPhone((v) => !v)}
                    aria-label={showPhone ? 'Masquer' : 'Afficher'}
                    className="text-[#334155] hover:text-[#0B1B34] cursor-pointer shrink-0"
                  >
                    {showPhone ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {showCountryMenu && (
                  <div className="absolute left-3 top-[50px] z-30 w-[190px] rounded-xl bg-white border border-[#D9E2EE] shadow-xl p-1">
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
                  <p className="mt-1 pl-4 text-[10.5px] font-semibold text-[#DC2626]">
                    {errors.telephone}
                  </p>
                )}
              </div>

              {/* 3. Adresse e-mail */}
              <div>
                <div
                  className={`flex items-center gap-2.5 rounded-full bg-[#F4F7FC] border ${
                    errors.email ? 'border-[#DC2626]' : 'border-[#D9E2EE]'
                  } px-3.5 h-[46px] focus-within:border-[#D7AE68] focus-within:bg-white transition-colors`}
                >
                  <Mail className="w-4 h-4 text-[#0B1B34] fill-[#0B1B34] shrink-0" />
                  <span className="h-5 w-px bg-[#DCE4F0] shrink-0" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearError('email');
                    }}
                    placeholder="Adresse e-mail"
                    aria-label="Adresse e-mail"
                    className="flex-1 min-w-0 bg-transparent text-[13.5px] font-medium text-[#0B1B34] placeholder:text-[#64748B] focus:outline-none"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 pl-4 text-[10.5px] font-semibold text-[#DC2626]">
                    {errors.email}
                  </p>
                )}
              </div>

              {/* 4. Mot de passe */}
              <div>
                <div
                  className={`flex items-center gap-2.5 rounded-full bg-[#F4F7FC] border ${
                    errors.motDePasse ? 'border-[#DC2626]' : 'border-[#D9E2EE]'
                  } px-3.5 h-[46px] focus-within:border-[#D7AE68] focus-within:bg-white transition-colors`}
                >
                  <Lock className="w-4 h-4 text-[#0B1B34] fill-[#0B1B34] shrink-0" />
                  <span className="h-5 w-px bg-[#DCE4F0] shrink-0" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={motDePasse}
                    onChange={(e) => {
                      setMotDePasse(e.target.value);
                      clearError('motDePasse');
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
                  <p className="mt-1 pl-4 text-[10.5px] font-semibold text-[#DC2626]">
                    {errors.motDePasse}
                  </p>
                )}
              </div>

              {/* 5. Confirmer le mot de passe */}
              <div>
                <div
                  className={`flex items-center gap-2.5 rounded-full bg-[#F4F7FC] border ${
                    errors.confirmation ? 'border-[#DC2626]' : 'border-[#D9E2EE]'
                  } px-3.5 h-[46px] focus-within:border-[#D7AE68] focus-within:bg-white transition-colors`}
                >
                  <Lock className="w-4 h-4 text-[#0B1B34] fill-[#0B1B34] shrink-0" />
                  <span className="h-5 w-px bg-[#DCE4F0] shrink-0" />
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmation}
                    onChange={(e) => {
                      setConfirmation(e.target.value);
                      clearError('confirmation');
                    }}
                    placeholder="Confirmer le mot de passe"
                    aria-label="Confirmer le mot de passe"
                    className="flex-1 min-w-0 bg-transparent text-[13.5px] font-medium text-[#0B1B34] placeholder:text-[#64748B] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label={showConfirm ? 'Masquer' : 'Afficher'}
                    className="text-[#334155] hover:text-[#0B1B34] cursor-pointer shrink-0"
                  >
                    {showConfirm ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                </div>
                {errors.confirmation && (
                  <p className="mt-1 pl-4 text-[10.5px] font-semibold text-[#DC2626]">
                    {errors.confirmation}
                  </p>
                )}
              </div>

              {/* Legal Checkbox */}
              <div className="pt-0.5">
                <div className="flex items-start gap-2.5 px-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAcceptTerms((v) => !v);
                      clearError('terms');
                    }}
                    aria-label="Accepter les conditions"
                    className={`mt-0.5 w-4 h-4 rounded-[4px] border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                      acceptTerms
                        ? 'bg-[#081A33] border-[#081A33] text-[#F4C852]'
                        : errors.terms
                          ? 'bg-white border-[#DC2626]'
                          : 'bg-white border-[#94A3B8]'
                    }`}
                  >
                    {acceptTerms && <Check className="w-3 h-3 stroke-[3]" />}
                  </button>
                  <p className="text-[11.5px] text-[#1E2E46] leading-snug">
                    J’accepte les{' '}
                    <button
                      type="button"
                      onClick={() => setLegalModal('cgu')}
                      className="font-bold text-[#D9971B] underline underline-offset-2 hover:text-[#B87A14] cursor-pointer"
                    >
                      Conditions d’utilisation
                    </button>{' '}
                    et la{' '}
                    <button
                      type="button"
                      onClick={() => setLegalModal('privacy')}
                      className="font-bold text-[#D9971B] underline underline-offset-2 hover:text-[#B87A14] cursor-pointer"
                    >
                      Politique de confidentialité
                    </button>
                    .
                  </p>
                </div>
                {errors.terms && (
                  <p className="mt-1 pl-7 text-[10.5px] font-semibold text-[#DC2626]">
                    {errors.terms}
                  </p>
                )}
              </div>

              {/* Primary Golden Pill Button: S'inscrire -> */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-[48px] rounded-full text-[15px] font-extrabold text-[#0B1B34] flex items-center justify-center gap-2 border border-[#FFF2BD] shadow-[0_8px_20px_rgba(232,175,38,0.4)] hover:brightness-105 transition-all cursor-pointer disabled:opacity-60"
                style={{
                  background:
                    'linear-gradient(180deg, #FCE79A 0%, #F4C041 55%, #D9951B 100%)',
                }}
              >
                <span>{isSubmitting ? 'Création...' : 'S’inscrire'}</span>
                <ArrowRight className="w-4 h-4 stroke-[2.6]" />
              </button>

              {/* OU Divider */}
              <div className="flex items-center gap-3 py-0.5">
                <span className="flex-1 h-px bg-[#D7E0EC]" />
                <span className="text-[11px] font-extrabold tracking-wide text-[#0B1B34]">
                  OU
                </span>
                <span className="flex-1 h-px bg-[#D7E0EC]" />
              </div>

              {/* Continuer avec Google Pill Button */}
              <button
                type="button"
                onClick={handleGoogleSignUp}
                className="w-full h-[44px] rounded-full bg-white hover:bg-[#F8FAFD] border border-[#D4DEEA] text-[#0B1B34] text-[13.5px] font-bold flex items-center justify-center gap-2.5 shadow-[0_2px_8px_rgba(10,26,51,0.05)] transition-colors cursor-pointer"
              >
                <GoogleGlyph />
                <span>Continuer avec Google</span>
              </button>
            </form>
          </div>

          <p className="mt-3 text-center text-[12.5px] text-[#22344D]">
            Déjà un compte ?{' '}
            <button
              type="button"
              onClick={onNavigateLogin}
              className="font-bold text-[#D9971B] underline underline-offset-2 hover:text-[#B87A14] cursor-pointer"
            >
              Se connecter
            </button>
          </p>
        </div>

        {/* Bottom Gold + Navy Decorative Wave Footer */}
        <div className="relative shrink-0 w-full h-[40px] mt-auto overflow-hidden pointer-events-none">
          <svg
            viewBox="0 0 430 44"
            preserveAspectRatio="none"
            className="w-full h-full"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="regMockFooterGold" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#F5C346" />
                <stop offset="50%" stopColor="#FFE99F" />
                <stop offset="100%" stopColor="#D6951D" />
              </linearGradient>
            </defs>
            <path
              d="M0,2 C135,34 285,36 430,2 L430,44 L0,44 Z"
              fill="url(#regMockFooterGold)"
            />
            <path
              d="M0,16 C145,42 290,42 430,12 L430,44 L0,44 Z"
              fill="#06142A"
            />
          </svg>
        </div>
      </div>

      {/* Legal Info Modal */}
      {legalModal && (
        <div
          className="absolute inset-0 z-40 bg-[#040D1C]/75 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setLegalModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[360px] rounded-2xl bg-white p-5 space-y-3 shadow-2xl border border-[#E2E8F0]"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[15.5px] font-extrabold text-[#0B1B34]">
                {legalModal === 'cgu'
                  ? 'Conditions d’utilisation'
                  : 'Politique de confidentialité'}
              </h2>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Fermer"
                className="w-8 h-8 rounded-full bg-[#F1F5F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-[#0B1B34]" />
              </button>
            </div>
            <p className="text-[12px] text-[#475569] leading-relaxed">
              {legalModal === 'cgu'
                ? 'L’inscription publique attribue le rôle CLIENT. Toute réservation est confirmée immédiatement selon la disponibilité réelle, avec annulation possible jusqu’à 30 minutes avant le rendez-vous.'
                : 'Vos informations personnelles sont protégées et utilisées uniquement pour la gestion de vos rendez-vous BarberBook.'}
            </p>
            <button
              type="button"
              onClick={() => setLegalModal(null)}
              className="w-full h-[42px] rounded-full bg-[#081A33] text-white text-[13px] font-bold cursor-pointer"
            >
              Compris
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
