import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createEngine } from '../scripts/openscad-engine.ts';
import { complete, scadArgs } from '../site/design.ts';
import { sure } from '../site/typed.ts';

const NOTHING = 'nothing';
const SLOT_MM = 1000;
export const source = readFileSync(new URL('../cad/model.scad', import.meta.url), 'utf8');

const quietEngine = () => createEngine({ noInitialRun: true, print() {}, printErr() {} });

export async function evaluate(config: unknown, query = '') {
  const { FS, callMain } = await quietEngine();
  FS.writeFile('/input.scad', `${source}\n${query}`);
  callMain(['/input.scad', '-o', '/out.echo', ...scadArgs(complete(config), NOTHING)]);
  return new TextDecoder().decode(FS.readFile('/out.echo'));
}

type Point = [x: number, y: number, z: number];
const signedVolume = ([a, b, c]: [Point, Point, Point]) =>
  (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6;

export async function overlaps(config: unknown, poses: string[]) {
  const { FS, callMain } = await quietEngine();
  const probes = poses.map(
    (pose, i) => `translate([${(i + 1) * SLOT_MM},0,0]) { translate([0,0,5000]) cube(1); intersection() { ${pose} } }`,
  );
  FS.writeFile('/input.scad', [source, ...probes].join('\n'));
  const output = ['--backend', 'Manifold', '--export-format', 'binstl', '-o', '/out.stl'];
  callMain(['/input.scad', ...output, ...scadArgs(complete(config), NOTHING)]);
  const view = new DataView(FS.readFile('/out.stl').buffer);
  const volumes = poses.map(() => -1);
  for (let at = 84; at < view.byteLength; at += 50) {
    const slot = Math.round(view.getFloat32(at + 12, true) / SLOT_MM);
    const corner = (offset: number): Point => {
      const axis = (shift: number) => view.getFloat32(at + offset + shift, true);
      return [axis(0) - slot * SLOT_MM, axis(4), axis(8)];
    };
    volumes[slot - 1] = sure(volumes[slot - 1]) + signedVolume([corner(12), corner(24), corner(36)]);
  }
  return volumes.map((volume) => Math.max(0, Number(volume.toFixed(3))));
}

export const clear = (volumes: number[]) =>
  assert.deepEqual(
    volumes,
    volumes.map(() => 0),
    'the parts overlap',
  );
export const blocked = (volumes: number[]) => assert(Math.min(...volumes) > 0, `nothing stops the part: ${volumes}`);
