import { type Colors, dark, light } from '@/constants/colors';

const channel = (value: number) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
const luminance = (hex: string) =>
  [1, 3, 5].map(i => channel(parseInt(hex.slice(i, i + 2), 16) / 255)).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a: string, b: string) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};

type Name = keyof Colors;
const TEXT: [Name, Name[]][] = [
  ['text', ['surface', 'background', 'sidebar', 'subtle', 'primaryTint', 'dangerTint', 'warningTint', 'successTint']],
  ['textSecondary', ['surface', 'sidebar', 'subtle', 'primaryTint']],
  ['textMuted', ['surface', 'background', 'sidebar', 'subtle', 'dangerTint', 'warningTint', 'successTint']],
  ['placeholder', ['surface', 'subtle', 'primaryTint', 'dangerTint']],
  ['primary', ['surface', 'background', 'sidebar', 'subtle', 'primaryTint']],
  ['danger', ['surface', 'dangerTint']],
  ['success', ['surface', 'successTint']],
  ['warning', ['surface', 'warningTint']],
  ['noticeText', ['warningTint']],
  ['onFill', ['primaryFill', 'primaryFillHover', 'primaryFillPressed', 'dangerFill']],
];

describe.each([['light', light], ['dark', dark]])('%s colours', (_name, colors) => {
  it('keep text readable (4.5:1)', () => {
    const low = TEXT.flatMap(([text, grounds]) =>
      grounds.filter(ground => contrast(colors[text], colors[ground]) < 4.5).map(ground => `${text} on ${ground}: ${contrast(colors[text], colors[ground]).toFixed(2)}`),
    );
    expect(low).toEqual([]);
  });

  it('keep field borders visible (3:1)', () => {
    for (const ground of ['surface', 'subtle'] as const) expect(contrast(colors.fieldBorder, colors[ground])).toBeGreaterThanOrEqual(3);
  });
});
