import { useCallback, useEffect, useMemo, useState } from 'react';
import { DemoDrawer } from './components/DemoDrawer';
import { FontDrawer } from './components/FontDrawer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HintsSection } from './components/HintsSection';
import { InvoiceSection } from './components/InvoiceSection';
import { ItemsSection, type ItemFilter } from './components/ItemsSection';
import { PageBackdrop } from './components/PageBackdrop';
import { RequisitesCard } from './components/RequisitesCard';
import { StatusCard } from './components/StatusCard';
import {
  DEFAULT_FONT,
  parseFontParam,
  type FontId,
} from './domain/fonts';
import { invoiceHref } from './domain/links';
import { order } from './domain/order';
import { getRequestView, parseScenarioParam } from './domain/scenarios';
import { DEFAULT_SCENARIO } from './domain/statuses';
import type { ScenarioId } from './domain/types';

function readInitialScenario(): ScenarioId {
  return parseScenarioParam(new URLSearchParams(window.location.search).get('state'));
}

function readInitialFont(): FontId {
  return parseFontParam(new URLSearchParams(window.location.search).get('font'));
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function scrollToSection(id: string): void {
  window.requestAnimationFrame(() => {
    document.getElementById(id)?.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });
  });
}

export default function App() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>(readInitialScenario);
  const [fontId, setFontId] = useState<FontId>(readInitialFont);
  const [filter, setFilter] = useState<ItemFilter>('all');
  const [demoOpen, setDemoOpen] = useState(false);
  const [fontOpen, setFontOpen] = useState(false);
  const [itemsOpen, setItemsOpen] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [requisitesOpen, setRequisitesOpen] = useState(false);
  const [hintsOpen, setHintsOpen] = useState(false);

  const view = useMemo(() => getRequestView(scenarioId), [scenarioId]);
  const invoiceUrl = invoiceHref();

  // Состояние хранится в адресе страницы: ссылку можно открыть заново или передать.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (scenarioId === DEFAULT_SCENARIO) {
      url.searchParams.delete('state');
    } else {
      url.searchParams.set('state', scenarioId);
    }
    window.history.replaceState(
      null,
      '',
      `${url.pathname}${url.search}${url.hash}`,
    );
  }, [scenarioId]);

  // Выбранный шрифт применяется к документу и сохраняется в адресе страницы.
  useEffect(() => {
    document.documentElement.dataset.font = fontId;
    const url = new URL(window.location.href);
    if (fontId === DEFAULT_FONT) {
      url.searchParams.delete('font');
    } else {
      url.searchParams.set('font', fontId);
    }
    window.history.replaceState(
      null,
      '',
      `${url.pathname}${url.search}${url.hash}`,
    );
  }, [fontId]);

  const closeDemo = useCallback(() => setDemoOpen(false), []);
  const closeFont = useCallback(() => setFontOpen(false), []);
  const openDemo = useCallback(() => {
    setFontOpen(false);
    setDemoOpen(true);
  }, []);
  const openFont = useCallback(() => {
    setDemoOpen(false);
    setFontOpen(true);
  }, []);

  const handleSelectScenario = useCallback(
    (next: ScenarioId) => {
      const changed = next !== scenarioId;
      setScenarioId(next);
      setFilter('all');
      setDemoOpen(false);
      if (changed) {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        });
      }
    },
    [scenarioId],
  );

  const openItems = useCallback(() => {
    setItemsOpen(true);
    scrollToSection('items');
  }, []);

  const openInvoice = useCallback(() => {
    setInvoiceOpen(true);
    scrollToSection('invoice');
  }, []);

  const openRequisites = useCallback(() => {
    setRequisitesOpen(true);
    scrollToSection('requisites');
  }, []);

  // Если выбранный фильтр отсутствует в новом состоянии, показываем все позиции.
  const activeFilter: ItemFilter =
    filter === 'all' || view.items.some((item) => item.status === filter)
      ? filter
      : 'all';

  return (
    <div id="top" className="relative flex min-h-screen flex-col overflow-x-clip">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:bg-forest focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
      >
        Перейти к содержанию
      </a>

      <PageBackdrop />

      <Header
        invoiceUrl={invoiceUrl}
        canDownloadInvoice={view.invoice.canDownload}
        onOpenDemo={openDemo}
        demoOpen={demoOpen}
        onOpenFont={openFont}
        fontOpen={fontOpen}
      />

      <main
        id="main"
        className="relative z-10 mx-auto w-full max-w-[1160px] flex-1 px-4 pt-5 pb-4 sm:px-6 sm:pt-8 lg:px-8"
      >
        <StatusCard
          view={view}
          requestNumber={order.number}
          payerName={order.payer.name}
          invoiceUrl={invoiceUrl}
          onOpenItems={openItems}
          onOpenRequisites={openRequisites}
        />

        <div className="mt-5 space-y-4 sm:mt-6 sm:space-y-5">
          <ItemsSection
            view={view}
            open={itemsOpen}
            onToggle={() => setItemsOpen((value) => !value)}
            filter={activeFilter}
            onFilterChange={setFilter}
            onOpenInvoice={openInvoice}
          />
          <InvoiceSection
            view={view}
            invoiceNumber={order.invoice.number}
            invoiceUrl={invoiceUrl}
            open={invoiceOpen}
            onToggle={() => setInvoiceOpen((value) => !value)}
          />
          <RequisitesCard
            payer={order.payer}
            open={requisitesOpen}
            onToggle={() => setRequisitesOpen((value) => !value)}
          />
          <HintsSection
            open={hintsOpen}
            onToggle={() => setHintsOpen((value) => !value)}
          />
        </div>
      </main>

      <Footer requestNumber={order.number} invoiceNumber={order.invoice.number} />

      <DemoDrawer
        open={demoOpen}
        current={scenarioId}
        onSelect={handleSelectScenario}
        onClose={closeDemo}
      />

      <FontDrawer
        open={fontOpen}
        current={fontId}
        onSelect={setFontId}
        onClose={closeFont}
      />
    </div>
  );
}
