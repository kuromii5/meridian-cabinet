import { useEffect, useRef } from 'react';
import { Check, Type, X } from 'lucide-react';
import { FONTS, type FontId } from '../domain/fonts';

interface FontDrawerProps {
  open: boolean;
  current: FontId;
  onSelect: (id: FontId) => void;
  onClose: () => void;
}

/** Панель выбора шрифта: живой предпросмотр и переключение параметром ?font=. */
export function FontDrawer({ open, current, onSelect, onClose }: FontDrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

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

  return (
    <div
      className="backdrop-enter fixed inset-0 z-50 flex items-end justify-center bg-forest-deep/55 backdrop-blur-[3px] sm:items-stretch sm:justify-end"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      data-testid="font-overlay"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="font-title"
        className="demo-panel relative flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-[1.75rem] bg-surface shadow-float sm:h-full sm:max-h-none sm:w-[490px] sm:rounded-none sm:rounded-l-[1.75rem]"
        onKeyDown={handlePanelKeyDown}
        data-testid="font-drawer"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 px-5 pt-5 pb-4 sm:px-6 sm:pt-6">
          <div className="flex items-start gap-3.5">
            <span
              className="grid h-11 w-11 shrink-0 place-items-center rounded-[0.95rem_0.95rem_0.95rem_0.35rem] bg-[#e2efe8] text-forest"
              aria-hidden="true"
            >
              <Type className="h-5 w-5" />
            </span>
            <div>
              <p className="kicker">Оформление</p>
              <h2
                id="font-title"
                className="mt-1 font-display text-[1.25rem] leading-tight font-semibold text-ink"
              >
                Шрифт страницы
              </h2>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="icon-btn"
            aria-label="Закрыть панель выбора шрифта"
            data-testid="font-close"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-2 sm:px-6">
          <p className="text-[0.95rem] leading-relaxed text-muted">
            Выберите пару шрифтов — страница обновится сразу. Выбор сохраняется
            в адресе параметром <code className="font-semibold text-ink-soft">font</code>.
          </p>

          <div className="mt-4 space-y-2.5" role="group" aria-label="Варианты шрифтов">
            {FONTS.map((font) => {
              const selected = font.id === current;
              return (
                <button
                  key={font.id}
                  type="button"
                  onClick={() => onSelect(font.id)}
                  aria-pressed={selected}
                  data-testid={`font-${font.id}`}
                  className={`scenario-option font-option w-full p-4 text-left ${
                    selected ? 'is-active' : ''
                  }`}
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className="min-w-0">
                      <span
                        className={`block text-[1rem] leading-snug font-semibold ${
                          selected ? 'text-white' : 'text-ink'
                        }`}
                      >
                        {font.name}
                      </span>
                      <span
                        className={`mt-0.5 block text-[0.875rem] ${
                          selected ? 'text-white/70' : 'text-muted'
                        }`}
                      >
                        {font.tagline}
                      </span>
                    </span>
                    {selected ? (
                      <span className="chip chip-ok-dark shrink-0">
                        <Check className="h-3.5 w-3.5" strokeWidth={2.8} aria-hidden="true" />
                        Выбран
                      </span>
                    ) : (
                      <span className="scenario-arrow shrink-0 text-[0.9rem] font-medium text-muted">
                        Применить
                      </span>
                    )}
                  </span>

                  <span
                    className={`mt-3 block rounded-xl px-3.5 py-3 ${
                      selected ? 'bg-white/[0.08]' : 'bg-white/75'
                    }`}
                    aria-hidden="true"
                  >
                    <span
                      className={`block text-[1.3rem] leading-tight font-semibold tracking-[-0.01em] ${
                        selected ? 'text-white' : 'text-ink'
                      }`}
                      style={{ fontFamily: font.displayStack }}
                    >
                      Предложение готово
                    </span>
                    <span
                      className={`mt-1.5 block text-[0.9rem] leading-snug ${
                        selected ? 'text-white/80' : 'text-ink-soft'
                      }`}
                      style={{ fontFamily: font.bodyStack }}
                    >
                      131 786,00 ₽ · 9 из 10 позиций подобрано
                    </span>
                  </span>

                  <span
                    className={`mt-2.5 block text-[0.9rem] leading-relaxed ${
                      selected ? 'text-white/80' : 'text-ink-soft'
                    }`}
                  >
                    {font.description}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="shrink-0 bg-surface px-5 py-4 sm:px-6 sm:py-5">
          <button
            type="button"
            onClick={onClose}
            className="btn btn-primary w-full"
            data-testid="font-done"
          >
            <Check className="h-4.5 w-4.5" strokeWidth={2.6} aria-hidden="true" />
            Показать страницу
          </button>
          <p className="mt-2.5 text-center text-[0.9rem] leading-relaxed text-muted">
            Параметр в адресе:{' '}
            <code
              className="rounded-md bg-ink/[0.06] px-1.5 py-0.5 font-semibold text-ink-soft"
              data-testid="font-param"
            >
              ?font={current}
            </code>
          </p>
        </div>
      </div>
    </div>
  );
}
