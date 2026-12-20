import {
  Download,
  ExternalLink,
  FileText,
  Info,
  Wallet,
} from 'lucide-react';
import { formatMoney } from '../domain/format';
import type { InvoiceView, Payer, RequestView } from '../domain/types';
import { RequisitesCard } from './RequisitesCard';

interface InvoiceSectionProps {
  view: RequestView;
  invoiceNumber: string;
  invoiceUrl: string;
  payer: Payer;
}

const CHIP_BY_STATE: Record<InvoiceView['state'], string> = {
  not_issued: 'chip-neutral',
  issued: 'chip-amber',
  paid: 'chip-success',
  void: 'chip-neutral',
};

/** Раздел «Счёт и оплата»: PDF-счёт, статус оплаты и реквизиты плательщика. */
export function InvoiceSection({
  view,
  invoiceNumber,
  invoiceUrl,
  payer,
}: InvoiceSectionProps) {
  const { invoice } = view;
  const issued = invoice.state !== 'not_issued';

  return (
    <section
      id="invoice"
      aria-labelledby="invoice-section-title"
      className="id-anchor mt-12 sm:mt-16"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="kicker">Документы и оплата</p>
          <h2
            id="invoice-section-title"
            className="mt-2 font-display text-[clamp(1.45rem,2.5vw,1.95rem)] leading-tight font-semibold tracking-[-0.01em] text-ink"
          >
            Счёт и оплата
          </h2>
        </div>
        <p className="max-w-[42ch] text-sm leading-relaxed text-muted sm:text-right">
          Счёт формируется по подобранным позициям. Оплата — отдельный процесс:
          она запускает сборку и отгрузку, но не заменяет этап обработки.
        </p>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        {/* Счёт и оплата */}
        <div className="card flex flex-col p-6 sm:p-7 lg:col-span-7 lg:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <span
                className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-orange-soft text-orange-deep"
                aria-hidden="true"
              >
                <FileText className="h-5 w-5" />
              </span>
              <div>
                <p className="kicker">Счёт на оплату</p>
                <h3 className="mt-1.5 text-lg leading-tight font-semibold text-ink">
                  {issued ? `Счёт № ${invoiceNumber}` : 'Счёт ещё не сформирован'}
                </h3>
                <p className="mt-1 text-xs text-muted">
                  {issued
                    ? 'Учебный счёт · продавец ООО «Учебный поставщик»'
                    : 'Документ появится, когда предложение будет готово'}
                </p>
              </div>
            </div>
            <span
              className={`chip ${CHIP_BY_STATE[invoice.state]}`}
              data-testid="invoice-chip"
            >
              <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
              {invoice.chip}
            </span>
          </div>

          <div className="mt-6 rounded-2xl border border-line-soft bg-surface-muted p-5">
            <p className="kicker">Сумма в счёте</p>
            {invoice.amountKopecks !== null ? (
              <p
                className="tabular mt-2 text-[clamp(1.7rem,4.5vw,2.15rem)] leading-none font-semibold tracking-[-0.03em] text-ink"
                data-testid="invoice-amount"
              >
                {formatMoney(invoice.amountKopecks)}
              </p>
            ) : (
              <p className="mt-2 text-xl leading-tight font-semibold text-ink/75">
                Сумма ещё не рассчитана
              </p>
            )}
            <p className="mt-2.5 max-w-[56ch] text-sm leading-relaxed text-ink-soft">
              {invoice.amountNote}
            </p>
          </div>

          <div
            className={`mt-4 flex items-start gap-2.5 rounded-2xl border p-3.5 text-[0.8125rem] leading-relaxed ${
              invoice.state === 'not_issued'
                ? 'border-line-soft bg-surface-muted text-ink-soft'
                : 'border-amber-line bg-amber-soft/75 text-amber-deep'
            }`}
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>{invoice.trainingNote}</p>
          </div>

          {invoice.canDownload ? (
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href={invoiceUrl}
                download
                className="btn btn-primary max-sm:w-full"
                data-testid="invoice-download"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Скачать счёт PDF
              </a>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted">{invoice.downloadNote}</span>
                <a
                  href={invoiceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-fit items-center gap-1 rounded-full text-xs font-medium text-ink-soft underline decoration-line underline-offset-4 transition-colors hover:text-ink hover:decoration-orange"
                >
                  Открыть PDF в новой вкладке
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          ) : (
            <div
              className="mt-5 flex items-start gap-3 rounded-2xl border border-dashed border-line bg-surface p-4 text-sm leading-relaxed text-muted"
              data-testid="invoice-unavailable"
            >
              <FileText className="mt-0.5 h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <p>{invoice.downloadNote}</p>
            </div>
          )}

          <div className="mt-7 border-t border-line-soft pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="kicker">Статус оплаты</p>
              <span className="chip chip-outline" data-testid="invoice-payment-label">
                {invoice.chip}
              </span>
            </div>
            <h3 className="mt-2.5 text-[1.05rem] leading-snug font-semibold text-ink">
              {invoice.headline}
            </h3>
            <p className="mt-1.5 max-w-[60ch] text-sm leading-relaxed text-ink-soft">
              {invoice.text}
            </p>
          </div>
        </div>

        {/* Реквизиты */}
        <RequisitesCard payer={payer} />
      </div>
    </section>
  );
}
