import { computeTotals, order, toItemViews } from './order';
import { isScenarioId, SCENARIOS, scenarioMeta } from './statuses';
import type {
  HeroView,
  InvoiceView,
  ItemView,
  PaymentStatus,
  RequestView,
  ScenarioId,
  StepKey,
  StepView,
  TotalsView,
} from './types';

const STEP_DEFS: Array<{ key: StepKey; label: string; hint: string }> = [
  {
    key: 'received',
    label: 'Заявка получена',
    hint: 'Заявка поступила в компанию и ждёт менеджера.',
  },
  {
    key: 'matching',
    label: 'Подбираем товары',
    hint: 'Сверяем позиции с каталогами поставщиков и подбираем аналоги.',
  },
  {
    key: 'offer',
    label: 'Предложение готово',
    hint: 'Цены зафиксированы, счёт сформирован — можно оплачивать.',
  },
  {
    key: 'fulfilment',
    label: 'Сборка и отгрузка',
    hint: 'Оплата получена: собираем и передаём заказ в доставку.',
  },
  {
    key: 'completed',
    label: 'Заявка выполнена',
    hint: 'Подобранные позиции отгружены, заявка закрыта.',
  },
];

const CANCELLED_STEP: StepView = {
  key: 'cancelled',
  label: 'Заявка отменена',
  hint: 'Заявка закрыта до оплаты — сборка и отгрузка не начинались.',
  state: 'stopped',
  tone: 'danger',
  marker: 'cross',
};

/**
 * Шаги заявки.
 * clarification — пауза на шаге подбора, cancelled — отдельная короткая ветка,
 * которая заканчивается остановкой, а не мнимым «выполнением».
 */
function buildSteps(scenarioId: ScenarioId): StepView[] {
  const done = (index: number): StepView => ({
    ...STEP_DEFS[index],
    state: 'done',
    tone: 'default',
    marker: 'none',
  });
  const upcoming = (index: number): StepView => ({
    ...STEP_DEFS[index],
    state: 'upcoming',
    tone: 'default',
    marker: 'none',
  });
  const current = (
    index: number,
    patch: Partial<Pick<StepView, 'tone' | 'marker' | 'hint'>> = {},
  ): StepView => ({
    ...STEP_DEFS[index],
    state: 'current',
    tone: 'default',
    marker: 'dot',
    ...patch,
  });

  switch (scenarioId) {
    case 'received':
      return [current(0), upcoming(1), upcoming(2), upcoming(3), upcoming(4)];
    case 'matching':
      return [done(0), current(1), upcoming(2), upcoming(3), upcoming(4)];
    case 'clarification':
      return [
        done(0),
        current(1, {
          tone: 'attention',
          marker: 'pause',
          hint: 'Подбор приостановлен: по позиции № 10 нужно решение покупателя.',
        }),
        upcoming(2),
        upcoming(3),
        upcoming(4),
      ];
    case 'offer_ready':
      return [
        done(0),
        done(1),
        current(2, {
          hint: '9 из 10 позиций подобраны, счёт сформирован. Одна позиция ещё в подборе.',
        }),
        upcoming(3),
        upcoming(4),
      ];
    case 'fulfilment':
      return [done(0), done(1), done(2), current(3), upcoming(4)];
    case 'completed':
      return [
        done(0),
        done(1),
        done(2),
        done(3),
        current(4, {
          tone: 'success',
          marker: 'check',
        }),
      ];
    case 'cancelled':
      return [done(0), done(1), done(2), { ...CANCELLED_STEP }];
  }
}

/** Содержимое блока счёта и оплаты для каждого статуса оплаты. */
function buildInvoice(
  payment: PaymentStatus,
  amountKopecks: number | null,
): InvoiceView {
  switch (payment) {
    case 'not_issued':
      return {
        state: 'not_issued',
        chip: 'Счёт не выставлен',
        headline: 'Счёт ещё не выставлен',
        text: 'Счёт появится, когда предложение будет готово. Сейчас оплата не требуется.',
        canDownload: false,
        downloadNote:
          'Счёт появится вместе с предложением — тогда его можно будет скачать.',
        amountKopecks: null,
        amountNote: 'Сумма появится после формирования счёта.',
      };
    case 'unpaid':
      return {
        state: 'issued',
        chip: 'Не оплачен',
        headline: 'Счёт выставлен и ждёт оплаты',
        text: 'Оплатите счёт — после поступления оплаты заявка перейдёт к сборке и отгрузке.',
        canDownload: true,
        downloadNote: 'PDF, 1 страница',
        amountKopecks,
        amountNote:
          'Счёт сформирован на подобранные позиции. После подбора позиции № 10 сумма и состав счёта обновятся.',
      };
    case 'paid':
      return {
        state: 'paid',
        chip: 'Оплачен',
        headline: 'Оплата получена',
        text: 'Заявка перешла к сборке и отгрузке.',
        canDownload: true,
        downloadNote: 'PDF, 1 страница',
        amountKopecks,
        amountNote: 'Счёт оплачен на сумму подобранных позиций.',
      };
    case 'void':
      return {
        state: 'void',
        chip: 'Счёт аннулирован',
        headline: 'Счёт аннулирован',
        text: 'Заявка отменена до оплаты — платить по счёту не нужно. Документ остаётся доступным для истории.',
        canDownload: true,
        downloadNote: 'PDF, 1 страница · копия для истории',
        amountKopecks,
        amountNote: 'Счёт аннулирован и оплате не подлежит.',
      };
  }
}

