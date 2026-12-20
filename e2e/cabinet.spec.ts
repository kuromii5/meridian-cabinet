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

/** Ждёт, пока текст элемента (например, анимированная сумма) станет ожидаемым. */
async function expectText(
  page: Page,
  testId: string,
  expected: string,
): Promise<void> {
  await expect
    .poll(async () => normalizedText(page.getByTestId(testId)))
    .toBe(expected);
}

async function openScenario(page: Page, scenarioId: string): Promise<void> {
  await page.getByTestId('demo-trigger').click();
  await expect(page.getByTestId('demo-drawer')).toBeVisible();
  await page.getByTestId(`scenario-${scenarioId}`).click();
  await expect(page.getByTestId('demo-drawer')).toHaveCount(0);
}

/** Раскрывает сворачиваемую секцию и ждёт, пока панель откроется. */
async function expandSection(page: Page, testId: string): Promise<void> {
  const toggle = page.getByTestId(`${testId}-toggle`);
  if ((await toggle.getAttribute('aria-expanded')) !== 'true') {
    await toggle.click();
  }
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByTestId(`${testId}-panel`)).toHaveAttribute('data-open', 'true');
}

async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
}

const ITEM_ARTICLES = 'article[data-testid^="item-"]';

/** Фразы-пометки об учебном/демо-режиме, которых не должно быть в интерфейсе. */
const TRAINING_PHRASES = [
  'учебный прототип',
  'учебный счёт',
  'учебные данные',
  'учебные реквизиты',
  'демо-режим',
  'демо',
  'прототип',
  'не для реальных',
  'платёжный модуль',
  'вымышленн',
  'проверяющ',
  'трениров',
];

async function expectNoTrainingPhrases(page: Page): Promise<void> {
  const text = (await normalizedText(page.locator('body'))).toLowerCase();
  for (const phrase of TRAINING_PHRASES) {
    expect(text, `На странице не должно быть фразы «${phrase}»`).not.toContain(phrase);
  }
  const description = (
    (await page.locator('meta[name="description"]').getAttribute('content')) ?? ''
  ).toLowerCase();
  expect(description).not.toMatch(/учеб|демо|прототип/);
}

