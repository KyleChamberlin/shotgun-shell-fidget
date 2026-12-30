#!/usr/bin/env node
//MISE description="Make STL files with the engine of the site, checked against the plan"
//MISE depends=["build:core", "build:engine"]
//USAGE flag "--set <setting>" var=#true help="Another size, such as width=40; repeat as needed"
//USAGE flag "--source <file>" default="cad/model.scad" help="Another CAD file, such as a draft in out/"
//USAGE flag "--variants <numbers>" help="Make every part once per value of the setting variant, such as 0,1,2"
//USAGE flag "--out <dir>" default="out/stl" help="Folder for the files"
//USAGE arg "[parts]" var=#true help="Parts to make; every part when left out"
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { makePieces, words } from '../../../scripts/pieces.ts';
import { sure } from '../../../site/typed.ts';

const { usage_set, usage_source, usage_variants, usage_out, usage_parts } = process.env;
const out = sure(usage_out, 'usage_out');
mkdirSync(out, { recursive: true });
const pieces = await makePieces({
  source: sure(usage_source, 'usage_source'),
  parts: words(usage_parts),
  settings: words(usage_set),
  variants: words(usage_variants),
});
for (const { name, bytes } of pieces) {
  const file = join(out, `${name}.stl`);
  writeFileSync(file, bytes);
  console.log(file);
}
