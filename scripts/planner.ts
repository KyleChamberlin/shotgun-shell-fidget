import { readFileSync } from 'node:fs';
import { loadPlanner } from '../site/planner.ts';

export const planner = await loadPlanner(readFileSync(new URL('../site/vendor/rust/planner_bg.wasm', import.meta.url)));
