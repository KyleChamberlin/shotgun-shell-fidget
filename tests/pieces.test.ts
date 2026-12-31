import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { type TestContext, test } from 'node:test';
import { makePieces, readSettings } from '../scripts/pieces.ts';
import { checkBinaryStl } from '../site/stl.ts';

const model = { source: 'cad/model.scad', parts: ['shell'], settings: [], variants: [] };

async function draft(t: TestContext, text: string) {
  const dir = await mkdtemp(join(tmpdir(), 'draft-'));
  t.after(() => rm(dir, { recursive: true }));
  const source = join(dir, 'draft.scad');
  await writeFile(source, text);
  return source;
}

test('a part is made in the size that was asked for', async () => {
  const [shell] = await makePieces({ ...model, settings: ['shell_d=20', 'bed_x=300'] });
  assert.equal(checkBinaryStl(shell?.bytes).size[0], 22);
});

test('a size the planner refuses is not made', async () => {
  await assert.rejects(makePieces({ ...model, settings: ['shell_d=900'] }), /Shell width: enter 13 to 24 mm/);
});

test('a size that does not exist is not ignored', async () => {
  await assert.rejects(makePieces({ ...model, settings: ['breadth=80'] }), /breadth is not in cad\/parameters\.json/);
});

test('a draft makes every variant of a part that is not in the design yet', async (t) => {
  const source = await draft(t, 'part = ""; variant = 0; if (part == "clip") cube(10 + variant);');
  const pieces = await makePieces({ source, parts: ['clip'], settings: [], variants: ['0', '2'] });
  assert.deepEqual(
    pieces.map(({ name, bytes }) => [name, checkBinaryStl(bytes).size[0]]),
    [
      ['clip-0', 10],
      ['clip-2', 12],
    ],
  );
});

test('a setting cannot carry code', () => {
  assert.throws(() => readSettings(['width=1;cube(9)']), /not a setting/);
});
