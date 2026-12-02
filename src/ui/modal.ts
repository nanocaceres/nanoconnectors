import { EXTRACTOR_PROMPT, WEB_REVERSE_MCP_PROMPT, WEB_REVERSE_WP_PROMPT } from '../prompts/extractors';
import { applyProjectData, project } from '../state/store';
import { $, copyText, renderAll, toast } from './renderers';

let currentModalTab = 1;

function switchModalTab(tabNum: number): void {
  currentModalTab = tabNum;
  const t1 = $('#tabOpt1');
  const t2 = $('#tabOpt2');
  const p1 = $('#modalPanelOpt1');
  const p2 = $('#modalPanelOpt2');
  const i1 = $<HTMLTextAreaElement>('#aiJsonInput');
  const i2 = $<HTMLTextAreaElement>('#aiJsonInputWp');

  if (tabNum === 1) {
    t1?.classList.add('active');
    t2?.classList.remove('active');
    if (p1) p1.style.display = 'block';
    if (p2) p2.style.display = 'none';
    i1?.focus();
  } else {
    t1?.classList.remove('active');
    t2?.classList.add('active');
    if (p1) p1.style.display = 'none';
    if (p2) p2.style.display = 'block';
    i2?.focus();
  }
}

export function initModal(): void {
  const aiModal = $('#aiModal');
  const closeModal = () => aiModal?.classList.remove('open');

  $('#tabOpt1')?.addEventListener('click', () => switchModalTab(1));
  $('#tabOpt2')?.addEventListener('click', () => switchModalTab(2));

  $('#openAiModal')?.addEventListener('click', () => {
    aiModal?.classList.add('open');
    if (currentModalTab === 1) $<HTMLTextAreaElement>('#aiJsonInput')?.focus();
    else $<HTMLTextAreaElement>('#aiJsonInputWp')?.focus();
  });

  $('#closeAiModal')?.addEventListener('click', closeModal);
  $('#cancelAiModal')?.addEventListener('click', closeModal);
  aiModal?.addEventListener('click', (e) => {
    if (e.target === aiModal) closeModal();
  });

  $('#copyExtractorBtn')?.addEventListener('click', (e) =>
    copyText(EXTRACTOR_PROMPT, e.target as HTMLElement)
  );
  $('#copyReverseWpBtn')?.addEventListener('click', (e) =>
    copyText(WEB_REVERSE_WP_PROMPT, e.target as HTMLElement)
  );
  $('#copyReverseMcpBtn')?.addEventListener('click', (e) =>
    copyText(WEB_REVERSE_MCP_PROMPT, e.target as HTMLElement)
  );

  $('#applyAiJson')?.addEventListener('click', () => {
    const i1 = $<HTMLTextAreaElement>('#aiJsonInput');
    const i2 = $<HTMLTextAreaElement>('#aiJsonInputWp');
    const valOpt1 = (i1?.value || '').trim();
    const valOpt2 = (i2?.value || '').trim();
    let raw = currentModalTab === 2 ? valOpt2 || valOpt1 : valOpt1 || valOpt2;

    if (!raw) {
      toast('Pega primero el JSON generado por la IA');
      return;
    }
    raw = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      applyProjectData(parsed);
      if (i1) i1.value = '';
      if (i2) i2.value = '';
      closeModal();
      renderAll();
      toast('✓ Proyecto, Squad & GateGuard aplicados: ' + (project.projectName || 'proyecto'));
    } catch {
      toast('Error en formato JSON: revisa llaves y comillas');
    }
  });
}
