import { describe, expect, it } from 'vitest';
import {
  DEFAULT_FONT,
  FONTS,
  getFontOption,
  isFontId,
  parseFontParam,
} from './fonts';

describe('шрифтовые варианты', () => {
  it('содержат десять уникальных пар с кириллическими стеками', () => {
    expect(FONTS).toHaveLength(10);
    expect(new Set(FONTS.map((font) => font.id)).size).toBe(FONTS.length);
    expect(FONTS[0].id).toBe(DEFAULT_FONT);
    for (const font of FONTS) {
      expect(font.name.length).toBeGreaterThan(1);
      expect(font.bodyStack.length).toBeGreaterThan(1);
      expect(font.displayStack.length).toBeGreaterThan(1);
      expect(font.description.length).toBeGreaterThan(20);
    }
  });

  it('неизвестный или пустой параметр font заменяется шрифтом по умолчанию', () => {
    expect(parseFontParam('inter')).toBe('inter');
    expect(parseFontParam('playfair')).toBe('playfair');
    expect(parseFontParam('unknown')).toBe(DEFAULT_FONT);
    expect(parseFontParam(null)).toBe(DEFAULT_FONT);
    expect(parseFontParam('')).toBe(DEFAULT_FONT);
    expect(isFontId('geist')).toBe(true);
    expect(isFontId('times-new-roman')).toBe(false);
  });

  it('getFontOption возвращает описание или исходную пару', () => {
    expect(getFontOption('golos').name).toBe('Golos Text');
    // Защита от неизвестного id в рантайме.
    expect(getFontOption('nope' as never).id).toBe(DEFAULT_FONT);
  });
});
