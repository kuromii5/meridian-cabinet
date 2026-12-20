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
    hint: 'Сверяем позиции с каталогами поставщиков и фиксируем аналоги.',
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

/**
 * Шаги основного маршрута заявки.
 * clarification — пауза на шаге подбора, cancelled — остановка после предложения.
 */
function buildSteps(scenarioId: ScenarioId): StepView[] {
  const done = (index: number): StepView => ({
    ...STEP_DEFS[index],
    state: 'done',
    caption: 'Пройдено',
    tone: 'default',
    marker: 'none',
  });
  const upcoming = (index: number): StepView => ({
    ...STEP_DEFS[index],
    state: 'upcoming',
    caption: 'Впереди',
    tone: 'default',
    marker: 'none',
  });
  const current = (
    index: number,
    patch: Partial<Pick<StepView, 'caption' | 'tone' | 'marker' | 'hint'>> = {},
  ): StepView => ({
    ...STEP_DEFS[index],
    state: 'current',
    caption: 'Сейчас',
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
          caption: 'Сейчас · ждём ваш ответ',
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
          caption: 'Выполнено',
          tone: 'success',
          marker: 'check',
        }),
      ];
    case 'cancelled':
      return [
        done(0),
        done(1),
        done(2),
        {
          ...STEP_DEFS[3],
          state: 'skipped',
          caption: 'Не потребовалось',
          hint: 'Заявка отменена до оплаты — сборка и отгрузка не начинались.',
          tone: 'default',
          marker: 'none',
        },
        {
          ...STEP_DEFS[4],
          state: 'skipped',
          caption: 'Не потребовалось',
          hint: 'Заявка закрыта без отгрузки.',
          tone: 'default',
          marker: 'none',
        },
      ];
  }
}

const INVOICE_TRAINING_NOTE =
  'Учебный счёт. Не для реальных платежей. Банковские реквизиты не указаны.';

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
        text: 'Счёт появится, когда предложение будет готово. Оплата возможна только после выставления счёта — сейчас от вас ничего не требуется.',
        canDownload: false,
        downloadNote:
          'Счёт появится вместе с предложением. Пока его нельзя скачать.',
        amountKopecks: null,
        amountNote:
          'Счёт появится, когда предложение будет готово, — тогда здесь будет сумма к оплате.',
        trainingNote: 'Все документы в прототипе учебные.',
      };
    case 'unpaid':
      return {
        state: 'issued',
        chip: 'Не оплачен',
        headline: 'Счёт выставлен, оплата ещё не поступила',
        text: 'Проверьте предложение и скачайте счёт. В рабочем кабинете здесь можно оплатить счёт онлайн или по реквизитам; в прототипе платёжный модуль не подключён.',
        canDownload: true,
        downloadNote: 'PDF, 1 страница · учебный документ',
        amountKopecks,
        amountNote:
          'Счёт сформирован на подобранные позиции. После подбора оставшейся позиции сумма и состав счёта могут измениться.',
        trainingNote: INVOICE_TRAINING_NOTE,
      };
    case 'paid':
      return {
        state: 'paid',
        chip: 'Оплачен',
        headline: 'Оплата получена',
        text: 'В учебном сценарии оплата отмечена как полученная — заявка перешла к сборке и отгрузке. Реальный платёж в прототипе не проводится.',
        canDownload: true,
        downloadNote: 'PDF, 1 страница · учебный документ',
        amountKopecks,
        amountNote: 'Счёт оплачен на сумму подобранных позиций.',
        trainingNote: 'Учебный счёт. Не для реальных платежей.',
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
        amountNote:
          'Счёт был выставлен на подобранные позиции, но аннулирован и оплате не подлежит.',
        trainingNote: 'Учебный счёт. Не для реальных платежей.',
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
  guidance: RequestView['guidance'];
  totals: Omit<TotalsView, 'totalKopecks' | 'matchedCount' | 'pendingCount' | 'removedCount' | 'totalCount' | 'hasTotal'> & {
    hasTotal?: boolean;
  };
  items?: (base: ItemView[]) => ItemView[];
}

const PENDING_ITEM_NOTE =
  'позиция № 10 «Тройник DN160/110 45°» ещё в подборе. Когда появится предложение, мы добавим её в счёт и пересчитаем сумму.';

