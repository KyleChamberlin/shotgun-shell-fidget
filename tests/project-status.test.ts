import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { type TestContext, test } from 'node:test';

const OPEN = '*Not answered yet.*';
const answered = { 'docs/PROJECT.md': '# P\n\n## Who it is for\n\nKyle.\n', 'docs/REQUIREMENTS.md': '# R\n' };

async function status(t: TestContext, stage: string, files: Record<string, string>, ...flags: string[]) {
  const dir = await mkdtemp(join(tmpdir(), 'project-'));
  t.after(() => rm(dir, { recursive: true }));
  await mkdir(join(dir, 'docs'));
  const project = { name: 'Clip', stage };
  const all = { 'README.md': '# Clip\n', ...answered, ...files, 'project.json': JSON.stringify(project) };
  for (const [name, text] of Object.entries(all)) await writeFile(join(dir, name), text);
  return spawnSync('mise', ['run', '--quiet', 'project:status', ...flags, dir], { encoding: 'utf8' });
}

const gap = { 'docs/PROJECT.md': `# P\n\n## Who it is for\n\n${OPEN}\n\n## Goals\n\nOne.\n` };

test('an unfinished interview names the open questions and the next step', async (t) => {
  const { stdout } = await status(t, 'template', gap);
  assert.match(stdout, /Open: docs\/PROJECT\.md: Who it is for\n/);
  assert.doesNotMatch(stdout, /Goals/);
  assert.match(stdout, /start-project/);
});

test('an unfinished interview does not stop a commit', async (t) => {
  assert.equal((await status(t, 'template', gap, '--check')).status, 0);
});

test('an interview marked as finished with an open question stops the commit', async (t) => {
  const { status: code, stderr } = await status(t, 'interviewed', gap, '--check');
  assert.equal(code, 1);
  assert.match(stderr, /Who it is for/);
});

test('a finished interview needs a README about the project', async (t) => {
  const { status: code, stderr } = await status(t, 'interviewed', { 'README.md': '# Template\n' }, '--check');
  assert.equal(code, 1);
  assert.match(stderr, /README\.md/);
});

test('after a complete interview the prototype is next', async (t) => {
  const { stdout } = await status(t, 'interviewed', {});
  assert.doesNotMatch(stdout, /Open/);
  assert.match(stdout, /prototype/);
});
