import { Download, FlaskConical } from 'lucide-react';
import { Logo } from './Logo';

interface HeaderProps {
  invoiceUrl: string;
  canDownloadInvoice: boolean;
  onOpenDemo: () => void;
  demoOpen: boolean;
}

/** Верхняя панель: бренд, быстрый доступ к счёту и вход в демо-режим. */
export function Header({
  invoiceUrl,
  canDownloadInvoice,
  onOpenDemo,
  demoOpen,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/88 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] w-full max-w-[1180px] items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        <Logo />

        <div className="flex items-center gap-2">
          <span className="chip chip-amber hidden lg:inline-flex">
            Учебный прототип
          </span>

          <button
            type="button"
            onClick={onOpenDemo}
            aria-haspopup="dialog"
            aria-expanded={demoOpen}
            aria-label="Демо-режим: переключить состояние заявки"
            data-testid="demo-trigger"
            className="btn btn-ghost btn-sm relative"
          >
            <FlaskConical
              className="h-4 w-4 text-orange-deep"
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Демо-режим</span>
            <span
              className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-paper bg-orange sm:hidden"
              aria-hidden="true"
            />
          </button>

          {canDownloadInvoice && (
            <a
              href={invoiceUrl}
              download
              className="btn btn-ghost btn-sm"
              data-testid="header-download"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Счёт PDF</span>
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
