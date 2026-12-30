import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createEngine } from '../scripts/openscad-engine.ts';
import { planner } from '../scripts/planner.ts';
import { renderPart } from '../site/cad-job.ts';
import { type Config, complete, type Size, scadArgs } from '../site/design.ts';
import { SIZE_TOLERANCE_MM } from '../site/stl.ts';
import { sure } from '../site/typed.ts';
import { source } from './cad-engine.ts';

const out = sure(process.argv[2], 'The output folder');
const designs = JSON.parse(readFileSync(new URL('./designs.json', import.meta.url), 'utf8')) as {
  config: Config;
  refused_by: string[];
}[];
const parts: { file: string; size: Size; args: string[] }[] = [];
for (const [i, { config, refused_by }] of designs.entries()) {
  if (refused_by.length) continue;
  const plan = planner(complete(config));
  for (const { id, label, size } of plan.parts) {
    const file = `${i + 1}-${id}.stl`,
      args = scadArgs(plan.config, id);
    writeFileSync(join(out, file), await renderPart(createEngine, source, label, args));
    parts.push({ file, size, args });
  }
}
console.log(JSON.stringify({ tolerance: SIZE_TOLERANCE_MM, parts }));
