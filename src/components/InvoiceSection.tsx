import {
  Ban,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Wallet,
} from 'lucide-react';
import { formatMoney } from '../domain/format';
import type { InvoiceView, RequestView } from '../domain/types';
import { AccordionSection } from './AccordionSection';

interface InvoiceSectionProps {
  view: RequestView;
  invoiceNumber: string;
  invoiceUrl: string;
  open: boolean;
  onToggle: () => void;
}

const ICON_CLASS_BY_STATE: Record<InvoiceView['state'], string> = {
  not_issued: 'bg-ink/[0.06] text-muted',
  issued: 'bg-[#fdecc0] text-amber-deep',
  paid: 'bg-success-soft text-success',
  void: 'bg-rose-soft text-rose-deep',
};

const STATUS_COLOR_BY_STATE: Record<InvoiceView['state'], string> = {
  not_issued: 'text-white',
  issued: 'text-[#ffd58a]',
  paid: 'text-lime',
  void: 'text-rose',
};

/** Крупный и контрастный бейдж оплаты: «Не оплачен» / «Оплачен» видно сразу. */
function PaymentBadge({ state, label }: { state: InvoiceView['state']; label: string }) {
  const Icon =
    state === 'paid'
      ? CheckCircle2
      : state === 'issued'
        ? Clock
        : state === 'void'
          ? Ban
          : FileText;
  return (
    <span className="pay-badge" data-state={state} data-testid="invoice-chip">
      <Icon className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
      {label}
    </span>
  );
}

/** Сворачиваемый раздел «Счёт и оплата»: сумма, PDF и статус оплаты. */
export function InvoiceSection({
  view,
  invoiceNumber,
  invoiceUrl,
  open,
  onToggle,
}: InvoiceSectionProps) {
  const { invoice } = view;
  const issued = invoice.state !== 'not_issued';

  return (
    <AccordionSection
      id="invoice"
      testId="invoice"
      icon={<Wallet className="h-5 w-5" strokeWidth={2} />}
      iconClass={ICON_CLASS_BY_STATE[invoice.state]}
      title="Счёт и оплата"
      summary={
        issued ? (
          <>
            {invoice.amountKopecks !== null && (
              <span
                className="tabular text-[1.55rem] leading-none font-bold tracking-[-0.02em] text-ink"
                data-testid="invoice-summary-amount"
              >
                {formatMoney(invoice.amountKopecks)}
              </span>
            )}
            <span className="text-[0.95rem] leading-none text-muted">
              Счёт № {invoiceNumber}
            </span>
          </>
        ) : (
          'Счёт ещё не выставлен'
        )
      }
      meta={<PaymentBadge state={invoice.state} label={invoice.chip} />}
      open={open}
      onToggle={onToggle}
    >
      <div className="border-t border-line-soft pt-5 sm:pt-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span
              className="grid h-11 w-11 shrink-0 place-items-center rounded-[0.95rem] bg-orange-soft text-orange-deep"
              aria-hidden="true"
            >
              <FileText className="h-5 w-5" />
            </span>
            <div>
              <p className="kicker">Счёт на оплату</p>
              <h3 className="mt-1.5 text-[1.075rem] leading-tight font-semibold text-ink">
                {issued ? `Счёт № ${invoiceNumber}` : 'Счёт ещё не сформирован'}
              </h3>
              <p className="mt-1.5 text-[0.9rem] text-muted">
                {issued
                  ? 'Продавец: ООО «Учебный поставщик»'
                  : 'Документ появится, когда предложение будет готово'}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
          {/* Сумма и документ */}
          <div className="rounded-[1.35rem_1.35rem_1.35rem_0.5rem] bg-surface-muted p-5 sm:p-6">
            <p className="kicker">Сумма в счёте</p>
            {invoice.amountKopecks !== null ? (
              <p
                className="tabular mt-2 text-[clamp(1.9rem,4.8vw,2.4rem)] leading-none font-bold tracking-[-0.03em] text-ink"
                data-testid="invoice-amount"
              >
                {formatMoney(invoice.amountKopecks)}
              </p>
            ) : (
              <p className="mt-2 text-[1.3rem] leading-tight font-semibold text-ink/75">
                Сумма ещё не рассчитана
              </p>
            )}
            <p className="mt-3 max-w-[56ch] text-[0.95rem] leading-relaxed text-ink-soft">
              {invoice.amountNote}
            </p>

            {invoice.canDownload ? (
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <a
                  href={invoiceUrl}
                  download
                  className="btn btn-primary max-sm:w-full"
                  data-testid="invoice-download"
                >
                  <span>Скачать счёт PDF</span>
                  <span className="btn-badge" aria-hidden="true">
                    <Download className="h-4 w-4" />
                  </span>
                </a>
                <div className="flex flex-col gap-1">
                  <span className="text-[0.9rem] text-muted">{invoice.downloadNote}</span>
                  <a
                    href={invoiceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-link w-fit text-[0.9rem]"
                  >
                    Открыть PDF в новой вкладке
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            ) : (
              <div
                className="mt-5 flex items-start gap-3 rounded-2xl bg-surface p-4 text-[0.95rem] leading-relaxed text-ink-soft"
                data-testid="invoice-unavailable"
              >
                <FileText className="mt-0.5 h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
                <p>{invoice.downloadNote}</p>
              </div>
            )}
          </div>

          {/* Статус оплаты */}
          <div className="flex flex-col rounded-[1.35rem_1.35rem_0.5rem_1.35rem] bg-forest p-5 text-white sm:p-6">
            <p className="text-[0.8125rem] font-semibold tracking-[0.13em] text-white/65 uppercase">
              Статус оплаты
            </p>
            <p
              className={`mt-2.5 text-[clamp(1.7rem,3.6vw,2.05rem)] leading-none font-bold tracking-[-0.02em] ${STATUS_COLOR_BY_STATE[invoice.state]}`}
              data-testid="invoice-status-big"
            >
              {invoice.chip}
            </p>
            <h3 className="mt-3 text-[1.075rem] leading-snug font-semibold text-white">
              {invoice.headline}
            </h3>
            <p className="mt-2 max-w-[52ch] text-[0.975rem] leading-relaxed text-white/80">
              {invoice.text}
            </p>
            <p className="mt-auto pt-5 text-[0.9rem] leading-relaxed text-white/65">
              Оплата и обработка заявки — отдельные статусы: оплата запускает
              сборку и отгрузку, но не заменяет этапы обработки.
            </p>
          </div>
        </div>
      </div>
    </AccordionSection>
  );
}