test.describe('Заявка № 853933: базовое состояние', () => {
  test('первый экран показывает номер, статус, действие, итог и этапы', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByTestId('request-number')).toContainText('Заявка № 853933');
    await expect(page.getByTestId('status-title')).toContainText('Предложение готово');
    await expect(page.getByTestId('status-title')).toContainText('Заявка № 853933');
    await expect(page.getByTestId('status-summary')).toContainText('9 из 10 позиций');
    await expect(page.getByTestId('status-card')).toHaveAttribute('data-tone', 'action');
    await expect(page.getByTestId('status-card')).toHaveAttribute(
      'data-processing',
      'offer_ready',
    );

    const actionPanel = await normalizedText(page.getByTestId('action-panel'));
    expect(actionPanel).toContain('Нужно ваше действие');
    expect(actionPanel).toContain('Проверьте позиции и оплатите счёт');
    await expect(page.getByTestId('action-required-chip')).toHaveText('Нужно ваше действие');

    await expectText(page, 'total-amount', '131 786,00 ₽');
    const total = await normalizedText(page.getByTestId('total-card'));
    expect(total).toContain('Оценено 9 из 10 позиций');
    expect(total).toContain('Итог может измениться');
    expect(total).toContain('цена не определена');
    expect(await lowerText(page.getByTestId('payment-chip'))).toContain('не оплачен');

    await expect(page.getByTestId('steps-summary')).toHaveText(
      'Этап 3 из 5 · Предложение готово',
    );
    await expect(page.getByTestId('steps-panel')).toHaveAttribute('data-open', 'false');
    await expect(page.getByTestId('steps-toggle')).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByTestId('hero-download')).toBeVisible();
    await expect(page.getByTestId('header-download')).toBeVisible();
    await expect(page.getByTestId('header-download')).toHaveAttribute('download', '');
  });

  test('все разделы по умолчанию свёрнуты, пометок об учебном режиме нет', async ({ page }) => {
    await page.goto('/');

    for (const section of ['items', 'invoice', 'requisites', 'hints']) {
      await expect(page.getByTestId(`${section}-toggle`)).toHaveAttribute(
        'aria-expanded',
        'false',
      );
      await expect(page.getByTestId(`${section}-panel`)).toHaveAttribute(
        'data-open',
        'false',
      );
      await expect(page.getByTestId(`${section}-panel`).locator('.collapse-content')).toHaveAttribute(
        'inert',
        '',
      );
    }

    // Содержимое свёрнутых разделов скрыто и недоступно для фокуса.
    await expect(page.getByTestId('items-list')).toBeHidden();
    await expect(page.getByTestId('invoice-download')).toBeHidden();
    await expect(page.getByTestId('copy-requisites')).toBeHidden();
    await expect(page.getByTestId('hint-total')).toBeHidden();

    // В шапке разделов видна короткая сводка, без лишних надзаголовков-«кикеров».
    await expect(page.getByTestId('items-summary')).toHaveText(
      '9 из 10 подобрано 1 в подборе',
    );
    await expect(page.getByTestId('invoice-summary')).toContainText('131 786,00 ₽');
    await expect(page.getByTestId('invoice-summary')).toContainText('Счёт № DEMO-853933');
    await expect(page.getByTestId('requisites-summary')).toHaveText('ООО Учебный покупатель');
    expect(await lowerText(page.getByTestId('invoice-toggle'))).toContain('не оплачен');
    for (const section of ['items', 'invoice', 'requisites', 'hints']) {
      const header = (await lowerText(page.getByTestId(`${section}-toggle`))).toLowerCase();
      expect(header).not.toMatch(
        /состав заявки|документы и оплата|покупатель и плательщик|подсказки/,
      );
    }

    // Ключевые цифры и статус оплаты набраны крупно и жирно — их видно сразу.
    const prominence = await page.evaluate(() => {
      const itemsSummary = document.querySelector('[data-testid="items-summary"]')!;
      const counts = Array.from(itemsSummary.querySelectorAll('span span')).filter(
        (el) => /^\d+$/.test((el.textContent ?? '').trim()),
      );
      const amount = document.querySelector('[data-testid="invoice-summary-amount"]')!;
      const badge = document.querySelector('[data-testid="invoice-chip"]')!;
      return {
        counts: counts.map((el) => ({
          size: parseFloat(getComputedStyle(el).fontSize),
          weight: Number(getComputedStyle(el).fontWeight),
        })),
        amountSize: parseFloat(getComputedStyle(amount).fontSize),
        badgeSize: parseFloat(getComputedStyle(badge).fontSize),
        badgeWeight: Number(getComputedStyle(badge).fontWeight),
        badgeBg: getComputedStyle(badge).backgroundColor,
      };
    });
    expect(prominence.counts).toHaveLength(2);
    for (const count of prominence.counts) {
      expect(count.size).toBeGreaterThanOrEqual(22);
      expect(count.weight).toBeGreaterThanOrEqual(700);
    }
    expect(prominence.amountSize).toBeGreaterThanOrEqual(22);
    expect(prominence.badgeSize).toBeGreaterThanOrEqual(14);
    expect(prominence.badgeWeight).toBeGreaterThanOrEqual(700);
    // Жёлтый бейдж «Не оплачен» контрастирует с белой карточкой.
    expect(prominence.badgeBg).toBe('rgb(247, 198, 79)');

    await expectNoTrainingPhrases(page);
    const footer = await normalizedText(page.locator('footer'));
    expect(footer).toContain('Заявка № 853933');
    expect(footer).not.toMatch(/прототип|учебн(ый|ые) (счёт|данные|прототип)|не для реальных/i);
  });

  test('позиции: раздел раскрывается, 9 подобраны и 1 в подборе без цены', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('items-list')).toBeHidden();

    await expandSection(page, 'items');

    const articles = page.locator(ITEM_ARTICLES);
    await expect(articles).toHaveCount(10);
    await expect(page.locator('article[data-status="matched"]')).toHaveCount(9);
    await expect(page.locator('article[data-status="pending"]')).toHaveCount(1);
    await expect(page.getByTestId('items-list').locator('.stagger-item').first()).toBeVisible();

    const firstText = await normalizedText(page.getByTestId('item-1'));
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
    expect(pendingLower).toContain('в подборе');
    expect(pendingLower).toContain('предложения поставщика пока нет');
    expect(pendingLower).toContain('позиция пока не входит');
    expect(pendingText).not.toMatch(/0,00\s*₽/);
    expect(pendingLower).not.toContain('бесплатн');
    expect(pendingText).not.toContain('16 304,00');
    await expect(pending.locator('article')).toHaveCount(0);
    await expect(pending.getByTestId('pending-offer')).toBeVisible();

    // Внизу списка — итог и переход к счёту.
    const itemsPanel = await normalizedText(page.getByTestId('items-panel'));
    expect(itemsPanel).toContain('Итог по подобранным позициям: 131 786,00 ₽');

    await expectNoTrainingPhrases(page);
  });

  test('фильтр позиций показывает нужные группы', async ({ page }) => {
    await page.goto('/');
    await expandSection(page, 'items');

    await page.getByTestId('filter-pending').click();
    await expect(page.locator(ITEM_ARTICLES)).toHaveCount(1);
    await expect(page.locator(ITEM_ARTICLES)).toHaveAttribute('data-testid', 'item-10');
    await expect(page.getByTestId('items-shown')).toHaveText('Показано: 1 из 10');

    await page.getByTestId('filter-matched').click();
    await expect(page.locator(ITEM_ARTICLES)).toHaveCount(9);
    await expect(page.getByTestId('items-shown')).toHaveText('Показано: 9 из 10');

    await page.getByTestId('filter-all').click();
    await expect(page.locator(ITEM_ARTICLES)).toHaveCount(10);
    await expect(page.getByTestId('items-shown')).toHaveText('Показано: 10 из 10');
  });

  test('счёт PDF скачивается из карточки статуса и из раздела оплаты', async ({ page }) => {
    await page.goto('/');

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('hero-download').click(),
    ]);
    expect(download.suggestedFilename()).toBe('invoice-demo.pdf');
    const filePath = await download.path();
    const content = readFileSync(filePath);
    expect(content.subarray(0, 5).toString('latin1')).toBe('%PDF-');
    expect(content.length).toBe(79_481);

    await expandSection(page, 'invoice');
    const [invoiceDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('invoice-download').click(),
    ]);
    expect(invoiceDownload.suggestedFilename()).toBe('invoice-demo.pdf');
  });

  test('счёт и оплата: сумма, статус оплаты и продавец без учебных пометок', async ({ page }) => {
    await page.goto('/');
    await expandSection(page, 'invoice');

    const invoice = await normalizedText(page.locator('#invoice'));
    expect(invoice).toContain('Счёт № DEMO-853933');
    expect(invoice).toContain('Продавец: ООО «Учебный поставщик»');
    expect(invoice).toContain('Счёт выставлен и ждёт оплаты');
    expect(invoice).toContain('Оплатите счёт');
    expect(invoice).not.toContain('платёжный модуль');
    await expectText(page, 'invoice-amount', '131 786,00 ₽');
    expect(await lowerText(page.getByTestId('invoice-chip'))).toBe('не оплачен');
    await expect(page.getByTestId('invoice-download')).toBeVisible();
    await expect(page.getByTestId('invoice-unavailable')).toHaveCount(0);
    const invoiceHeader = (await lowerText(page.getByTestId('invoice-toggle')));
    expect(invoiceHeader).toContain('счёт № demo-853933');
    expect(invoiceHeader).toContain('не оплачен');
  });

  test('реквизиты покупателя раскрываются и содержат данные плательщика', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('copy-requisites')).toBeHidden();

    await expandSection(page, 'requisites');
    const requisites = await normalizedText(page.locator('#requisites'));
    expect(requisites).toContain('ООО Учебный покупатель');
    expect(requisites).toContain('0000000000');
    expect(requisites).toContain('000000000');
    expect(requisites).toContain('Учебный адрес, дом 0');
    expect(requisites).toContain('buyer@example.com');
    expect(requisites).toContain('ООО «Учебный поставщик»');
    expect(requisites).not.toContain('Не для реальных платежей');
    expect(requisites).not.toContain('вымышленн');
    await expect(page.getByTestId('copy-requisites')).toBeVisible();
  });

  test('подсказки — необязательный раздел: свёрнут, раскрывается и содержит вопросы', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('hints-panel')).toHaveAttribute('data-open', 'false');

    await expandSection(page, 'hints');
    const hints = await normalizedText(page.locator('#hints'));
    expect(hints).toContain('Почему итог может измениться?');
    expect(hints).toContain('Чем статус заявки отличается от статуса оплаты?');
    expect(hints).toContain('Что значит «В подборе»?');

    const firstHint = page.getByTestId('hint-total');
    await expect(firstHint).not.toHaveAttribute('open', '');
    await firstHint.locator('summary').click();
    await expect(firstHint).toHaveAttribute('open', '');
    expect(await normalizedText(firstHint)).toContain('не входит в итог');
  });

  test('ссылки в карточке статуса и списке раскрывают нужные разделы', async ({ page }) => {
    await page.goto('/');

    await page.getByTestId('hero-items-link').click();
    await expect(page.getByTestId('items-toggle')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByTestId('items-panel')).toHaveAttribute('data-open', 'true');

    await page.getByTestId('items-invoice-link').click();
    await expect(page.getByTestId('invoice-toggle')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByTestId('invoice-panel')).toHaveAttribute('data-open', 'true');

    await page.getByTestId('payer-link').click();
    await expect(page.getByTestId('requisites-toggle')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByTestId('requisites-panel')).toHaveAttribute('data-open', 'true');

    // Повторный клик сворачивает раздел обратно.
    await page.getByTestId('requisites-toggle').click();
    await expect(page.getByTestId('requisites-toggle')).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByTestId('requisites-panel')).toHaveAttribute('data-open', 'false');
    await expect(page.getByTestId('copy-requisites')).toBeHidden();
  });
});

