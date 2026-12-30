#!/usr/bin/env node
//MISE description="Draw every part from above and below, and the assembly, to look at the shape"
//USAGE flag "--set <setting>" var=#true help="Another size, such as width=40; repeat as needed"
//USAGE flag "--source <file>" default="cad/model.scad" help="Another CAD file, such as a draft in out/"
//USAGE flag "--out <dir>" default="out/pictures" help="Folder for the pictures; cad/docs for the ones in the README"
//USAGE arg "[parts]" var=#true help="Parts to draw; every part and the assembly when left out"
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { readSettings, words } from '../../../scripts/pieces.ts';
import { PARTS } from '../../../site/design.ts';
import { sure } from '../../../site/typed.ts';

const VIEWS = { '': '60,0,30', '-below': '120,0,30' };
const { usage_set, usage_source, usage_out, usage_parts } = process.env;
const out = sure(usage_out, 'usage_out'),
  source = sure(usage_source, 'usage_source'),
  settings = [...readSettings(words(usage_set))].flatMap(([name, value]) => ['-D', `${name}=${value}`]),
  chosen = words(usage_parts);
mkdirSync(out, { recursive: true });
for (const part of chosen.length ? chosen : [...PARTS.map(({ id }) => id), 'assembly'])
  for (const [suffix, turn] of Object.entries(VIEWS)) {
    if (part === 'assembly' && suffix) continue;
    const picture = join(out, `${part}${suffix}.png`),
      look = ['--imgsize=1000,750', '--projection=o', '--colorscheme=Tomorrow', '--viewall', '--autocenter'];
    execFileSync(
      'openscad',
      ['-q', ...look, `--camera=0,0,0,${turn},300`, '-D', `part="${part}"`, ...settings, '-o', picture, source],
      { stdio: ['ignore', 'ignore', 'inherit'] },
    );
    console.log(picture);
  }
