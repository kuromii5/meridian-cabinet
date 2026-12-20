import type { CSSProperties } from 'react';
import { ArrowRight, ListChecks } from 'lucide-react';
import { formatMoney } from '../domain/format';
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

/** Крупная цифра + подпись: сколько позиций подобрано, в подборе или снято. */
function CountStat({
  value,
  label,
  tone,
}: {
  value: number;
  label: string;
  tone: 'success' | 'amber' | 'muted';
}) {
  const color =
    tone === 'success'
      ? 'text-success'
      : tone === 'amber'
        ? 'text-amber'
        : 'text-muted';
  return (
    <span className="inline-flex items-baseline gap-1 whitespace-nowrap">
      <span
        className={`tabular text-[1.55rem] leading-none font-bold tracking-[-0.02em] ${color}`}
      >
        {value}
      </span>{' '}
      <span className="text-[0.95rem] leading-none text-ink-soft">{label}</span>
    </span>
  );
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

  return (
    <AccordionSection
      id="items"
      testId="items"
      icon={<ListChecks className="h-5 w-5" strokeWidth={2} />}
      iconClass="bg-[#e2efe8] text-forest"
      title="Позиции заявки"
      summary={
        <>
          <CountStat
            value={totals.matchedCount}
            label={`из ${totals.totalCount} подобрано`}
            tone="success"
          />
          {totals.pendingCount > 0 && (
            <>
              {' '}
              <CountStat value={totals.pendingCount} label="в подборе" tone="amber" />
            </>
          )}
          {totals.removedCount > 0 && (
            <>
              {' '}
              <CountStat
                value={totals.removedCount}
                label="снято с заказа"
                tone="muted"
              />
            </>
          )}
        </>
      }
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
                      className={`tabular inline-flex min-w-7 items-center justify-center rounded-full px-2 py-0.5 text-[0.95rem] font-bold ${
                        active ? 'bg-white/15 text-white' : 'bg-white/80 text-ink'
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
