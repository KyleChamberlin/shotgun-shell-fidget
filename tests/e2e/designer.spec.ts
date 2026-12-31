import { complete, designFile } from '../../site/design.ts';
import { checkBinaryStl } from '../../site/stl.ts';
import { expect, test } from './designer.ts';

test.beforeEach(({ designer }) => designer.open());

test('someone changes a size and takes the whole kit home', async ({ designer }) => {
  await designer.choose({ 'Shell width': 20 });
  await designer.make();
  await expect(designer.on.picture).toBeVisible();
  const kit = await designer.downloadKit();
  expect(Object.keys(kit).sort()).toEqual([
    'LICENSE',
    'NOTICE',
    'design.json',
    'model.scad',
    'print-list.txt',
    'stl/barrels.stl',
    'stl/shell.stl',
    'stl/stock.stl',
  ]);
  expect(new TextDecoder().decode(kit['print-list.txt'])).toContain('1 × Steel dowel pin, 3 × 30 mm: https://');
  expect(checkBinaryStl(kit['stl/shell.stl']).size).toEqual([22, 22, 44]);
});

test('someone sees what to buy, and where', async ({ designer }) => {
  await expect(designer.on.needed).toHaveText([/6 × Magnet, 6 × 2 mm/, /1 × Steel dowel pin, 3 × 30 mm/]);
  await expect(designer.shop('Magnet')).toHaveAttribute('href', 'https://www.amazon.com/dp/B07KJ9H31P');
  await expect(designer.shop('Steel dowel pin')).toHaveAttribute('href', 'https://www.amazon.com/dp/B0DWSNNRV8');
  await expect(designer.on.tested).toHaveText([/1 × M5 ball plunger, 10 mm/]);
  await expect(designer.shop('M5 ball plunger')).toHaveAttribute('href', 'https://www.amazon.com/dp/B099JB4RD4');
});

test('magnets of another size are listed, without a link to the wrong ones', async ({ designer }) => {
  await designer.choose({ 'Magnet width': 8 });
  await expect(designer.on.needed.first()).toContainText('6 × Magnet, 8 × 2 mm');
  await expect(designer.shop('Magnet')).toHaveCount(0);
  await expect(designer.shop('Steel dowel pin')).toBeVisible();
});

test('one part can be downloaded by itself', async ({ designer, page }) => {
  await expect(page.getByRole('button', { name: 'Download Shell' })).toBeDisabled();
  await designer.make();
  const { bytes } = await designer.download(page.getByRole('button', { name: 'Download Shell' }));
  expect(checkBinaryStl(bytes).size).toEqual([20, 20, 44]);
});

for (const [mistake, sizes, advice] of [
  ['a size out of range', { 'Shell width': 900 }, 'Shell width: enter 13 to 24 mm.'],
  ['a size left empty', { 'Shell width': '' }, 'Shell width: enter 13 to 24 mm.'],
  ['sizes that do not go together', { 'Shell width': 14 }, 'Shell width: enter at least 15 mm'],
  [
    'a part too big for the printer',
    { 'Shell length': 70, 'Printer height': 70 },
    'Barrel block is too big for the printer.',
  ],
] as const)
  test(`${mistake} is explained and cannot be made`, async ({ designer }) => {
    await designer.choose(sizes);
    await expect(designer.on.checks).toContainText(advice);
    await expect(designer.on.makeButton).toBeDisabled();
  });

test('changing a size withdraws the files made for the old one', async ({ designer }) => {
  await designer.make();
  await designer.choose({ 'Shell length': 50 });
  await expect(designer.on.kitButton).toBeDisabled();
  await expect(designer.on.picture).toBeHidden();
});

test('making the parts can be cancelled', async ({ designer }) => {
  await designer.on.makeButton.click();
  await designer.on.cancelButton.click();
  await expect(designer.on.checks).toHaveText('These sizes work.');
  await expect(designer.on.kitButton).toBeDisabled();
  await expect(designer.on.makeButton).toBeEnabled();
});

for (const [fault, source, message] of [
  ['with a hole in it', 'polyhedron([[0,0,0],[60,0,0],[0,40,0],[0,0,25]], [[0,1,2],[0,3,1],[1,3,2]]);', 'has a hole'],
  ['a tenth of a millimetre too wide', 'cube([49.7, 34.5, 58.05]);', 'Barrel block dimensions differ from plan'],
  ['that the CAD engine refuses', 'assert(false, "broken source");', 'broken source'],
] as const)
  test(`a part ${fault} is never handed over, and making it again works`, async ({ designer, page }) => {
    await designer.replaceModel(source);
    await designer.on.makeButton.click();
    await expect(designer.on.problem).toContainText(message, { timeout: 60_000 });
    await expect(designer.on.kitButton).toBeDisabled();
    await page.unroute('**/model*.scad');
    await designer.make();
    await expect(designer.on.problem).toBeHidden();
  });

test('a saved design can be opened again', async ({ designer }) => {
  await designer.choose({ 'Shell length': 57 });
  const { bytes } = await designer.download(designer.on.saveButton);
  await designer.choose({ 'Shell length': 40 });
  await designer.openDesign(new TextDecoder().decode(bytes));
  await expect(designer.size('Shell length')).toHaveValue('57');
});

test('a design from another version of the parts is refused and changes nothing', async ({ designer }) => {
  await designer.openDesign(JSON.stringify({ ...designFile(complete({ shell_h: 57 })), cad_version: '0.0.1' }));
  await expect(designer.on.problem).toContainText('version 0.0.1');
  await expect(designer.size('Shell length')).toHaveValue('44');
});

test('a preset fills in its sizes', async ({ designer, page }) => {
  await page.getByLabel('Start from').selectOption('Slim shells');
  await expect(designer.size('Shell width')).toHaveValue('15');
});

test('without 3D graphics the files are still made', async ({ designer, page }) => {
  await page.evaluate(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await designer.make();
  await expect(designer.on.kitButton).toBeEnabled();
});

test('a phone shows the page without sideways scrolling', async ({ designer, page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await designer.make();
  await expect(designer.on.picture).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test('the licence of the CAD engine comes with the page', async ({ page }) => {
  const licence = page.getByRole('link', { name: 'GPL-2.0' });
  const answer = await page.request.get(await licence.evaluate((link: HTMLAnchorElement) => link.href));
  expect(await answer.text()).toContain('GNU GENERAL PUBLIC LICENSE');
});

for (const [screen, width] of [
  ['a desktop', 1280],
  ['a phone', 390],
] as const)
  test(`on ${screen} a ribbon leads to the template and hides nothing`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const ribbon = page.getByRole('link', { name: 'Made with 3dprint-project-template' });
    await expect(ribbon).toHaveAttribute('href', 'https://github.com/KyleChamberlin/3dprint-project-template');
    await ribbon.click({ trial: true });
    const [strip, title] = [await ribbon.boundingBox(), await page.getByRole('heading', { level: 1 }).boundingBox()];
    expect(strip && title && (title.x + title.width <= strip.x || title.y >= strip.y + strip.height)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
