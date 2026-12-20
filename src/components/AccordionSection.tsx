import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { Collapsible } from './Collapsible';

interface AccordionSectionProps {
  id: string;
  /** Короткий идентификатор для data-testid: `${testId}-toggle`, `${testId}-panel`. */
  testId: string;
  icon: ReactNode;
  iconClass?: string;
  title: string;
  summary: ReactNode;
  meta?: ReactNode;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}

/**
 * Сворачиваемая секция-«панель»: в шапке только суть (заголовок, короткая
 * сводка и статус), всё остальное покупатель раскрывает сам.
 */
export function AccordionSection({
  id,
  testId,
  icon,
  iconClass = 'bg-orange-soft text-orange-deep',
  title,
  summary,
  meta,
  open,
  onToggle,
  children,
}: AccordionSectionProps) {
  const panelId = `${id}-panel`;

  return (
    <section
      id={id}
      className="panel id-anchor overflow-hidden"
      aria-labelledby={`${id}-title`}
      data-testid={`section-${testId}`}
    >
      <h2 id={`${id}-title`} className="contents">
        <button
          type="button"
          className="accordion-trigger"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          data-testid={`${testId}-toggle`}
        >
          <span
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-[0.95rem] sm:h-12 sm:w-12 ${iconClass}`}
            aria-hidden="true"
          >
            {icon}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[1.05rem] leading-snug font-semibold text-ink sm:text-[1.15rem]">
              {title}
            </span>
            <span className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-sm leading-relaxed text-muted sm:text-[0.9375rem]">
              <span
                className="inline-flex flex-wrap items-center gap-x-3 gap-y-1.5"
                data-testid={`${testId}-summary`}
              >
                {summary}
              </span>
              {meta}
            </span>
          </span>
          <span className="chevron-btn" aria-hidden="true">
            <ChevronDown className="h-5 w-5" strokeWidth={2.2} />
          </span>
        </button>
      </h2>

      <Collapsible open={open} id={panelId} testId={`${testId}-panel`}>
        <div className="px-5 pb-6 sm:px-7 sm:pb-7">{children}</div>
      </Collapsible>
    </section>
  );
}
