import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { type TestContext, test } from 'node:test';
import { layerAbove, pauseHeights, pausesFile, presetReader, readGcode } from '../scripts/orca.ts';

async function presets(t: TestContext) {
  const dir = await mkdtemp(join(tmpdir(), 'orca-'));
  t.after(() => rm(dir, { recursive: true }));
  for (const [path, preset] of Object.entries({
    'Other/process/common.json': { name: 'common', speed: '999' },
    'Maker/process/common.json': { name: 'common', speed: '100', walls: '2' },
    'Maker/process/standard.json': { name: 'standard', inherits: 'common', walls: '3' },
    'user/process/mine.json': { name: 'mine', inherits: 'standard', speed: '50' },
    'Maker/machine/printer.json': { name: 'printer', bed: '220', print_host: '' },
    'user/machine/my printer.json': { name: 'my printer', inherits: 'printer', bed: '210', print_host: '10.0.0.7' },
  })) {
    await mkdir(join(dir, path, '..'), { recursive: true });
    await writeFile(join(dir, path), JSON.stringify(preset));
  }
  return presetReader([join(dir, 'Other'), join(dir, 'Maker')], [join(dir, 'user')]);
}

test('a preset of your own is filled up from the presets of its maker', async (t) => {
  const { values, changed } = (await presets(t))('process', 'mine', { walls: '5' });
  assert.deepEqual(values, {
    speed: '50',
    walls: '5',
    name: 'mine',
    type: 'process',
    from: 'User',
    inherits: 'standard',
  });
  assert.deepEqual(changed.sort(), ['speed', 'walls']);
});

test('the address of the printer stays out of the project', async (t) => {
  const { values, changed } = (await presets(t))('machine', 'my printer');
  assert.equal(values.print_host, undefined);
  assert.deepEqual(changed, ['bed']);
});

test('a preset that does not exist is named', async (t) => {
  const read = await presets(t);
  assert.throws(() => read('filament', 'Moon dust'), /no filament preset called "Moon dust".*workshop\.json/);
});

test('time and weight are read, and G-code without them is no result', () => {
  const gcode = '; total filament used [g] = 10.63\n; estimated printing time (normal mode) = 23m 21s\n';
  assert.deepEqual(readGcode(gcode), { time: '23m 21s', grams: 10.63 });
  assert.throws(() => readGcode('; nothing\n'), /nothing was sliced/);
});

const LAYERS = { initial_layer_print_height: '0.24', layer_height: '0.2', print_sequence: 'by layer' };

test('a pause comes before the first layer above the height that was asked for', () => {
  assert.equal(layerAbove(2.84, LAYERS), 3.04);
  assert.equal(layerAbove(0.24, LAYERS), 0.44);
});

test('a pause in the middle of a layer would leave the chamber half closed, so it is refused', () => {
  assert.throws(() => layerAbove(2.9, LAYERS), /2\.9 mm is inside a layer.*2\.84 or 3\.04/);
});

test('pieces printed one after another cannot share a pause', () => {
  assert.throws(() => layerAbove(2.84, { ...LAYERS, print_sequence: 'by object' }), /by layer/);
});

test('every plate gets every pause', () => {
  const file = pausesFile(2, [3, 9.4]);
  assert.deepEqual(
    [...file.matchAll(/plate_info id="(\d)"|top_z="([\d.]+)" type="1"/g)].map(([, plate, z]) => plate ?? z),
    ['1', '3', '9.4', '2', '3', '9.4'],
  );
});

test('the heights at which G-code really pauses are read from it', () => {
  const gcode = ';Z:2.8\nG1 X1\n;Z:3\n;PAUSE_PRINT\nM600\nG1 X2\n;Z:3.2\n';
  assert.deepEqual(pauseHeights(gcode), [3]);
  assert.deepEqual(pauseHeights(';Z:3\n; machine_pause_gcode = M600\n'), []);
});
