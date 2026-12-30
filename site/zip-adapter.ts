// SPDX-License-Identifier: MIT
import { strToU8, zipSync } from 'fflate';
import type { Files } from './kit.ts';

const bytesOf = (data: Uint8Array | string) => (typeof data === 'string' ? strToU8(data) : data);

export const archive = (files: Files) =>
  zipSync(Object.fromEntries(Object.entries(files).map(([name, data]) => [name, bytesOf(data)])), { level: 3 });
