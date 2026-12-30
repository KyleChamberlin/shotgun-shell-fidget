import { readFileSync } from 'node:fs';
import type { CreateEngine } from '../site/cad-job.ts';
import createOpenSCAD from '../site/vendor/openscad/openscad.js';

const wasm = new WebAssembly.Module(readFileSync(new URL('../site/vendor/openscad/openscad.wasm', import.meta.url)));

export const createEngine: CreateEngine = (options) =>
  createOpenSCAD({
    ...options,
    instantiateWasm(imports, done) {
      WebAssembly.instantiate(wasm, imports).then(done);
      return {};
    },
  });
