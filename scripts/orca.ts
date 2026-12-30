import { readdirSync, readFileSync } from 'node:fs';
import { basename, join, sep } from 'node:path';
import { type Fields, isFields } from '../site/typed.ts';

export type Kind = 'machine' | 'process' | 'filament';
export interface Preset {
  values: Fields;
  changed: string[];
}

const ABOUT_THE_PRESET = new Set(['name', 'type', 'from', 'inherits', 'version', 'setting_id', 'instantiation']);
const ABOUT_THE_NETWORK = /^print_?host|^printhost_/;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function presetReader(systemFolders: string[], userFolders: string[]) {
  const filesOf = (folder: string) =>
    readdirSync(folder, { recursive: true, encoding: 'utf8' })
      .filter((file) => file.endsWith('.json'))
      .map((file) => join(folder, file));
  const system = systemFolders.map(filesOf),
    user = userFolders.map(filesOf);

  function read(kind: Kind, name: string, near: string[] | undefined): { preset: Fields; files: string[] } {
    for (const files of [...(near ? [near] : []), ...user, ...system])
      for (const file of files)
        if (basename(file) === `${name}.json` && file.split(sep).includes(kind)) {
          const preset = JSON.parse(readFileSync(file, 'utf8'));
          if (isFields(preset) && preset.name === name) return { preset, files };
        }
    throw Error(`OrcaSlicer has no ${kind} preset called "${name}". Correct it in workshop.json.`);
  }

  function whole(kind: Kind, name: string, near?: string[]): { values: Fields; base: Fields } {
    const { preset, files } = read(kind, name, near),
      parent = typeof preset.inherits === 'string' && preset.inherits ? whole(kind, preset.inherits, files) : null,
      values = { ...parent?.values, ...preset };
    return { values, base: user.includes(files) && parent ? parent.base : values };
  }

  return (kind: Kind, name: string, overrides: Fields = {}): Preset => {
    const { values, base } = whole(kind, name),
      kept = Object.fromEntries(
        Object.entries({ ...values, ...overrides }).filter(([key]) => !ABOUT_THE_NETWORK.test(key)),
      );
    return {
      values: { ...kept, type: kind, name, from: 'User', inherits: base.name },
      changed: Object.keys(kept).filter(
        (key) => !ABOUT_THE_PRESET.has(key) && !key.endsWith('_settings_id') && !same(kept[key], base[key]),
      ),
    };
  };
}

export function readGcode(gcode: string) {
  const value = (label: string) => gcode.match(new RegExp(`^; ${label}[^=]*= (.+)$`, 'm'))?.[1];
  const [time, grams] = [value('estimated printing time'), value('total filament used \\[g\\]')];
  if (!time || !grams) throw Error('OrcaSlicer wrote no printing time or weight, so nothing was sliced.');
  return { time, grams: Number(grams) };
}

const tidy = (height: number) => Number(height.toFixed(3));

export function layerAbove(height: number, process: Fields) {
  if (process.print_sequence !== 'by layer') throw Error('A pause needs print_sequence "by layer" in workshop.json.');
  const [first, step] = [Number(process.initial_layer_print_height), Number(process.layer_height)],
    below = tidy(first + Math.floor(tidy((height - first) / step)) * step),
    above = tidy(below + step);
  if (below !== tidy(height)) throw Error(`${height} mm is inside a layer. Pause at ${below} or ${above} mm.`);
  return above;
}

export function pausesFile(plates: number, layers: number[]) {
  const pauses = layers
      .map((top) => `<layer top_z="${top}" type="1" extruder="1" color="" extra="" gcode=""/>`)
      .join(''),
    plate = (_: unknown, i: number) =>
      `<plate><plate_info id="${i + 1}"/>${pauses}<mode value="SingleExtruder"/></plate>`;
  return `<?xml version="1.0" encoding="utf-8"?>\n<custom_gcodes_per_layer>${Array.from({ length: plates }, plate).join('')}</custom_gcodes_per_layer>\n`;
}

export const pauseHeights = (gcode: string) =>
  [...gcode.matchAll(/^;Z:([\d.]+)$|^;PAUSE_PRINT$/gm)].flatMap(([line], i, all) =>
    line === ';PAUSE_PRINT' ? [Number(all[i - 1]?.[1])] : [],
  );
