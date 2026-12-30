// SPDX-License-Identifier: MIT
import { type Job, type JobNews, renderPart } from './cad-job.ts';
import { messageOf } from './typed.ts';

const tell = (news: JobNews, transfer: Transferable[] = []) => self.postMessage(news, { transfer });

self.onmessage = async ({ data }: MessageEvent<Job>) => {
  const { parts, source } = data;
  try {
    const { default: create } = await import('./cad-adapter.ts');
    for (const { id, label, settings } of parts) {
      tell({ type: 'progress', part: id });
      const bytes = await renderPart(create, source, label, settings);
      tell({ type: 'part', part: id, bytes }, [bytes.buffer]);
    }
    tell({ type: 'done' });
  } catch (error) {
    tell({ type: 'error', message: messageOf(error) });
  }
};
