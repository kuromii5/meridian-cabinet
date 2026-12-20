import { useState, type CSSProperties } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Ban,
  Check,
  ChevronDown,
  CircleDot,
  CircleHelp,
  CircleX,
  Clock,
  Download,
  FileCheck,
  Inbox,
  Info,
  PackageCheck,
  Search,
  Truck,
  Wallet,
  X,
  type LucideIcon,
} from 'lucide-react';
import { formatMoney, positionsLabel } from '../domain/format';
import type {
  ProcessingStatus,
  RequestView,
  StepView,
} from '../domain/types';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import { Collapsible } from './Collapsible';

interface StatusCardProps {
  view: RequestView;
  requestNumber: string;
  payerName: string;
  invoiceUrl: string;
  onOpenItems: () => void;
  onOpenRequisites: () => void;
}

const STATUS_ICONS: Record<ProcessingStatus, LucideIcon> = {
  received: Inbox,
  matching: Search,
  clarification: CircleHelp,
  offer_ready: FileCheck,
  fulfilment: Truck,
  completed: PackageCheck,
  cancelled: CircleX,
};

const PAYMENT_CHIP_DARK: Record<RequestView['payment'], string> = {
  not_issued: 'chip-muted-dark',
  unpaid: 'chip-warn-dark',
  paid: 'chip-ok-dark',
  void: 'chip-muted-dark',
};

/** Декоративный «меридиан» и мягкое свечение на фоне карточки статуса. */
function StatusDecor() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      <div className="glow-drift absolute -top-24 -right-16 h-72 w-72 rounded-full bg-[var(--tone-glow)] blur-3xl" />
      <div className="absolute top-1/2 -right-44 h-[520px] w-[520px] -translate-y-1/2 opacity-[0.14] max-sm:-right-64 lg:-right-28">
        <svg viewBox="0 0 520 520" className="orbit-slow h-full w-full">
          <circle cx="260" cy="260" r="210" fill="none" stroke="#F6F3EC" strokeWidth="1.5" />
          <circle cx="260" cy="260" r="150" fill="none" stroke="#F6F3EC" strokeWidth="1.5" />
          <ellipse cx="260" cy="260" rx="88" ry="210" fill="none" stroke="#F6F3EC" strokeWidth="1.5" />
          <ellipse cx="260" cy="260" rx="210" ry="88" fill="none" stroke="#F6F3EC" strokeWidth="1.5" />
          <circle cx="260" cy="50" r="8" fill="var(--tone-accent)" />
        </svg>
      </div>
    </div>
  );
}

/** Сумма, которая плавно «досчитывается» при смене состояния. */
function TotalAmount({
  kopecks,
  hasTotal,
}: {
  kopecks: number;
  hasTotal: boolean;
}) {
  const animated = useAnimatedNumber(kopecks);

  if (!hasTotal) {
    return (
      <p
        className="mt-3 text-[clamp(1.7rem,4.4vw,2.2rem)] leading-tight font-semibold tracking-[-0.025em] text-white/85"
        data-testid="total-amount"
      >
        Ещё не рассчитан
      </p>
    );
  }

  return (
    <p
      className="tabular mt-3 text-[clamp(2.15rem,4.8vw,3rem)] leading-none font-semibold tracking-[-0.035em] text-white"
      data-testid="total-amount"
    >
      {formatMoney(animated)}
    </p>
  );
}

function nodeInner(step: StepView, index: number) {
  if (step.state === 'done') {
    return <Check className="h-4 w-4" strokeWidth={2.8} aria-hidden="true" />;
  }
  if (step.state === 'stopped') {
    return <X className="h-4 w-4" strokeWidth={2.8} aria-hidden="true" />;
  }
  if (step.state === 'current') {
    if (step.marker === 'check') {
      return <Check className="h-4 w-4" strokeWidth={2.8} aria-hidden="true" />;
    }
    if (step.marker === 'pause') {
      return <Clock className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />;
    }
    return <span className="h-2.5 w-2.5 rounded-full bg-current" aria-hidden="true" />;
  }
  return index + 1;
}

function stepCaptionClass(step: StepView): string {
  if (step.state === 'done') return 'text-[var(--tone-accent)]';
  if (step.state === 'stopped') return 'text-rose';
  if (step.state === 'current') {
    if (step.tone === 'attention') return 'text-[#ffd58a]';
    return 'text-[var(--tone-accent)]';
  }
  return 'text-white/65';
}

function stepLabelClass(step: StepView): string {
  if (step.state === 'upcoming') return 'text-white/70';
  return 'text-white';
}

