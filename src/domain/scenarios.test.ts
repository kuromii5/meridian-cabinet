import { describe, expect, it } from 'vitest';
import {
  getRequestView,
  parseScenarioParam,
  SCENARIOS,
} from './scenarios';
import { computeTotals } from './order';
import { PROCESSING_LABELS, PAYMENT_LABELS } from './statuses';

describe('сценарии состояний заявки', () => {
  it('содержат базовое состояние и несколько соседних этапов', () => {
    const ids = SCENARIOS.map((scenario) => scenario.id);
    expect(ids).toEqual([
      'offer_ready',
      'received',
      'matching',
      'clarification',
      'fulfilment',
      'completed',
      'cancelled',
    ]);
    expect(new Set(ids).size).toBe(SCENARIOS.length);
  });

  it('базовое состояние полностью соответствует исходным данным order.json', () => {
    const view = getRequestView('offer_ready');

    expect(view.processing).toBe('offer_ready');
    expect(view.payment).toBe('unpaid');
    expect(view.hero.statusLabel).toBe('Предложение готово');
    expect(view.hero.actionRequired).toBe(true);
    expect(view.totals.hasTotal).toBe(true);
    expect(view.totals.totalKopecks).toBe(13178600);
    expect(view.totals.matchedCount).toBe(9);
    expect(view.totals.pendingCount).toBe(1);
    expect(view.totals.removedCount).toBe(0);
    expect(view.totals.changeNote).toMatch(/Итог может измениться/);
    expect(view.invoice.state).toBe('issued');
    expect(view.invoice.canDownload).toBe(true);
    expect(view.invoice.amountKopecks).toBe(13178600);
    expect(view.items).toHaveLength(10);
  });

  it('в базовом состоянии ровно одна позиция ожидает подбора и не имеет цены', () => {
    const view = getRequestView('offer_ready');
    const pending = view.items.filter((item) => item.status === 'pending');

    expect(pending).toHaveLength(1);
    expect(pending[0].id).toBe(10);
    expect(pending[0].clientName).toBe('Тройник DN160/110 45°');
    expect(pending[0].supplierName).toBeNull();
    expect(pending[0].unitPriceKopecks).toBeNull();
    expect(pending[0].lineTotalKopecks).toBeNull();
    expect(pending[0].quantity).toBe(4);
    expect(pending[0].unit).toBe('шт.');
  });

  it('в каждом состоянии итог равен сумме оценённых позиций', () => {
    for (const scenario of SCENARIOS) {
      const view = getRequestView(scenario.id);
      const computed = computeTotals(view.items);
      expect(view.items).toHaveLength(10);
      expect(view.totals.totalKopecks).toBe(
        view.totals.hasTotal ? computed.totalKopecks : 0,
      );
      expect(view.totals.matchedCount).toBe(computed.matchedCount);
      expect(view.totals.pendingCount).toBe(computed.pendingCount);
      for (const item of view.items) {
        if (item.status === 'matched') {
          expect(item.lineTotalKopecks).toBe(
            item.unitPriceKopecks! * item.quantity,
          );
        } else {
          expect(item.supplierName).toBeNull();
          expect(item.unitPriceKopecks).toBeNull();
          expect(item.lineTotalKopecks).toBeNull();
          expect(item.shippingEta).toBeNull();
        }
      }
    }
  });

  it('в каждом состоянии ровно один текущий шаг, кроме отменённой заявки', () => {
    for (const scenario of SCENARIOS) {
      const view = getRequestView(scenario.id);
      const current = view.steps.filter((step) => step.state === 'current');
      if (scenario.id === 'cancelled') {
        // У отменённой заявки собственный короткий маршрут: 3 пройденных шага и остановка.
        expect(view.steps).toHaveLength(4);
        expect(current).toHaveLength(0);
        expect(view.steps.map((step) => step.state)).toEqual([
          'done',
          'done',
          'done',
          'stopped',
        ]);
        expect(view.steps[3]).toMatchObject({
          key: 'cancelled',
          label: 'Заявка отменена',
          tone: 'danger',
          marker: 'cross',
        });
      } else {
        expect(view.steps).toHaveLength(5);
        expect(current).toHaveLength(1);
      }
    }
  });

  it('отменённая и выполненная заявки визуально и структурно различаются', () => {
    const cancelled = getRequestView('cancelled');
    const completed = getRequestView('completed');

    expect(cancelled.tone).toBe('cancelled');
    expect(completed.tone).toBe('success');
    expect(cancelled.tone).not.toBe(completed.tone);

    expect(cancelled.steps).toHaveLength(4);
    expect(completed.steps).toHaveLength(5);
    expect(completed.steps.every((step) => step.state === 'done' || step.state === 'current')).toBe(true);
    expect(completed.steps[4]).toMatchObject({ state: 'current', tone: 'success', marker: 'check' });
    expect(cancelled.steps[3]).toMatchObject({ state: 'stopped', tone: 'danger', marker: 'cross' });

    expect(cancelled.hero.actionTitle).not.toBe(completed.hero.actionTitle);
    expect(completed.hero.actionTitle).toBe('От вас ничего не требуется');
    expect(cancelled.hero.actionTitle).toBe('Ничего делать не нужно');
  });

  it('в текстах интерфейса нет пометок об учебных данных и демо-режиме', () => {
    const trainingWords = /учебн|демо|прототип|вымышл|не для реальных|трениров/i;
    for (const scenario of SCENARIOS) {
      const view = getRequestView(scenario.id);
      const copy = JSON.stringify({
        hero: view.hero,
        hint: view.hint,
        totals: view.totals,
        invoice: view.invoice,
        steps: view.steps,
        meta: scenario,
      });
      expect(copy).not.toMatch(trainingWords);
    }
  });

  it('подсказка — короткая фраза о текущем процессе, без слов-подписей этапов', () => {
    for (const scenario of SCENARIOS) {
      const view = getRequestView(scenario.id);
      expect(view.hint.length).toBeGreaterThan(15);
      expect(view.hint.length).toBeLessThan(90);
      expect(view.hint).not.toMatch(/пройдено|впереди|выполнено|сейчас/i);
      for (const step of view.steps) {
        expect(step).not.toHaveProperty('caption');
        expect(step.hint).not.toMatch(/пройдено|впереди|выполнено/i);
      }
    }
  });

  it('ранние этапы: заявка получена — 0 оценённых позиций, счёт не выставлен', () => {
    const view = getRequestView('received');
    expect(view.hero.statusLabel).toBe('Заявка получена');
    expect(view.hero.actionRequired).toBe(false);
    expect(view.totals.hasTotal).toBe(false);
    expect(view.totals.matchedCount).toBe(0);
    expect(view.totals.pendingCount).toBe(10);
    expect(view.invoice.state).toBe('not_issued');
    expect(view.invoice.canDownload).toBe(false);
    expect(view.invoice.amountKopecks).toBeNull();
    expect(view.steps[0].state).toBe('current');
  });

  it('подбор: 4 из 10 позиций оценены, предварительный итог 54 734,00 ₽', () => {
    const view = getRequestView('matching');
    expect(view.hero.statusLabel).toBe('Подбираем товары');
    expect(view.totals.matchedCount).toBe(4);
    expect(view.totals.pendingCount).toBe(6);
    expect(view.totals.totalKopecks).toBe(5473400);
    expect(view.invoice.canDownload).toBe(false);
    expect(view.steps[1].state).toBe('current');
  });

  it('уточнение: нужно действие покупателя, счёт не выставлен, шаг подбора на паузе', () => {
    const view = getRequestView('clarification');
    expect(view.processing).toBe('clarification');
    expect(view.hero.actionRequired).toBe(true);
    expect(view.hero.statusLabel).toBe('Нужно уточнение');
    expect(view.hint).toMatch(/ждём ваше решение/);
    expect(view.invoice.state).toBe('not_issued');
    expect(view.invoice.canDownload).toBe(false);
    expect(view.steps[1]).toMatchObject({ state: 'current', marker: 'pause', tone: 'attention' });
  });

  it('сборка и отгрузка: оплата получена, счёт оплачен', () => {
    const view = getRequestView('fulfilment');
    expect(view.hero.statusLabel).toBe('Сборка и отгрузка');
    expect(view.hero.actionRequired).toBe(false);
    expect(view.invoice.state).toBe('paid');
    expect(view.invoice.canDownload).toBe(true);
    expect(view.payment).toBe('paid');
    expect(view.steps[3].state).toBe('current');
  });

  it('выполнена: 9 позиций в итоге, 10-я снята с заказа и не считается нулевой', () => {
    const view = getRequestView('completed');
    expect(view.totals.totalKopecks).toBe(13178600);
    expect(view.totals.matchedCount).toBe(9);
    expect(view.totals.pendingCount).toBe(0);
    expect(view.totals.removedCount).toBe(1);
    expect(view.items[9].status).toBe('removed');
    expect(view.items[9].unitPriceKopecks).toBeNull();
    expect(view.steps[4]).toMatchObject({ state: 'current', tone: 'success', marker: 'check' });
    expect(view.invoice.state).toBe('paid');
  });

  it('отменена: счёт аннулирован, оплата не требуется, отгрузка не показана текущей', () => {
    const view = getRequestView('cancelled');
    expect(view.payment).toBe('void');
    expect(view.invoice.state).toBe('void');
    expect(view.invoice.chip).toBe('Счёт аннулирован');
    expect(view.hero.actionRequired).toBe(false);
    expect(view.hero.actionTitle).toBe('Ничего делать не нужно');
    expect(view.steps[3].state).toBe('stopped');
    expect(view.steps.some((step) => step.key === 'fulfilment')).toBe(false);
    // PDF остаётся доступен как копия для истории.
    expect(view.invoice.canDownload).toBe(true);
    expect(view.hero.showDownload).toBe(false);
  });

  it('во всех состояниях есть подписи для статусов обработки и оплаты', () => {
    for (const scenario of SCENARIOS) {
      expect(PROCESSING_LABELS[scenario.processing]).toBeTruthy();
      expect(PAYMENT_LABELS[scenario.payment]).toBeTruthy();
      expect(scenario.title).toBe(PROCESSING_LABELS[scenario.processing]);
    }
  });

  it('неизвестный query-параметр безопасно заменяется базовым состоянием', () => {
    expect(parseScenarioParam('clarification')).toBe('clarification');
    expect(parseScenarioParam('unknown')).toBe('offer_ready');
    expect(parseScenarioParam(null)).toBe('offer_ready');
    expect(parseScenarioParam('')).toBe('offer_ready');
  });
});