function makePending(item: ItemView): ItemView {
  return {
    ...item,
    supplierName: null,
    supplierSku: null,
    unitPriceKopecks: null,
    lineTotalKopecks: null,
    shippingEta: null,
    status: 'pending',
  };
}

function makeRemoved(item: ItemView): ItemView {
  return { ...makePending(item), status: 'removed' };
}

interface ScenarioContent {
  hero: HeroView;
  hint: string;
  totals: Omit<
    TotalsView,
    | 'totalKopecks'
    | 'matchedCount'
    | 'pendingCount'
    | 'removedCount'
    | 'totalCount'
    | 'hasTotal'
  > & {
    hasTotal?: boolean;
  };
  items?: (base: ItemView[]) => ItemView[];
}

const SCENARIO_CONTENT: Record<ScenarioId, ScenarioContent> = {
  offer_ready: {
    hero: {
      statusLabel: 'Предложение готово',
      statusSummary:
        '9 из 10 позиций подобраны, счёт сформирован. Одна позиция ещё в подборе.',
      actionRequired: true,
      actionTitle: 'Нужно ваше действие',
      actionText:
        'Проверьте позиции и оплатите счёт — после оплаты начнём сборку и отгрузку.',
      showDownload: true,
    },
    hint: 'Подбираем позицию № 10 — остальные 9 уже в предложении.',
    totals: {
      label: 'Итог по подобранным позициям',
      caption: 'Оценено 9 из 10 позиций',
      changeNote: 'Итог может измениться: позиция № 10 ещё в подборе.',
      tone: 'attention',
    },
  },

  received: {
    hero: {
      statusLabel: 'Заявка получена',
      statusSummary:
        'Заявка № 853933 поступила в компанию. Скоро менеджер начнёт подбирать товары у поставщиков.',
      actionRequired: false,
      actionTitle: 'От вас ничего не требуется',
      actionText:
        'Мы сообщим, когда появится предложение или понадобится уточнение.',
      showDownload: false,
    },
    hint: 'Заявка получена — менеджер скоро начнёт подбор.',
    totals: {
      label: 'Итог по заявке',
      caption: 'Оценено 0 из 10 позиций',
      changeNote: 'Итог появится, когда менеджер подберёт первые позиции.',
      tone: 'neutral',
    },
    items: (base) => base.map(makePending),
  },

  matching: {
    hero: {
      statusLabel: 'Подбираем товары',
      statusSummary:
        '4 из 10 позиций уже подобраны. Продолжаем искать аналоги для остальных.',
      actionRequired: false,
      actionTitle: 'От вас ничего не требуется',
      actionText:
        'Сообщим, когда предложение и счёт будут готовы или если понадобится уточнение.',
      showDownload: false,
    },
    hint: 'Подбираем позиции и сверяем их с каталогами поставщиков.',
    totals: {
      label: 'Предварительный итог',
      caption: 'Оценено 4 из 10 позиций',
      changeNote:
        'Итог ещё формируется: 4 позиции оценены, по 6 идёт подбор.',
      tone: 'attention',
    },
    items: (base) =>
      base.map((item, index) => (index < 4 ? item : makePending(item))),
  },

  clarification: {
    hero: {
      statusLabel: 'Нужно уточнение',
      statusSummary:
        '9 из 10 позиций подобраны. По позиции № 10 нужно ваше решение — без него не сможем подготовить предложение.',
      actionRequired: true,
      actionTitle: 'Нужно ваше действие',
      actionText:
        'По позиции № 10 «Тройник DN160/110 45°» поставщик может предложить только угол 90°. Подойдёт ли такая замена? Ответьте менеджеру в ответ на письмо с заявкой.',
      showDownload: false,
    },
    hint: 'Подбор приостановлен: ждём ваше решение по позиции № 10.',
    totals: {
      label: 'Итог по подобранным позициям',
      caption: 'Оценено 9 из 10 позиций',
      changeNote: 'Итог предварительный: позиция № 10 ещё не согласована.',
      tone: 'attention',
    },
  },

  fulfilment: {
    hero: {
      statusLabel: 'Сборка и отгрузка',
      statusSummary:
        'Оплата получена — 9 позиций собирают и готовят к отгрузке. По позиции № 10 подбор продолжается.',
      actionRequired: false,
      actionTitle: 'От вас ничего не требуется',
      actionText:
        'Сообщим, когда заказ отгрузим, и отдельно свяжемся, если по позиции № 10 появится предложение.',
      showDownload: true,
    },
    hint: 'Собираем и готовим к отгрузке подобранные позиции.',
    totals: {
      label: 'Оплачено по счёту',
      caption: 'Оплачено 9 из 10 позиций',
      changeNote:
        'По позиции № 10 подбор продолжается — она не входит в текущую сумму.',
      tone: 'success',
    },
  },

  completed: {
    hero: {
      statusLabel: 'Заявка выполнена',
      statusSummary:
        'Все позиции отгружены, счёт оплачен. Позиция № 10 снята с заказа по согласованию с вами.',
      actionRequired: false,
      actionTitle: 'От вас ничего не требуется',
      actionText:
        'Заявка закрыта. Счёт и состав заявки остаются доступными на этой странице.',
      showDownload: true,
    },
    hint: 'Заявка выполнена: позиции отгружены, счёт оплачен.',
    totals: {
      label: 'Оплачено по счёту',
      caption: '9 позиций отгружено · 1 снята с заказа',
      changeNote: 'Позиция № 10 снята с заказа и в итог не входит.',
      tone: 'success',
    },
    items: (base) =>
      base.map((item, index) =>
        index === base.length - 1 ? makeRemoved(item) : item,
      ),
  },

  cancelled: {
    hero: {
      statusLabel: 'Заявка отменена',
      statusSummary:
        'Заявка отменена до оплаты. Счёт DEMO-853933 аннулирован, платить по нему не нужно.',
      actionRequired: false,
      actionTitle: 'Ничего делать не нужно',
      actionText:
        'Заявка закрыта, отгрузки не будет. Счёт аннулирован — платить по нему не нужно. Позиции и счёт остаются на странице для истории.',
      showDownload: false,
    },
    hint: 'Заявка отменена — сборка и отгрузка не начинались.',
    totals: {
      label: 'Итог по подобранным позициям',
      caption: 'Оценено 9 из 10 позиций',
      changeNote:
        'Заявка отменена — оплата не требуется. Сумма указана для справки.',
      tone: 'neutral',
    },
  },
};

