import rawOrder from '../data/order.json';
import type { ItemView, RawOrder } from './types';

/** Учебные данные из order.json. Файл не изменяется приложением. */
export const order = rawOrder as RawOrder;

export interface Totals {
  totalKopecks: number;
  matchedCount: number;
  pendingCount: number;
  totalCount: number;
}

/**
 * Считает итог только по оценённым позициям.
 * Позиция без предложения (pending) никогда не считается нулевой стоимостью:
 * она просто не входит в сумму, пока цена не определена.
 */
export function computeTotals(items: ItemView[]): Totals {
  let totalKopecks = 0;
  let matchedCount = 0;
  let pendingCount = 0;

  for (const item of items) {
    if (item.status === 'matched') {
      if (item.lineTotalKopecks === null) {
        throw new Error(`У подобранной позиции № ${item.id} не указана сумма`);
      }
      totalKopecks += item.lineTotalKopecks;
      matchedCount += 1;
    } else if (item.status === 'pending') {
      pendingCount += 1;
    }
  }

  return { totalKopecks, matchedCount, pendingCount, totalCount: items.length };
}

export function toItemViews(orderData: RawOrder = order): ItemView[] {
  return orderData.items.map((item) => ({ ...item }));
}
