// SPDX-License-Identifier: MIT
import type { Plan, Planner } from './design.ts';
import init, { plan_json } from './vendor/rust/planner.js';

export async function loadPlanner(wasm?: BufferSource): Promise<Planner> {
  await init(wasm && { module_or_path: wasm });
  return (config) => JSON.parse(plan_json(JSON.stringify(config))) as Plan;
}
