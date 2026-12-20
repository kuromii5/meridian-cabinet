import {
  ArrowDown,
  ArrowRight,
  Check,
  Clock,
  MinusCircle,
  Search,
  Truck,
} from 'lucide-react';
import { formatMoney, normalizeTypography } from '../domain/format';
import type { ItemView, ItemViewStatus } from '../domain/types';

interface ItemCardProps {
  item: ItemView;
}

function StatusBadge({ status }: { status: ItemViewStatus }) {
  if (status === 'matched') {
    return (
      <span className="chip chip-success">
        <Check className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
        Подобрано
      </span>
    );
  }
  if (status === 'pending') {
    return (
      <span className="chip chip-amber">
        <Clock className="h-4 w-4" aria-hidden="true" />
        В подборе
      </span>
    );
  }
  return (
    <span className="chip chip-neutral">
      <MinusCircle className="h-4 w-4" aria-hidden="true" />
      Снята с заказа
    </span>
  );
}

/**
 * Карточка позиции: слева исходная формулировка покупателя,
 * справа — предложение поставщика с ценой, суммой и сроком отгрузки.
 */
export function ItemCard({ item }: ItemCardProps) {
  const pending = item.status === 'pending';
  const removed = item.status === 'removed';
  const matched = item.status === 'matched';
  const clientHeadingId = `item-${item.id}-client`;

  const cardTone = pending
    ? 'bg-gradient-to-br from-[#fffaf0] to-[#fdf0d6] shadow-[0_18px_40px_-32px_rgba(180,120,20,0.55)]'
    : removed
      ? 'bg-surface-muted/55'
      : 'bg-surface-muted/75 hover:bg-surface-muted';

  return (
    <article
      className={`group overflow-hidden rounded-[1.3rem_1.3rem_1.3rem_0.45rem] p-4 transition-colors duration-300 sm:p-5 ${cardTone}`}
      aria-labelledby={clientHeadingId}
      data-testid={`item-${item.id}`}
      data-status={item.status}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="tabular inline-flex h-8 min-w-8 items-center justify-center rounded-[0.6rem_0.6rem_0.6rem_0.2rem] bg-ink/[0.07] px-2 text-[0.9rem] font-semibold text-ink-soft">
          № {String(item.id).padStart(2, '0')}
        </span>
        <StatusBadge status={item.status} />
        {matched && item.supplierSku && (
          <span className="text-[0.95rem] text-muted">
            Артикул:{' '}
            <span className="font-semibold tracking-wide text-ink-soft">
              {item.supplierSku}
            </span>
          </span>
        )}
      </div>

      <div className="mt-3.5 grid gap-3 lg:grid-cols-[minmax(0,0.85fr)_40px_minmax(0,1.15fr)] lg:items-center lg:gap-2">
        {/* Исходная позиция покупателя */}
        <div className="min-w-0">
          <p className="kicker">Вы запросили</p>
          <h3
            id={clientHeadingId}
            lang="ru"
            className="mt-1.5 text-[1.075rem] leading-snug font-semibold break-words hyphens-auto text-ink"
          >
            {item.clientName}
          </h3>
          <p className="mt-2 text-[0.975rem] text-muted">
            Количество:{' '}
            <span className="tabular font-semibold text-ink-soft">
              {item.quantity} {item.unit}
            </span>
          </p>
        </div>

        {/* Связь «запрошено → предложено» */}
        <div className="flex items-center justify-center" aria-hidden="true">
          <span
            className={`hidden h-9 w-9 place-items-center rounded-full lg:grid ${
              pending
                ? 'bg-amber-soft text-amber-deep'
                : removed
                  ? 'bg-ink/[0.06] text-muted'
                  : 'bg-forest text-white'
            }`}
          >
            {removed ? (
              <MinusCircle className="h-4 w-4" />
            ) : (
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            )}
          </span>
          <ArrowDown
            className={`h-5 w-5 lg:hidden ${pending ? 'text-amber' : 'text-muted/70'}`}
          />
          <span className="sr-only">
            сопоставлено с предложением поставщика
          </span>
        </div>

        {/* Предложение поставщика */}
        {matched && (
          <div className="min-w-0 rounded-[1.05rem_1.05rem_1.05rem_0.35rem] bg-surface p-4 shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_16px_30px_-26px_rgba(20,32,28,0.35)] sm:p-4.5 xl:flex xl:items-start xl:justify-between xl:gap-5">
            <div className="min-w-0 flex-1">
              <p className="kicker">Предложение поставщика</p>
              <p
                lang="ru"
                className="mt-1.5 text-[1.075rem] leading-snug font-semibold break-words hyphens-auto text-ink"
              >
                {item.supplierName}
              </p>
              {item.shippingEta && (
                <p className="mt-2.5 flex items-start gap-2 text-[0.95rem] leading-snug text-ink-soft">
                  <Truck
                    className="mt-0.5 h-4 w-4 shrink-0 text-success"
                    aria-hidden="true"
                  />
                  <span>
                    Отгрузка:{' '}
                    <span className="font-semibold">
                      {normalizeTypography(item.shippingEta)}
                    </span>
                  </span>
                </p>
              )}
            </div>

            <div className="mt-3.5 shrink-0 border-t border-line-soft pt-3.5 xl:mt-0 xl:border-t-0 xl:border-l xl:border-line-soft xl:pt-0 xl:pl-5 xl:text-right">
              <p className="text-[0.95rem] leading-relaxed text-muted">
                <span className="tabular whitespace-nowrap">
                  {formatMoney(item.unitPriceKopecks ?? 0)} × {item.quantity}{' '}
                  {item.unit}
                </span>
              </p>
              <p
                className="tabular mt-1.5 text-[1.5rem] leading-none font-semibold tracking-[-0.02em] whitespace-nowrap text-ink"
                data-testid={`item-${item.id}-total`}
              >
                {formatMoney(item.lineTotalKopecks ?? 0)}
              </p>
              <p className="mt-1.5 text-[0.9rem] text-muted">
                сумма по позиции
              </p>
            </div>
          </div>
        )}

        {pending && (
          <div
            className="min-w-0 rounded-[1.05rem_1.05rem_1.05rem_0.35rem] bg-white/70 p-4 sm:p-5"
            data-testid="pending-offer"
          >
            <div className="flex items-start gap-3.5">
              <span
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-amber-soft text-amber-deep"
                aria-hidden="true"
              >
                <Search className="animate-bob h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[0.9rem] font-bold tracking-[0.08em] text-amber-deep uppercase">
                  Предложения поставщика пока нет
                </p>
                <p className="mt-1.5 text-[0.975rem] leading-relaxed text-amber-deep">
                  Менеджер ищет подходящий вариант у поставщиков. Цена и срок
                  отгрузки появятся, когда предложение будет готово. В итог
                  позиция пока не входит.
                </p>
              </div>
            </div>
            <div
              className="pending-rail mt-4 w-full max-w-[240px]"
              aria-hidden="true"
            />
          </div>
        )}

        {removed && (
          <div className="flex min-w-0 items-start gap-3.5 rounded-[1.05rem_1.05rem_1.05rem_0.35rem] bg-surface p-4 sm:p-5">
            <span
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink/[0.06] text-muted"
              aria-hidden="true"
            >
              <MinusCircle className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="kicker">Позиция снята с заказа</p>
              <p className="mt-1.5 text-[0.975rem] leading-relaxed text-ink-soft">
                Снята по согласованию с покупателем. В итог не включена,
                оплата по ней не требуется.
              </p>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