test.describe('Состояния заявки', () => {
  test('панель состояний: 7 состояний, базовое отмечено, закрытие по Escape', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('demo-trigger')).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByTestId('demo-trigger')).toContainText('Состояния');

    await page.getByTestId('demo-trigger').click();
    await expect(page.getByTestId('demo-drawer')).toBeVisible();
    await expect(page.getByTestId('demo-trigger')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByTestId('demo-drawer')).toContainText('Состояния заявки');
    await expect(page.locator('[data-testid^="scenario-"]')).toHaveCount(7);
    await expect(page.getByTestId('scenario-offer_ready')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('scenario-cancelled')).toHaveAttribute('aria-pressed', 'false');

    const drawerText = (await normalizedText(page.getByTestId('demo-drawer'))).toLowerCase();
    expect(drawerText).not.toContain('демо');
    expect(drawerText).not.toContain('прототип');
    expect(drawerText).not.toContain('проверяющ');

    await page.keyboard.press('Escape');
    await expect(page.getByTestId('demo-drawer')).toHaveCount(0);
    await expect(page.getByTestId('demo-trigger')).toHaveAttribute('aria-expanded', 'false');
  });

  test('ранние состояния: получена, подбор, уточнение и предложение готово', async ({
    page,
  }) => {
    await page.goto('/');

    // Заявка получена
    await openScenario(page, 'received');
    await expect(page.getByTestId('status-title')).toContainText('Заявка получена');
    await expect(page.getByTestId('status-card')).toHaveAttribute('data-tone', 'calm');
    await expectText(page, 'total-amount', 'Ещё не рассчитан');
    expect(await lowerText(page.getByTestId('payment-chip'))).toContain('счёт не выставлен');
    await expect(page.getByTestId('action-required-chip')).toHaveText('От вас ничего не требуется');
    await expect(page.getByTestId('hero-download')).toHaveCount(0);
    await expect(page.getByTestId('header-download')).toHaveCount(0);
    await expect(page.getByTestId('steps-summary')).toHaveText('Этап 1 из 5 · Заявка получена');
    await expandSection(page, 'invoice');
    await expect(page.getByTestId('invoice-unavailable')).toBeVisible();
    await expect(page.getByTestId('invoice-download')).toHaveCount(0);
    await expandSection(page, 'items');
    await expect(page.locator('article[data-status="pending"]')).toHaveCount(10);
    await expect(page.locator('article[data-status="matched"]')).toHaveCount(0);
    await expect(page).toHaveURL(/state=received/);

    // Подбираем товары
    await openScenario(page, 'matching');
    await expect(page.getByTestId('status-title')).toContainText('Подбираем товары');
    await expectText(page, 'total-amount', '54 734,00 ₽');
    await expect(page.getByTestId('total-card')).toContainText('Оценено 4 из 10 позиций');
    await expect(page.getByTestId('steps-summary')).toHaveText('Этап 2 из 5 · Подбираем товары');
    await expect(page.getByTestId('invoice-unavailable')).toBeVisible();
    await expect(page.getByTestId('invoice-download')).toHaveCount(0);
    await expect(page.locator('article[data-status="matched"]')).toHaveCount(4);
    await expect(page.locator('article[data-status="pending"]')).toHaveCount(6);

    // Нужно уточнение
    await openScenario(page, 'clarification');
    await expect(page.getByTestId('status-title')).toContainText('Нужно уточнение');
    await expect(page.getByTestId('status-card')).toHaveAttribute('data-tone', 'paused');
    await expect(page.getByTestId('action-required-chip')).toHaveText('Нужно ваше действие');
    expect(await lowerText(page.getByTestId('payment-chip'))).toContain('счёт не выставлен');
    await expect(page.getByTestId('invoice-download')).toHaveCount(0);
    await expect(page.getByTestId('hero-download')).toHaveCount(0);
    await expandSection(page, 'steps');
    expect(await normalizedText(page.getByTestId('now-hint'))).toContain(
      'ждём ваше решение',
    );
    expect(await normalizedText(page.getByTestId('action-panel'))).toContain(
      'Ответьте менеджеру',
    );
    await expect(page.getByTestId('step-matching')).toHaveAttribute('data-state', 'current');
    await expect(page.locator('.progress-node[data-pulse="true"]')).toHaveCount(1);

    // Базовое состояние
    await openScenario(page, 'offer_ready');
    await expect(page.getByTestId('status-title')).toContainText('Предложение готово');
    await expect(page.getByTestId('action-required-chip')).toHaveText('Нужно ваше действие');
    await expect(page.getByTestId('invoice-download')).toBeVisible();
    await expect(page.getByTestId('hero-download')).toBeVisible();
    await expect(page).not.toHaveURL(/state=/);
    await expect(page.locator('article[data-status="matched"]')).toHaveCount(9);
    await expect(page.locator('article[data-status="pending"]')).toHaveCount(1);
  });

  test('поздние состояния: сборка, выполнена и отмена', async ({ page }) => {
    await page.goto('/');

    // Сборка и отгрузка
    await openScenario(page, 'fulfilment');
    await expect(page.getByTestId('status-title')).toContainText('Сборка и отгрузка');
    await expect(page.getByTestId('status-card')).toHaveAttribute('data-tone', 'progress');
    expect(await lowerText(page.getByTestId('payment-chip'))).toContain('оплачен');
    expect(await lowerText(page.getByTestId('payment-chip'))).not.toContain('не оплачен');
    await expect(page.getByTestId('action-required-chip')).toHaveText('От вас ничего не требуется');
    await expect(page.getByTestId('hero-download')).toBeVisible();
    await expandSection(page, 'invoice');
    await expect(page.getByTestId('invoice-download')).toBeVisible();
    expect(await lowerText(page.getByTestId('invoice-chip'))).toBe('оплачен');
    await expect(page.getByTestId('steps-summary')).toHaveText(
      'Этап 4 из 5 · Сборка и отгрузка',
    );

    // Заявка выполнена
    await openScenario(page, 'completed');
    await expect(page.getByTestId('status-title')).toContainText('Заявка выполнена');
    await expect(page.getByTestId('status-card')).toHaveAttribute('data-tone', 'success');
    await expectText(page, 'total-amount', '131 786,00 ₽');
    await expect(page.getByTestId('action-required-chip')).toHaveText('От вас ничего не требуется');
    await expect(page.getByTestId('steps-summary')).toHaveText(
      'Все 5 этапов пройдены · Заявка выполнена',
    );
    await expandSection(page, 'items');
    await expandSection(page, 'steps');
    await expect(page.locator('#steps-panel [data-testid^="step-"]')).toHaveCount(5);
    await expect(page.getByTestId('step-completed')).toHaveAttribute('data-state', 'current');

    // Подсказка справа — одно короткое описание происходящего, без сводки по элементам.
    const stepsPanel = await normalizedText(page.getByTestId('steps-panel'));
    expect(stepsPanel).not.toMatch(/пройдено|впереди|выполнено|что дальше|от вас/i);
    expect(await normalizedText(page.getByTestId('now-hint'))).toContain('Заявка выполнена');
    await expect(page.getByTestId('from-you')).toHaveCount(0);
    await expect(page.locator('#steps-panel')).not.toContainText('Сейчас');

    // Цвета шагов: пройденные — зелёные, текущий — жёлтый, будущие — серые.
    const stepColors = await page.evaluate(() => {
      const dot = (key: string) =>
        getComputedStyle(
          document.querySelector(`[data-testid="step-${key}"] .step-dot`)!,
        ).backgroundColor;
      return {
        done: dot('received'),
        current: dot('completed'),
      };
    });
    expect(stepColors.done).toBe('rgb(126, 226, 160)');
    expect(stepColors.current).toBe('rgb(126, 226, 160)');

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
    await expect(page.getByTestId('status-card')).toHaveAttribute('data-tone', 'cancelled');
    expect(await lowerText(page.getByTestId('payment-chip'))).toContain('счёт аннулирован');
    expect(await lowerText(page.getByTestId('invoice-chip'))).toContain('счёт аннулирован');
    await expect(page.getByTestId('action-required-chip')).toHaveText('Ничего делать не нужно');
    await expect(page.getByTestId('hero-download')).toHaveCount(0);
    await expect(page.getByTestId('steps-summary')).toHaveText(
      'Остановлено на шаге 4 из 4 · Заявка отменена',
    );
    // Панель этапов свернулась при смене состояния — раскрываем заново.
    await expandSection(page, 'steps');
    await expect(page.locator('#steps-panel [data-testid^="step-"]')).toHaveCount(4);
    await expect(page.getByTestId('step-received')).toHaveAttribute('data-state', 'done');
    await expect(page.getByTestId('step-matching')).toHaveAttribute('data-state', 'done');
    await expect(page.getByTestId('step-offer')).toHaveAttribute('data-state', 'done');
    await expect(page.getByTestId('step-cancelled')).toHaveAttribute('data-state', 'stopped');
    await expect(page.getByTestId('step-fulfilment')).toHaveCount(0);
    // Фильтр сброшен, позиции остаются для истории, PDF доступен в разделе оплаты.
    await expect(page.locator(ITEM_ARTICLES)).toHaveCount(10);
    await expandSection(page, 'invoice');
    await expect(page.getByTestId('invoice-download')).toBeVisible();
    await expectNoTrainingPhrases(page);
  });

  test('отменённая и выполненная заявки различаются тоном, маршрутом и плашкой действия', async ({
    page,
  }) => {
    await page.goto('/?state=completed');
    const completedCard = page.getByTestId('status-card');
    await expect(completedCard).toHaveAttribute('data-tone', 'success');
    const completedBg = await completedCard.evaluate(
      (el) => getComputedStyle(el).backgroundImage,
    );
    await expandSection(page, 'steps');
    await expect(page.locator('#steps-panel [data-testid^="step-"]')).toHaveCount(5);
    await expect(page.getByTestId('step-completed')).toHaveAttribute('data-state', 'current');
    const completedDot = await page
      .getByTestId('step-completed')
      .locator('.step-dot')
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    const completedAction = await normalizedText(page.getByTestId('action-panel'));
    expect(completedAction).toContain('От вас ничего не требуется');

    await page.goto('/?state=cancelled');
    const cancelledCard = page.getByTestId('status-card');
    await expect(cancelledCard).toHaveAttribute('data-tone', 'cancelled');
    const cancelledBg = await cancelledCard.evaluate(
      (el) => getComputedStyle(el).backgroundImage,
    );
    expect(cancelledBg).not.toBe(completedBg);
    await expect(page.getByTestId('steps-summary')).toContainText('Остановлено');
    await expandSection(page, 'steps');
    await expect(page.locator('#steps-panel [data-testid^="step-"]')).toHaveCount(4);
    await expect(page.getByTestId('step-cancelled')).toHaveAttribute('data-state', 'stopped');
    await expect(page.getByTestId('step-fulfilment')).toHaveCount(0);
    const cancelledDot = await page
      .getByTestId('step-cancelled')
      .locator('.step-dot')
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(cancelledDot).not.toBe(completedDot);
    const cancelledAction = await normalizedText(page.getByTestId('action-panel'));
    expect(cancelledAction).toContain('Ничего делать не нужно');
    expect(cancelledAction).not.toContain('От вас ничего не требуется');
  });

  test('этапы: пройденные зелёные, текущий жёлтый, будущие серые, без слов-подписей', async ({
    page,
  }) => {
    await page.goto('/?state=offer_ready');
    await expandSection(page, 'steps');

    const colors = await page.evaluate(() => {
      const dot = (key: string) =>
        getComputedStyle(
          document.querySelector(`[data-testid="step-${key}"] .step-dot`)!,
        ).backgroundColor;
      const node = (key: string) =>
        getComputedStyle(
          document.querySelector(`.progress-node[data-state="${key}"]`)!,
        ).backgroundColor;
      return {
        dots: { done: dot('received'), current: dot('offer'), upcoming: dot('fulfilment') },
        nodes: {
          done: node('done'),
          current: node('current'),
          upcoming: node('upcoming'),
        },
      };
    });
    expect(colors.dots).toEqual({
      done: 'rgb(126, 226, 160)',
      current: 'rgb(255, 209, 102)',
      upcoming: 'rgba(255, 255, 255, 0.09)',
    });
    expect(colors.nodes).toEqual({
      done: 'rgb(126, 226, 160)',
      current: 'rgb(255, 209, 102)',
      upcoming: 'rgba(255, 255, 255, 0.09)',
    });

    const stepsPanel = await normalizedText(page.getByTestId('steps-panel'));
    expect(stepsPanel).not.toMatch(/пройдено|сейчас|впереди|выполнено/i);
    // Справа — только короткое описание текущего процесса.
    expect(await normalizedText(page.getByTestId('now-hint'))).toBe(
      'Подбираем позицию № 10 — остальные 9 уже в предложении.',
    );
    await expect(page.getByTestId('from-you')).toHaveCount(0);
    expect(stepsPanel).not.toContain('Что дальше');
    await expect(page.locator('#steps-panel')).not.toContainText('Сейчас');
  });

  test('состояние сохраняется в ссылке и восстанавливается после перезагрузки', async ({ page }) => {
    await page.goto('/?state=clarification');
    await expect(page.getByTestId('status-title')).toContainText('Нужно уточнение');
    await expect(page.getByTestId('action-required-chip')).toHaveText('Нужно ваше действие');

    await openScenario(page, 'completed');
    await expect(page).toHaveURL(/state=completed/);
    await page.reload();
    await expect(page.getByTestId('status-title')).toContainText('Заявка выполнена');
    await expandSection(page, 'items');
    await expect(page.locator('article[data-status="removed"]')).toHaveCount(1);
  });

  test('неизвестный параметр состояния не ломает страницу', async ({ page }) => {
    await page.goto('/?state=does-not-exist');
    await expect(page.getByTestId('status-title')).toContainText('Предложение готово');
    await expectText(page, 'total-amount', '131 786,00 ₽');
    await expect(page).not.toHaveURL(/state=/);
  });
});

