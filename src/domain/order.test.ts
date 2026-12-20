import { describe, expect, it } from 'vitest';
import { computeTotals, order, toItemViews } from './order';

describe('учебные данные order.json', () => {
  it('содержат 10 позиций: 9 подобраны и 1 ожидает подбора', () => {
    expect(order.items).toHaveLength(10);
    expect(order.items.filter((item) => item.status === 'matched')).toHaveLength(9);
    expect(order.items.filter((item) => item.status === 'pending')).toHaveLength(1);
    expect(order.processedCount).toBe(9);
    expect(order.totalCount).toBe(10);
  });

  it('итог по подобранным позициям равен 131 786,00 ₽', () => {
    const totals = computeTotals(toItemViews());
    expect(totals.totalKopecks).toBe(13178600);
    expect(totals.totalKopecks).toBe(order.totalKopecks);
    expect(totals.matchedCount).toBe(9);
    expect(totals.pendingCount).toBe(1);
  });

  it('сумма каждой подобранной строки равна цене × количеству', () => {
    for (const item of order.items.filter((entry) => entry.status === 'matched')) {
      expect(item.unitPriceKopecks).not.toBeNull();
      expect(item.lineTotalKopecks).toBe(item.unitPriceKopecks! * item.quantity);
    }
  });

  it('позиция без предложения не имеет цены, суммы и срока', () => {
    const pending = order.items.find((item) => item.status === 'pending')!;
    expect(pending.supplierName).toBeNull();
    expect(pending.unitPriceKopecks).toBeNull();
    expect(pending.lineTotalKopecks).toBeNull();
    expect(pending.shippingEta).toBeNull();
  });

  it('сумма позиций, посчитанная вручную, совпадает с итогом', () => {
    const manual = order.items.reduce(
      (sum, item) => sum + (item.lineTotalKopecks ?? 0),
      0,
    );
    expect(manual).toBe(13178600);
  });

  it('computeTotals не считает позицию без цены нулевой и падает при ошибке в данных', () => {
    const items = toItemViews();
    const pendingFree = items.map((item) =>
      item.status === 'pending' ? { ...item, lineTotalKopecks: 0 } : item,
    );
    // Нулевая сумма у pending игнорируется: позиция всё равно не входит в итог.
    expect(computeTotals(pendingFree).totalKopecks).toBe(13178600);

    const broken = items.map((item) =>
      item.id === 1 ? { ...item, lineTotalKopecks: null } : item,
    );
    expect(() => computeTotals(broken)).toThrow(/позиции № 1/);
  });
});
