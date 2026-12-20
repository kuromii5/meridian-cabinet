/** Форматирование денег и чисел без зависимости от локали браузера. */

const NBSP = '\u00A0';

function groupThousands(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
}

/** 13178600 → «131 786,00 ₽» (неразрывные пробелы). */
export function formatMoney(kopecks: number): string {
  const sign = kopecks < 0 ? '−' : '';
  const abs = Math.abs(Math.trunc(kopecks));
  const rubles = Math.floor(abs / 100);
  const cents = String(abs % 100).padStart(2, '0');
  return `${sign}${groupThousands(String(rubles))},${cents}${NBSP}₽`;
}

/** 13178600 → «131 786» (без копеек, для компактных подписей). */
export function formatWholeRubles(kopecks: number): string {
  const rubles = Math.round(kopecks / 100);
  return groupThousands(String(rubles));
}

/** Склонение существительных: plural(5, ['позиция', 'позиции', 'позиций']). */
export function plural(n: number, forms: [string, string, string]): string {
  const mod10 = Math.abs(n) % 10;
  const mod100 = Math.abs(n) % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}

/** «1 позиция», «9 позиций», «2 позиции». */
export function positionsLabel(n: number): string {
  return `${n} ${plural(n, ['позиция', 'позиции', 'позиций'])}`;
}

/** «2–3 рабочих дня» → безопасное тире в уже готовых строках данных. */
export function normalizeTypography(text: string): string {
  return text.replace(/(\d)\s*-\s*(\d)/g, '$1–$2');
}