test.describe('Шрифтовые варианты', () => {
  const FONT_IDS = [
    'onest',
    'inter',
    'geist',
    'manrope',
    'golos',
    'montserrat',
    'plex',
    'rubik',
    'playfair',
    'jost',
  ];

  test('параметр ?font= применяет гарнитуру, сохраняется в адресе и не ломает state/motion', async ({
    page,
  }) => {
    const external: string[] = [];
    page.on('request', (request) => {
      const url = request.url();
      if (/^https?:/i.test(url) && !url.startsWith('http://127.0.0.1:4173')) {
        external.push(url);
      }
    });

    await page.goto('/?state=clarification&font=playfair&motion=1');
    await expect(page.getByTestId('status-title')).toContainText('Нужно уточнение');
    await expect(page.locator('html')).toHaveAttribute('data-font', 'playfair');
    await page.evaluate(() => document.fonts.ready);

    const info = await page.evaluate(() => ({
      h1: getComputedStyle(document.querySelector('[data-testid="status-title"]')!).fontFamily,
      body: getComputedStyle(document.body).fontFamily,
      motion: document.documentElement.dataset.motion,
      loaded: Array.from(document.fonts)
        .filter((font) => font.status === 'loaded')
        .map((font) => font.family),
    }));
    expect(info.h1).toContain('Playfair Display');
    expect(info.body).toContain('Inter');
    expect(info.motion).toBe('force');
    expect(info.loaded).toEqual(expect.arrayContaining(['Playfair Display', 'Inter']));

    await expect(page).toHaveURL(/state=clarification/);
    await expect(page).toHaveURL(/font=playfair/);
    await expect(page).toHaveURL(/motion=1/);
    // Все шрифты и ассеты отдаются только с того же сайта.
    expect(external).toEqual([]);
  });

  test('панель «Шрифт»: 10 вариантов, живое переключение и закрытие по Escape', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-font', 'onest');
    await expect(page.getByTestId('font-trigger')).toContainText('Шрифт');

    await page.getByTestId('font-trigger').click();
    await expect(page.getByTestId('font-drawer')).toBeVisible();
    await expect(page.getByTestId('font-trigger')).toHaveAttribute('aria-expanded', 'true');
    await expect(
      page.locator('[role="group"][aria-label="Варианты шрифтов"] > button'),
    ).toHaveCount(10);
    await expect(page.getByTestId('font-onest')).toHaveAttribute('aria-pressed', 'true');

    // Переключение сразу меняет гарнитуру под панелью и параметр в адресе.
    await page.getByTestId('font-golos').click();
    await expect(page.locator('html')).toHaveAttribute('data-font', 'golos');
    await expect(page.getByTestId('font-golos')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('font-onest')).toHaveAttribute('aria-pressed', 'false');
    await expect(page).toHaveURL(/font=golos/);
    await expect(page.getByTestId('font-param')).toHaveText('?font=golos');
    const golosFamily = await page.evaluate(
      () => getComputedStyle(document.querySelector('[data-testid="status-title"]')!).fontFamily,
    );
    expect(golosFamily).toContain('Golos Text');

    await page.getByTestId('font-montserrat').click();
    await expect(page).toHaveURL(/font=montserrat/);
    await expect(page.getByTestId('font-param')).toHaveText('?font=montserrat');

    await page.keyboard.press('Escape');
    await expect(page.getByTestId('font-drawer')).toHaveCount(0);
    await expect(page.getByTestId('font-trigger')).toHaveAttribute('aria-expanded', 'false');

    // Выбор сохраняется после перезагрузки.
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-font', 'montserrat');
    await page.evaluate(() => document.fonts.ready);
    const montserratFamily = await page.evaluate(
      () => getComputedStyle(document.querySelector('[data-testid="status-title"]')!).fontFamily,
    );
    expect(montserratFamily).toContain('Montserrat');
  });

  test('шрифт по умолчанию и неизвестный шрифт убираются из адреса', async ({ page }) => {
    await page.goto('/?font=onest&state=fulfilment');
    await expect(page.locator('html')).toHaveAttribute('data-font', 'onest');
    await expect(page.getByTestId('status-title')).toContainText('Сборка и отгрузка');
    await expect(page).toHaveURL(/state=fulfilment/);
    await expect(page).not.toHaveURL(/font=/);

    await page.goto('/?font=times-new-roman');
    await expect(page.locator('html')).toHaveAttribute('data-font', 'onest');
    await expect(page.getByTestId('status-title')).toContainText('Предложение готово');
    await expect(page).not.toHaveURL(/font=/);

    // Возврат к исходному шрифту через панель тоже очищает параметр.
    await page.goto('/?font=inter');
    await expect(page.locator('html')).toHaveAttribute('data-font', 'inter');
    await page.getByTestId('font-trigger').click();
    await page.getByTestId('font-onest').click();
    await expect(page.locator('html')).toHaveAttribute('data-font', 'onest');
    await expect(page.getByTestId('font-param')).toHaveText('?font=onest');
    await expect(page).not.toHaveURL(/font=/);
  });

  test('все 10 шрифтов загружаются и не создают горизонтальной прокрутки', async ({ page }) => {
    for (const id of FONT_IDS) {
      await page.goto(`/?font=${id}`);
      await expect(page.locator('html')).toHaveAttribute('data-font', id);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.getByTestId('status-title')).toBeVisible();
      expect(await horizontalOverflow(page), `шрифт ${id}`).toBeLessThanOrEqual(0);
      const loaded = await page.evaluate(() => document.fonts.status);
      expect(loaded, `шрифт ${id}`).toBe('loaded');
    }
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

    await expandSection(page, 'requisites');
    await page.getByTestId('copy-requisites').click();
    await expect(page.getByTestId('copy-requisites')).toContainText('Реквизиты скопированы');
    const requisitesClipboard = await page.evaluate(() => navigator.clipboard.readText());
    expect(requisitesClipboard).toContain('ООО Учебный покупатель');
    expect(requisitesClipboard).toContain('ИНН 0000000000, КПП 000000000');
    expect(requisitesClipboard).toContain('buyer@example.com');

    await openScenario(page, 'clarification');
    await page.getByTestId('demo-trigger').click();
    await page.getByTestId('copy-state-link').click();
    await expect(page.getByTestId('copy-state-link')).toContainText(
      'Ссылка на состояние скопирована',
    );
    const linkClipboard = await page.evaluate(() => navigator.clipboard.readText());
    expect(linkClipboard).toContain('state=clarification');
  });

  test('на странице нет горизонтальной прокрутки, длинные названия не обрезаны', async ({ page }) => {
    await page.goto('/');
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);

    await expandSection(page, 'items');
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
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);

    await expect(page.getByTestId('status-title')).toBeVisible();
    await expect(page.getByTestId('total-amount')).toBeVisible();
    await expect(page.getByTestId('demo-trigger')).toBeVisible();
    await expect(page.getByTestId('font-trigger')).toBeVisible();
    await expect(page.getByTestId('header-download')).toBeVisible();
  });

  test('все разделы раскрываются на узком экране без горизонтальной прокрутки', async ({ page }) => {
    await page.goto('/');
    await openScenario(page, 'clarification');
    await expect(page.getByTestId('status-title')).toContainText('Нужно уточнение');
    await expect(page.getByTestId('action-panel')).toContainText('Нужно ваше действие');
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);

    await expandSection(page, 'steps');
    await expandSection(page, 'items');
    await expandSection(page, 'invoice');
    await expandSection(page, 'requisites');
    await expandSection(page, 'hints');
    await page.getByTestId('hint-statuses').locator('summary').click();
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);

    // Шапка не вылезает за экран.
    const headerOverflow = await page.evaluate(() => {
      const header = document.querySelector('header > div');
      return header ? header.scrollWidth - header.clientWidth : 0;
    });
    expect(headerOverflow).toBeLessThanOrEqual(0);
  });
});

