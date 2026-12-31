// SPDX-License-Identifier: MIT
import table from '../cad/hardware.json' with { type: 'json' };
import type { Config } from './design.ts';

interface Listing {
  label: string;
  qty: number;
  size: (string | number)[];
  listed: number[];
  link: string;
}
export interface Component {
  label: string;
  text: string;
  link: string | null;
}

const sized =
  (config: Config) =>
  ({ label, qty, size, listed, link }: Listing): Component => {
    const sides = size.map((side) => (typeof side === 'number' ? side : (config[side] ?? Number.NaN)));
    const known = sides.every(Number.isFinite);
    return {
      label,
      text: `${qty} × ${label}${known ? `, ${sides.join(' × ')} mm` : ''}`,
      link: sides.every((side, i) => side === listed[i]) ? link : null,
    };
  };

export const neededFor = (config: Config) => table.needed.map(sized(config));
export const testedFor = (config: Config) => table.tested.map(sized(config));
