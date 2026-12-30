import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { sure } from '../site/typed.ts';

test('the page links to the source of exactly the CAD engine it brings along', () => {
  const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  const [, version] = sure(read('mise.toml').match(/\[tools\."http:openscad-wasm"\]\nversion = "([^"]+)"/));
  const page = read('site/index.html');
  assert(page.includes(`href="https://github.com/openscad/openscad/releases/tag/openscad-${version}"`));
  assert(page.includes(`OpenSCAD ${version}`));
});
