import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import project from './project.json' with { type: 'json' };

const written = (html: string) => html.replaceAll('{{name}}', project.name).replaceAll('{{tagline}}', project.tagline);

export default defineConfig({
  root: fileURLToPath(new URL('./site', import.meta.url)),
  base: './',
  plugins: [{ name: 'project-name', transformIndexHtml: written }],
  assetsInclude: ['**/*.scad'],
  build: { outDir: '../dist', emptyOutDir: true, target: 'es2022', assetsInlineLimit: 0 },
  server: { fs: { allow: ['..'] } },
  worker: { format: 'es' },
});
