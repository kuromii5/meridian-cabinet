import { describe, expect, it } from 'vitest';
import { formatMoney, formatWholeRubles, plural, positionsLabel } from './format';

const NBSP = '\u00A0';

describe('formatMoney', () => {
  it('форматирует итог по заявке', () => {
    expect(formatMoney(13178600)).toBe(`131${NBSP}786,00${NBSP}₽`);
  });

  it('форматирует цены и суммы строк', () => {
    expect(formatMoney(203800)).toBe(`2${NBSP}038,00${NBSP}₽`);
    expect(formatMoney(90500)).toBe(`905,00${NBSP}₽`);
    expect(formatMoney(862100)).toBe(`8${NBSP}621,00${NBSP}₽`);
  });

  it('не теряет ведущий ноль в копейках', () => {
    expect(formatMoney(1005)).toBe(`10,05${NBSP}₽`);
    expect(formatMoney(0)).toBe(`0,00${NBSP}₽`);
  });

  it('форматирует целые рубли', () => {
    expect(formatWholeRubles(13178600)).toBe(`131${NBSP}786`);
  });
});

describe('склонение количеств', () => {
  it('подбирает форму для позиций', () => {
    expect(positionsLabel(1)).toBe('1 позиция');
    expect(positionsLabel(2)).toBe('2 позиции');
    expect(positionsLabel(4)).toBe('4 позиции');
    expect(positionsLabel(5)).toBe('5 позиций');
    expect(positionsLabel(9)).toBe('9 позиций');
    expect(positionsLabel(10)).toBe('10 позиций');
    expect(positionsLabel(11)).toBe('11 позиций');
    expect(positionsLabel(21)).toBe('21 позиция');
  });

  it('plural работает с произвольными формами', () => {
    expect(plural(1, ['день', 'дня', 'дней'])).toBe('день');
    expect(plural(3, ['день', 'дня', 'дней'])).toBe('дня');
    expect(plural(7, ['день', 'дня', 'дней'])).toBe('дней');
  });
});
