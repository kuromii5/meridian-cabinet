import { FlaskConical } from 'lucide-react';
import { LogoMark } from './Logo';

interface FooterProps {
  requestNumber: string;
  invoiceNumber: string;
}

/** Подвал страницы с дисклеймером об учебных данных. */
export function Footer({ requestNumber, invoiceNumber }: FooterProps) {
  return (
    <footer className="mt-16 border-t border-line bg-surface/60">
      <div className="mx-auto grid w-full max-w-[1180px] gap-6 px-4 py-8 sm:px-6 sm:py-10 md:grid-cols-[1fr_auto] md:items-start lg:px-8">
        <div className="flex items-start gap-3.5">
          <LogoMark className="h-9 w-9 shrink-0" />
          <div>
            <p className="font-display text-[0.8rem] font-semibold tracking-[0.14em] text-forest uppercase">
              Меридиан · Кабинет покупателя
            </p>
            <p className="mt-2 max-w-[62ch] text-[0.8125rem] leading-relaxed text-muted">
              Учебный прототип. Реквизиты, суммы и документы вымышленные:
              заявка № {requestNumber} и счёт {invoiceNumber} не предназначены
              для реальных платежей.
            </p>
          </div>
        </div>

        <div className="space-y-2 text-[0.8125rem] leading-relaxed text-muted md:max-w-[30ch] md:text-right">
          <p className="inline-flex items-start gap-2 md:justify-end">
            <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-orange-deep" aria-hidden="true" />
            <span>
              Кнопка «Демо-режим» в шапке переключает состояния заявки.
            </span>
          </p>
          <p>Заявка № {requestNumber} · счёт {invoiceNumber}</p>
        </div>
      </div>
    </footer>
  );
}
