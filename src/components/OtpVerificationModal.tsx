import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { useBarberToast } from './BarberToast';

export type OtpMotif =
  | 'RESERVATION'
  | 'DEMANDE_RATTACHEMENT'
  | 'ACCEPTATION_INVITATION'
  | 'DECLARATION_SALON';

interface OtpVerificationModalProps {
  open: boolean;
  onClose: () => void;
  onVerified: () => void;
  telephone?: string;
  motif: OtpMotif;
  contextLabel?: string;
}

const MOTIF_LABELS: Record<OtpMotif, string> = {
  RESERVATION: 'confirmer votre réservation',
  DEMANDE_RATTACHEMENT: 'envoyer votre demande de rattachement',
  ACCEPTATION_INVITATION: 'accepter l’invitation du salon',
  DECLARATION_SALON: 'déclarer votre salon',
};

function generateSixDigitCode(): string {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(100000 + (arr[0] % 900000));
}

function formatCountdown(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function OtpVerificationModal({
  open,
  onClose,
  onVerified,
  telephone = '+224 622 00 00 00',
  motif,
  contextLabel,
}: OtpVerificationModalProps) {
  const { showToast } = useBarberToast();
  const [devCode, setDevCode] = useState<string | null>(null);
  const [inputCode, setInputCode] = useState('');
  const [expiresIn, setExpiresIn] = useState(0);
  const [cooldown, setCooldown] = useState(0);
  const [attemptsLeft, setAttemptsLeft] = useState(5);
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (!open) return;
    setDevCode(null);
    setInputCode('');
    setExpiresIn(0);
    setCooldown(0);
    setAttemptsLeft(5);
    setErrorMsg(null);
    setVerified(false);
  }, [open]);

  useEffect(() => {
    if (!open || (expiresIn <= 0 && cooldown <= 0)) return;
    const timer = window.setInterval(() => {
      setExpiresIn((prev) => (prev > 0 ? prev - 1 : 0));
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open, expiresIn, cooldown]);

  if (!open) return null;

  const handleRequestCode = () => {
    if (cooldown > 0) return;
    setIsSending(true);
    setErrorMsg(null);

    window.setTimeout(() => {
      const code = generateSixDigitCode();
      setDevCode(code);
      setInputCode('');
      setExpiresIn(300);
      setCooldown(30);
      setAttemptsLeft(5);
      setIsSending(false);
      showToast(
        'info',
        'Code OTP affiché',
        'Saisissez le code affiché dans l’encadré pour valider votre numéro.'
      );
    }, 280);
  };

  const handleCopyDevCode = async () => {
    if (!devCode) return;
    setInputCode(devCode);
    try {
      await navigator.clipboard.writeText(devCode);
    } catch {
      // Fallback silencieux si le presse-papiers est bloqué dans l'iframe
    }
    showToast('success', 'Code copié', 'Le code de vérification a été pré-rempli.');
  };

  const handleVerify = () => {
    const cleaned = inputCode.trim();
    if (!devCode) {
      setErrorMsg('Demandez d’abord un code de vérification.');
      return;
    }
    if (expiresIn <= 0) {
      setErrorMsg('Ce code a expiré. Veuillez en générer un nouveau.');
      return;
    }
    if (attemptsLeft <= 0) {
      setErrorMsg('Nombre maximal d’essais atteint. Générez un nouveau code.');
      return;
    }
    if (!/^\d{6}$/.test(cleaned)) {
      setErrorMsg('Veuillez saisir exactement 6 chiffres.');
      return;
    }

    setIsVerifying(true);
    setErrorMsg(null);

    window.setTimeout(() => {
      setIsVerifying(false);
      if (cleaned === devCode) {
        setVerified(true);
        showToast(
          'success',
          'Téléphone vérifié',
          'Votre numéro est confirmé. Vous pouvez finaliser l’opération.'
        );
        window.setTimeout(() => {
          onVerified();
        }, 650);
      } else {
        const remaining = attemptsLeft - 1;
        setAttemptsLeft(remaining);
        setErrorMsg(
          remaining > 0
            ? `Code incorrect. Il vous reste ${remaining} essai(s).`
            : 'Code invalidé après 5 essais. Veuillez générer un nouveau code.'
        );
      }
    }, 280);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#030A16]/80 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="otp-modal-title"
    >
      <div className="w-full max-w-[380px] rounded-2xl overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.65)] border border-[#D7AE68]/60 bg-white text-[#0B1B34]">
        {/* Header Navy + Gold Accent */}
        <div
          className="relative px-4 py-3.5 text-white flex items-center justify-between gap-3 border-b border-[#D7AE68]/50"
          style={{
            background:
              'linear-gradient(135deg, #07162C 0%, #0D2546 65%, #07152B 100%)',
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#F4C852]/15 border border-[#F4C852]/50 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#F4C852]" />
            </div>
            <div className="min-w-0">
              <h2
                id="otp-modal-title"
                className="text-[15px] font-extrabold leading-tight truncate text-white"
                style={{ fontFamily: 'Poppins, sans-serif' }}
              >
                Vérification téléphone
              </h2>
              <p className="text-[11px] text-[#DCE5F2] truncate">
                Étape unique avant de {MOTIF_LABELS[motif]}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>

        {/* White Body */}
        <div className="p-4 space-y-3.5">
          {/* Context & Phone Summary */}
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2.5 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0B1B34] flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4 text-[#F4C852]" />
            </div>
            <div className="min-w-0">
              <p className="text-[10.5px] font-semibold text-[#64748B] leading-tight">
                Numéro à confirmer
              </p>
              <p className="text-[13px] font-extrabold text-[#0B1B34] tracking-wide tabular-nums">
                {telephone}
              </p>
              {contextLabel && (
                <p className="text-[10.5px] text-[#475569] truncate mt-0.5">
                  {contextLabel}
                </p>
              )}
            </div>
          </div>

          {verified ? (
            <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-4 flex flex-col items-center text-center gap-2">
              <CheckCircle2 className="w-10 h-10 text-[#059669]" />
              <p className="text-[14px] font-extrabold text-[#065F46]">
                Numéro vérifié avec succès !
              </p>
              <p className="text-[11.5px] text-[#047857]">
                Cette vérification ne vous sera plus redemandée sauf changement de numéro.
              </p>
            </div>
          ) : (
            <>
              {/* Request / Resend Trigger */}
              {!devCode ? (
                <div className="space-y-2.5">
                  <p className="text-[12px] text-[#475569] leading-relaxed">
                    Pour sécuriser votre opération, confirmez avec un code à usage
                    unique valable 5 minutes. Il s’affiche directement dans
                    l’application (l’envoi par SMS ou WhatsApp sera ajouté
                    ultérieurement).
                  </p>
                  <button
                    type="button"
                    disabled={isSending}
                    onClick={handleRequestCode}
                    className="w-full py-2.5 rounded-full text-[13.5px] font-extrabold text-[#081528] border border-[#FFF2BE] shadow-[0_6px_18px_rgba(244,200,82,0.35)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    style={{
                      background:
                        'linear-gradient(180deg, #FFE693 0%, #F3BE3F 55%, #D3921B 100%)',
                    }}
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>
                      {isSending ? 'Génération...' : 'Recevoir le code OTP'}
                    </span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Dev/Test Temporary Code Box (Chapter 18.5) */}
                  <div className="rounded-xl border border-dashed border-[#D99B29] bg-[#FFFBEB] p-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#92400E]">
                        Votre code OTP (à usage unique)
                      </span>
                      <span className="text-[10.5px] font-bold text-[#B45309] tabular-nums">
                        {expiresIn > 0 ? formatCountdown(expiresIn) : 'Expiré'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[22px] font-black tracking-[0.28em] text-[#0B1B34] tabular-nums">
                        {devCode}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyDevCode}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0B1B34] text-[#F4C852] text-[11px] font-bold hover:brightness-110 cursor-pointer shrink-0"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Remplir</span>
                      </button>
                    </div>
                  </div>

                  {/* Code Input */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label
                        htmlFor="otp-input"
                        className="text-[11.5px] font-bold text-[#0B1B34]"
                      >
                        Saisissez le code à 6 chiffres
                      </label>
                      <span className="text-[10.5px] font-semibold text-[#64748B]">
                        {attemptsLeft} essai{attemptsLeft > 1 ? 's' : ''}
                      </span>
                    </div>
                    <input
                      id="otp-input"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={inputCode}
                      onChange={(e) => {
                        setInputCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                        if (errorMsg) setErrorMsg(null);
                      }}
                      placeholder="••••••"
                      className="w-full py-2.5 px-4 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] text-center text-[22px] font-extrabold tracking-[0.35em] text-[#0B1B34] tabular-nums focus:outline-none focus:border-[#D7AE68] focus:ring-2 focus:ring-[#F4C852]/30"
                    />
                  </div>

                  {errorMsg && (
                    <p className="text-[11.5px] font-semibold text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-2.5 py-1.5">
                      {errorMsg}
                    </p>
                  )}

                  {/* Confirm CTA */}
                  <button
                    type="button"
                    disabled={isVerifying || attemptsLeft <= 0}
                    onClick={handleVerify}
                    className="w-full py-2.5 rounded-full text-[13.5px] font-extrabold text-[#081528] border border-[#FFF2BE] shadow-[0_6px_18px_rgba(244,200,82,0.35)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    style={{
                      background:
                        'linear-gradient(180deg, #FFE693 0%, #F3BE3F 55%, #D3921B 100%)',
                    }}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {isVerifying ? 'Vérification...' : 'Valider le code'}
                    </span>
                  </button>

                  {/* Resend Link */}
                  <div className="flex items-center justify-center">
                    <button
                      type="button"
                      disabled={cooldown > 0 || isSending}
                      onClick={handleRequestCode}
                      className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#0B1B34] hover:text-[#B45309] disabled:text-[#94A3B8] disabled:cursor-not-allowed cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>
                        {cooldown > 0
                          ? `Renvoyer un code (${cooldown}s)`
                          : 'Générer un nouveau code'}
                      </span>
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={onClose}
                className="w-full py-2 rounded-full text-[12px] font-bold text-[#475569] border border-[#CBD5E1] hover:bg-[#F1F5F9] cursor-pointer"
              >
                Annuler
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
