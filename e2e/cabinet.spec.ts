import { expect, test, type Locator, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

/**
 * Текст элемента с заменой неразрывных пробелов на обычные.
 * innerText учитывает CSS text-transform: uppercase, поэтому для чипов
 * используем lowerText — регистр в вёрстке декоративный.
 */
async function normalizedText(locator: Locator): Promise<string> {
  const raw = await locator.innerText();
  return raw.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}

async function lowerText(locator: Locator): Promise<string> {
  return (await normalizedText(locator)).toLowerCase();
}

async function openScenario(page: Page, scenarioId: string): Promise<void> {
  await page.getByTestId('demo-trigger').click();
  await expect(page.getByTestId('demo-drawer')).toBeVisible();
  await page.getByTestId(`scenario-${scenarioId}`).click();
  await expect(page.getByTestId('demo-drawer')).toHaveCount(0);
}

const ITEM_ARTICLES = 'article[data-testid^="item-"]';

test.describe('Заявка № 853933: базовое состояние', () => {
  test('первый экран показывает номер, статус, действие и итог', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByTestId('request-number')).toContainText('Заявка № 853933');
    await expect(page.getByTestId('status-title')).toContainText('Предложение готово');
    await expect(page.getByTestId('status-title')).toContainText('Заявка № 853933');
    await expect(page.getByTestId('status-summary')).toContainText('9 из 10 позиций');

    const actionPanel = await normalizedText(page.getByTestId('action-panel'));
    expect(actionPanel.toLowerCase()).toContain('что нужно от вас');
    expect(actionPanel).toContain('Проверьте подобранные позиции и скачайте счёт');

    expect(await normalizedText(page.getByTestId('total-amount'))).toBe('131 786,00 ₽');
    expect(await normalizedText(page.getByTestId('total-card'))).toContain('Оценено 9 из 10 позиций');
    expect(await normalizedText(page.getByTestId('total-note'))).toContain('Итог может измениться');
    expect(await normalizedText(page.getByTestId('total-card'))).toContain('цена не определена');
    expect(await lowerText(page.getByTestId('payment-chip'))).toContain('не оплачен');
    await expect(page.getByTestId('action-required-chip')).toHaveText(/Нужно действие/);
  });

  test('реквизиты покупателя и учебный дисклеймер видны на странице', async ({ page }) => {
    await page.goto('/');
    const requisites = await normalizedText(page.locator('#requisites'));
    expect(requisites).toContain('ООО Учебный покупатель');
    expect(requisites).toContain('0000000000');
    expect(requisites).toContain('000000000');
    expect(requisites).toContain('Учебный адрес, дом 0');
    expect(requisites).toContain('buyer@example.com');
    expect(requisites).toContain('Не для реальных платежей');

    expect(await normalizedText(page.locator('footer'))).toContain('Учебный прототип');
  });

  test('10 позиций: 9 подобраны, 1 ожидает подбора без цены и не выглядит бесплатной', async ({ page }) => {
    await page.goto('/');

    const articles = page.locator(ITEM_ARTICLES);
    await expect(articles).toHaveCount(10);
    await expect(page.locator('article[data-status="matched"]')).toHaveCount(9);
    await expect(page.locator('article[data-status="pending"]')).toHaveCount(1);

    const first = page.getByTestId('item-1');
    const firstText = await normalizedText(first);
    expect(firstText).toContain('Труба НПВХ для наружной канализации SN4 Ду110, 3 м');
    expect(firstText).toContain('Труба ПВХ Sinikon DN110×3,2 SN4, 3000 мм');
    expect(firstText).toContain('DEMO-001');
    expect(firstText).toContain('8 шт.');
    expect(firstText).toContain('2 038,00 ₽ × 8 шт.');
    expect(firstText).toContain('16 304,00 ₽');
    expect(firstText).toContain('2–3 рабочих дня после оплаты');

    const eighth = await normalizedText(page.getByTestId('item-8'));
    expect(eighth).toContain('5–7 рабочих дней после оплаты');
    expect(eighth).toContain('48 700,00 ₽');

    const ninth = await normalizedText(page.getByTestId('item-9'));
    expect(ninth).toContain('17 242,00 ₽');

    const pending = page.getByTestId('item-10');
    const pendingText = await normalizedText(pending);
    const pendingLower = pendingText.toLowerCase();
    expect(pendingText).toContain('Тройник DN160/110 45°');
    expect(pendingText).toContain('4 шт.');
    expect(pendingLower).toContain('ожидает подбора');
    expect(pendingLower).toContain('предложения поставщика пока нет');
    expect(pendingLower).toContain('позиция не включена в итог');
    expect(pendingText).not.toMatch(/0,00\s*₽/);
    expect(pendingLower).not.toContain('бесплатн');
    expect(pendingText).not.toContain('16 304,00');
    await expect(pending.locator('article')).toHaveCount(0);
  });

  test('фильтр позиций показывает нужные группы', async ({ page }) => {
    await page.goto('/');

    await page.getByTestId('filter-pending').click();
    await expect(page.locator(ITEM_ARTICLES)).toHaveCount(1);
    await expect(page.locator(ITEM_ARTICLES)).toHaveAttribute('data-testid', 'item-10');
    expect(await normalizedText(page.getByTestId('items-shown'))).toBe('Показано: 1 из 10');

    await page.getByTestId('filter-matched').click();
    await expect(page.locator(ITEM_ARTICLES)).toHaveCount(9);
    expect(await normalizedText(page.getByTestId('items-shown'))).toBe('Показано: 9 из 10');

    await page.getByTestId('filter-all').click();
    await expect(page.locator(ITEM_ARTICLES)).toHaveCount(10);
    expect(await normalizedText(page.getByTestId('items-shown'))).toBe('Показано: 10 из 10');
  });

  test('счёт PDF скачивается рабочей кнопкой и является PDF-файлом', async ({ page }) => {
    await page.goto('/');

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('hero-download').click(),
    ]);
    expect(download.suggestedFilename()).toBe('invoice-demo.pdf');
    const filePath = await download.path();
    const content = readFileSync(filePath);
    expect(content.subarray(0, 5).toString('latin1')).toBe('%PDF-');
    expect(content.length).toBeGreaterThan(50_000);

    const [invoiceDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('invoice-download').click(),
    ]);
    expect(invoiceDownload.suggestedFilename()).toBe('invoice-demo.pdf');
  });

  test('счёт и оплата: сумма, учебный статус и предупреждение', async ({ page }) => {
    await page.goto('/');
    const invoice = await normalizedText(page.locator('#invoice'));

    expect(invoice).toContain('Счёт № DEMO-853933');
    expect(await normalizedText(page.getByTestId('invoice-amount'))).toBe('131 786,00 ₽');
    expect(invoice).toContain('Учебный счёт. Не для реальных платежей');
    expect(invoice).toContain('Счёт выставлен, оплата ещё не поступила');
    expect(invoice).toContain('платёжный модуль не подключён');
    expect(await lowerText(page.getByTestId('invoice-chip'))).toContain('не оплачен');
  });
});