const SCENARIO_CONTENT: Record<ScenarioId, ScenarioContent> = {
  offer_ready: {
    hero: {
      statusLabel: 'Предложение готово',
      statusSummary:
        'Мы подобрали 9 из 10 позиций и сформировали счёт. Одна позиция ещё в подборе — её стоимость пока не учтена в итоге.',
      actionRequired: true,
      actionTitle: 'Что нужно от вас',
      actionText:
        'Проверьте подобранные позиции и скачайте счёт. Чтобы запустить сборку и отгрузку, счёт нужно оплатить.',
      showDownload: true,
    },
    guidance: {
      now: 'Подобрано 9 из 10 позиций, счёт DEMO-853933 сформирован на 131 786,00 ₽. По позиции № 10 «Тройник DN160/110 45°» подбор продолжается.',
      next: 'После оплаты заявка перейдёт на этап «Сборка и отгрузка». Если по позиции № 10 появится предложение, мы сообщим и пересчитаем сумму.',
      fromYou:
        'Проверить предложение и оплатить счёт — 131 786,00 ₽. В прототипе оплата не подключена: счёт учебный.',
    },
    totals: {
      label: 'Итог по подобранным позициям',
      caption: 'Оценено 9 из 10 позиций',
      changeNote: `Итог может измениться: ${PENDING_ITEM_NOTE}`,
      tone: 'attention',
    },
  },

  received: {
    hero: {
      statusLabel: 'Заявка получена',
      statusSummary:
        'Заявка № 853933 поступила в компанию. Менеджер примет её в работу и начнёт подбирать товары у поставщиков.',
      actionRequired: false,
      actionTitle: 'От вас ничего не требуется',
      actionText:
        'Мы сообщим, когда начнём подбор и когда появится предложение. Пока можно посмотреть состав заявки.',
      showDownload: false,
    },
    guidance: {
      now: 'Заявка поступила в компанию и ждёт менеджера. Подбор товаров ещё не начат, счёт не выставлен.',
      next: 'Менеджер проверит состав заявки и начнёт подбирать аналоги у поставщиков. Подобранные позиции, цены и сроки появятся на этой странице.',
      fromYou:
        'Ничего. Мы напишем, когда появится предложение или понадобится уточнение.',
    },
    totals: {
      label: 'Итог по заявке',
      caption: 'Оценено 0 из 10 позиций',
      changeNote:
        'Пока идёт подбор, итог не сформирован. Цены и сроки появятся здесь, когда менеджер подготовит предложение.',
      tone: 'neutral',
    },
    items: (base) => base.map(makePending),
  },

  matching: {
    hero: {
      statusLabel: 'Подбираем товары',
      statusSummary:
        'Менеджер уже подобрал 4 из 10 позиций. Продолжаем искать аналоги для остальных — счёт сформируем, когда предложение будет готово.',
      actionRequired: false,
      actionTitle: 'От вас ничего не требуется',
      actionText:
        'Подбор идёт по плану. Мы сообщим, когда предложение и счёт будут готовы или если понадобится уточнение.',
      showDownload: false,
    },
    guidance: {
      now: 'Идёт подбор товаров: 4 из 10 позиций уже оценены, предварительный итог — 54 734,00 ₽. Счёт пока не выставлен.',
      next: 'Подберём оставшиеся 6 позиций, зафиксируем цены и сроки отгрузки, затем выставим счёт.',
      fromYou:
        'Ничего. Если по какой-то позиции понадобится уточнение, мы спросим.',
    },
    totals: {
      label: 'Предварительный итог',
      caption: 'Оценено 4 из 10 позиций',
      changeNote:
        'Итог ещё формируется: подобранная часть уже оценена, по остальным 6 позициям идёт подбор — сумма будет расти.',
      tone: 'attention',
    },
    items: (base) => base.map((item, index) => (index < 4 ? item : makePending(item))),
  },

  clarification: {
    hero: {
      statusLabel: 'Нужно уточнение',
      statusSummary:
        'Мы подобрали 9 из 10 позиций, но по позиции № 10 нужно ваше решение. Пока мы не получим ответ, предложение и счёт не формируем.',
      actionRequired: true,
      actionTitle: 'Что нужно от вас',
      actionText:
        'По позиции № 10 «Тройник DN160/110 45°» поставщик предлагает только угол 90°. Подойдёт ли замена или искать 45°? Ответьте менеджеру в ответ на письмо с заявкой.',
      showDownload: false,
    },
    guidance: {
      now: 'Подбор приостановлен: 9 из 10 позиций подобраны, но по позиции № 10 «Тройник DN160/110 45°» нужен ваш ответ.',
      next: 'После ответа подберём позицию № 10 с учётом вашего решения, зафиксируем предложение и выставим счёт.',
      fromYou:
        'Ответить менеджеру в ответ на письмо с заявкой: подойдёт ли тройник под углом 90° вместо 45°.',
    },
    totals: {
      label: 'Итог по подобранным позициям',
      caption: 'Оценено 9 из 10 позиций',
      changeNote:
        'Итог рассчитан по 9 подобранным позициям. По позиции № 10 «Тройник DN160/110 45°» ждём ваш ответ — после него сумма может измениться.',
      tone: 'attention',
      // Счёт ещё не выставлен, поэтому сумма показывается как предварительная.
    },
  },

  fulfilment: {
    hero: {
      statusLabel: 'Сборка и отгрузка',
      statusSummary:
        'Оплата по счёту получена — 9 подобранных позиций собирают и готовят к отгрузке. По позиции № 10 подбор ещё продолжается.',
      actionRequired: false,
      actionTitle: 'От вас ничего не требуется',
      actionText:
        'Мы сообщим, когда заказ будет отгружен, и отдельно свяжемся, если по позиции № 10 появится предложение.',
      showDownload: true,
    },
    guidance: {
      now: 'Оплата получена, заказ собирают и готовят к отгрузке. Сроки: 2–3 рабочих дня для позиций 1–7 и 5–7 рабочих дней для позиций 8–9.',
      next: 'Передадим позиции в доставку и сообщим об отгрузке. По позиции № 10 «Тройник DN160/110 45°» подбор продолжается.',
      fromYou:
        'Ничего. После отгрузки заявка перейдёт в статус «Заявка выполнена».',
    },
    totals: {
      label: 'Оплачено по счёту',
      caption: 'Оплачено 9 из 10 позиций',
      changeNote:
        'По позиции № 10 «Тройник DN160/110 45°» подбор продолжается. Если предложение появится, мы сообщим: оплата по ней не входит в текущую сумму.',
      tone: 'success',
    },
  },

  completed: {
    hero: {
      statusLabel: 'Заявка выполнена',
      statusSummary:
        'Подобранные позиции отгружены, счёт оплачен. Позиция № 10 снята с заказа по согласованию с вами и в итог не входит.',
      actionRequired: false,
      actionTitle: 'От вас ничего не требуется',
      actionText:
        'Заявка закрыта. Счёт и состав заявки остаются доступными на этой странице.',
      showDownload: true,
    },
    guidance: {
      now: 'Заявка выполнена: 9 позиций отгружены, счёт DEMO-853933 оплачен. Позиция № 10 «Тройник DN160/110 45°» снята с заказа по согласованию и в итог не входит.',
      next: 'Дальше ничего не потребуется — заявка закрыта. Для новой закупки потребуется новая заявка.',
      fromYou:
        'Ничего. Если по отгрузке нужен документ или уточнение, напишите менеджеру.',
    },
    totals: {
      label: 'Оплачено по счёту',
      caption: '9 позиций отгружено · 1 снята с заказа',
      changeNote:
        'Позиция № 10 «Тройник DN160/110 45°» снята с заказа по согласованию с покупателем и в итог не входит.',
      tone: 'success',
    },
    items: (base) =>
      base.map((item, index) => (index === base.length - 1 ? makeRemoved(item) : item)),
  },

  cancelled: {
    hero: {
      statusLabel: 'Заявка отменена',
      statusSummary:
        'Заявка отменена до оплаты. Счёт DEMO-853933 аннулирован, платить по нему не нужно.',
      actionRequired: false,
      actionTitle: 'От вас ничего не требуется',
      actionText:
        'Заявка закрыта. Подобранные позиции и счёт остаются на странице для истории.',
      showDownload: false,
    },
    guidance: {
      now: 'Заявка отменена до оплаты. Счёт DEMO-853933 аннулирован, отгрузки не будет.',
      next: 'Заявка закрыта. Для новой закупки потребуется оформить новую заявку.',
      fromYou: 'Ничего. Оплачивать счёт не нужно.',
    },
    totals: {
      label: 'Итог по подобранным позициям',
      caption: 'Оценено 9 из 10 позиций',
      changeNote:
        'Заявка отменена — оплата не требуется. Сумма указана только для справки по подобранным позициям.',
      tone: 'neutral',
    },
  },
};

const BASE_ITEMS = toItemViews(order);

/** Полная модель экрана для выбранного состояния заявки. */
export function getRequestView(scenarioId: ScenarioId): RequestView {
  const meta = scenarioMeta(scenarioId);
  const content = SCENARIO_CONTENT[scenarioId];
  const items = content.items ? content.items(BASE_ITEMS.map((item) => ({ ...item }))) : BASE_ITEMS.map((item) => ({ ...item }));
  const computed = computeTotals(items);
  const hasTotal = content.totals.hasTotal ?? computed.matchedCount > 0;

  const invoiceAmount =
    meta.payment === 'not_issued' ? null : computed.totalKopecks;

  return {
    scenarioId,
    processing: meta.processing,
    payment: meta.payment,
    hero: content.hero,
    steps: buildSteps(scenarioId),
    guidance: content.guidance,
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
export function parseScenarioParam(value: string | null | undefined): ScenarioId {
  return isScenarioId(value) ? value : 'offer_ready';
}

export { SCENARIOS };
