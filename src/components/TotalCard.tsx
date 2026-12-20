import { ArrowDown, CircleCheck, Info, Wallet } from 'lucide-react';
import { formatMoney, positionsLabel } from '../domain/format';
import type { RequestView } from '../domain/types';

interface TotalCardProps {
  view: RequestView;
}

const PAYMENT_CHIP: Record<RequestView['payment'], string> = {
  not_issued: 'chip-neutral',
  unpaid: 'chip-amber',
  paid: 'chip-success',
  void: 'chip-neutral',
};

/** Правая карточка hero: сумма по оценённым позициям, прогресс подбора и статус оплаты. */
export function TotalCard({ view }: TotalCardProps) {
  const { totals, invoice, payment } = view;
  const segments: Array<'matched' | 'pending' | 'removed'> = [];
  for (let index = 0; index < totals.totalCount; index += 1) {
    if (index < totals.matchedCount) segments.push('matched');
    else if (index < totals.matchedCount + totals.pendingCount) segments.push('pending');
    else segments.push('removed');
  }

  const noteTone =
    totals.tone === 'attention'
      ? 'border-amber-line bg-amber-soft text-amber-deep'
      : totals.tone === 'success'
        ? 'border-success/15 bg-success-soft text-success'
        : 'border-line-soft bg-surface-muted text-ink-soft';

  const segmentTone =
    totals.tone === 'success' ? 'bg-success' : 'bg-forest';

  return (
    <aside
      className="card flex h-full flex-col p-6 sm:p-7"
      aria-labelledby="total-card-title"
      data-testid="total-card"
    >
      <p id="total-card-title" className="kicker">
        {totals.label}
      </p>

      {totals.hasTotal ? (
        <p
          className="tabular mt-3 text-[clamp(2rem,5.6vw,2.65rem)] leading-none font-semibold tracking-[-0.035em] text-ink"
          data-testid="total-amount"
        >
          {formatMoney(totals.totalKopecks)}
        </p>
      ) : (
        <p
          className="mt-3 text-[clamp(1.7rem,4.6vw,2.15rem)] leading-tight font-semibold tracking-[-0.025em] text-ink/80"
          data-testid="total-amount"
        >
          Ещё не рассчитан
        </p>
      )}

      <p className="mt-2.5 text-sm text-muted">{totals.caption}</p>

      <div
        className="mt-5 grid grid-cols-10 gap-1.5"
        role="img"
        aria-label={`Оценено ${totals.matchedCount} из ${totals.totalCount} позиций`}
      >
        {segments.map((kind, index) => (
          <span
            key={index}
            className={`h-1.5 rounded-full ${
              kind === 'matched'
                ? segmentTone
                : kind === 'pending'
                  ? 'bg-amber-line'
                  : 'bg-line'
            }`}
          />
        ))}
      </div>

      <dl className="mt-5 space-y-2.5 text-sm">
        {totals.matchedCount > 0 && (
          <div className="flex items-baseline justify-between gap-3">
            <dt className="flex items-center gap-2 text-ink-soft">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${segmentTone}`}
                aria-hidden="true"
              />
              Подобрано
            </dt>
            <dd className="tabular font-medium text-ink">
              {positionsLabel(totals.matchedCount)}
            </dd>
          </div>
        )}
        {totals.pendingCount > 0 && (
          <div className="flex items-baseline justify-between gap-3">
            <dt className="flex items-center gap-2 text-ink-soft">
              <span
                className="h-2 w-2 shrink-0 rounded-full bg-amber-line"
                aria-hidden="true"
              />
              Ожидает подбора
            </dt>
            <dd className="flex flex-wrap items-baseline justify-end gap-x-2 text-right">
              <span className="tabular font-medium text-ink">
                {positionsLabel(totals.pendingCount)}
              </span>
              <span className="text-xs font-medium text-amber-deep">
                цена не определена
              </span>
            </dd>
          </div>
        )}
        {totals.removedCount > 0 && (
          <div className="flex items-baseline justify-between gap-3">
            <dt className="flex items-center gap-2 text-ink-soft">
              <span
                className="h-2 w-2 shrink-0 rounded-full bg-line"
                aria-hidden="true"
              />
              Снято с заказа
            </dt>
            <dd className="tabular font-medium text-ink">
              {positionsLabel(totals.removedCount)}
            </dd>
          </div>
        )}
      </dl>

      {totals.changeNote && (
        <div
          className={`mt-5 flex items-start gap-2.5 rounded-2xl border p-3.5 text-[0.8125rem] leading-relaxed ${noteTone}`}
          data-testid="total-note"
        >
          {totals.tone === 'success' ? (
            <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <p>{totals.changeNote}</p>
        </div>
      )}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line-soft pt-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="kicker">Оплата</span>
          <span
            className={`chip ${PAYMENT_CHIP[payment]}`}
            data-testid="payment-chip"
          >
            <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
            {invoice.chip}
          </span>
        </div>
        <a
          href="#invoice"
          className="inline-flex items-center gap-1.5 rounded-full py-1 text-sm font-semibold text-ink-soft underline decoration-line underline-offset-4 transition-colors hover:text-ink hover:decoration-orange"
        >
          К счёту и оплате
          <ArrowDown className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </aside>
  );
}
