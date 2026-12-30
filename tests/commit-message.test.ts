import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';

let dir: string;
before(async () => {
  dir = await mkdtemp(join(tmpdir(), 'commit-message-'));
});
after(() => rm(dir, { recursive: true }));

async function lint(message: string) {
  const file = join(dir, 'COMMIT_EDITMSG');
  await writeFile(file, message);
  const { status, stderr } = spawnSync('mise', ['run', '--quiet', 'lint:commit-message', file], { encoding: 'utf8' });
  return { status, stderr };
}

for (const [name, message] of [
  ['a subject alone', 'Reject lids wider than the tray\n'],
  ['a subject and wrapped body', `Reject wide lids\n\n${'x'.repeat(72)}\n`],
  ['a colon later in the subject', 'Document the lid: closed by its rim\n'],
  ['a long URL in the body', `Pin the engine\n\nhttps://example.com/${'x'.repeat(80)}\n`],
  ['git comments and the verbose diff', `Reject wide lids\n# ${'x'.repeat(80)}\n# --- >8 ---\n${'+'.repeat(90)}\n`],
  ["git's own revert subject", `Revert "Reject lids that are wider than the tray they have to close"\n`],
  ['a fixup awaiting autosquash', 'fixup! Reject lids wider than the tray\n'],
] as const)
  test(`commit message accepted: ${name}`, async () => {
    assert.deepEqual(await lint(message), { status: 0, stderr: '' });
  });

for (const [name, message, complaint] of [
  ['conventional type', 'feat: reject wide lids\n', /conventional/i],
  ['conventional type, scope and break', 'Fix(cad)!: reject wide lids\n', /conventional/i],
  ['subject over 50 characters', `${'X'.repeat(51)}\n`, /51 characters/],
  ['lower-case subject', 'reject wide lids\n', /capital/i],
  ['trailing full stop', 'Reject wide lids.\n', /full stop/i],
  ['no blank line before the body', 'Reject wide lids\nThey jam.\n', /blank/i],
  ['unwrapped body', `Reject wide lids\n\n${'word '.repeat(15)}\n`, /line 3.*72/i],
  ['empty message', '# only a comment\n', /empty/i],
] as const)
  test(`commit message rejected: ${name}`, async () => {
    const { status, stderr } = await lint(message);
    assert.notEqual(status, 0);
    assert.match(stderr, complaint);
  });
