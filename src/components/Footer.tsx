import { LogoMark } from './Logo';

interface FooterProps {
  requestNumber: string;
  invoiceNumber: string;
}

/** Подвал страницы: бренд и короткая справка о заявке. */
export function Footer({ requestNumber, invoiceNumber }: FooterProps) {
  return (
    <footer className="relative z-10 mt-12 border-t border-forest/10">
      <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-3 px-4 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <LogoMark className="h-8 w-8 shrink-0" />
          <p className="font-display text-[0.8rem] font-semibold tracking-[0.14em] text-forest uppercase">
            Меридиан · Кабинет покупателя
          </p>
        </div>
        <p className="text-[0.9rem] text-muted">
          Заявка № {requestNumber} · счёт {invoiceNumber}
        </p>
      </div>
    </footer>
  );
}
