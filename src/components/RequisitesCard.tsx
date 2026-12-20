import { useEffect, useRef, useState } from 'react';
import { Building2, Check, Copy, Mail, MapPin } from 'lucide-react';
import { copyTextToClipboard } from '../domain/clipboard';
import type { Payer } from '../domain/types';
import { AccordionSection } from './AccordionSection';

interface RequisitesCardProps {
  payer: Payer;
  open: boolean;
  onToggle: () => void;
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

/** Сворачиваемая карточка покупателя и плательщика с копированием реквизитов. */
export function RequisitesCard({ payer, open, onToggle }: RequisitesCardProps) {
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
    <AccordionSection
      id="requisites"
      testId="requisites"
      icon={<Building2 className="h-5 w-5" strokeWidth={2} />}
      iconClass="bg-success-soft text-success"
      kicker="Покупатель и плательщик"
      title="Реквизиты покупателя"
      summary={payer.name}
      open={open}
      onToggle={onToggle}
    >
      <div className="border-t border-line-soft pt-5 sm:pt-6">
        <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
          <div className="min-w-0">
            <dt className="kicker">ИНН</dt>
            <dd className="tabular mt-1.5 text-[1.05rem] font-medium tracking-wide text-ink">
              {payer.inn}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="kicker">КПП</dt>
            <dd className="tabular mt-1.5 text-[1.05rem] font-medium tracking-wide text-ink">
              {payer.kpp}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="kicker">Адрес</dt>
            <dd className="mt-1.5 flex items-start gap-2 text-[1rem] leading-snug font-medium text-ink">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
              <span className="break-words">{payer.address}</span>
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="kicker">Email</dt>
            <dd className="mt-1.5 flex items-start gap-2 text-[1rem] leading-snug font-medium text-ink">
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

        <div className="mt-6 flex flex-col gap-4 border-t border-line-soft pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[0.95rem] leading-relaxed text-muted">
            Продавец по счёту: <span className="font-medium text-ink-soft">ООО «Учебный поставщик»</span>
          </p>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <button
              type="button"
              onClick={handleCopy}
              className="btn btn-soft max-sm:w-full"
              data-testid="copy-requisites"
            >
              {copyState === 'ok' ? (
                <Check className="h-4 w-4 text-success" strokeWidth={2.6} aria-hidden="true" />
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
              <p className="text-[0.9rem] text-orange-deep" role="alert">
                Не удалось скопировать автоматически — выделите реквизиты вручную.
              </p>
            )}
          </div>
        </div>
      </div>
    </AccordionSection>
  );
}
