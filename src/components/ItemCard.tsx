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
        <Check className="h-3.5 w-3.5" strokeWidth={2.6} aria-hidden="true" />
        Подобрано
      </span>
    );
  }
  if (status === 'pending') {
    return (
      <span className="chip chip-amber">
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        Ожидает подбора
      </span>
    );
  }
  return (
    <span className="chip chip-neutral">
      <MinusCircle className="h-3.5 w-3.5" aria-hidden="true" />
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
    ? 'border-amber-line bg-[#fffcf4]'
    : removed
      ? 'bg-surface-muted/70'
      : '';

  return (
    <article
      className={`card overflow-hidden rounded-[1.5rem] ${cardTone}`}
      aria-labelledby={clientHeadingId}
      data-testid={`item-${item.id}`}
      data-status={item.status}
    >
      <div
        className={`flex flex-wrap items-center gap-x-3 gap-y-2 border-b px-5 py-3.5 sm:px-6 ${
          pending ? 'border-amber-line/60' : 'border-line-soft'
        }`}
      >
        <span className="tabular inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-ink/[0.06] px-2 text-xs font-semibold text-ink-soft">
          № {String(item.id).padStart(2, '0')}
        </span>
        <StatusBadge status={item.status} />
        {matched && item.supplierSku && (
          <span className="text-xs font-medium tracking-wide text-muted">
            Артикул поставщика: {item.supplierSku}
          </span>
        )}
      </div>

      <div className="grid gap-4 px-5 py-5 sm:px-6 lg:grid-cols-[minmax(0,0.82fr)_44px_minmax(0,1.18fr)] lg:items-center lg:gap-2">
        {/* Исходная позиция покупателя */}
        <div className="min-w-0">
          <p className="kicker">Вы запросили</p>
          <h3
            id={clientHeadingId}
            lang="ru"
            className={`mt-2 text-[1rem] leading-snug font-medium break-words hyphens-auto ${
              removed ? 'text-ink-soft' : 'text-ink'
            }`}
          >
            {item.clientName}
          </h3>
          <p className="mt-2.5 text-sm text-muted">
            Количество:{' '}
            <span className="tabular font-semibold text-ink-soft">
              {item.quantity} {item.unit}
            </span>
          </p>
        </div>

        {/* Связь «запрошено → предложено» */}
        <div className="flex items-center justify-center" aria-hidden="true">
          <span
            className={`hidden h-9 w-9 place-items-center rounded-full border lg:grid ${
              pending
                ? 'border-amber-line bg-amber-soft text-amber-deep'
                : 'border-line bg-surface text-muted'
            }`}
          >
            <ArrowRight className="h-4 w-4" />
          </span>
          <ArrowDown
            className={`h-5 w-5 lg:hidden ${pending ? 'text-amber' : 'text-muted/70'}`}
          />
          <span className="sr-only">сопоставлено с предложением поставщика</span>
        </div>

        {/* Предложение поставщика */}
        {matched && (
          <div className="min-w-0 rounded-2xl border border-line-soft bg-surface-muted/75 p-4 sm:p-5 xl:flex xl:items-start xl:justify-between xl:gap-5">
            <div className="min-w-0 flex-1">
              <p className="kicker">Предложение поставщика</p>
              <p
                lang="ru"
                className="mt-2 text-[1rem] leading-snug font-medium break-words hyphens-auto text-ink"
              >
                {item.supplierName}
              </p>
              {item.shippingEta && (
                <p className="mt-3 flex items-start gap-2 text-[0.8125rem] leading-snug text-ink-soft">
                  <Truck
                    className="mt-0.5 h-4 w-4 shrink-0 text-success"
                    aria-hidden="true"
                  />
                  <span>
                    Отгрузка:{' '}
                    <span className="font-medium">
                      {normalizeTypography(item.shippingEta)}
                    </span>
                  </span>
                </p>
              )}
            </div>

            <div className="mt-4 shrink-0 border-t border-line-soft pt-3.5 xl:mt-0 xl:border-t-0 xl:border-l xl:pt-0 xl:pl-5 xl:text-right">
              <p className="text-xs leading-relaxed text-muted">
                <span className="tabular whitespace-nowrap">
                  {formatMoney(item.unitPriceKopecks ?? 0)} × {item.quantity}{' '}
                  {item.unit}
                </span>
              </p>
              <p
                className="tabular mt-1.5 text-[1.3rem] leading-none font-semibold tracking-[-0.02em] whitespace-nowrap text-ink"
                data-testid={`item-${item.id}-total`}
              >
                {formatMoney(item.lineTotalKopecks ?? 0)}
              </p>
              <p className="mt-1.5 text-xs text-muted">сумма по позиции</p>
            </div>
          </div>
        )}

        {pending && (
          <div
            className="flex min-w-0 items-start gap-3.5 rounded-2xl border border-dashed border-amber-line bg-amber-soft/70 p-4 sm:p-5"
            data-testid="pending-offer"
          >
            <span
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-amber-line bg-amber-soft text-amber-deep"
              aria-hidden="true"
            >
              <Search className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[0.6875rem] font-semibold tracking-[0.12em] text-amber-deep uppercase">
                Предложения поставщика пока нет
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-amber-deep">
                Менеджер ищет подходящий вариант у поставщиков. Цена и срок
                отгрузки не определены — позиция не включена в итог.
              </p>
            </div>
          </div>
        )}

        {removed && (
          <div className="flex min-w-0 items-start gap-3.5 rounded-2xl border border-line bg-surface p-4 sm:p-5">
            <span
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-surface-muted text-muted"
              aria-hidden="true"
            >
              <MinusCircle className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="kicker">Позиция снята с заказа</p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                Снята по согласованию с покупателем. В итог не включена, оплата
                по ней не требуется.
              </p>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