test.describe('Демо-режим и состояния заявки', () => {
  test('базовое состояние открыто по умолчанию, панель закрывается по Escape', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('demo-trigger')).toHaveAttribute('aria-expanded', 'false');
    await page.getByTestId('demo-trigger').click();
    await expect(page.getByTestId('demo-drawer')).toBeVisible();
    await expect(page.getByTestId('scenario-offer_ready')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('demo-trigger')).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('demo-drawer')).toHaveCount(0);
    await expect(page.getByTestId('demo-trigger')).toHaveAttribute('aria-expanded', 'false');
  });

  test('все состояния переключаются и согласованно меняют экран', async ({ page }) => {
    await page.goto('/');

    // Заявка получена
    await openScenario(page, 'received');
    await expect(page.getByTestId('status-title')).toContainText('Заявка получена');
    expect(await normalizedText(page.getByTestId('total-amount'))).toBe('Ещё не рассчитан');
    expect(await lowerText(page.getByTestId('payment-chip'))).toContain('счёт не выставлен');
    await expect(page.getByTestId('action-required-chip')).toHaveText(/Не требуется/);
    await expect(page.getByTestId('hero-download')).toHaveCount(0);
    await expect(page.getByTestId('header-download')).toHaveCount(0);
    await expect(page.getByTestId('invoice-download')).toHaveCount(0);
    await expect(page.getByTestId('invoice-unavailable')).toBeVisible();
    await expect(page.locator('article[data-status="pending"]')).toHaveCount(10);
    await expect(page.locator('article[data-status="matched"]')).toHaveCount(0);
    await expect(page).toHaveURL(/state=received/);

    // Подбираем товары
    await openScenario(page, 'matching');
    await expect(page.getByTestId('status-title')).toContainText('Подбираем товары');
    expect(await normalizedText(page.getByTestId('total-amount'))).toBe('54 734,00 ₽');
    expect(await normalizedText(page.getByTestId('total-card'))).toContain('Оценено 4 из 10 позиций');
    await expect(page.locator('article[data-status="matched"]')).toHaveCount(4);
    await expect(page.locator('article[data-status="pending"]')).toHaveCount(6);
    await expect(page.getByTestId('invoice-download')).toHaveCount(0);

    // Нужно уточнение
    await openScenario(page, 'clarification');
    await expect(page.getByTestId('status-title')).toContainText('Нужно уточнение');
    await expect(page.getByTestId('action-required-chip')).toHaveText(/Нужно действие/);
    expect(await normalizedText(page.getByTestId('from-you'))).toContain('Ответить менеджеру');
    expect(await lowerText(page.getByTestId('payment-chip'))).toContain('счёт не выставлен');
    await expect(page.getByTestId('invoice-download')).toHaveCount(0);
    await expect(page.getByTestId('hero-download')).toHaveCount(0);

    // Базовое состояние
    await openScenario(page, 'offer_ready');
    await expect(page.getByTestId('status-title')).toContainText('Предложение готово');
    await expect(page.getByTestId('action-required-chip')).toHaveText(/Нужно действие/);
    await expect(page.getByTestId('invoice-download')).toBeVisible();
    await expect(page).not.toHaveURL(/state=/);

    // Сборка и отгрузка
    await openScenario(page, 'fulfilment');
    await expect(page.getByTestId('status-title')).toContainText('Сборка и отгрузка');
    expect(await lowerText(page.getByTestId('payment-chip'))).toMatch(/^оплачен$/);
    await expect(page.getByTestId('action-required-chip')).toHaveText(/Не требуется/);
    await expect(page.getByTestId('invoice-download')).toBeVisible();
    await expect(page.getByTestId('hero-download')).toBeVisible();
    expect(await lowerText(page.getByTestId('invoice-chip'))).toBe('оплачен');

    // Заявка выполнена
    await openScenario(page, 'completed');
    await expect(page.getByTestId('status-title')).toContainText('Заявка выполнена');
    expect(await normalizedText(page.getByTestId('total-amount'))).toBe('131 786,00 ₽');
    await expect(page.locator('article[data-status="matched"]')).toHaveCount(9);
    await expect(page.locator('article[data-status="pending"]')).toHaveCount(0);
    await expect(page.locator('article[data-status="removed"]')).toHaveCount(1);
    const removed = await normalizedText(page.getByTestId('item-10'));
    expect(removed.toLowerCase()).toContain('снята с заказа');
    expect(removed).toContain('В итог не включена');
    expect(removed).not.toMatch(/0,00\s*₽/);
    await page.getByTestId('filter-removed').click();
    await expect(page.locator(ITEM_ARTICLES)).toHaveCount(1);
    await expect(page.locator(ITEM_ARTICLES)).toHaveAttribute('data-testid', 'item-10');

    // Заявка отменена
    await openScenario(page, 'cancelled');
    await expect(page.getByTestId('status-title')).toContainText('Заявка отменена');
    expect(await lowerText(page.getByTestId('payment-chip'))).toContain('счёт аннулирован');
    expect(await lowerText(page.getByTestId('invoice-chip'))).toContain('счёт аннулирован');
    await expect(page.getByTestId('action-required-chip')).toHaveText(/Не требуется/);
    await expect(page.getByTestId('hero-download')).toHaveCount(0);
    // PDF остаётся доступен для истории.
    await expect(page.getByTestId('invoice-download')).toBeVisible();
    await expect(page.locator(ITEM_ARTICLES)).toHaveCount(10);
  });

  test('состояние сохраняется в ссылке и восстанавливается после перезагрузки', async ({ page }) => {
    await page.goto('/?state=clarification');
    await expect(page.getByTestId('status-title')).toContainText('Нужно уточнение');
    await expect(page.getByTestId('action-required-chip')).toHaveText(/Нужно действие/);

    await openScenario(page, 'completed');
    await expect(page).toHaveURL(/state=completed/);
    await page.reload();
    await expect(page.getByTestId('status-title')).toContainText('Заявка выполнена');
    await expect(page.locator('article[data-status="removed"]')).toHaveCount(1);
  });

  test('неизвестный параметр состояния не ломает страницу', async ({ page }) => {
    await page.goto('/?state=does-not-exist');
    await expect(page.getByTestId('status-title')).toContainText('Предложение готово');
    expect(await normalizedText(page.getByTestId('total-amount'))).toBe('131 786,00 ₽');
    await expect(page).not.toHaveURL(/state=/);
  });
});

