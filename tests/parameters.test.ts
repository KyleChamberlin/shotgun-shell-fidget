import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { planner } from '../scripts/planner.ts';
import { CAD_VERSION, complete, designFile, MEASUREMENTS, PARTS, PRESETS, readDesign } from '../site/design.ts';
import { neededFor } from '../site/hardware.ts';
import { sure } from '../site/typed.ts';
import { evaluate, source } from './cad-engine.ts';

const designs = JSON.parse(readFileSync(new URL('./designs.json', import.meta.url), 'utf8')) as {
  case: string;
  config: Record<string, number>;
  refused_by: ('planner' | 'cad')[];
}[];

test('the CAD file starts with the defaults and limits of the table', () => {
  const settings = sure(source.split('/* [Hidden] */')[0]);
  const written = [...settings.matchAll(/^(\w+) = ([-\d.]+); \/\/ \[(.+)\]$/gm)].map(([, name, standard, range]) => ({
    name,
    standard: Number(standard),
    range,
  }));
  const wanted = MEASUREMENTS.map(({ name, default: standard, min, max, step, options }) => ({
    name,
    standard,
    range: options ? options.map((label, i) => `${min + i}:${label}`).join(', ') : `${min}:${step}:${max}`,
  }));
  assert.deepEqual(written, wanted);
});

test('the CAD file offers exactly the parts of the table, and the assembly', () => {
  const [, offered] = sure(source.match(/^part = "\w+"; \/\/ \[(.+)\]$/m));
  assert.deepEqual(sure(offered).split(','), [...PARTS.map(({ id }) => id), 'assembly']);
});

for (const { label, config } of PRESETS)
  test(`the preset "${label}" can be made`, () => {
    assert.deepEqual(planner(complete(config)).errors, []);
  });

for (const { case: name, config, refused_by } of designs)
  test(`${name}: ${refused_by.length ? `refused by ${refused_by.join(' and ')}` : 'accepted'}`, async () => {
    const { errors } = planner(complete(config));
    assert.equal(errors.length > 0, refused_by.includes('planner'), errors.join());
    assert.equal(/ERROR: Assertion/.test(await evaluate(config)), refused_by.includes('cad'));
  });

test('a saved design opens again with the same sizes', () => {
  const config = complete({ shell_h: 51 });
  assert.deepEqual(readDesign(JSON.parse(JSON.stringify(designFile(config)))), config);
});

test('unknown fields and texts in a design file never reach the CAD file', () => {
  const config = readDesign({ ...designFile({}), config: { shell_d: '1; cube(9)', extra: 3 } });
  assert.deepEqual(config, complete({}));
});

test('a design for other parts is refused with both versions', () => {
  assert.throws(() => readDesign({ ...designFile({}), cad_version: '0.0.1' }), new RegExp(`0\\.0\\.1.*${CAD_VERSION}`));
});

test('the hinge is made for the pin that people are told to buy', () => {
  const fixed = (name: string) => Number(sure(source.match(new RegExp(`^${name} = ([\\d.]+);$`, 'm')))[1]);
  const pin = neededFor(complete({})).find(({ label }) => label === 'Steel dowel pin');
  assert.equal(pin?.text, `1 × Steel dowel pin, ${fixed('pin_d')} × ${fixed('pin_l')} mm`);
});
