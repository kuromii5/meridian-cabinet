import type {
  PaymentStatus,
  ProcessingStatus,
  ScenarioId,
  ScenarioMeta,
} from './types';

/** Названия статусов обработки глазами покупателя. */
export const PROCESSING_LABELS: Record<ProcessingStatus, string> = {
  received: 'Заявка получена',
  matching: 'Подбираем товары',
  clarification: 'Нужно уточнение',
  offer_ready: 'Предложение готово',
  fulfilment: 'Сборка и отгрузка',
  completed: 'Заявка выполнена',
  cancelled: 'Заявка отменена',
};

/** Названия статусов оплаты — отдельная шкала, не совпадающая с обработкой. */
export const PAYMENT_LABELS: Record<PaymentStatus, string> = {
  not_issued: 'Счёт не выставлен',
  unpaid: 'Не оплачен',
  paid: 'Оплачен',
  void: 'Счёт аннулирован',
};

export const SCENARIOS: ScenarioMeta[] = [
  {
    id: 'offer_ready',
    title: 'Предложение готово',
    description:
      'Базовое состояние по учебным данным: 9 из 10 позиций подобраны, счёт выставлен и не оплачен.',
    processing: 'offer_ready',
    payment: 'unpaid',
  },
  {
    id: 'received',
    title: 'Заявка получена',
    description:
      'Заявка только поступила: все 10 позиций ожидают подбора, счёт ещё не выставлен.',
    processing: 'received',
    payment: 'not_issued',
  },
  {
    id: 'matching',
    title: 'Подбираем товары',
    description:
      'Промежуточный этап: 4 из 10 позиций уже подобраны, остальные в работе. Счёт ещё не выставлен.',
    processing: 'matching',
    payment: 'not_issued',
  },
  {
    id: 'clarification',
    title: 'Нужно уточнение',
    description:
      'Подбор приостановлен: по позиции № 10 нужен ответ покупателя. Счёт пока не выставлен.',
    processing: 'clarification',
    payment: 'not_issued',
  },
  {
    id: 'fulfilment',
    title: 'Сборка и отгрузка',
    description:
      'Счёт оплачен, 9 подобранных позиций собирают и отгружают. По 10-й позиции подбор продолжается.',
    processing: 'fulfilment',
    payment: 'paid',
  },
  {
    id: 'completed',
    title: 'Заявка выполнена',
    description:
      'Подобранные позиции отгружены, счёт оплачен. Позиция № 10 снята с заказа по согласованию.',
    processing: 'completed',
    payment: 'paid',
  },
  {
    id: 'cancelled',
    title: 'Заявка отменена',
    description:
      'Заявка отменена до оплаты, счёт аннулирован. Позиции остаются на странице для истории.',
    processing: 'cancelled',
    payment: 'void',
  },
];

export const DEFAULT_SCENARIO: ScenarioId = 'offer_ready';

export function isScenarioId(value: string | null | undefined): value is ScenarioId {
  return SCENARIOS.some((scenario) => scenario.id === value);
}

export function scenarioMeta(id: ScenarioId): ScenarioMeta {
  const meta = SCENARIOS.find((scenario) => scenario.id === id);
  if (!meta) throw new Error(`Неизвестное состояние: ${id}`);
  return meta;
}
