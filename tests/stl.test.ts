import assert from 'node:assert/strict';
import test from 'node:test';
import { type Bytes, checkBinaryStl, dropCollapsedTriangles, isClosed, matchesPlan } from '../site/stl.ts';

const CORNERS = [
  [0, 0, 0],
  [10, 0, 0],
  [0, 20, 0],
  [0, 0, 30],
] as const;
const PYRAMID = [
  [0, 2, 1],
  [0, 1, 3],
  [1, 2, 3],
  [2, 0, 3],
] as const;

function stl(faces: readonly (readonly (0 | 1 | 2 | 3)[])[]): Bytes {
  const view = new DataView(new ArrayBuffer(84 + 50 * faces.length));
  view.setUint32(80, faces.length, true);
  for (const [i, face] of faces.entries())
    for (const [k, corner] of face.entries())
      for (const [axis, value] of CORNERS[corner].entries())
        view.setFloat32(84 + 50 * i + 12 + 12 * k + 4 * axis, value, true);
  return new Uint8Array(view.buffer);
}

test('a closed part is measured', () => {
  assert(isClosed(stl(PYRAMID)));
  assert.deepEqual(checkBinaryStl(stl(PYRAMID)), { triangles: 4, size: [10, 20, 30] });
});
test('a part with a hole is not closed', () => assert(!isClosed(stl(PYRAMID.slice(1)))));
test('a part with a face turned inside out is not closed', () =>
  assert(!isClosed(stl([[0, 1, 2], ...PYRAMID.slice(1)]))));
test('triangles without a surface are dropped', () =>
  assert.deepEqual(dropCollapsedTriangles(stl([[1, 1, 2], ...PYRAMID])), stl(PYRAMID)));
test('a cut-off file is refused', () => assert.throws(() => checkBinaryStl(stl(PYRAMID).slice(0, -1)), /length/));
test('a part may differ from the plan by a hundredth of a millimetre', () => {
  assert(matchesPlan([10, 20, 30.009], [10, 20, 30]));
  assert(!matchesPlan([10, 20, 30.02], [10, 20, 30]));
});
