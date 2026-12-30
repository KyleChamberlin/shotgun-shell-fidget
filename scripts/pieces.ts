import { readFileSync } from 'node:fs';
import { relative } from 'node:path';
import { renderPart } from '../site/cad-job.ts';
import { complete, PARTS, type Plan, PRINTER } from '../site/design.ts';
import { checkBinaryStl, matchesPlan } from '../site/stl.ts';
import { sure } from '../site/typed.ts';
import { createEngine } from './openscad-engine.ts';
import { planner } from './planner.ts';

const MODEL = 'cad/model.scad';
const VALUE = /^(true|false|-?\d+(\.\d+)?|"[\w -]*")$/;

export interface Request {
  source: string;
  parts: string[];
  settings: string[];
  variants: string[];
}
export interface Piece {
  name: string;
  bytes: Uint8Array;
}

export const words = (value: string | undefined) => value?.split(/[\s,]+/).filter(Boolean) ?? [];

export function readSettings(settings: string[]) {
  return new Map(
    settings.map((setting) => {
      const [name, value] = [setting.slice(0, setting.indexOf('=')), setting.slice(setting.indexOf('=') + 1)];
      if (!/^\w+$/.test(name) || !VALUE.test(value)) throw Error(`${setting} is not a setting such as width=40.`);
      return [name, value] as const;
    }),
  );
}

function planFor(settings: Map<string, string>): Plan {
  const known = new Set(Object.keys(complete({})));
  for (const name of settings.keys()) if (!known.has(name)) throw Error(`${name} is not in cad/parameters.json.`);
  const plan = planner(complete(Object.fromEntries([...settings].map(([name, value]) => [name, Number(value)]))));
  if (plan.errors.length) throw Error(plan.errors.join('\n'));
  return plan;
}

export async function makePieces({ source, parts, settings, variants }: Request): Promise<Piece[]> {
  const given = readSettings(settings),
    plan = relative('.', source) === MODEL ? planFor(given) : null,
    printerOnly = new Set(PRINTER.map(({ name }) => name)),
    chosen = [...given].filter(([name]) => !printerOnly.has(name)).map(([name, value]) => `${name}=${value}`),
    text = readFileSync(source, 'utf8'),
    wanted = parts.length ? parts : PARTS.map(({ id }) => id),
    pieces: Piece[] = [];
  for (const id of wanted)
    for (const variant of variants.length ? variants : ['']) {
      const own = [`part="${id}"`, ...chosen, ...(variant ? [`variant=${Number(variant)}`] : [])],
        name = variant ? `${id}-${variant}` : id,
        bytes = await renderPart(
          createEngine,
          text,
          name,
          own.flatMap((setting) => ['-D', setting]),
        );
      if (plan) {
        const { size } = sure(
          plan.parts.find((part) => part.id === id),
          `The part ${id}`,
        );
        if (!matchesPlan(checkBinaryStl(bytes).size, size)) throw Error(`${id} differs from the plan: ${size} mm`);
      }
      pieces.push({ name, bytes });
    }
  return pieces;
}
