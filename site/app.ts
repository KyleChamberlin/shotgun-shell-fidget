// SPDX-License-Identifier: MIT
import hardwareLicence from '../cad/LICENSE?url';
import modelFile from '../cad/model.scad?url';
import hardwareNotice from '../cad/NOTICE?url';
import project from '../project.json' with { type: 'json' };
import {
  type Config,
  complete,
  designFile,
  MEASUREMENTS,
  type Parameter,
  type Part,
  type Plan,
  type Planner,
  PRESETS,
  PRINTER,
  readDesign,
} from './design.ts';
import { $, the } from './dom.ts';
import { download, textAt } from './files.ts';
import { type Component, neededFor, testedFor } from './hardware.ts';
import { json, kitFiles } from './kit.ts';
import { type Meshes, makeKit } from './kit-maker.ts';
import { loadPlanner } from './planner.ts';
import { messageOf, sure } from './typed.ts';
import engineLicence from './vendor/openscad/COPYING?url';
import type { Viewer } from './viewer.ts';
import { archive } from './zip-adapter.ts';

const parameters = [...MEASUREMENTS, ...PRINTER],
  controls = new Map<string, HTMLInputElement | HTMLSelectElement>(),
  preset = the('preset', HTMLSelectElement),
  picker = the('file', HTMLInputElement),
  makeButton = the('make', HTMLButtonElement),
  zipButton = the('zip', HTMLButtonElement),
  progress = the('progress', HTMLProgressElement);
let planner: Planner | null = null,
  plan: Plan | null = null,
  meshes: Meshes | null = null,
  job: AbortController | null = null,
  viewer: Viewer | null = null;

the('engineLicence', HTMLAnchorElement).href = engineLicence;

function controlFor({ options, min, max, step }: Parameter) {
  if (options) {
    const select = document.createElement('select');
    options.forEach((label, i) => {
      select.add(new Option(label, String(min + i)));
    });
    return select;
  }
  const input = document.createElement('input');
  Object.assign(input, { type: 'number', inputMode: 'decimal', min, max, step });
  return input;
}

function fieldFor(parameter: Parameter) {
  const field = document.createElement('div'),
    label = document.createElement('label'),
    hint = document.createElement('small'),
    control = controlFor(parameter);
  controls.set(parameter.name, control);
  field.className = 'field';
  control.id = parameter.name;
  label.htmlFor = parameter.name;
  label.textContent = parameter.unit ? `${parameter.label} (${parameter.unit})` : parameter.label;
  hint.id = `${parameter.name}-hint`;
  hint.textContent = parameter.hint;
  control.setAttribute('aria-describedby', hint.id);
  field.append(label, hint, control);
  return field;
}

function buildForm() {
  for (const [group, members] of Map.groupBy(parameters, (parameter) => parameter.group)) {
    const set = document.createElement('fieldset'),
      legend = document.createElement('legend');
    legend.textContent = group;
    set.append(legend, ...members.map(fieldFor));
    $('fields').append(set);
  }
  preset.add(new Option('My own sizes', ''));
  PRESETS.forEach(({ label }, i) => {
    preset.add(new Option(label, String(i)));
  });
}

function writeForm(config: Config) {
  for (const [name, control] of controls) control.value = String(config[name]);
}

function readForm(): Config {
  const read = (control: HTMLInputElement | HTMLSelectElement) =>
    control instanceof HTMLInputElement ? control.valueAsNumber : Number(control.value);
  return Object.fromEntries([...controls].map(([name, control]) => [name, read(control)]));
}

function rowFor({ id, label, qty, size }: Part) {
  const row = document.createElement('li'),
    text = document.createElement('span'),
    button = document.createElement('button');
  text.textContent = `${qty} × ${label}, ${size.map((side) => Number(side.toFixed(1))).join(' × ')} mm`;
  button.type = 'button';
  button.textContent = 'Download';
  button.setAttribute('aria-label', `Download ${label}`);
  button.disabled = !meshes;
  button.addEventListener('click', () => {
    if (meshes) download(`${project.slug}-${id}.stl`, sure(meshes.get(id), label));
  });
  row.append(text, button);
  return row;
}

