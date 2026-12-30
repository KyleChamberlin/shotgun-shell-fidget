import test from 'node:test';
import { complete } from '../site/design.ts';
import { sure } from '../site/typed.ts';
import { blocked, clear, overlaps } from './cad-engine.ts';

const DIRECTIONS = Array.from({ length: 4 }, (_, i) => (i * Math.PI) / 2);
const pushed = (distance: number) =>
  DIRECTIONS.map((angle) => {
    const [x, y] = [Math.cos(angle) * distance, Math.sin(angle) * distance].map((side) => side.toFixed(6));
    return `tray(); translate([${x},${y},0]) lid_in_place();`;
  });

for (const config of [{}, { width: 30, depth: 30, height: 10 }, { wall: 6, height: 20, gap: 1 }]) {
  const gap = sure(complete(config).gap);
  const name = JSON.stringify(config);
  test(`the lid goes in freely, also when pushed aside by the whole gap: ${name}`, async () => {
    clear(await overlaps(config, ['tray(); lid_in_place();', ...pushed(gap - 0.001)]));
  });
  test(`the rim keeps the lid from sliding off: ${name}`, async () => {
    blocked(await overlaps(config, pushed(gap + 0.1)));
  });
}