test.describe('Сервисные действия и адаптивность', () => {
  test('реквизиты и ссылка на состояние копируются в буфер обмена', async ({
    page,
    context,
    isMobile,
  }) => {
    test.skip(isMobile, 'Буфер обмена проверяется в десктопном проекте');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/');

    await page.getByTestId('copy-requisites').click();
    await expect(page.getByTestId('copy-requisites')).toContainText('Реквизиты скопированы');
    const requisitesClipboard = await page.evaluate(() => navigator.clipboard.readText());
    expect(requisitesClipboard).toContain('ООО Учебный покупатель');
    expect(requisitesClipboard).toContain('ИНН 0000000000, КПП 000000000');
    expect(requisitesClipboard).toContain('buyer@example.com');

    await openScenario(page, 'clarification');
    await page.getByTestId('demo-trigger').click();
    await page.getByTestId('copy-state-link').click();
    await expect(page.getByTestId('copy-state-link')).toContainText('Ссылка на состояние скопирована');
    const linkClipboard = await page.evaluate(() => navigator.clipboard.readText());
    expect(linkClipboard).toContain('state=clarification');
  });

  test('на странице нет горизонтальной прокрутки, контент не обрезан', async ({ page }) => {
    await page.goto('/');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);

    // Длинные наименования переносятся, а не обрезаются.
    const clipped = await page.evaluate(() => {
      const names = Array.from(
        document.querySelectorAll('#items h3, #items [lang="ru"]'),
      );
      return names.filter((element) => {
        if (element.closest('.sr-only')) return false;
        return element.scrollWidth > element.clientWidth + 1;
      }).length;
    });
    expect(clipped).toBe(0);

    await expect(page.getByTestId('status-title')).toBeVisible();
    await expect(page.getByTestId('total-amount')).toBeVisible();
    await expect(page.getByTestId('demo-trigger')).toBeVisible();
  });

  test('переключение состояния работает на узком экране', async ({ page }) => {
    await page.goto('/');
    await openScenario(page, 'clarification');
    await expect(page.getByTestId('status-title')).toContainText('Нужно уточнение');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    await expect(page.getByTestId('action-panel')).toContainText('Что нужно от вас');
  });
});