function componentRow({ label, text, link }: Component) {
  const row = document.createElement('li'),
    name = document.createElement('span');
  name.textContent = text;
  row.append(name);
  if (link) {
    const shop = document.createElement('a');
    Object.assign(shop, { href: link, target: '_blank', rel: 'noopener noreferrer', textContent: 'See on Amazon' });
    shop.setAttribute('aria-label', `${label} on Amazon`);
    row.append(shop);
  }
  return row;
}

function showHardware(config: Config) {
  $('needed').replaceChildren(...neededFor(config).map(componentRow));
  $('tested').replaceChildren(...testedFor(config).map(componentRow));
}

function render(problem = '') {
  const errors = plan?.errors ?? [];
  $('checks').replaceChildren(
    ...errors.map((error) => {
      const line = document.createElement('p');
      line.className = 'trouble';
      line.textContent = error;
      return line;
    }),
  );
  if (plan && !errors.length) $('checks').textContent = meshes ? 'Your parts are ready.' : 'These sizes work.';
  $('parts').replaceChildren(...(plan?.parts ?? []).map(rowFor));
  makeButton.disabled = !plan || errors.length > 0 || Boolean(job || meshes);
  zipButton.disabled = !meshes;
  makeButton.classList.toggle('next', !meshes);
  zipButton.classList.toggle('next', Boolean(meshes));
  the('save', HTMLButtonElement).disabled = !plan || errors.length > 0;
  $('cancel').hidden = !job;
  progress.hidden = !job;
  $('viewer').hidden = !(meshes && viewer);
  $('problem').hidden = !problem;
  $('problem').textContent = problem;
}

function change() {
  job?.abort();
  job = null;
  meshes = null;
  const config = readForm();
  plan = planner?.(config) ?? null;
  showHardware(config);
  render();
}

function start(config: Config) {
  writeForm(config);
  change();
}

async function showParts(made: Meshes) {
  $('viewer').hidden = false;
  if (!viewer) {
    const { Viewer } = await import('./viewer.ts');
    viewer = new Viewer($('viewer'));
  }
  viewer.show(made);
}

async function make() {
  const wanted = sure(plan, 'The plan'),
    own = new AbortController();
  job = own;
  progress.max = wanted.parts.length;
  progress.value = 0;
  render();
  try {
    const source = await textAt(modelFile);
    const made = await makeKit(wanted, source, {
      signal: own.signal,
      onStart: (part, done) => {
        progress.value = done;
        $('checks').textContent = `Making: ${part.label}`;
      },
    });
    own.signal.throwIfAborted();
    job = null;
    meshes = made;
    await showParts(made).catch((error: unknown) => console.warn('The parts cannot be shown in 3D.', error));
    if (meshes === made) render();
  } catch (error) {
    if (own.signal.aborted) return;
    job = null;
    render(messageOf(error));
  }
}

async function downloadKit() {
  const [made, wanted] = [sure(meshes, 'The kit'), sure(plan, 'The plan')];
  const documents = {
    'model.scad': await textAt(modelFile),
    LICENSE: await textAt(hardwareLicence),
    NOTICE: await textAt(hardwareNotice),
  };
  download(`${project.slug}.zip`, archive(kitFiles(wanted, made, documents)), 'application/zip');
}

const reporting = (action: () => Promise<void>) => () => {
  action().catch((error: unknown) => render(messageOf(error)));
};

buildForm();
preset.value = '0';
writeForm(complete({}));
$('form').addEventListener('input', ({ target }) => {
  if (target === preset || target === picker) return;
  preset.value = '';
  change();
});
$('form').addEventListener('submit', (event) => event.preventDefault());
preset.addEventListener('change', () => {
  const chosen = PRESETS[Number(preset.value)];
  if (preset.value && chosen) start(complete(chosen.config));
});
makeButton.addEventListener('click', make);
$('cancel').addEventListener('click', change);
zipButton.addEventListener('click', reporting(downloadKit));
$('save').addEventListener('click', () => {
  if (plan) download(`${project.slug}.json`, json(designFile(plan.config)), 'application/json');
});
$('open').addEventListener('click', () => picker.click());
picker.addEventListener(
  'change',
  reporting(async () => {
    const file = picker.files?.[0];
    if (!file) return;
    const config = readDesign(JSON.parse(await file.text()));
    picker.value = '';
    preset.value = '';
    start(config);
  }),
);
render();
planner = await loadPlanner();
change();
