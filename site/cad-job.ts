// SPDX-License-Identifier: MIT
import { type Bytes, checkBinaryStl, dropCollapsedTriangles, isClosed } from './stl.ts';
import type { InitOptions, OpenSCAD } from './vendor/openscad/openscad.js';

export type CreateEngine = (options: InitOptions) => Promise<OpenSCAD>;
export interface Job {
  parts: { id: string; label: string; settings: string[] }[];
  source: string;
}
export type JobNews =
  | { type: 'progress'; part: string }
  | { type: 'part'; part: string; bytes: Bytes }
  | { type: 'done' }
  | { type: 'error'; message: string };

export async function renderPart(create: CreateEngine, source: string, label: string, settings: string[]) {
  const diagnostics: string[] = [];
  const log = (line: string) => diagnostics.push(line);
  const { FS, callMain } = await create({ noInitialRun: true, print: log, printErr: log });
  FS.writeFile('/input.scad', source);
  const output = ['--backend', 'Manifold', '--export-format', 'binstl', '-o', '/out.stl'];
  const code = callMain(['/input.scad', ...output, ...settings]);
  if (code || diagnostics.some((line) => /^\s*ERROR:/i.test(line)))
    throw Error(`OpenSCAD failed (${code}): ${diagnostics.slice(-6).join('\n')}`);
  const written = new Uint8Array(FS.readFile('/out.stl'));
  checkBinaryStl(written);
  const bytes = dropCollapsedTriangles(written);
  if (!isClosed(bytes))
    throw Error(`${label} could not be made: its surface has a hole. Change a measurement slightly and try again.`);
  return bytes;
}
