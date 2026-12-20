import type { CSSProperties } from 'react';
import { ArrowRight, ListChecks } from 'lucide-react';
import { formatMoney, plural } from '../domain/format';
import type { RequestView } from '../domain/types';
import { AccordionSection } from './AccordionSection';
import { ItemCard } from './ItemCard';

export type ItemFilter = 'all' | 'matched' | 'pending' | 'removed';

interface ItemsSectionProps {
  view: RequestView;
  open: boolean;
  onToggle: () => void;
  filter: ItemFilter;
  onFilterChange: (filter: ItemFilter) => void;
  onOpenInvoice: () => void;
}

const FILTER_DEFS: Array<{ id: ItemFilter; label: string }> = [
  { id: 'all', label: 'Все' },
  { id: 'matched', label: 'Подобраны' },
  { id: 'pending', label: 'В подборе' },
  { id: 'removed', label: 'Сняты с заказа' },
];

function buildSummaryParts(view: RequestView): string[] {
  const { matchedCount, pendingCount, removedCount } = view.totals;
  const parts: string[] = [];

  if (matchedCount > 0) {
    parts.push(
      `${matchedCount} ${plural(matchedCount, ['позиция подобрана', 'позиции подобраны', 'позиций подобрано'])}`,
    );
  }
  if (pendingCount > 0) {
    parts.push(
      `${pendingCount} ${plural(pendingCount, ['позиция в подборе', 'позиции в подборе', 'позиций в подборе'])}`,
    );
  }
  if (removedCount > 0) {
    parts.push(
      `${removedCount} ${plural(removedCount, ['позиция снята', 'позиции сняты', 'позиций снято'])} с заказа`,
    );
  }

  return parts;
}

/** Сворачиваемый раздел с позициями: в свёрнутом виде — только короткая сводка. */
export function ItemsSection({
  view,
  open,
  onToggle,
  filter,
  onFilterChange,
  onOpenInvoice,
}: ItemsSectionProps) {
  const { totals, items } = view;

  const countFor = (id: ItemFilter): number => {
    if (id === 'all') return totals.totalCount;
    if (id === 'matched') return totals.matchedCount;
    if (id === 'pending') return totals.pendingCount;
    return totals.removedCount;
  };

  const options = FILTER_DEFS.filter((def) => countFor(def.id) > 0);
  const visibleItems =
    filter === 'all' ? items : items.filter((item) => item.status === filter);
  const summaryParts = buildSummaryParts(view);

  return (
    <AccordionSection
      id="items"
      testId="items"
      icon={<ListChecks className="h-5 w-5" strokeWidth={2} />}
      iconClass="bg-[#e2efe8] text-forest"
      kicker="Состав заявки"
      title="Позиции заявки"
      summary={summaryParts.map((part, index) => (
        <span key={part}>
          {index > 0 && ' '}
          <span className="whitespace-nowrap">
            {part}
            {index < summaryParts.length - 1 ? ' ·' : ''}
          </span>
        </span>
      ))}
      open={open}
      onToggle={onToggle}
    >
      <div className="border-t border-line-soft pt-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          {options.length > 2 && (
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Фильтр позиций по статусу"
            >
              {options.map((option) => {
                const active = filter === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => onFilterChange(option.id)}
                    aria-pressed={active}
                    data-testid={`filter-${option.id}`}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[0.925rem] font-semibold transition-all duration-200 ${
                      active
                        ? 'bg-forest text-white shadow-[0_12px_22px_-14px_rgba(18,53,44,0.8)]'
                        : 'bg-ink/[0.06] text-ink-soft hover:bg-ink/[0.11] hover:text-ink'
                    }`}
                  >
                    {option.label}
                    <span
                      className={`tabular inline-flex min-w-6 items-center justify-center rounded-full px-1.5 py-0.5 text-[0.85rem] font-semibold ${
                        active ? 'bg-white/15 text-white' : 'bg-white/70 text-ink-soft'
                      }`}
                    >
                      {countFor(option.id)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          <p
            className="ml-auto text-[0.95rem] text-muted max-sm:ml-0"
            role="status"
            data-testid="items-shown"
          >
            Показано: {visibleItems.length} из {items.length}
          </p>
        </div>

        <div
          key={`${view.scenarioId}-${filter}`}
          className="mt-4 grid gap-3"
          data-testid="items-list"
        >
          {visibleItems.map((item, index) => (
            <div
              key={item.id}
              className={open ? 'stagger-item' : undefined}
              style={{ '--i': index } as CSSProperties}
            >
              <ItemCard item={item} />
            </div>
          ))}
        </div>

        {visibleItems.length === 0 && (
          <p className="mt-4 rounded-2xl bg-surface-muted p-5 text-[0.975rem] text-muted">
            В этой выборке пока нет позиций.
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-2.5 rounded-[1.25rem_1.25rem_1.25rem_0.45rem] bg-surface-muted px-4 py-3.5 sm:px-5">
          <p className="text-[0.95rem] leading-snug text-ink-soft">
            {totals.hasTotal ? (
              <>
                Итог по подобранным позициям:{' '}
                <span className="tabular font-semibold text-ink">
                  {formatMoney(totals.totalKopecks)}
                </span>
              </>
            ) : (
              'Итог появится, когда будут подобраны первые позиции.'
            )}
          </p>
          <button
            type="button"
            className="text-link"
            onClick={onOpenInvoice}
            data-testid="items-invoice-link"
          >
            К счёту и оплате
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </AccordionSection>
  );
}