const BASE_ITEMS = toItemViews(order);

/** Полная модель экрана для выбранного состояния заявки. */
export function getRequestView(scenarioId: ScenarioId): RequestView {
  const meta = scenarioMeta(scenarioId);
  const content = SCENARIO_CONTENT[scenarioId];
  const items = content.items
    ? content.items(BASE_ITEMS.map((item) => ({ ...item })))
    : BASE_ITEMS.map((item) => ({ ...item }));
  const computed = computeTotals(items);
  const hasTotal = content.totals.hasTotal ?? computed.matchedCount > 0;

  const invoiceAmount =
    meta.payment === 'not_issued' ? null : computed.totalKopecks;

  return {
    scenarioId,
    processing: meta.processing,
    payment: meta.payment,
    tone: meta.tone,
    hero: content.hero,
    steps: buildSteps(scenarioId),
    hint: content.hint,
    totals: {
      hasTotal,
      totalKopecks: hasTotal ? computed.totalKopecks : 0,
      matchedCount: computed.matchedCount,
      pendingCount: computed.pendingCount,
      removedCount: items.filter((item) => item.status === 'removed').length,
      totalCount: computed.totalCount,
      label: content.totals.label,
      caption: content.totals.caption,
      changeNote: content.totals.changeNote,
      tone: content.totals.tone,
    },
    items,
    invoice: buildInvoice(meta.payment, invoiceAmount),
  };
}

/** Читает состояние из query-параметра ?state=… с запасным значением. */
export function parseScenarioParam(
  value: string | null | undefined,
): ScenarioId {
  return isScenarioId(value) ? value : 'offer_ready';
}

export { SCENARIOS };
