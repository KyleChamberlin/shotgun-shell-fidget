#!/usr/bin/env node
//MISE description="Lay parts out in an OrcaSlicer project with the presets from workshop.json, and slice it as a check"
//MISE depends=["build:core", "build:engine"]
//USAGE flag "--set <setting>" var=#true help="Another size, such as width=40; repeat as needed"
//USAGE flag "--source <file>" default="cad/model.scad" help="Another CAD file, such as a draft in out/"
//USAGE flag "--variants <numbers>" help="Make every part once per value of the setting variant, such as 0,1,2"
//USAGE flag "--final" help="Print strong, with the settings of a finished part instead of a test piece"
//USAGE flag "--pause <heights>" help="Pause when the print is this many mm high, such as 2.8, to put magnets or nuts in before they are covered"
//USAGE flag "--name <name>" default="prototype" help="Name of the project file"
//USAGE flag "--open" help="Open the project in a new OrcaSlicer window; it is not sliced"
//USAGE arg "[parts]" var=#true help="Parts to print; every part when left out"
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import { type Kind, layerAbove, pauseHeights, pausesFile, presetReader, readGcode } from '../../../scripts/orca.ts';
import { makePieces, words } from '../../../scripts/pieces.ts';
import { isFields, sure } from '../../../site/typed.ts';

const APP = '/Applications/OrcaSlicer.app/Contents';
const SETTINGS = 'Metadata/project_settings.config';
const PLATES = 'Metadata/model_settings.config';
const PAUSES = 'Metadata/custom_gcode_per_layer.xml';
if (!existsSync(APP)) throw Error('OrcaSlicer is not in /Applications. Use mise run cad:export for STL files instead.');

const { usage_set, usage_source, usage_variants, usage_final, usage_pause, usage_name, usage_open, usage_parts } =
  process.env;
const foldersIn = (folder: string) =>
  readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map(({ name }) => join(folder, name));
const preset = presetReader(
  foldersIn(join(APP, 'Resources/profiles')),
  foldersIn(join(homedir(), 'Library/Application Support/OrcaSlicer/user')),
);
const workshop = JSON.parse(readFileSync('workshop.json', 'utf8'));
if (!isFields(workshop)) throw Error('workshop.json has to hold the names of the presets.');
const nameOf = (kind: Kind) => {
  const name = workshop[kind];
  if (typeof name !== 'string') throw Error(`workshop.json names no ${kind} preset.`);
  return name;
};
const strength = workshop[usage_final === 'true' ? 'final_part' : 'test_piece'];
const own = { ...(isFields(workshop.every_print) && workshop.every_print), ...(isFields(strength) && strength) };
const presets = {
  process: preset('process', nameOf('process'), own),
  filament: preset('filament', nameOf('filament')),
  machine: preset('machine', nameOf('machine')),
};
const pauses = words(usage_pause).map((height) => layerAbove(Number(height), presets.process.values));

const pieces = await makePieces({
  source: sure(usage_source, 'usage_source'),
  parts: words(usage_parts),
  settings: words(usage_set),
  variants: words(usage_variants),
});
const folder = resolve('out/print', sure(usage_name, 'usage_name')),
  work = join(folder, 'work'),
  project = join(folder, `${usage_name}.3mf`);
rmSync(folder, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
const files = pieces.map(({ name, bytes }) => {
  const file = join(folder, `${name}.stl`);
  writeFileSync(file, bytes);
  return file;
});
for (const [kind, { values }] of Object.entries(presets))
  writeFileSync(join(work, `${kind}.json`), JSON.stringify(values));

function orca(...args: string[]) {
  const { status, stdout, stderr } = spawnSync(join(APP, 'MacOS/OrcaSlicer'), args, { cwd: work, encoding: 'utf8' });
  if (status) throw Error(`OrcaSlicer stopped with ${status}:\n${(stdout + stderr).split('\n').slice(-12).join('\n')}`);
}
orca(
  ...['--load-settings', `${join(work, 'machine.json')};${join(work, 'process.json')}`],
  ...['--load-filaments', join(work, 'filament.json'), '--arrange', '1', '--outputdir', folder],
  ...['--export-3mf', `${usage_name}.3mf`, ...files],
);

const contents = unzipSync(readFileSync(project)),
  settings = JSON.parse(strFromU8(sure(contents[SETTINGS], SETTINGS)));
if (!isFields(settings)) throw Error(`${SETTINGS} has no settings.`);
settings.different_settings_to_system = Object.values(presets).map(({ changed }) => changed.join(';'));
contents[SETTINGS] = strToU8(JSON.stringify(settings, null, 2));
const plateCount = strFromU8(sure(contents[PLATES], PLATES)).split('<plate>').length - 1;
if (pauses.length) contents[PAUSES] = strToU8(pausesFile(plateCount, pauses));
writeFileSync(project, zipSync(contents));

orca('--slice', '0', '--outputdir', work, project);
const plates = readdirSync(work).filter((file) => file.endsWith('.gcode'));
if (!plates.length) throw Error('OrcaSlicer sliced nothing.');
for (const plate of plates.sort()) {
  const gcode = readFileSync(join(work, plate), 'utf8'),
    { time, grams } = readGcode(gcode),
    found = pauseHeights(gcode);
  if (found.join() !== pauses.join()) throw Error(`${plate} pauses before the layers ${found}, not before ${pauses}.`);
  console.log(
    `${plate.replace('.gcode', '')}: ${time}, ${grams} g${pauses.length ? `, pauses before the layers at ${pauses.join(' and ')} mm` : ''}`,
  );
}
rmSync(work, { recursive: true });
console.log(`${pieces.length} pieces for ${nameOf('machine')}: ${project}`);
if (usage_open === 'true') execFileSync('open', ['-n', '-a', 'OrcaSlicer', project]);
