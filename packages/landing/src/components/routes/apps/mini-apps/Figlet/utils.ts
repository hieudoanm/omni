import { BIG, BANNER, SMALL, STANDARD, FigletFont } from './fonts';

export const FONTS: Record<string, FigletFont> = {
  Standard: STANDARD,
  Big: BIG,
  Small: SMALL,
  Banner: BANNER,
};

export const FONT_NAMES = Object.keys(FONTS);

export const renderFiglet = (text: string, fontName: string): string => {
  const font = FONTS[fontName] || FONTS.Standard;
  const chars = (text || '').toUpperCase().split('');
  const fallback = font[' '] || [' '];
  const rows = fallback.length;
  const lines: string[] = [];
  for (let r = 0; r < rows; r++) lines.push('');
  for (const ch of chars) {
    const glyph = font[ch] || font['?'] || fallback;
    const h = glyph.length;
    let w = 0;
    for (let g = 0; g < h; g++) {
      if (glyph[g].length > w) w = glyph[g].length;
    }
    for (let j = 0; j < rows; j++) {
      const row = j < h ? glyph[j] : '';
      lines[j] += row + ' '.repeat(w - row.length);
    }
  }
  return lines.join('\n');
};
