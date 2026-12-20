import { Download, SlidersHorizontal } from 'lucide-react';
import { Logo } from './Logo';

interface HeaderProps {
  invoiceUrl: string;
  canDownloadInvoice: boolean;
  onOpenDemo: () => void;
  demoOpen: boolean;
  onOpenFont: () => void;
  fontOpen: boolean;
}

/** Верхняя панель: бренд, быстрый доступ к счёту, выбор шрифта и состояний. */
export function Header({
  invoiceUrl,
  canDownloadInvoice,
  onOpenDemo,
  demoOpen,
  onOpenFont,
  fontOpen,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-forest/10 bg-paper/80 backdrop-blur-xl">
      <div className="mx-auto flex h-[62px] w-full max-w-[1160px] items-center justify-between gap-1 px-2.5 sm:h-[66px] sm:gap-2 sm:px-6 lg:px-8">
        <Logo />

        <div className="flex items-center gap-1 sm:gap-3">
          {canDownloadInvoice && (
            <a
              href={invoiceUrl}
              download
              className="btn-text max-sm:px-1.5"
              aria-label="Скачать счёт PDF"
              data-testid="header-download"
            >
              <Download className="h-5 w-5 sm:h-4.5 sm:w-4.5" aria-hidden="true" />
              <span className="hidden sm:inline">Счёт PDF</span>
            </a>
          )}

          <button
            type="button"
            onClick={onOpenFont}
            aria-haspopup="dialog"
            aria-expanded={fontOpen}
            aria-label="Шрифт: выбрать гарнитуру"
            data-testid="font-trigger"
            className="btn-text max-sm:px-1.5"
          >
            <span className="font-display text-[1.05rem] leading-none font-bold" aria-hidden="true">
              Aa
            </span>
            <span className="hidden sm:inline">Шрифт</span>
          </button>

          <button
            type="button"
            onClick={onOpenDemo}
            aria-haspopup="dialog"
            aria-expanded={demoOpen}
            aria-label="Состояния заявки: переключить состояние"
            data-testid="demo-trigger"
            className="btn btn-dark btn-sm max-sm:px-3.5 max-sm:text-[0.85rem]"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>Состояния</span>
          </button>
        </div>
      </div>
    </header>
  );
}
