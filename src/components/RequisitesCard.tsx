import { useEffect, useRef, useState } from 'react';
import { Building2, Check, Copy, Info, Mail, MapPin } from 'lucide-react';
import { copyTextToClipboard } from '../domain/clipboard';
import type { Payer } from '../domain/types';

interface RequisitesCardProps {
  payer: Payer;
}

type CopyState = 'idle' | 'ok' | 'error';

function requisitesText(payer: Payer): string {
  return [
    payer.name,
    `ИНН ${payer.inn}, КПП ${payer.kpp}`,
    `Адрес: ${payer.address}`,
    `Email: ${payer.email}`,
  ].join('\n');
}

/** Карточка покупателя/плательщика с учебными реквизитами и копированием. */
export function RequisitesCard({ payer }: RequisitesCardProps) {
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(requisitesText(payer));
    setCopyState(ok ? 'ok' : 'error');
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopyState('idle'), 2400);
  };

  return (
    <aside
      id="requisites"
      aria-labelledby="requisites-title"
      className="card id-anchor flex h-full flex-col p-6 sm:p-7 lg:col-span-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3.5">
          <span
            className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-success-soft text-success"
            aria-hidden="true"
          >
            <Building2 className="h-5 w-5" />
          </span>
          <div>
            <p className="kicker">Покупатель и плательщик</p>
            <h3
              id="requisites-title"
              className="mt-1.5 text-[1.05rem] leading-snug font-semibold text-ink"
            >
              {payer.name}
            </h3>
          </div>
        </div>
        <span className="chip chip-amber shrink-0">Учебные</span>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-x-5 gap-y-4 border-t border-line-soft pt-5">
        <div className="min-w-0">
          <dt className="kicker">ИНН</dt>
          <dd className="tabular mt-1.5 text-[0.975rem] font-medium tracking-wide text-ink">
            {payer.inn}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="kicker">КПП</dt>
          <dd className="tabular mt-1.5 text-[0.975rem] font-medium tracking-wide text-ink">
            {payer.kpp}
          </dd>
        </div>
        <div className="col-span-2 min-w-0">
          <dt className="kicker">Адрес</dt>
          <dd className="mt-1.5 flex items-start gap-2 text-[0.95rem] leading-snug font-medium text-ink">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            <span className="break-words">{payer.address}</span>
          </dd>
        </div>
        <div className="col-span-2 min-w-0">
          <dt className="kicker">Email</dt>
          <dd className="mt-1.5 flex items-start gap-2 text-[0.95rem] leading-snug font-medium text-ink">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            <a
              href={`mailto:${payer.email}`}
              className="break-all rounded-sm underline decoration-line underline-offset-4 transition-colors hover:text-orange-deep hover:decoration-orange"
            >
              {payer.email}
            </a>
          </dd>
        </div>
      </dl>

      <p className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-line bg-amber-soft/70 p-3.5 text-[0.8125rem] leading-relaxed text-amber-deep">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{payer.note}</span>
      </p>

      <p className="mt-4 text-xs leading-relaxed text-muted">
        Продавец по счёту: ООО «Учебный поставщик» (вымышленная организация).
      </p>

      <div className="mt-auto pt-6">
        <button
          type="button"
          onClick={handleCopy}
          className="btn btn-ghost w-full"
          data-testid="copy-requisites"
        >
          {copyState === 'ok' ? (
            <Check className="h-4 w-4 text-success" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4" aria-hidden="true" />
          )}
          {copyState === 'ok'
            ? 'Реквизиты скопированы'
            : 'Скопировать реквизиты'}
        </button>
        <p className="sr-only" role="status" aria-live="polite">
          {copyState === 'ok'
            ? 'Реквизиты покупателя скопированы в буфер обмена.'
            : copyState === 'error'
              ? 'Не удалось скопировать реквизиты. Выделите текст вручную.'
              : ''}
        </p>
        {copyState === 'error' && (
          <p className="mt-2 text-xs text-orange-deep" role="alert">
            Не удалось скопировать автоматически — выделите реквизиты вручную.
          </p>
        )}
      </div>
    </aside>
  );
}
