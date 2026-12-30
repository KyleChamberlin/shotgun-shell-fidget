// SPDX-License-Identifier: MIT
import type { Job, JobNews } from './cad-job.ts';
import { type Part, type Plan, scadArgs } from './design.ts';
import { type Bytes, checkBinaryStl, matchesPlan } from './stl.ts';
import { sure } from './typed.ts';

export type Meshes = Map<string, Bytes>;
export interface KitWatch {
  signal: AbortSignal;
  onStart: (part: Part, done: number) => void;
}

export function makeKit({ config, parts }: Plan, source: string, { signal, onStart }: KitWatch) {
  const meshes: Meshes = new Map(),
    planned = (id: string) =>
      sure(
        parts.find((part) => part.id === id),
        `The part ${id}`,
      );
  return new Promise<Meshes>((resolve, reject) => {
    signal.throwIfAborted();
    const worker = new Worker(new URL('./cad-worker.ts', import.meta.url), { type: 'module' });
    const stop = (error: unknown) => {
      worker.terminate();
      reject(error);
    };
    const accept = (part: Part, bytes: Bytes) => {
      const { size } = checkBinaryStl(bytes);
      if (!matchesPlan(size, part.size))
        throw Error(`${part.label} dimensions differ from plan: ${size.map((x) => x.toFixed(2)).join(' × ')} mm.`);
      meshes.set(part.id, bytes);
    };
    signal.addEventListener('abort', () => stop(signal.reason), { once: true });
    worker.onerror = ({ message }) => stop(Error(message || 'The CAD engine did not start.'));
    worker.onmessage = ({ data }: MessageEvent<JobNews>) => {
      try {
        if (data.type === 'error') throw Error(data.message);
        if (data.type === 'progress') onStart(planned(data.part), meshes.size);
        if (data.type === 'part') accept(planned(data.part), data.bytes);
        if (data.type !== 'done') return;
        if (meshes.size !== parts.length) throw Error('Not every part was made.');
        worker.terminate();
        resolve(meshes);
      } catch (error) {
        stop(error);
      }
    };
    worker.postMessage({
      parts: parts.map(({ id, label }) => ({ id, label, settings: scadArgs(config, id) })),
      source,
    } satisfies Job);
  });
}
