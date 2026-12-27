import React from 'react';
import { CalendarDays, Check, CheckCircle2, Scissors, Store, X } from 'lucide-react';

export type BookingStepperStage = 1 | 2 | 3 | 4 | 'cancelled';

interface BookingStepperProps {
  /** 1 = Salon, 2 = Prestation, 3 = Date & heure, 4 = Confirmation terminée, 'cancelled' = annulé */
  stage: BookingStepperStage;
  onSelectStep?: (step: 1 | 2 | 3) => void;
}

/**
 * Ligne de progression horizontale à 4 cercles visible tout au long du parcours
 * de réservation ET sur l'écran final de confirmation (avec le 4e cercle validé).
 */
export const BookingStepper: React.FC<BookingStepperProps> = ({
  stage,
  onSelectStep,
}) => {
  const isCompleted = stage === 4;
  const isCancelled = stage === 'cancelled';
  const numericStage = isCompleted || isCancelled ? 4 : stage;

  const progressWidth =
    numericStage === 1
      ? '0%'
      : numericStage === 2
        ? '33.33%'
        : numericStage === 3
          ? '66.66%'
          : '100%';

  const steps: {
    id: 1 | 2 | 3 | 4;
    label: string;
    icon: React.FC<{ className?: string; strokeWidth?: number }>;
  }[] = [
    { id: 1, label: 'Salon', icon: Store },
    { id: 2, label: 'Prestation', icon: Scissors },
    { id: 3, label: 'Date', icon: CalendarDays },
    {
      id: 4,
      label: isCancelled ? 'Annulé' : 'Confirmé',
      icon: CheckCircle2,
    },
  ];

  return (
    <div
      aria-label="Étapes de réservation"
      className="relative grid grid-cols-4 gap-1.5 pt-1 pb-1.5"
    >
      {/* Ligne horizontale continue reliant les 4 cercles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[22px] left-[12.5%] right-[12.5%] h-[3px] bg-[#CBD5E1] rounded-full z-0"
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isCancelled
              ? 'bg-[#EF4444]'
              : isCompleted
                ? 'bg-gradient-to-r from-[#F2B834] via-[#F4C852] to-[#22C55E] shadow-[0_0_8px_rgba(34,197,94,0.45)]'
                : 'bg-[#F2B834]'
          }`}
          style={{ width: progressWidth }}
        />
      </div>

      {steps.map(({ id, label, icon: Icon }) => {
        const isFinal = id === 4;
        const done =
          (isFinal && isCompleted) || (!isFinal && numericStage > id);
        const active = !isCompleted && !isCancelled && numericStage === id;
        const cancelledFinal = isFinal && isCancelled;
        const clickable = !isFinal && Boolean(onSelectStep) && !isCompleted;

        const circleClasses = cancelledFinal
          ? 'bg-[#FEF2F2] border-[#EF4444] text-[#DC2626] shadow-[0_0_12px_rgba(239,68,68,0.28)]'
          : isFinal && isCompleted
            ? 'bg-[#22C55E] border-[#F4C852] text-white shadow-[0_0_16px_rgba(34,197,94,0.5)] scale-105'
            : active
              ? 'bg-[#FFE484] border-[#D9951B] text-[#081A33] shadow-[0_4px_12px_rgba(242,184,52,0.35)]'
              : done
                ? 'bg-[#081A33] border-[#F2B834] text-[#F4C852]'
                : 'bg-[#F4F7FC] border-[#DCE5F2] text-[#64748B]';

        return (
          <button
            key={id}
            type="button"
            disabled={!clickable}
            onClick={() => {
              if (!isFinal && clickable) onSelectStep?.(id as 1 | 2 | 3);
            }}
            className={`relative z-10 flex flex-col items-center gap-1 ${
              clickable ? 'cursor-pointer group' : 'cursor-default'
            }`}
          >
            <span
              className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${circleClasses} ${
                clickable ? 'group-hover:border-[#F2B834]' : ''
              }`}
            >
              {cancelledFinal ? (
                <X className="w-4.5 h-4.5" strokeWidth={2.8} />
              ) : done ? (
                <Check className="w-4.5 h-4.5" strokeWidth={3} />
              ) : (
                <Icon className="w-4 h-4" strokeWidth={2.2} />
              )}
            </span>
            <span
              className={`text-[10.5px] font-bold whitespace-nowrap ${
                cancelledFinal
                  ? 'text-[#DC2626]'
                  : isFinal && isCompleted
                    ? 'text-[#15803D]'
                    : active || done
                      ? 'text-[#081A33]'
                      : 'text-[#64748B]'
              }`}
            >
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
};
