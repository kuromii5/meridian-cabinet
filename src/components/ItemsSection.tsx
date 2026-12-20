import type { RequestView } from '../domain/types';
import { ItemCard } from './ItemCard';

export type ItemFilter = 'all' | 'matched' | 'pending' | 'removed';

interface ItemsSectionProps {
  view: RequestView;
  filter: ItemFilter;
  onFilterChange: (filter: ItemFilter) => void;
}

const FILTER_DEFS: Array<{ id: ItemFilter; label: string; chip: string }> = [
  { id: 'all', label: 'Все', chip: 'chip-neutral' },
  { id: 'matched', label: 'Подобраны', chip: 'chip-success' },
  { id: 'pending', label: 'Ожидают подбора', chip: 'chip-amber' },
  { id: 'removed', label: 'Сняты с заказа', chip: 'chip-neutral' },
];

/** Раздел с товарными позициями: сводка, фильтр и список карточек. */
export function ItemsSection({ view, filter, onFilterChange }: ItemsSectionProps) {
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
    <section
      id="items"
      aria-labelledby="items-title"
      className="id-anchor mt-12 sm:mt-16"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="kicker">Состав заявки</p>
          <h2
            id="items-title"
            className="mt-2 font-display text-[clamp(1.45rem,2.5vw,1.95rem)] leading-tight font-semibold tracking-[-0.01em] text-ink"
          >
            Позиции заявки
          </h2>
          <p className="mt-3 max-w-[64ch] text-sm leading-relaxed text-muted sm:text-[0.9375rem]">
            Слева — что вы указали в заявке, справа — что предлагаем у
            поставщика. Наименования могут отличаться: каждая позиция
            сопоставлена по характеристикам.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" data-testid="items-summary">
          {totals.matchedCount > 0 && (
            <span className="chip chip-success">
              {totals.matchedCount} подобрано
            </span>
          )}
          {totals.pendingCount > 0 && (
            <span className="chip chip-amber">
              {totals.pendingCount} ожидает подбора
            </span>
          )}
          {totals.removedCount > 0 && (
            <span className="chip chip-neutral">
              {totals.removedCount} снята с заказа
            </span>
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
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
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'border-forest bg-forest text-white'
                      : 'border-line bg-surface text-ink-soft hover:border-ink/25 hover:text-ink'
                  }`}
                >
                  {option.label}
                  <span
                    className={`tabular inline-flex min-w-6 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-semibold ${
                      active
                        ? 'bg-white/15 text-white'
                        : 'bg-ink/[0.06] text-ink-soft'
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
          className="ml-auto text-xs text-muted max-sm:ml-0"
          role="status"
          data-testid="items-shown"
        >
          Показано: {visibleItems.length} из {items.length}
        </p>
      </div>

      <div className="mt-5 grid gap-3.5" data-testid="items-list">
        {visibleItems.map((item) => (
          <ItemCard key={item.id} item={item} />
        ))}
      </div>

      {visibleItems.length === 0 && (
        <div className="card mt-5 p-6 text-sm text-muted">
          В этой выборке пока нет позиций.
        </div>
      )}
    </section>
  );
}
