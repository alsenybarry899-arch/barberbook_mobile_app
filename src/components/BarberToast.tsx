import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { X } from 'lucide-react';

export type BarberToastType = 'success' | 'error' | 'info' | 'warning';

export interface BarberToastPayload {
  id: number;
  type: BarberToastType;
  title: string;
  description: string;
}

interface BarberToastContextValue {
  showToast: (
    type: BarberToastType,
    title: string,
    description: string
  ) => void;
  dismissToast: () => void;
  toast: BarberToastPayload | null;
}

const BarberToastContext = createContext<BarberToastContextValue | null>(null);

const TOAST_STYLES: Record<
  BarberToastType,
  { accent: string; barGradient: string }
> = {
  success: {
    accent: '#0FA958',
    barGradient: 'linear-gradient(180deg, #32D16F 0%, #0A9B4C 100%)',
  },
  error: {
    accent: '#EB2027',
    barGradient: 'linear-gradient(180deg, #FF5A5F 0%, #D9141C 100%)',
  },
  info: {
    accent: '#0F8BFF',
    barGradient: 'linear-gradient(180deg, #42A8FF 0%, #0673E8 100%)',
  },
  warning: {
    accent: '#F59E0B',
    barGradient: 'linear-gradient(180deg, #FBBF24 0%, #EA8A00 100%)',
  },
};

function ToastIcon({ type, color }: { type: BarberToastType; color: string }) {
  if (type === 'warning') {
    return (
      <svg
        viewBox="0 0 36 36"
        className="w-9 h-9 shrink-0"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M15.4 5.2c1.15-2 4.05-2 5.2 0l12.1 21c1.15 2-.3 4.5-2.6 4.5H5.9c-2.3 0-3.75-2.5-2.6-4.5l12.1-21Z"
          fill={color}
        />
        <rect x="16.4" y="12.5" width="3.2" height="9.2" rx="1.6" fill="#FFFFFF" />
        <circle cx="18" cy="25.2" r="1.9" fill="#FFFFFF" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 36 36"
      className="w-9 h-9 shrink-0"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="18" cy="18" r="16.5" fill={color} />
      {type === 'success' && (
        <path
          d="M11 18.4l4.7 4.7L25.4 13"
          stroke="#FFFFFF"
          strokeWidth="3.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {type === 'error' && (
        <path
          d="M12.6 12.6l10.8 10.8M23.4 12.6L12.6 23.4"
          stroke="#FFFFFF"
          strokeWidth="3.1"
          strokeLinecap="round"
        />
      )}
      {type === 'info' && (
        <>
          <circle cx="18" cy="11.6" r="2.1" fill="#FFFFFF" />
          <rect x="16.2" y="16" width="3.6" height="10.2" rx="1.8" fill="#FFFFFF" />
        </>
      )}
    </svg>
  );
}

export const BarberToastProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [toast, setToast] = useState<BarberToastPayload | null>(null);
  const timerRef = useRef<number | null>(null);
  const counterRef = useRef(0);

  const dismissToast = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    (type: BarberToastType, title: string, description: string) => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      counterRef.current += 1;
      setToast({
        id: counterRef.current,
        type,
        title,
        description,
      });
      timerRef.current = window.setTimeout(() => {
        setToast(null);
        timerRef.current = null;
      }, 3800);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <BarberToastContext.Provider value={{ showToast, dismissToast, toast }}>
      {children}
    </BarberToastContext.Provider>
  );
};

export function useBarberToast(): BarberToastContextValue {
  const ctx = useContext(BarberToastContext);
  if (!ctx) {
    throw new Error('useBarberToast must be used within BarberToastProvider');
  }
  return ctx;
}

export const BarberToastHost: React.FC = () => {
  const { toast, dismissToast } = useBarberToast();

  if (!toast) return null;

  const style = TOAST_STYLES[toast.type];

  return (
    <div
      key={toast.id}
      role={toast.type === 'error' ? 'alert' : 'status'}
      className="pointer-events-none absolute top-3 inset-x-3 z-[80] flex justify-center animate-toast-in"
    >
      <div className="pointer-events-auto relative w-full max-w-[360px]">
        {/* Top-left 3-ray sparkle accent matching the reference mockup */}
        <svg
          viewBox="0 0 28 28"
          className="pointer-events-none absolute -top-2.5 -left-2.5 w-6 h-6"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M17 6L21 15"
            stroke={style.accent}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M6.5 11.5L15 16.5"
            stroke={style.accent}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M7 22L13.5 22.8"
            stroke={style.accent}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </svg>

        <div className="relative flex items-center gap-3 overflow-hidden rounded-[18px] bg-white pl-4 pr-3 py-3 shadow-[0_14px_34px_rgba(6,19,38,0.22)] border border-[#E6ECF5]">
          {/* Thick colored left accent bar */}
          <span
            className="absolute left-0 top-0 bottom-0 w-[8px]"
            style={{ background: style.barGradient }}
          />

          <div className="pl-1 flex items-center justify-center shrink-0">
            <ToastIcon type={toast.type} color={style.accent} />
          </div>

          <div className="min-w-0 flex-1 pr-1">
            <div
              className="text-[14px] font-bold text-[#0A192F] leading-tight"
              style={{ fontFamily: 'Poppins, sans-serif' }}
            >
              {toast.title}
            </div>
            <div className="text-[12px] text-[#2E3B52] leading-snug mt-0.5">
              {toast.description}
            </div>
          </div>

          <button
            type="button"
            onClick={dismissToast}
            aria-label="Fermer la notification"
            className="w-7 h-7 rounded-full flex items-center justify-center text-[#0A192F] hover:bg-[#F1F5F9] transition-colors shrink-0 cursor-pointer self-start"
          >
            <X className="w-4.5 h-4.5" strokeWidth={2.2} />
          </button>
        </div>
      </div>
    </div>
  );
};
