// SPDX-License-Identifier: MIT
import { CAD_VERSION, designFile, type Plan } from './design.ts';
import { neededFor } from './hardware.ts';
import type { Meshes } from './kit-maker.ts';
import { sure } from './typed.ts';

export type Files = Record<string, Uint8Array | string>;

export const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;

export function kitFiles(plan: Plan, meshes: Meshes, documents: Record<string, string>): Files {
  const list = plan.parts.map(({ id, label, qty, size }) => `${qty} × ${label}: stl/${id}.stl, ${size.join(' × ')} mm`);
  const bought = neededFor(plan.config).map(({ text, link }) => (link ? `${text}: ${link}` : text));
  return {
    ...Object.fromEntries(plan.parts.map(({ id }) => [`stl/${id}.stl`, sure(meshes.get(id), id)])),
    ...documents,
    'design.json': json(designFile(plan.config)),
    'print-list.txt': `Parts version ${CAD_VERSION}. This is a prototype.\nPrint every file as it lies, without supports and without scaling it.\n\n${list.join('\n')}\n\nYou also need:\n${bought.join('\n')}\n`,
  };
}
