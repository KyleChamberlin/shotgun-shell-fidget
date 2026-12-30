// SPDX-License-Identifier: MIT
import table from '../cad/parameters.json' with { type: 'json' };
import { isFields } from './typed.ts';

export type Size = [x: number, y: number, z: number];
export type Config = Record<string, number>;
export interface Parameter {
  name: string;
  label: string;
  group: string;
  hint: string;
  unit: string;
  default: number;
  min: number;
  max: number;
  step: number;
  options?: string[];
}
export interface Part {
  id: string;
  label: string;
  qty: number;
  size: Size;
}
export interface Plan {
  config: Config;
  errors: string[];
  parts: Part[];
}
export type Planner = (config: Config) => Plan;

export const CAD_VERSION = table.cad_version;
export const PARTS: { id: string; label: string }[] = table.parts;
export const MEASUREMENTS: Parameter[] = table.parameters;
export const PRINTER: Parameter[] = table.printer.map((side) => ({
  ...side,
  group: 'Printer',
  hint: '',
  unit: 'mm',
  step: 1,
}));
export const PRESETS: { label: string; config: Partial<Config> }[] = table.presets;
const READABLE: string[] = [CAD_VERSION, ...table.readable_versions];

export function complete(given: unknown): Config {
  const values = isFields(given) ? given : {};
  return Object.fromEntries(
    [...MEASUREMENTS, ...PRINTER].map(({ name, default: standard }) => {
      const value = values[name];
      return [name, typeof value === 'number' ? value : standard];
    }),
  );
}

export function scadArgs(config: Config, part: string) {
  const values = complete(config);
  return ['-D', `part="${part}"`, ...MEASUREMENTS.flatMap(({ name }) => ['-D', `${name}=${values[name]}`])];
}

export const designFile = (config: Config) => ({ schema_version: 1, cad_version: CAD_VERSION, config });

export function readDesign(file: unknown): Config {
  if (!isFields(file) || file.schema_version !== 1 || !isFields(file.config)) throw Error('This is not a design file.');
  if (!READABLE.includes(String(file.cad_version)))
    throw Error(`This design was made for version ${file.cad_version} of the parts. This page makes ${CAD_VERSION}.`);
  return complete(file.config);
}
