const WORDS = [
  'lorem',
  'ipsum',
  'dolor',
  'sit',
  'amet',
  'consectetur',
  'adipiscing',
  'elit',
  'sed',
  'do',
  'eiusmod',
  'tempor',
  'incididunt',
  'ut',
  'labore',
  'et',
  'dolore',
  'magna',
  'aliqua',
  'ut',
  'enim',
  'ad',
  'minim',
  'veniam',
  'quis',
  'nostrud',
  'exercitation',
  'ullamco',
  'laboris',
  'nisi',
  'ut',
  'aliquip',
  'ex',
  'ea',
  'commodo',
  'consequat',
  'duis',
  'aute',
  'irure',
  'dolor',
  'in',
  'reprehenderit',
  'in',
  'voluptate',
  'velit',
  'esse',
  'cillum',
  'dolore',
  'eu',
  'fugiat',
  'nulla',
  'pariatur',
  'excepteur',
  'sint',
  'occaecat',
  'cupidatat',
  'non',
  'proident',
  'sunt',
  'in',
  'culpa',
  'qui',
  'officia',
  'deserunt',
  'mollit',
  'anim',
  'id',
  'est',
  'laborum',
];

export type LoremUnit = 'paragraphs' | 'words' | 'bytes' | 'lists';

export interface UnitConfig {
  singular: string;
  plural: string;
  min: number;
  max: number;
  step: number;
}

export const UNIT_CONFIG: Record<LoremUnit, UnitConfig> = {
  paragraphs: { singular: 'paragraph', plural: 'paragraphs', min: 1, max: 20, step: 1 },
  words: { singular: 'word', plural: 'words', min: 10, max: 200, step: 1 },
  bytes: { singular: 'byte', plural: 'bytes', min: 100, max: 5000, step: 100 },
  lists: { singular: 'list item', plural: 'list items', min: 1, max: 20, step: 1 },
};

export const UNIT_ORDER: LoremUnit[] = ['paragraphs', 'words', 'bytes', 'lists'];

const rand = (max: number): number => Math.floor(Math.random() * max);

const sentenceWords = (wordCount: number): string[] => {
  const start = rand(WORDS.length - wordCount);
  return WORDS.slice(start, start + wordCount);
};

const sentence = (wordCount: number): string => {
  const words = sentenceWords(wordCount);
  const line = words.join(' ');
  return line.charAt(0).toUpperCase() + line.slice(1) + '.';
};

const paragraph = (sentences: number): string => {
  const parts: string[] = [];
  for (let i = 0; i < sentences; i++) parts.push(sentence(8 + rand(6)));
  return parts.join(' ');
};

const paragraphText = (): string => paragraph(3 + rand(4));

const generateParagraphs = (n: number): string => {
  const parts: string[] = [];
  for (let i = 0; i < n; i++) parts.push(paragraphText());
  return parts.join('\n\n');
};

const generateWords = (n: number): string => {
  const words: string[] = [];
  while (words.length < n) {
    sentenceWords(8 + rand(6)).forEach((w) => words.push(w));
  }
  return words.slice(0, n).join(' ');
};

const byteLength = (text: string): number => new TextEncoder().encode(text).length;

const generateBytes = (n: number): string => {
  let text = '';
  while (byteLength(text) < n) {
    text = text ? text + ' ' + paragraphText() : paragraphText();
  }
  // Slice by UTF-8 bytes, not UTF-16 units.
  return new TextDecoder().decode(new TextEncoder().encode(text).slice(0, n));
};

const generateLists = (n: number): string => {
  const parts: string[] = [];
  for (let i = 0; i < n; i++) parts.push('• ' + sentence(8 + rand(6)));
  return parts.join('\n');
};

export const generate = (n: number, u: LoremUnit): string => {
  if (u === 'words') return generateWords(n);
  if (u === 'bytes') return generateBytes(n);
  if (u === 'lists') return generateLists(n);
  return generateParagraphs(n);
};

export const clampCount = (n: number, cfg: UnitConfig): number =>
  Math.max(cfg.min, Math.min(cfg.max, n));

export interface LoremStats {
  chars: string;
  words: string;
  bytes: string;
}

export const loremStats = (text: string): LoremStats => ({
  chars: text.length.toLocaleString() + ' chars',
  words: text.split(/\s+/).filter(Boolean).length.toLocaleString() + ' words',
  bytes: byteLength(text).toLocaleString() + ' bytes',
});