/** Компактная шкала этапов: анимированная линия, пульс текущего шага и раскрытие подробностей. */
function ProgressSteps({ view }: { view: RequestView }) {
  const [open, setOpen] = useState(false);
  const { steps, guidance, hero, tone } = view;
  const panelId = 'steps-panel';

  const currentIndex = steps.findIndex((step) => step.state === 'current');
  const stoppedIndex = steps.findIndex((step) => step.state === 'stopped');
  const lastDoneIndex = steps.reduce(
    (acc, step, index) => (step.state === 'done' ? index : acc),
    -1,
  );

  const fillPercent =
    stoppedIndex >= 0
      ? (Math.max(lastDoneIndex, 0) / (steps.length - 1)) * 100
      : ((currentIndex >= 0 ? currentIndex : 0) / (steps.length - 1)) * 100;

  let summary: string;
  if (stoppedIndex >= 0) {
    summary = `Остановлено на шаге ${stoppedIndex + 1} из ${steps.length} · ${steps[stoppedIndex].label}`;
  } else if (currentIndex === steps.length - 1) {
    summary = `Все ${steps.length} этапов пройдены · ${steps[currentIndex].label}`;
  } else {
    summary = `Этап ${currentIndex + 1} из ${steps.length} · ${steps[currentIndex]?.label ?? ''}`;
  }

  const guidanceCards = [
    { id: 'now', icon: CircleDot, label: 'Сейчас', text: guidance.now },
    { id: 'next', icon: ArrowRight, label: 'Что дальше', text: guidance.next },
    {
      id: 'from-you',
      icon: hero.actionRequired ? CircleHelp : Check,
      label: 'От вас',
      text: guidance.fromYou,
    },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[0.8125rem] font-semibold tracking-[0.13em] text-white/65 uppercase">
            Этапы обработки
          </p>
          <p
            className="mt-1.5 text-[1rem] leading-snug font-semibold text-white"
            data-testid="steps-summary"
          >
            {summary}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-ghost-dark"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
          data-testid="steps-toggle"
        >
          {open ? 'Свернуть' : 'Все этапы'}
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      <div
        className="progress-track mx-4 mt-5"
        role="img"
        aria-label={`Этапы обработки: ${summary}`}
      >
        <span className="progress-rail" aria-hidden="true" />
        <span
          className="progress-fill"
          style={{ width: `${fillPercent}%` }}
          aria-hidden="true"
        />
        {steps.map((step, index) => (
          <span
            key={step.key}
            className="progress-node"
            data-state={step.state}
            data-tone={step.state === 'current' ? step.tone : undefined}
            data-pulse={step.state === 'current' || step.state === 'stopped' ? 'true' : undefined}
            style={{ left: `${(index / (steps.length - 1)) * 100}%` }}
            aria-hidden="true"
          >
            {nodeInner(step, index)}
          </span>
        ))}
      </div>

      <Collapsible open={open} id={panelId} testId="steps-panel">
        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          <ol className="space-y-0.5" aria-label="Этапы обработки заявки">
            {steps.map((step, index) => (
              <li
                key={step.key}
                className="flex gap-3.5 rounded-2xl px-2 py-2.5"
                data-testid={`step-${step.key}`}
                data-state={step.state}
              >
                <span
                  className="step-dot mt-0.5"
                  data-state={step.state}
                  aria-hidden="true"
                >
                  {nodeInner(step, index)}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                    <p
                      className={`text-[0.975rem] leading-snug font-semibold ${stepLabelClass(step)}`}
                    >
                      {step.label}
                    </p>
                    <span
                      className={`text-[0.8125rem] font-semibold tracking-[0.06em] uppercase ${stepCaptionClass(step)}`}
                    >
                      {step.caption}
                    </span>
                  </div>
                  <p className="mt-1 text-[0.9375rem] leading-relaxed text-white/75">
                    {step.hint}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <div className="grid content-start gap-2.5">
            {guidanceCards.map((card) => {
              const CardIcon = card.icon;
              const highlight = card.id === 'from-you' && hero.actionRequired;
              return (
                <div
                  key={card.id}
                  className={`rounded-2xl p-4 ${
                    highlight
                      ? 'bg-orange-bright/[0.16] shadow-[inset_0_0_0_1px_rgba(255,138,99,0.35)]'
                      : 'bg-white/[0.06]'
                  }`}
                  data-testid={card.id === 'from-you' ? 'from-you' : undefined}
                >
                  <p className="flex items-center gap-2 text-[0.8125rem] font-semibold tracking-[0.13em] text-white/65 uppercase">
                    <CardIcon
                      className={`h-4 w-4 ${
                        highlight
                          ? 'text-orange-light'
                          : tone === 'cancelled'
                            ? 'text-rose'
                            : 'text-[var(--tone-accent)]'
                      }`}
                      aria-hidden="true"
                    />
                    {card.label}
                  </p>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-white/85">
                    {card.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </Collapsible>
    </div>
  );
}

/** Единая карточка заявки: статус, действие покупателя, итог, оплата и этапы. */
export function StatusCard({
  view,
  requestNumber,
  payerName,
  invoiceUrl,
  onOpenItems,
  onOpenRequisites,
}: StatusCardProps) {
  const { hero, totals, invoice, payment, tone, processing, scenarioId } = view;
  const required = hero.actionRequired;
  const cancelled = tone === 'cancelled';
  const StatusIcon = STATUS_ICONS[processing];

  const segments: Array<'matched' | 'pending' | 'removed'> = [];
  for (let index = 0; index < totals.totalCount; index += 1) {
    if (index < totals.matchedCount) segments.push('matched');
    else if (index < totals.matchedCount + totals.pendingCount) segments.push('pending');
    else segments.push('removed');
  }

  const segmentColor = (kind: 'matched' | 'pending' | 'removed') =>
    kind === 'matched'
      ? 'var(--tone-accent)'
      : kind === 'pending'
        ? '#ffd58a'
        : 'rgba(255,255,255,0.22)';

  const noteTone =
    totals.tone === 'success'
      ? 'text-[#dcffa0]'
      : totals.tone === 'attention'
        ? 'text-[#ffe0a6]'
        : 'text-white/75';

  return (
    <section
      className="status-card view-enter"
      data-tone={tone}
      data-processing={processing}
      aria-labelledby="request-status-title"
      data-testid="status-card"
    >
      <StatusDecor />

      <div className="relative z-10 p-5 sm:p-8 lg:p-9">
        <div className="grid gap-7 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:gap-9">
          {/* Статус и действие */}
          <div key={scenarioId} className="view-enter flex min-w-0 flex-col">
            <div className="flex items-start justify-between gap-3">
              <span className="chip chip-dark" data-testid="request-number">
                Заявка № {requestNumber}
              </span>
              <span
                className="status-icon status-icon-enter"
                aria-hidden="true"
                data-testid="status-icon"
              >
                <StatusIcon className="h-6 w-6" strokeWidth={2} />
              </span>
            </div>

            <p className="mt-6 flex items-center gap-2.5 text-[0.8125rem] font-semibold tracking-[0.15em] text-white/65 uppercase">
              <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--tone-accent)] opacity-60 [animation-duration:2.2s]" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[var(--tone-accent)]" />
              </span>
              Статус заявки
            </p>

            <h1
              id="request-status-title"
              className="mt-3 max-w-[16ch] font-display text-[clamp(1.9rem,3.6vw,2.85rem)] leading-[1.1] font-semibold tracking-[-0.01em] text-balance text-white"
              data-testid="status-title"
            >
              <span className="sr-only">Заявка № {requestNumber}. </span>
              {hero.statusLabel}
            </h1>

            <p
              className="mt-4 max-w-[50ch] text-[1.02rem] leading-relaxed text-white/80 sm:text-[1.075rem]"
              data-testid="status-summary"
            >
              {hero.statusSummary}
            </p>

            <div
              className="action-banner mt-6"
              data-required={required}
              data-cancelled={cancelled}
              data-testid="action-panel"
            >
              <div className="flex items-start gap-3.5">
                <span
                  className={`mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full ${
                    required
                      ? 'bg-[#1c120c] text-[#ffb08f]'
                      : cancelled
                        ? 'bg-rose/15 text-rose'
                        : 'bg-lime text-forest'
                  }`}
                  aria-hidden="true"
                >
                  {required ? (
                    <ArrowRight
                      className="animate-nudge h-5 w-5"
                      strokeWidth={2.5}
                    />
                  ) : cancelled ? (
                    <Ban className="h-5 w-5" strokeWidth={2.4} />
                  ) : (
                    <Check className="h-5 w-5" strokeWidth={2.7} />
                  )}
                </span>
                <div className="min-w-0">
                  <p
                    className={`text-[1.05rem] leading-tight font-bold ${
                      required
                        ? 'text-[#1c120c]'
                        : cancelled
                          ? 'text-rose'
                          : 'text-lime'
                    }`}
                    data-testid="action-required-chip"
                  >
                    {hero.actionTitle}
                  </p>
                  <p
                    className={`mt-1.5 text-[0.975rem] leading-relaxed sm:text-[1.02rem] ${
                      required ? 'text-[#1c120c]/90' : 'text-white/85'
                    }`}
                  >
                    {hero.actionText}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
              {hero.showDownload && (
                <a
                  href={invoiceUrl}
                  download
                  className={`btn ${required ? 'btn-primary' : 'btn-ghost-dark'} max-sm:w-full`}
                  data-testid="hero-download"
                >
                  <span>Скачать счёт PDF</span>
                  <span
                    className={`btn-badge ${required ? '' : 'btn-badge-light'}`}
                    aria-hidden="true"
                  >
                    <Download className="h-4 w-4" />
                  </span>
                </a>
              )}
              <button
                type="button"
                className={
                  required && !hero.showDownload
                    ? 'btn btn-ghost-dark max-sm:w-full'
                    : 'text-link text-link-light'
                }
                onClick={onOpenItems}
                data-testid="hero-items-link"
              >
                Посмотреть позиции
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Итог и оплата */}
          <aside
            className="total-panel flex min-w-0 flex-col p-5 sm:p-6"
            aria-labelledby="total-card-title"
            data-testid="total-card"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p
                id="total-card-title"
                className="text-[0.8125rem] font-semibold tracking-[0.13em] text-white/65 uppercase"
              >
                {totals.label}
              </p>
              <span
                key={`${scenarioId}-chip`}
                className={`chip chip-pop ${PAYMENT_CHIP_DARK[payment]}`}
                data-testid="payment-chip"
              >
                <Wallet className="h-4 w-4" aria-hidden="true" />
                {invoice.chip}
              </span>
            </div>

            <TotalAmount
              kopecks={totals.totalKopecks}
              hasTotal={totals.hasTotal}
            />

            <p className="mt-2.5 text-[0.975rem] text-white/75">
              {totals.caption}
            </p>

            <div
              key={`${scenarioId}-segments`}
              className="mt-5 grid grid-cols-10 gap-1.5"
              role="img"
              aria-label={`Оценено ${totals.matchedCount} из ${totals.totalCount} позиций`}
            >
              {segments.map((kind, index) => (
                <span
                  key={index}
                  className="seg"
                  style={
                    {
                      '--i': index,
                      background: segmentColor(kind),
                    } as CSSProperties
                  }
                />
              ))}
            </div>

            <dl key={`${scenarioId}-list`} className="mt-5 space-y-2.5 text-[0.975rem]">
              {totals.matchedCount > 0 && (
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="flex items-center gap-2.5 text-white/75">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full bg-[var(--tone-accent)]"
                      aria-hidden="true"
                    />
                    Подобрано
                  </dt>
                  <dd className="tabular font-medium text-white">
                    {positionsLabel(totals.matchedCount)}
                  </dd>
                </div>
              )}
              {totals.pendingCount > 0 && (
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="flex items-center gap-2.5 text-white/75">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full bg-[#ffd58a]"
                      aria-hidden="true"
                    />
                    В подборе
                  </dt>
                  <dd className="flex flex-wrap items-baseline justify-end gap-x-2 text-right">
                    <span className="tabular font-medium text-white">
                      {positionsLabel(totals.pendingCount)}
                    </span>
                    <span className="text-[0.9rem] font-medium text-[#ffd58a]">
                      цена не определена
                    </span>
                  </dd>
                </div>
              )}
              {totals.removedCount > 0 && (
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="flex items-center gap-2.5 text-white/75">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full bg-white/30"
                      aria-hidden="true"
                    />
                    Снято с заказа
                  </dt>
                  <dd className="tabular font-medium text-white">
                    {positionsLabel(totals.removedCount)}
                  </dd>
                </div>
              )}
            </dl>

            {totals.changeNote && (
              <p
                key={`${scenarioId}-note`}
                className={`mt-4 flex items-start gap-2 text-[0.925rem] leading-relaxed ${noteTone}`}
                data-testid="total-note"
              >
                <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{totals.changeNote}</span>
              </p>
            )}

            <button
              type="button"
              onClick={onOpenRequisites}
              className="mt-auto flex w-fit items-center gap-1.5 pt-5 text-left text-[0.925rem] text-white/70 transition-colors hover:text-white"
              data-testid="payer-link"
            >
              <span>Плательщик:</span>
              <span className="font-medium text-white/90 underline decoration-white/25 underline-offset-4">
                {payerName}
              </span>
            </button>
          </aside>
        </div>

        <div className="mt-8 border-t border-white/10 pt-6">
          <ProgressSteps key={scenarioId} view={view} />
        </div>

        <p className="sr-only" aria-live="polite">
          {required
            ? 'Требуется действие покупателя.'
            : 'Действий покупателя не требуется.'}{' '}
          Статус заявки: {hero.statusLabel}.{' '}
          {totals.hasTotal
            ? `Итог: ${formatMoney(totals.totalKopecks)}.`
            : 'Итог ещё не рассчитан.'}{' '}
          Статус оплаты: {invoice.chip}.
        </p>
      </div>
    </section>
  );
}
