/**
 * Варианты шрифтовых пар. Переключаются параметром ?font=<id> в адресе
 * или панелью «Шрифт». Все гарнитуры лежат локально в src/assets/fonts.
 */

export type FontId =
  | 'onest'
  | 'inter'
  | 'geist'
  | 'manrope'
  | 'golos'
  | 'montserrat'
  | 'plex'
  | 'rubik'
  | 'playfair'
  | 'jost';

export interface FontOption {
  id: FontId;
  /** Название пары для панели выбора. */
  name: string;
  /** Короткая характеристика в одну строку. */
  tagline: string;
  /** Чем хороша пара. */
  description: string;
  /** CSS-стек для основного текста. */
  bodyStack: string;
  /** CSS-стек для заголовков. */
  displayStack: string;
}

export const FONTS: FontOption[] = [
  {
    id: 'onest',
    name: 'Onest + Unbounded',
    tagline: 'Фирменный · технологичный',
    description:
      'Исходная пара: мягкий гротеск Onest для текста и широкий характерный Unbounded для заголовков.',
    bodyStack: '"Onest", ui-sans-serif, system-ui, sans-serif',
    displayStack: '"Unbounded", "Onest", ui-sans-serif, system-ui, sans-serif',
  },
  {
    id: 'inter',
    name: 'Inter',
    tagline: 'Нейтральный · универсальный',
    description:
      'Самый популярный интерфейсный шрифт: спокойный, плотный, отлично читается в таблицах и на мобильном.',
    bodyStack: '"Inter", ui-sans-serif, system-ui, sans-serif',
    displayStack: '"Inter", ui-sans-serif, system-ui, sans-serif',
  },
  {
    id: 'geist',
    name: 'Geist',
    tagline: 'Минимализм · технологии',
    description:
      'Шрифт Vercel для современных продуктов: строгие формы, чистые цифры, ощущение точного инструмента.',
    bodyStack: '"Geist", ui-sans-serif, system-ui, sans-serif',
    displayStack: '"Geist", ui-sans-serif, system-ui, sans-serif',
  },
  {
    id: 'manrope',
    name: 'Manrope',
    tagline: 'Геометрия · финтех',
    description:
      'Мягкая геометрия с открытыми формами — дружелюбно и современно, такой стиль часто выбирают финтех-сервисы.',
    bodyStack: '"Manrope", ui-sans-serif, system-ui, sans-serif',
    displayStack: '"Manrope", ui-sans-serif, system-ui, sans-serif',
  },
  {
    id: 'golos',
    name: 'Golos Text',
    tagline: 'Русская классика · ясность',
    description:
      'Гарнитура ParaType, созданная для русского интерфейса: привычные пропорции и очень высокая читаемость.',
    bodyStack: '"Golos Text", ui-sans-serif, system-ui, sans-serif',
    displayStack: '"Golos Text", ui-sans-serif, system-ui, sans-serif',
  },
  {
    id: 'montserrat',
    name: 'Montserrat',
    tagline: 'Широкий · геометричный',
    description:
      'Городской геометрический гротеск с сильными заголовками; страница звучит увереннее и статуснее.',
    bodyStack: '"Montserrat", ui-sans-serif, system-ui, sans-serif',
    displayStack: '"Montserrat", ui-sans-serif, system-ui, sans-serif',
  },
  {
    id: 'plex',
    name: 'IBM Plex Sans',
    tagline: 'Деловой · инженерный',
    description:
      'Корпоративная гарнитура IBM: сдержанная, техничная, с отличной работой с цифрами и таблицами.',
    bodyStack: '"IBM Plex Sans", ui-sans-serif, system-ui, sans-serif',
    displayStack: '"IBM Plex Sans", ui-sans-serif, system-ui, sans-serif',
  },
  {
    id: 'rubik',
    name: 'Rubik',
    tagline: 'Тёплый · дружелюбный',
    description:
      'Слегка скруглённые углы делают интерфейс мягче и ближе, при этом цифры остаются очень чёткими.',
    bodyStack: '"Rubik", ui-sans-serif, system-ui, sans-serif',
    displayStack: '"Rubik", ui-sans-serif, system-ui, sans-serif',
  },
  {
    id: 'playfair',
    name: 'Playfair Display + Inter',
    tagline: 'Премиальный · контрастный',
    description:
      'Серифные заголовки Playfair в паре с нейтральным Inter — как в премиальном каталоге или частном банке.',
    bodyStack: '"Inter", ui-sans-serif, system-ui, sans-serif',
    displayStack: '"Playfair Display", Georgia, serif',
  },
  {
    id: 'jost',
    name: 'Jost',
    tagline: 'Геометрика · Futura',
    description:
      'Строгая геометрия в духе Futura: лаконичные заголовки и лёгкий ретро-модерновый характер.',
    bodyStack: '"Jost", ui-sans-serif, system-ui, sans-serif',
    displayStack: '"Jost", ui-sans-serif, system-ui, sans-serif',
  },
];

export const DEFAULT_FONT: FontId = 'onest';

const FONT_IDS = new Set<string>(FONTS.map((font) => font.id));

export function isFontId(value: string | null | undefined): value is FontId {
  return typeof value === 'string' && FONT_IDS.has(value);
}

/** Читает шрифт из query-параметра ?font=… с запасным значением. */
export function parseFontParam(value: string | null | undefined): FontId {
  return isFontId(value) ? value : DEFAULT_FONT;
}

export function getFontOption(id: FontId): FontOption {
  return FONTS.find((font) => font.id === id) ?? FONTS[0];
}
