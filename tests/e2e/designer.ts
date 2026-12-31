import { readFile } from 'node:fs/promises';
import { test as base, expect, type Locator, type Page } from '@playwright/test';
import { unzipSync } from 'fflate';
import { sure } from '../../site/typed.ts';

export { expect };

const byRole = (page: Page) => ({
  makeButton: page.getByRole('button', { name: 'Make my parts' }),
  cancelButton: page.getByRole('button', { name: 'Cancel' }),
  kitButton: page.getByRole('button', { name: 'Download all' }),
  saveButton: page.getByRole('button', { name: 'Save design' }),
  checks: page.getByRole('status'),
  problem: page.getByRole('alert'),
  needed: page.getByRole('list', { name: 'You also need' }).getByRole('listitem'),
  tested: page.getByRole('list', { name: 'Still being tested' }).getByRole('listitem'),
  picture: page.locator('#viewer canvas'),
});

export class Designer {
  readonly page: Page;
  readonly on: ReturnType<typeof byRole>;
  constructor(page: Page) {
    this.page = page;
    this.on = byRole(page);
  }
  async open() {
    await this.page.goto('./');
    await expect(this.on.checks).toHaveText('These sizes work.');
  }
  size(label: string) {
    return this.page.getByRole('spinbutton', { name: `${label} (mm)`, exact: true });
  }
  shop(component: string) {
    return this.page.getByRole('link', { name: `${component} on Amazon`, exact: true });
  }
  async choose(sizes: Readonly<Record<string, number | ''>>) {
    for (const [label, value] of Object.entries(sizes)) await this.size(label).fill(String(value));
  }
  async make() {
    await this.on.makeButton.click();
    await expect(this.on.checks).toHaveText('Your parts are ready.', { timeout: 60_000 });
  }
  async download(button: Locator) {
    const [download] = await Promise.all([this.page.waitForEvent('download'), button.click()]);
    return { name: download.suggestedFilename(), bytes: new Uint8Array(await readFile(await download.path())) };
  }
  async downloadKit() {
    return unzipSync((await this.download(this.on.kitButton)).bytes);
  }
  async openDesign(text: string) {
    const file = { name: 'design.json', mimeType: 'application/json', buffer: Buffer.from(text) };
    await this.page.getByLabel('Design file').setInputFiles(file);
  }
  async replaceModel(source: string) {
    await this.page.route('**/model*.scad', (route) => route.fulfill({ body: source }));
  }
}

export const test = base.extend<{ designer: Designer }>({
  designer: async ({ page, baseURL }, use) => {
    const problems: string[] = [];
    const home = new URL(sure(baseURL, 'baseURL')).origin;
    page.on('pageerror', (error) => problems.push(`uncaught: ${error}`));
    page.on('request', (request) => {
      const { protocol, origin } = new URL(request.url());
      if (protocol.startsWith('http') && origin !== home) problems.push(`left the site: ${request.url()}`);
    });
    await use(new Designer(page));
    expect(problems).toEqual([]);
  },
});
