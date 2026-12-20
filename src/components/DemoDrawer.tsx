import { useEffect, useRef, useState } from 'react';
import { Check, Link2, SlidersHorizontal, X } from 'lucide-react';
import { copyTextToClipboard } from '../domain/clipboard';
import { PAYMENT_LABELS, PROCESSING_LABELS, SCENARIOS } from '../domain/statuses';
import type { ScenarioId, StatusTone } from '../domain/types';

interface DemoDrawerProps {
  open: boolean;
  current: ScenarioId;
  onSelect: (id: ScenarioId) => void;
  onClose: () => void;
}

const TONE_DOT: Record<StatusTone, string> = {
  calm: '#7fc8a9',
  paused: '#e0a43a',
  action: '#ef5b2a',
  progress: '#3bb8a6',
  success: '#8fc93a',
  cancelled: '#d9798f',
};

/** Панель состояний заявки: переключение этапов и копирование ссылки. */
export function DemoDrawer({ open, current, onSelect, onClose }: DemoDrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return undefined;

    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 30);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      restoreFocusRef.current?.focus?.();
    };
  }, [open, onClose]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  if (!open) return null;

  const handlePanelKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab') return;
    const panel = panelRef.current;
    if (!panel) return;
    const focusable = Array.from(
      panel.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((element) => element.offsetParent !== null);
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === panel)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const handleCopyLink = async () => {
    const ok = await copyTextToClipboard(window.location.href);
    if (!ok) return;
    setLinkCopied(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setLinkCopied(false), 2200);
  };

  return (
    <div
      className="backdrop-enter fixed inset-0 z-50 flex items-end justify-center bg-forest-deep/55 backdrop-blur-[3px] sm:items-stretch sm:justify-end"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      data-testid="demo-overlay"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="demo-title"
        className="demo-panel relative flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-[1.75rem] bg-surface shadow-float sm:h-full sm:max-h-none sm:w-[470px] sm:rounded-none sm:rounded-l-[1.75rem]"
        onKeyDown={handlePanelKeyDown}
        data-testid="demo-drawer"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 px-5 pt-5 pb-4 sm:px-6 sm:pt-6">
          <div className="flex items-start gap-3.5">
            <span
              className="grid h-11 w-11 shrink-0 place-items-center rounded-[0.95rem_0.95rem_0.95rem_0.35rem] bg-orange-soft text-orange-deep"
              aria-hidden="true"
            >
              <SlidersHorizontal className="h-5 w-5" />
            </span>
            <div>
              <p className="kicker">Навигация по заявке</p>
              <h2
                id="demo-title"
                className="mt-1 font-display text-[1.25rem] leading-tight font-semibold text-ink"
              >
                Состояния заявки
              </h2>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="icon-btn"
            aria-label="Закрыть панель состояний"
            data-testid="demo-close"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-2 sm:px-6">
          <p className="text-[0.95rem] leading-relaxed text-muted">
            Выберите состояние — страница покажет заявку на соответствующем
            этапе. Выбор сохранится в ссылке.
          </p>

          <div className="mt-4 space-y-2.5" role="group" aria-label="Состояния заявки">
            {SCENARIOS.map((scenario) => {
              const selected = scenario.id === current;
              return (
                <button
                  key={scenario.id}
                  type="button"
                  onClick={() => onSelect(scenario.id)}
                  aria-pressed={selected}
                  data-testid={`scenario-${scenario.id}`}
                  data-tone={scenario.tone}
                  className={`scenario-option w-full p-4 text-left ${
                    selected ? 'is-active' : ''
                  }`}
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ background: TONE_DOT[scenario.tone] }}
                        aria-hidden="true"
                      />
                      <span
                        className={`text-[1rem] leading-snug font-semibold ${
                          selected ? 'text-white' : 'text-ink'
                        }`}
                      >
                        {scenario.title}
                      </span>
                    </span>
                    {selected ? (
                      <span className="chip chip-ok-dark shrink-0">
                        <Check className="h-3.5 w-3.5" strokeWidth={2.8} aria-hidden="true" />
                        Открыто
                      </span>
                    ) : (
                      <span className="scenario-arrow shrink-0 text-[0.9rem] font-medium text-muted">
                        Показать
                      </span>
                    )}
                  </span>
                  <span
                    className={`mt-1.5 block text-[0.925rem] leading-relaxed ${
                      selected ? 'text-white/80' : 'text-muted'
                    }`}
                  >
                    {scenario.description}
                  </span>
                  <span className="mt-3 flex flex-wrap gap-1.5">
                    <span className={`scenario-tag ${selected ? 'is-active' : ''}`}>
                      Обработка: {PROCESSING_LABELS[scenario.processing]}
                    </span>
                    <span className={`scenario-tag ${selected ? 'is-active' : ''}`}>
                      Оплата: {PAYMENT_LABELS[scenario.payment]}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="shrink-0 bg-surface px-5 py-4 sm:px-6 sm:py-5">
          <button
            type="button"
            onClick={handleCopyLink}
            className="btn btn-primary w-full"
            data-testid="copy-state-link"
          >
            {linkCopied ? (
              <Check className="h-4.5 w-4.5" strokeWidth={2.6} aria-hidden="true" />
            ) : (
              <Link2 className="h-4.5 w-4.5" aria-hidden="true" />
            )}
            {linkCopied
              ? 'Ссылка на состояние скопирована'
              : 'Скопировать ссылку на состояние'}
          </button>
          <p className="mt-2.5 text-center text-[0.9rem] leading-relaxed text-muted">
            Состояние сохраняется в адресе страницы — ссылку можно передать.
          </p>
          <p className="sr-only" role="status" aria-live="polite">
            {linkCopied ? 'Ссылка на состояние скопирована в буфер обмена.' : ''}
          </p>
        </div>
      </div>
    </div>
  );
}
