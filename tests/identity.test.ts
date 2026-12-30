import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { sure } from '../site/typed.ts';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const [identity, style, viewer, guide] = [
  'site/identity.css',
  'site/style.css',
  'site/viewer.ts',
  'docs/IDENTITY.md',
].map(read) as [string, string, string, string];
const tokens = new Map([...identity.matchAll(/^ {2}(--[\w-]+): ([^;]+);/gm)].map(([, name, value]) => [name, value]));
const colours = (name: string) => [...sure(tokens.get(name), name).matchAll(/#[0-9a-f]{6}/g)].map(([hex]) => hex);
const light = (hex: string) =>
  [1, 3, 5]
    .map((at) => Number.parseInt(hex.slice(at, at + 2), 16) / 255)
    .map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4))
    .reduce((sum, part, i) => sum + part * sure([0.2126, 0.7152, 0.0722][i]), 0);
const contrast = (a: string, b: string) => {
  const [dark, bright] = [light(a), light(b)].toSorted((x, y) => x - y);
  return (sure(bright) + 0.05) / (sure(dark) + 0.05);
};

for (const [front, back, least] of [
  ['--ink', '--paper', 4.5],
  ['--ink', '--bench', 4.5],
  ['--soft', '--paper', 4.5],
  ['--soft', '--bench', 4.5],
  ['--next', '--paper', 4.5],
  ['--next', '--bench', 4.5],
  ['--on-next', '--next', 4.5],
  ['--trouble', '--paper', 4.5],
  ['--edge', '--paper', 3],
] as const)
  test(`${front} can be seen on ${back} by day and by night`, () => {
    for (const [i, colour] of colours(front).entries())
      assert(
        contrast(colour, sure(colours(back)[i])) >= least,
        `${colour}: ${contrast(colour, sure(colours(back)[i]))}`,
      );
  });

test('the stylesheet takes every colour and text size from a token', () => {
  assert.deepEqual(style.match(/#[0-9a-f]{3,8}\b(?=[^{]*;)|rgba?\(|font-size: \d/gi), null);
});

test('every token is used, and explained in the guide', () => {
  for (const name of tokens.keys()) {
    assert(`${style}${viewer}`.includes(sure(name)), `${name} is not used`);
    assert(guide.includes(`\`${name}\``), `${name} is not in docs/IDENTITY.md`);
  }
});
