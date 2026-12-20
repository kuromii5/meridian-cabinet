import { ArrowDown, ArrowRight, Check, Download } from 'lucide-react';
import type { RequestView } from '../domain/types';
import { TotalCard } from './TotalCard';

interface HeroProps {
  view: RequestView;
  requestNumber: string;
  payerName: string;
  invoiceUrl: string;
}

/** Декоративный «меридиан» на фоне тёмной карточки статуса. */
function HeroOrbit() {
  return (
    <svg
      viewBox="0 0 440 440"
      className="pointer-events-none absolute top-1/2 -right-28 hidden h-[440px] w-[440px] -translate-y-1/2 opacity-[0.17] sm:block lg:-right-24"
      aria-hidden="true"
    >
      <circle cx="220" cy="220" r="178" fill="none" stroke="#F6F3EC" strokeWidth="1.5" />
      <circle cx="220" cy="220" r="128" fill="none" stroke="#F6F3EC" strokeWidth="1.5" />
      <ellipse cx="220" cy="220" rx="74" ry="178" fill="none" stroke="#F6F3EC" strokeWidth="1.5" />
      <ellipse cx="220" cy="220" rx="178" ry="74" fill="none" stroke="#F6F3EC" strokeWidth="1.5" />
      <path d="M42 220h356" stroke="#FF6D3E" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="220" cy="220" r="9" fill="#FF6D3E" />
    </svg>
  );
}

/** Первый экран: номер заявки, текущий статус, действие покупателя и сумма. */
export function Hero({ view, requestNumber, payerName, invoiceUrl }: HeroProps) {
  const { hero } = view;
  const required = hero.actionRequired;

  const downloadClass = required
    ? 'btn btn-primary'
    : 'btn border border-white/15 bg-white/[0.07] text-white hover:bg-white/[0.13]';
  const itemsClass =
    'btn border border-white/15 bg-white/[0.06] text-white hover:bg-white/[0.13]';

  return (
    <section aria-labelledby="request-status-title" className="view-enter">
      <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
        <div className="hero-rings relative flex flex-col overflow-hidden rounded-[2rem] p-6 text-[#f6f3ec] shadow-float sm:p-8 lg:col-span-7 lg:p-9">
          <HeroOrbit />

          <div className="relative z-10 flex flex-1 flex-col">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="chip chip-dark" data-testid="request-number">
                Заявка № {requestNumber}
              </span>
              <span className="text-xs font-medium tracking-wide text-white/65">
                Учебные данные
              </span>
            </div>

            <p className="mt-7 flex items-center gap-2.5 text-[0.6875rem] font-semibold tracking-[0.16em] text-white/55 uppercase">
              <span
                className={`h-2 w-2 rounded-full ${
                  required
                    ? 'animate-pulse-dot-light bg-orange-bright'
                    : 'bg-lime'
                }`}
                aria-hidden="true"
              />
              Статус обработки
            </p>

            <h1
              id="request-status-title"
              className="mt-3 max-w-[15ch] font-display text-[clamp(1.8rem,3.4vw,2.7rem)] leading-[1.12] font-semibold tracking-[-0.01em] text-balance text-white"
              data-testid="status-title"
            >
              <span className="sr-only">Заявка № {requestNumber}. </span>
              {hero.statusLabel}
            </h1>

            <p
              className="mt-4 max-w-[54ch] text-[0.975rem] leading-relaxed text-white/75 sm:text-[1.03rem]"
              data-testid="status-summary"
            >
              {hero.statusSummary}
            </p>

            <div
              className={`mt-7 rounded-[1.4rem] border p-4 backdrop-blur-[2px] sm:p-5 ${
                required
                  ? 'border-orange-bright/35 bg-orange-bright/[0.11]'
                  : 'border-white/10 bg-white/[0.055]'
              }`}
              data-testid="action-panel"
            >
              <div className="flex items-start gap-3.5">
                <span
                  className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full ${
                    required
                      ? 'bg-orange-bright text-[#1a120c]'
                      : 'bg-lime text-forest'
                  }`}
                  aria-hidden="true"
                >
                  {required ? (
                    <ArrowRight className="h-4.5 w-4.5" strokeWidth={2.4} />
                  ) : (
                    <Check className="h-4.5 w-4.5" strokeWidth={2.6} />
                  )}
                </span>
                <div className="min-w-0">
                  <p
                    className={`text-[0.72rem] font-semibold tracking-[0.13em] uppercase ${
                      required ? 'text-orange-light' : 'text-lime'
                    }`}
                  >
                    {hero.actionTitle}
                  </p>
                  <p className="mt-1.5 text-[0.95rem] leading-relaxed text-white/90">
                    {hero.actionText}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5 sm:pl-[3.25rem]">
                {hero.showDownload && (
                  <a
                    href={invoiceUrl}
                    download
                    className={`${downloadClass} max-sm:w-full`}
                    data-testid="hero-download"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Скачать счёт PDF
                  </a>
                )}
                <a
                  href="#items"
                  className={`${itemsClass} ${!hero.showDownload ? 'border-white/20 bg-white/[0.09]' : ''} max-sm:w-full`}
                >
                  Позиции заявки
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-4 text-[0.8125rem] text-white/55">
              <span>
                Плательщик:{' '}
                <span className="font-medium text-white/80">{payerName}</span>
              </span>
              <a
                href="#requisites"
                className="rounded-full font-medium text-white/70 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white hover:decoration-orange-bright"
              >
                Реквизиты
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <TotalCard view={view} />
        </div>
      </div>
    </section>
  );
}
