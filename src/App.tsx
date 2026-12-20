import { useCallback, useEffect, useMemo, useState } from 'react';
import { DemoDrawer } from './components/DemoDrawer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { InvoiceSection } from './components/InvoiceSection';
import { ItemsSection, type ItemFilter } from './components/ItemsSection';
import { StatusSection } from './components/StatusSection';
import { invoiceHref } from './domain/links';
import { order } from './domain/order';
import { getRequestView, parseScenarioParam } from './domain/scenarios';
import { DEFAULT_SCENARIO } from './domain/statuses';
import type { ScenarioId } from './domain/types';

function readInitialScenario(): ScenarioId {
  return parseScenarioParam(new URLSearchParams(window.location.search).get('state'));
}

export default function App() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>(readInitialScenario);
  const [filter, setFilter] = useState<ItemFilter>('all');
  const [demoOpen, setDemoOpen] = useState(false);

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

  const closeDemo = useCallback(() => setDemoOpen(false), []);

  const handleSelectScenario = useCallback(
    (next: ScenarioId) => {
      const changed = next !== scenarioId;
      setScenarioId(next);
      setFilter('all');
      setDemoOpen(false);
      if (changed) {
        const reduceMotion = window.matchMedia(
          '(prefers-reduced-motion: reduce)',
        ).matches;
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    },
    [scenarioId],
  );

  // Если выбранный фильтр отсутствует в новом состоянии, показываем все позиции.
  const activeFilter: ItemFilter =
    filter === 'all' || view.items.some((item) => item.status === filter)
      ? filter
      : 'all';

  return (
    <div id="top" className="relative flex min-h-screen flex-col overflow-x-clip">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-forest focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Перейти к содержанию
      </a>

      <Header
        invoiceUrl={invoiceUrl}
        canDownloadInvoice={view.invoice.canDownload}
        onOpenDemo={() => setDemoOpen(true)}
        demoOpen={demoOpen}
      />

      <main
        id="main"
        className="mx-auto w-full max-w-[1180px] flex-1 px-4 pt-6 pb-4 sm:px-6 sm:pt-9 lg:px-8"
      >
        <Hero
          key={scenarioId}
          view={view}
          requestNumber={order.number}
          payerName={order.payer.name}
          invoiceUrl={invoiceUrl}
        />
        <StatusSection view={view} />
        <ItemsSection
          view={view}
          filter={activeFilter}
          onFilterChange={setFilter}
        />
        <InvoiceSection
          view={view}
          invoiceNumber={order.invoice.number}
          invoiceUrl={invoiceUrl}
          payer={order.payer}
        />
      </main>

      <Footer requestNumber={order.number} invoiceNumber={order.invoice.number} />

      <DemoDrawer
        open={demoOpen}
        current={scenarioId}
        onSelect={handleSelectScenario}
        onClose={closeDemo}
      />
    </div>
  );
}
