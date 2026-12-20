import {
  ArrowRight,
  Check,
  CircleAlert,
  CircleCheck,
  CircleDot,
  Clock,
} from 'lucide-react';
import { PAYMENT_LABELS, PROCESSING_LABELS } from '../domain/statuses';
import type { RequestView, StepView } from '../domain/types';

interface StatusSectionProps {
  view: RequestView;
}

/** Кружок шага в таймлайне. */
function StepMarker({ step, index }: { step: StepView; index: number }) {
  if (step.state === 'done') {
    return (
      <span className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-forest text-white">
        <Check className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
      </span>
    );
  }

  if (step.state === 'current') {
    if (step.tone === 'attention') {
      return (
        <span className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-amber bg-amber-soft text-amber-deep ring-4 ring-amber-line/50">
          <Clock className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
        </span>
      );
    }
    if (step.tone === 'success') {
      return (
        <span className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-success text-white ring-4 ring-success/15">
          <Check className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
        </span>
      );
    }
    return (
      <span className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-orange text-[#1a120c] ring-4 ring-orange/20">
        <span
          className="animate-pulse-dot h-2.5 w-2.5 rounded-full bg-[#1a120c]"
          aria-hidden="true"
        />
      </span>
    );
  }

  if (step.state === 'skipped') {
    return (
      <span className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-dashed border-line bg-surface-muted text-muted/60">
        <span className="h-[2px] w-3 rounded-full bg-line" aria-hidden="true" />
      </span>
    );
  }

  return (
    <span className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-line bg-surface text-[0.8125rem] font-semibold text-muted">
      {index + 1}
    </span>
  );
}

function captionTone(step: StepView): string {
  if (step.state === 'done') return 'text-success';
  if (step.state === 'current') {
    if (step.tone === 'attention') return 'text-amber-deep';
    if (step.tone === 'success') return 'text-success';
    return 'text-orange-deep';
  }
  if (step.state === 'skipped') return 'text-muted';
  return 'text-muted';
}

function labelTone(step: StepView): string {
  if (step.state === 'upcoming') return 'text-muted';
  if (step.state === 'skipped') return 'text-muted';
  return 'text-ink';
}

/** Блок «Что происходит с заявкой»: шкала этапов, сейчас / дальше / от вас. */
export function StatusSection({ view }: StatusSectionProps) {
  const { steps, guidance, hero, processing, payment, invoice } = view;
  const currentIndex = steps.findIndex((step) => step.state === 'current');
  const lastDone = [...steps].reverse().find((step) => step.state === 'done');
  const reached = (step: StepView) =>
    step.state === 'done' || step.state === 'current';

  return (
    <section
      id="status"
      aria-labelledby="status-section-title"
      className="id-anchor mt-12 sm:mt-16"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="kicker">Этапы обработки</p>
          <h2
            id="status-section-title"
            className="mt-2 font-display text-[clamp(1.45rem,2.5vw,1.95rem)] leading-tight font-semibold tracking-[-0.01em] text-ink"
          >
            Что происходит с заявкой
          </h2>
        </div>
        <p className="max-w-[40ch] text-sm leading-relaxed text-muted sm:text-right">
          Обработка заявки и оплата — две отдельные шкалы. Статус оплаты не
          заменяет этап обработки.
        </p>
      </div>

      <div className="card mt-6 p-5 sm:p-7 lg:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs">
            <span className="kicker">Обработка</span>
            <span className="font-semibold text-ink">
              {PROCESSING_LABELS[processing]}
            </span>
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs">
            <span className="kicker">Оплата</span>
            <span className="font-semibold text-ink">
              {PAYMENT_LABELS[payment]}
            </span>
          </span>
        </div>

        {/* Горизонтальная шкала для планшета и десктопа */}
        <ol className="mt-8 hidden md:grid md:grid-cols-5" aria-label="Этапы обработки заявки">
          {steps.map((step, index) => (
            <li key={step.key} className="relative flex flex-col">
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className={`absolute top-[17px] right-1/2 z-0 h-[2px] w-full ${
                    reached(step)
                      ? 'bg-forest'
                      : 'h-0 border-t-2 border-dashed border-line'
                  }`}
                />
              )}
              <div className="relative z-10 flex justify-center">
                <StepMarker step={step} index={index} />
              </div>
              <div className="mt-3.5 px-2 text-center lg:px-3">
                <p
                  className={`text-[0.875rem] leading-snug font-semibold ${labelTone(step)}`}
                >
                  {step.label}
                </p>
                <p
                  className={`mt-1 text-[0.6875rem] font-semibold tracking-[0.08em] uppercase ${captionTone(step)}`}
                >
                  {step.caption}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  {step.hint}
                </p>
              </div>
            </li>
          ))}
        </ol>

        {/* Вертикальная шкала для телефона */}
        <ol className="mt-7 md:hidden" aria-label="Этапы обработки заявки">
          {steps.map((step, index) => {
            const next = steps[index + 1];
            const lineFilled = next ? reached(next) : false;
            return (
              <li key={step.key} className="relative flex gap-3.5 pb-6 last:pb-0">
                {next && (
                  <span
                    aria-hidden="true"
                    className={`absolute top-9 bottom-0 left-[17px] w-[2px] ${
                      lineFilled
                        ? 'bg-forest'
                        : 'w-0 border-l-2 border-dashed border-line'
                    }`}
                  />
                )}
                <StepMarker step={step} index={index} />
                <div className="min-w-0 pt-0.5">
                  <p
                    className={`text-[0.9375rem] leading-snug font-semibold ${labelTone(step)}`}
                  >
                    {step.label}
                  </p>
                  <p
                    className={`mt-0.5 text-[0.6875rem] font-semibold tracking-[0.08em] uppercase ${captionTone(step)}`}
                  >
                    {step.caption}
                  </p>
                  <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted">
                    {step.hint}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-8 grid gap-3 border-t border-line-soft pt-6 md:grid-cols-3">
          <div className="rounded-2xl border border-line-soft bg-surface-muted p-4.5 sm:p-5">
            <p className="kicker flex items-center gap-2 text-ink-soft">
              <CircleDot className="h-4 w-4 text-orange" aria-hidden="true" />
              Сейчас
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">
              {guidance.now}
            </p>
          </div>

          <div className="rounded-2xl border border-line-soft bg-surface-muted p-4.5 sm:p-5">
            <p className="kicker flex items-center gap-2 text-ink-soft">
              <ArrowRight className="h-4 w-4 text-forest" aria-hidden="true" />
              Что дальше
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">
              {guidance.next}
            </p>
          </div>

          <div
            className={`rounded-2xl border p-4.5 sm:p-5 ${
              hero.actionRequired
                ? 'border-orange/35 bg-orange-soft/60'
                : 'border-line-soft bg-surface-muted'
            }`}
            data-testid="from-you"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="kicker flex items-center gap-2 text-ink-soft">
                {hero.actionRequired ? (
                  <CircleAlert className="h-4 w-4 text-orange-deep" aria-hidden="true" />
                ) : (
                  <CircleCheck className="h-4 w-4 text-success" aria-hidden="true" />
                )}
                От вас
              </p>
              <span
                className={`chip ${
                  hero.actionRequired ? 'chip-orange' : 'chip-success'
                }`}
                data-testid="action-required-chip"
              >
                {hero.actionRequired ? 'Нужно действие' : 'Не требуется'}
              </span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">
              {guidance.fromYou}
            </p>
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          {hero.actionRequired
            ? 'Требуется действие покупателя.'
            : 'Действий покупателя не требуется.'}{' '}
          {currentIndex >= 0
            ? `Текущий этап: ${steps[currentIndex].label}.`
            : `Обработка остановлена. Последний пройденный этап: ${lastDone?.label ?? 'нет'}.`}{' '}
          Статус оплаты: {invoice.chip}.
        </p>
      </div>
    </section>
  );
}
