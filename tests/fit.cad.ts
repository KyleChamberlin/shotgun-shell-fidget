import test from 'node:test';
import { complete } from '../site/design.ts';
import { sure } from '../site/typed.ts';
import { blocked, clear, overlaps } from './cad-engine.ts';

const SWING = [0, 5, 15, 30, 45, 60, 75, 95];
const CLOSE = 0.001;
const around = (distance: number, directions = 8) =>
  Array.from({ length: directions }, (_, i) => (i * 2 * Math.PI) / directions).map((angle) =>
    [Math.cos(angle) * distance, Math.sin(angle) * distance].map((side) => side.toFixed(6)),
  );
const moved = ([x, y, z]: (string | number | undefined)[], shape: string) => `translate([${x},${y},${z}]) ${shape}`;
const aside = (distance: number, height: number, shape: string) =>
  around(distance).map(([x, y]) => moved([x, y, height], shape));
const against = (fixed: string, poses: string[]) => poses.map((pose) => `${fixed} ${pose}`);
const steps = (from: number, to: number, by: number) =>
  Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => from + i * by);

for (const config of [
  {},
  { shell_d: 13, shell_h: 30, magnet_d: 4, magnet_h: 1, stock_l: 40, wall: 1.6, gap: 0.2, hinge_gap: 0.1 },
  { shell_d: 24, shell_h: 70, magnet_d: 10, magnet_h: 4, cover: 2, stock_l: 90, wall: 4, gap: 0.5, hinge_gap: 0.5 },
]) {
  const { gap, hinge_gap, shell_h } = complete(config);
  const room = sure(gap) - CLOSE,
    turning = sure(hinge_gap) - CLOSE,
    long = sure(shell_h);
  const name = JSON.stringify(config);
  test(`the shells slide in freely, also when pushed aside by the whole gap: ${name}`, async () => {
    const poses = [0.01, 1, long / 2, long].flatMap((lift) => aside(room, lift, 'shells_in_place();'));
    clear(await overlaps(config, against('barrels();', poses)));
  });
  test(`the shells rest on the floor of the barrels: ${name}`, async () => {
    blocked(await overlaps(config, ['barrels(); shells_in_place(-0.1);']));
  });
  test(`the floor below the shells has no holes: ${name}`, async () => {
    const pegs = [0, 3, 4, 5, 6].flatMap((distance) => aside(distance, 0, 'cylinder(d=0.5, h=0.4);'));
    const below = pegs.map((peg) => `barrels(); translate([pitch/2,0,0]) ${peg}`);
    blocked(await overlaps(config, below));
  });
  test(`the closed stock keeps the shells in: ${name}`, async () => {
    clear(await overlaps(config, ['stock_in_place(); shells_in_place(0.01);']));
    blocked(await overlaps(config, ['stock_in_place(); shells_in_place(1);']));
  });
  test(`the stock swings open past a right angle, also when the pin has play: ${name}`, async () => {
    const poses = SWING.flatMap((angle) => [
      `stock_in_place(${angle});`,
      ...around(turning, 4).map(([y, z]) => moved([0, y, z], `stock_in_place(${angle});`)),
    ]);
    clear(await overlaps(config, against('union() { barrels(); shells_in_place(0.01); }', poses)));
  });
  test(`the stock stops before it folds back onto the barrels: ${name}`, async () => {
    blocked(await overlaps(config, ['barrels(); stock_in_place(115);']));
  });
  test(`the shells come out straight past the open stock: ${name}`, async () => {
    const poses = steps(0, long, 5).map((lift) => `shells_in_place(${lift});`);
    clear(await overlaps(config, against('stock_in_place(95);', poses)));
  });
  test(`the pin turns in the barrels and is held by the stock: ${name}`, async () => {
    const poses = around(turning).map(([y, z]) => moved([0, y, z], 'pin_in_place();'));
    clear(await overlaps(config, against('barrels();', poses)));
    blocked(await overlaps(config, ['barrels(); translate([0,1,0]) pin_in_place();']));
    blocked(await overlaps(config, ['stock_in_place(); translate([0,0.05,0]) pin_in_place();']));
  });
}