test.describe('Анимации и уменьшенное движение', () => {
  test.use({ reducedMotion: 'reduce' });

  test('полоса этапов непрозрачная, а ?motion=1 включает анимации при reduced-motion', async ({
    page,
  }) => {
    await page.goto('/?state=fulfilment');
    const fill = page.locator('.progress-fill');
    await expect(fill).toBeVisible();

    // При системном reduced-motion анимации отключены, но полоса остаётся цветной.
    const reduced = await fill.evaluate((el) => {
      const style = getComputedStyle(el);
      return { duration: style.animationDuration, color: style.backgroundColor };
    });
    expect(parseFloat(reduced.duration)).toBeLessThan(0.001);
    // Нижний слой полосы — сплошной зелёный цвет пройденного пути,
    // поэтому пунктир под ней не просвечивает.
    expect(reduced.color).toBe('rgb(126, 226, 160)');

    // ?motion=1 принудительно включает анимации, не меняя состояние заявки.
    await page.goto('/?state=fulfilment&motion=1');
    await expect(page.getByTestId('status-title')).toContainText('Сборка и отгрузка');
    const forced = await page.locator('.progress-fill').evaluate((el) => {
      const style = getComputedStyle(el);
      return {
        duration: style.animationDuration,
        sheen: getComputedStyle(el, '::after').animationName,
      };
    });
    expect(parseFloat(forced.duration)).toBeGreaterThan(0.1);
    expect(forced.sheen).toBe('sheen');
  });
});
