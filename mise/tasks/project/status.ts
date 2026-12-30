#!/usr/bin/env node
//MISE description="List what the interview about this project still has to answer"
//USAGE flag "--check" help="Fail when the interview is marked as finished and something is missing"
//USAGE arg "[dir]" help="Project to look at" default="."
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isFields, sure } from '../../../site/typed.ts';

const OPEN = '*Not answered yet.*';
const STAGES = ['template', 'interviewed', 'modelled'];
const NEXT = new Map([
  ['template', 'Next: the interview, .agents/skills/start-project/SKILL.md'],
  ['interviewed', 'Next: the first prototype, .agents/skills/prototype/SKILL.md'],
  ['modelled', 'The CAD file holds the real design.'],
]);

const dir = sure(process.env.usage_dir, 'usage_dir');
const read = (file: string) => readFileSync(join(dir, file), 'utf8');
const project = JSON.parse(read('project.json'));
if (!isFields(project) || !STAGES.includes(String(project.stage)))
  throw Error(`stage in project.json has to be one of ${STAGES.join(', ')}.`);
const { name, stage } = project;

const open = ['docs/PROJECT.md', 'docs/REQUIREMENTS.md'].flatMap((file) =>
  read(file)
    .split(/^(?=## )/m)
    .filter((section) => section.includes(OPEN))
    .map((section) => `${file}: ${sure(section.split('\n')[0]).replace(/^#+ /, '')}`),
);
if (name === 'Untitled design') open.push('project.json: name, slug and tagline');
if (!read('README.md').startsWith(`# ${name}\n`)) open.push('README.md: still describes the template');

const finished = stage !== 'template';
if (process.env.usage_check !== 'true') {
  console.log(`Stage: ${stage}`);
  for (const gap of open) console.log(`Open: ${gap}`);
  console.log(sure(NEXT.get(String(stage))));
} else if (finished && open.length) {
  console.error(`The interview is marked as finished, but this is open:\n${open.join('\n')}`);
  process.exitCode = 1;
}
