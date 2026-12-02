import './styles/main.css';
import { EXAMPLE_PRESETS } from './data/examples';
import {
  applyProjectData,
  exportConfig,
  loadPresetExample,
  project,
  resetProjectState
} from './state/store';
import { initModal } from './ui/modal';
import { $, copyText, onChange, renderAll, renderPipeline, toast } from './ui/renderers';
import { allDocsMarkdown, esc } from './utils/templates';
import { buildZip } from './utils/zipBuilder';

// Zoom controller
const zMinus = $('#zMinus');
const zReset = $('#zReset');
const zPlus = $('#zPlus');

function setScale(s: number): void {
  document.documentElement.style.setProperty('--font-scale', String(s));
  zMinus?.classList.toggle('active', s < 1);
  zReset?.classList.toggle('active', s === 1);
  zPlus?.classList.toggle('active', s > 1);
}

zMinus?.addEventListener('click', () => setScale(0.88));
zReset?.addEventListener('click', () => setScale(1));
zPlus?.addEventListener('click', () => setScale(1.15));

// Tabs
$('#tabs')?.addEventListener('click', (e) => {
  const t = (e.target as HTMLElement).closest<HTMLElement>('.tab');
  if (!t) return;
  document.querySelectorAll('.tab').forEach((x) => x.classList.remove('active'));
  document.querySelectorAll('.tabpanel').forEach((x) => x.classList.remove('active'));
  t.classList.add('active');
  const panel = $('#tab-' + t.dataset.tab);
  panel?.classList.add('active');
});

// Action buttons
$('#regen')?.addEventListener('click', () => {
  onChange();
  toast('Regenerado');
});

$('#zipBtn')?.addEventListener('click', async () => {
  try {
    const filename = await buildZip();
    toast(`Descargando ${filename} con Squad, Skills y Hooks`);
  } catch (err) {
    toast('Error al generar ZIP: ' + String(err));
  }
});

$('#exportBtn')?.addEventListener('click', () => {
  exportConfig();
  toast('Configuración exportada con Squad y GateGuard');
});

$('#importBtn')?.addEventListener('click', () => $<HTMLInputElement>('#fileInput')?.click());

$('#fileInput')?.addEventListener('change', (e) => {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const parsed = JSON.parse(String(r.result)) as Record<string, unknown>;
      applyProjectData(parsed);
      renderAll();
      toast('Config importada: ' + (project.projectName || ''));
    } catch {
      toast('JSON inválido');
    }
  };
  r.readAsText(file);
  input.value = '';
});

$('#copyAllDocs')?.addEventListener('click', (e) =>
  copyText(allDocsMarkdown(), e.target as HTMLElement)
);

// Examples dropdown
const exBtn = $('#loadExample');
const exMenu = $('#exampleMenu');

function toggleExampleMenu(force?: boolean): void {
  if (!exMenu || !exBtn) return;
  const open = force !== undefined ? force : !exMenu.classList.contains('open');
  exMenu.classList.toggle('open', open);
  exBtn.setAttribute('aria-expanded', String(open));
}

if (exMenu) {
  exMenu.innerHTML = EXAMPLE_PRESETS.map(
    (p) => `<button class="ex-item" type="button" data-example-id="${p.id}" role="menuitem">
      <span class="ex-ico">${p.emoji}</span>
      <span class="ex-info">
        <span class="ex-title">${esc(p.title)}</span>
        <span class="ex-sub">${esc(p.subtitle)}</span>
      </span>
    </button>`
  ).join('');

  exMenu.querySelectorAll<HTMLButtonElement>('[data-example-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = EXAMPLE_PRESETS.find((x) => x.id === btn.dataset.exampleId);
      if (!preset) return;
      loadPresetExample(preset);
      toggleExampleMenu(false);
      renderAll();
      toast(`Ejemplo cargado: ${preset.fields.projectName} (${preset.title})`);
    });
  });
}

exBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  toggleExampleMenu();
});

document.addEventListener('click', (e) => {
  if (!exMenu?.classList.contains('open')) return;
  const target = e.target as Node;
  if (!exMenu.contains(target) && target !== exBtn) toggleExampleMenu(false);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && exMenu?.classList.contains('open')) toggleExampleMenu(false);
});

$('#resetBtn')?.addEventListener('click', () => {
  resetProjectState();
  renderAll();
  toast('Formulario limpio');
});

// Initialize app
renderPipeline();
initModal();
renderAll();
