import { ARCHETYPES } from '../data/archetypes';
import { BACKEND_TIERS } from '../data/backendTiers';
import { SPECIALIST_LIBRARY } from '../data/specialists';
import { DESIGN_TASTE_SKILL } from '../skills/designTaste';
import { MOTION_CRAFT_SKILL } from '../skills/motionCraft';
import { DATA, project, setArchetype, setBackendTier, setBudgetMode } from '../state/store';
import type {
  ArchetypeKey,
  BackendTierKey,
  BudgetMode,
  CoreAgent,
  GateGuardLevel,
  SpecialistAgent
} from '../types';
import {
  esc,
  fillAgentPrompt,
  generateHooksJson,
  getActiveHooks,
  getAdaptedAuxFile,
  getAdaptedDocTemplate,
  getCoolifyDockerfile,
  getSecurityRuleText,
  hlPlaceholders,
  slugify
} from '../utils/templates';

export const $ = <T extends HTMLElement = HTMLElement>(s: string): T | null =>
  document.querySelector<T>(s);

let toastTimer: ReturnType<typeof setTimeout> | undefined;

export function toast(msg: string): void {
  const t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

function fallbackCopy(text: string, cb?: () => void): void {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
  } catch {
    // ignore clipboard fallback error
  }
  document.body.removeChild(ta);
  cb?.();
}

export function copyText(text: string, btn?: HTMLElement | null): void {
  const done = () => {
    if (btn) {
      const o = btn.textContent;
      btn.textContent = '✓ copiado';
      btn.classList.add('ok');
      setTimeout(() => {
        btn.textContent = o;
        btn.classList.remove('ok');
      }, 1300);
    }
    toast('Copiado al portapapeles');
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
  } else {
    fallbackCopy(text, done);
  }
}

export function renderPipeline(): void {
  const colors: Record<string, string> = {};
  DATA.agents.forEach((a) => {
    colors[a.id] = a.color;
  });
  const el = $('#pipe');
  if (!el) return;
  let h = '';
  DATA.pipeline.forEach((p, i) => {
    const [num, name, , , id] = p;
    h += `<span class="pchip"><b style="background:${colors[id] || '#888'}"></b>${esc(num)} ${esc(name)}</span>`;
    if (i < DATA.pipeline.length - 1) h += '<span class="parrow">→</span>';
  });
  el.innerHTML = h;
}

export function renderForm(): void {
  const formEl = $('#form');
  if (!formEl) return;

  const curArch = ARCHETYPES[project.archetype] || ARCHETYPES.custom;
  let h = '';

  // SECCION 00: ARQUETIPO DE PROYECTO
  h += `<details class="section" open><summary><span class="idx">00</span>Arquetipo del Proyecto (ECC)<span class="chev">›</span></summary><div class="fields">
    <div class="field" style="margin-top:4px">
      <label for="archSelect">Tipo de Proyecto &amp; Dominio</label>
      <select id="archSelect" class="arch-select">`;
  for (const k in ARCHETYPES) {
    const a = ARCHETYPES[k as ArchetypeKey];
    h += `<option value="${k}" ${project.archetype === k ? 'selected' : ''}>${a.emoji} ${esc(a.label)}</option>`;
  }
  h += `</select>
      <div class="arch-banner">
        <div class="arch-btitle">${curArch.emoji} ${esc(curArch.label)}</div>
        <div class="arch-bdesc">${esc(curArch.description)}</div>
      </div>
    </div>
  </div></details>`;

  // SECCIONES BASE (01 a 04)
  const sections: string[] = [];
  DATA.fields.forEach((f) => {
    if (!sections.includes(f.section)) sections.push(f.section);
  });

  sections.forEach((sec, idx) => {
    const fields = DATA.fields.filter((f) => f.section === sec);
    h += `<details class="section" open><summary><span class="idx">0${idx + 1}</span>${esc(sec)}<span class="chev">›</span></summary><div class="fields">`;
    fields.forEach((f) => {
      const val = (project[f.key] ?? '').toString();
      const id = 'f_' + f.key;
      h += `<div class="field"><label for="${id}">${esc(f.label)}</label>`;
      if (f.type === 'textarea') {
        h += `<textarea id="${id}" data-k="${f.key}" placeholder="${esc(f.placeholder)}">${esc(val)}</textarea>`;
      } else if (f.type === 'select') {
        h += `<select id="${id}" data-k="${f.key}">`;
        (f.options || []).forEach((o) => {
          h += `<option value="${esc(o)}" ${val === o ? 'selected' : ''}>${esc(o)}</option>`;
        });
        h += `</select>`;
      } else {
        h += `<input id="${id}" type="text" data-k="${f.key}" value="${esc(val)}" placeholder="${esc(f.placeholder)}">`;
      }
      if (f.help) h += `<div class="hint">${esc(f.help)}</div>`;
      h += `</div>`;
    });
    h += `</div></details>`;
  });

  // SECCION 05: DESPLIEGUE & PANEL /ADMIN
  const activeTier = BACKEND_TIERS[project.backendTier] || BACKEND_TIERS.sqlite_turso;
  const bMode = project.budgetMode || 'free_no_pause';
  const isFree = bMode === 'free_no_pause';
  h += `<details class="section" open><summary><span class="idx">05</span>Despliegue &amp; Panel /admin<span class="chev">›</span></summary><div class="fields">
    <div class="field" style="margin-top:4px">
      <label>Entorno de Despliegue &amp; Presupuesto</label>
      <div class="guard-row" style="margin-bottom:10px">
        <div class="guard-card ${bMode === 'free_no_pause' ? 'active' : ''}" data-budget="free_no_pause">
          <div class="gt" style="color:var(--success)">💸 100% Free</div>
          <div class="gd">Cloud $0 sin pausas (Turso, Convex, Neon)</div>
        </div>
        <div class="guard-card ${bMode === 'coolify_selfhosted' ? 'active' : ''}" data-budget="coolify_selfhosted">
          <div class="gt" style="color:var(--accent)">🐳 Coolify / VPS</div>
          <div class="gd">Self-hosted en tu Proxmox/VPS (+Dockerfile)</div>
        </div>
        <div class="guard-card ${bMode === 'paid_pro' ? 'active' : ''}" data-budget="paid_pro">
          <div class="gt" style="color:var(--accent2)">💳 Cloud Pro</div>
          <div class="gd">Planes pagos sin límite (Supabase Pro, etc.)</div>
        </div>
      </div>
      <div class="spec-item ${project.includeAdminPanel ? 'active' : ''}" id="adminPanelToggle">
        <input type="checkbox" ${project.includeAdminPanel ? 'checked' : ''}>
        <div class="spec-meta">
          <div class="spec-top">
            <span>🔐</span>
            <span style="color:var(--accent)">Incluir Panel Admin (<code>/admin</code>) editable por el cliente</span>
          </div>
          <div class="spec-desc">Agrega ruta protegida <code>/admin</code> (o <code>/wp-admin</code> + ACF) a <code>spec.md</code>, <code>plan.md</code> y <code>tasks.md</code>.</div>
        </div>
      </div>
      <div class="spec-item ${project.includeCraftAnythingMcp ? 'active' : ''}" id="craftMcpToggle">
        <input type="checkbox" ${project.includeCraftAnythingMcp ? 'checked' : ''}>
        <div class="spec-meta">
          <div class="spec-top">
            <span>🦀</span>
            <span style="color:var(--accent)">Incluir MCP Craft Anything (Study &amp; Verify)</span>
          </div>
          <div class="spec-desc">Inyecta <code>craft-anything-cli mcp</code> en <code>opencode.json</code> / <code>antigravity_mcp.json</code> y verificación de paridad visual en <code>/sdd-validate</code>.</div>
        </div>
      </div>
    </div>
  </div></details>`;

  // SECCION 06: MOTOR DE PERSISTENCIA (BD)
  h += `<details class="section" open><summary><span class="idx">06</span>Motor de Persistencia (BD)<span class="chev">›</span></summary><div class="fields">
    <div class="field" style="margin-top:4px">
      <label>Arquitectura de Backend Calibrada</label>
      <div class="backend-row">`;
  for (const bk in BACKEND_TIERS) {
    const bt = BACKEND_TIERS[bk as BackendTierKey];
    const isAct = project.backendTier === bk;
    const warnPause = isFree && !bt.freeSafe;
    const tagText =
      bMode === 'coolify_selfhosted' && bk === 'supabase'
        ? 'Self-Hosted en Coolify (Sin pausas)'
        : bMode === 'coolify_selfhosted' && bk === 'postgres_prisma'
          ? 'PostgreSQL propio en Coolify ($0)'
          : bt.freeNote;
    h += `<div class="backend-card ${isAct ? 'active' : ''}" data-backend="${bk}" style="${warnPause ? 'opacity:.72' : ''}">
      <div class="bt"><span>${bt.emoji}</span><span>${esc(bt.label.split('(')[0].trim())}</span></div>
      <div class="bd">${esc(bt.description)}</div>
      <span class="btag" style="${warnPause ? 'color:var(--accent2);background:rgba(255,0,127,.12)' : ''}">${esc(tagText)}</span>
    </div>`;
  }
  h += `</div>`;
  if (isFree && !activeTier.freeSafe) {
    h += `<div class="note" style="margin-top:8px;border-left-color:var(--accent2);background:rgba(255,0,127,.07)">⚠️ <b>Aviso:</b> Estás en modo <b>100% Free</b>, pero Supabase Free pausa proyectos tras 7 días inactivo. Cambia a <b>Turso</b>, <b>Convex</b> o <b>Neon</b>, o pasa a <b>Coolify / VPS</b>.</div>`;
  }
  h += `<div class="hint" style="margin-top:8px">Configuración activa: <b>${activeTier.emoji} ${esc(activeTier.label)}</b>. Adapta stack, .env, tareas y hooks automáticamente.</div>
    </div>
  </div></details>`;

  // SECCION 07: GUARDARRAILES GATEGUARD
  h += `<details class="section" open><summary><span class="idx">07</span>Guardarraíles GateGuard (ECC)<span class="chev">›</span></summary><div class="fields">
    <div class="field" style="margin-top:4px">
      <label>Nivel de Enforcement de Hooks</label>
      <div class="guard-row">
        <div class="guard-card ${project.gateGuardLevel === 'relaxed' ? 'active' : ''}" data-guard="relaxed">
          <div class="gt" style="color:var(--success)">🟢 Relajado</div>
          <div class="gd">Avisos y sugerencias no bloqueantes</div>
        </div>
        <div class="guard-card ${project.gateGuardLevel === 'standard' ? 'active' : ''}" data-guard="standard">
          <div class="gt" style="color:var(--accent)">🟡 Estándar</div>
          <div class="gd">Spec + Taste + Motion + Datos sensibles</div>
        </div>
        <div class="guard-card ${project.gateGuardLevel === 'strict' ? 'active strict' : ''}" data-guard="strict">
          <div class="gt" style="color:var(--accent2)">🔴 Estricto</div>
          <div class="gd">Enforcement total RLS + TDD + DevTools</div>
        </div>
      </div>
      <div class="hint">Define qué hooks de control se inyectan en <code>hooks.json</code> para OpenCode/Antigravity.</div>
    </div>
  </div></details>`;

  // SECCION 08: SQUAD DE ESPECIALISTAS
  h += `<details class="section" open><summary><span class="idx">08</span>Squad de Especialistas (ECC + Taste &amp; Motion)<span class="chev">›</span></summary><div class="fields">
    <div class="field" style="margin-top:4px">
      <label>Especialistas activos en el andamiaje (${project.activeSpecialists.length})</label>
      <div class="hint" style="margin-bottom:8px">Selecciona los roles de soporte que se empaquetan en <code>.opencode/agents/</code></div>`;

  SPECIALIST_LIBRARY.forEach((s) => {
    const isAct = project.activeSpecialists.includes(s.id);
    h += `<div class="spec-item ${isAct ? 'active' : ''}" data-spec="${s.id}">
      <input type="checkbox" ${isAct ? 'checked' : ''}>
      <div class="spec-meta">
        <div class="spec-top">
          <span>${s.emoji}</span>
          <span style="color:${s.color}">${esc(s.name)}</span>
          <span class="spec-badge">${s.id}</span>
        </div>
        <div class="spec-desc">${esc(s.tagline)}</div>
      </div>
    </div>`;
  });

  h += `</div></div></details>`;
  formEl.innerHTML = h;

  // Bind listeners
  formEl.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('[data-k]').forEach((el) => {
    const handler = (e: Event) => {
      const target = e.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
      const k = target.dataset.k;
      if (k) {
        project[k] = target.value;
        onChange();
      }
    };
    el.addEventListener('input', handler);
    el.addEventListener('change', handler);
  });

  const archSel = $<HTMLSelectElement>('#archSelect');
  if (archSel) {
    archSel.addEventListener('change', (e) => {
      const target = e.target as HTMLSelectElement;
      setArchetype(target.value as ArchetypeKey, false);
      renderAll();
      toast('Arquetipo: ' + (ARCHETYPES[project.archetype]?.label || project.archetype));
    });
  }

  formEl.querySelectorAll<HTMLElement>('[data-budget]').forEach((card) => {
    card.addEventListener('click', () => {
      const mode = card.dataset.budget as BudgetMode;
      setBudgetMode(mode);
      renderAll();
      toast(
        mode === 'free_no_pause'
          ? 'Despliegue: 100% Free (Sin Pausas)'
          : mode === 'coolify_selfhosted'
            ? 'Despliegue: Coolify Self-Hosted (+Dockerfile)'
            : 'Despliegue: Cloud Pro'
      );
    });
  });

  formEl.querySelectorAll<HTMLElement>('[data-backend]').forEach((card) => {
    card.addEventListener('click', () => {
      const bk = card.dataset.backend as BackendTierKey;
      setBackendTier(bk);
      const tier = BACKEND_TIERS[bk];
      renderAll();
      toast('Backend y Stack: ' + (tier ? tier.label.split('(')[0].trim() : bk));
    });
  });

  const adminToggle = $('#adminPanelToggle');
  if (adminToggle) {
    adminToggle.addEventListener('click', (e) => {
      const cb = adminToggle.querySelector('input')!;
      if (e.target !== cb) cb.checked = !cb.checked;
      project.includeAdminPanel = cb.checked;
      renderAll();
      toast(project.includeAdminPanel ? 'Panel /admin incluido en specs y tareas' : 'Panel /admin desactivado');
    });
  }

  const craftToggle = $('#craftMcpToggle');
  if (craftToggle) {
    craftToggle.addEventListener('click', (e) => {
      const cb = craftToggle.querySelector('input')!;
      if (e.target !== cb) cb.checked = !cb.checked;
      project.includeCraftAnythingMcp = cb.checked;
      renderAll();
      toast(
        project.includeCraftAnythingMcp
          ? 'MCP Craft Anything inyectado en config y /sdd-validate'
          : 'MCP Craft Anything desactivado'
      );
    });
  }

  formEl.querySelectorAll<HTMLElement>('[data-guard]').forEach((card) => {
    card.addEventListener('click', () => {
      project.gateGuardLevel = card.dataset.guard as GateGuardLevel;
      renderAll();
      toast('GateGuard: ' + project.gateGuardLevel.toUpperCase());
    });
  });

  formEl.querySelectorAll<HTMLElement>('[data-spec]').forEach((item) => {
    item.addEventListener('click', (e) => {
      const sid = item.dataset.spec!;
      const cb = item.querySelector('input')!;
      if (e.target !== cb) cb.checked = !cb.checked;
      if (cb.checked) {
        if (!project.activeSpecialists.includes(sid)) project.activeSpecialists.push(sid);
      } else {
        project.activeSpecialists = project.activeSpecialists.filter((x) => x !== sid);
      }
      item.classList.toggle('active', cb.checked);
      onChange();
    });
  });
}

export function renderDocs(): void {
  const docsEl = $('#docs');
  if (!docsEl) return;
  let h = '';
  DATA.docs.forEach((d, i) => {
    const tpl = getAdaptedDocTemplate(d.path, d.template);
    const filled = fillAgentPrompt(tpl);
    h += `<details class="doc" ${i === 0 ? 'open' : ''}>
      <summary><span class="chev">›</span><span class="fname">${esc(d.path.split('/').pop())}</span>
      <span class="fpath">${esc(d.path)}</span>
      <button class="copy" data-doc="${i}">⧉ copiar</button></summary>
      <div class="codewrap"><pre>${esc(filled)}</pre></div></details>`;
  });
  docsEl.innerHTML = h;
  docsEl.querySelectorAll<HTMLButtonElement>('[data-doc]').forEach((b) =>
    b.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const idx = +(b.dataset.doc || 0);
      const tpl = getAdaptedDocTemplate(DATA.docs[idx].path, DATA.docs[idx].template);
      copyText(fillAgentPrompt(tpl), b);
    })
  );
}

function renderAgentCard(a: CoreAgent | SpecialistAgent, idx: number): string {
  const chips = (a.restrictions || [])
    .map(([t, x]) => `<span class="chip ${t === 'x' ? 'x' : 'ok'}">${t === 'x' ? '✗' : '✓'} ${esc(x)}</span>`)
    .join('');
  const out = (a.output || []).map((x) => `<li>${esc(x)}</li>`).join('');
  const filledPrompt = fillAgentPrompt(a.prompt);
  return `<details class="agent" style="border-left-color:${a.color || '#00f0ff'}" ${idx === 0 ? 'open' : ''}>
    <summary><span class="emoji">${a.emoji}</span>
      <span><span class="nm" style="color:${a.color || '#00f0ff'}">${esc(a.name)}</span> <span class="lv">· ${esc(a.level || 'Subagent')}</span>
      <div class="tag">${esc(a.tagline)}</div></span>
      <span class="chev">›</span></summary>
    <div class="chips">${chips}</div>
    <div class="agent-body">
      <div class="mini" style="display:flex"><span>prompt de sistema</span>
        <button class="copy" data-prompt="${esc(filledPrompt)}">⧉ copiar prompt</button></div>
      <pre class="prompt">${hlPlaceholders(filledPrompt)}</pre>
      ${out ? `<div class="mini"><span>output esperado</span></div><ul class="outlist">${out}</ul>` : ''}
    </div></details>`;
}

export function renderAgents(): void {
  const el = $('#agents');
  if (!el) return;
  let h = '';
  const arch = ARCHETYPES[project.archetype] || ARCHETYPES.custom;

  const ideAg = DATA.agents.filter((a) => a.group === 'IDE (Antigravity)');
  h += `<div class="lvl"><div class="lvl-h"><span class="num">01</span><span class="nm">IDE (Antigravity)</span><span class="ds">Orquestador primario en tu editor de código.</span></div>`;
  ideAg.forEach((a) => {
    h += renderAgentCard(a, 0);
  });
  h += `</div>`;

  const cliAg = DATA.agents.filter((a) => a.group === 'Multiagente CLI (OpenCode)');
  h += `<div class="lvl"><div class="lvl-h"><span class="num">02</span><span class="nm">Núcleo Orquestador SDD (OpenCode)</span><span class="ds">Delegación de flujo estandarizado en terminal.</span></div>`;
  cliAg.forEach((a, i) => {
    h += renderAgentCard(a, i + 1);
  });
  h += `</div>`;

  const activeSpecs = SPECIALIST_LIBRARY.filter((s) => project.activeSpecialists.includes(s.id));
  h += `<div class="lvl"><div class="lvl-h"><span class="num">03</span><span class="nm">Squad Especialistas (${esc(arch.label)})</span><span class="ds">${activeSpecs.length} especialistas calibrados para este proyecto.</span></div>`;
  if (activeSpecs.length === 0) {
    h += `<div class="note" style="border-left-color:var(--muted)">No hay especialistas adicionales activados. Puedes agregarlos desde el formulario lateral (Sección 08).</div>`;
  } else {
    activeSpecs.forEach((s, i) => {
      h += renderAgentCard(s, i + 10);
    });
  }
  h += `</div>`;

  el.innerHTML = h;
  el.querySelectorAll<HTMLButtonElement>('[data-prompt]').forEach((b) =>
    b.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      copyText(b.dataset.prompt || '', b);
    })
  );
}

export function renderGateGuardTab(): void {
  const hooksEl = $('#hooks');
  if (!hooksEl) return;
  const hooks = getActiveHooks();
  const hooksJson = generateHooksJson();
  const tier = BACKEND_TIERS[project.backendTier] || BACKEND_TIERS.supabase;
  const arch = ARCHETYPES[project.archetype] || ARCHETYPES.custom;

  let h = `<div class="note" style="display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap">
    <span>GateGuard: <b>${project.gateGuardLevel.toUpperCase()}</b> · Arquetipo: <b>${esc(arch.label)}</b> · Backend: <b>${tier.emoji} ${esc(tier.shortTag)}</b></span>
    <button class="copy" id="copyHooksBtn">⧉ copiar hooks.json</button>
  </div>`;

  h += `<div class="hook-grid">`;
  hooks.forEach((hk) => {
    h += `<div class="hook-card">
      <div class="hook-top">
        <span class="hook-title">${esc(hk.name)}</span>
        <span class="hook-badge">${hk.level.toUpperCase()}</span>
      </div>
      <div class="hook-matcher">PreToolUse matcher: <code>${esc(hk.matcher)}</code></div>
      <div class="hook-desc">${esc(hk.description)}</div>
    </div>`;
  });
  h += `</div>`;

  h += `<details class="doc" open><summary><span class="chev">›</span>
    <span class="fname">.opencode/hooks/hooks.json</span>
    <button class="copy" id="copyHooksPreBtn">⧉ copiar JSON</button></summary>
    <div class="codewrap"><pre>${esc(hooksJson)}</pre></div></details>`;

  hooksEl.innerHTML = h;
  $('#copyHooksBtn')?.addEventListener('click', (e) => copyText(hooksJson, e.target as HTMLElement));
  $('#copyHooksPreBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    copyText(hooksJson, e.target as HTMLElement);
  });
}

export function renderMaster(): void {
  const el = $('#master');
  if (!el) return;
  const tier = BACKEND_TIERS[project.backendTier] || BACKEND_TIERS.sqlite_turso;
  const slug = slugify(project.projectName);
  const blocks: [string, string][] = [
    ['.env.example (Variables del Backend Activo)', tier.envTemplate]
  ];

  if (project.budgetMode === 'coolify_selfhosted') {
    blocks.push(['Dockerfile (Listo para Coolify Self-Hosted)', getCoolifyDockerfile(slug)]);
  }
  for (const [cfgPath, cfgContent] of Object.entries(tier.configFiles || {})) {
    blocks.push([cfgPath, cfgContent]);
  }

  blocks.push(['Comandos SDD (.opencode/commands/)', DATA.masterPrompt]);
  for (const v in DATA.orchVariants) {
    if (v.startsWith('opencode.json')) {
      blocks.push([v, getAdaptedAuxFile('opencode.json', DATA.orchVariants[v])]);
    } else if (v.startsWith('antigravity_mcp.json')) {
      blocks.push([v, getAdaptedAuxFile('antigravity_mcp.json', DATA.orchVariants[v])]);
    } else {
      blocks.push([v, DATA.orchVariants[v]]);
    }
  }

  blocks.push([
    '.antigravity/rules/01-sdd-principles.md',
    `# Reglas SDD (Principios)\n\n1. Spec primero, código después.\n2. Requisitos funcionales redactados en EARS (CUANDO / SI...ENTONCES / MIENTRAS).\n3. Cero tareas de más de 30 minutos.\n4. Actualizar MEMORY.md tras cada fase.`
  ]);
  blocks.push(['.antigravity/rules/02-security-data.md', getSecurityRuleText()]);
  blocks.push([
    '.antigravity/rules/03-stack-standards.md',
    `# Estándares de Stack\n\nStack: [STACK].\nPlataforma: [PLATFORM]. Color primario: [COLOR_PRIMARY].\nSeguir buenas prácticas del framework y tipado estricto.`
  ]);
  blocks.push(['.agents/skills/design-taste/SKILL.md (Leonxlnx Taste-Skill)', DESIGN_TASTE_SKILL]);
  blocks.push(['.agents/skills/motion-craft/SKILL.md (Emil Kowalski Craft)', MOTION_CRAFT_SKILL]);

  let h = '';
  blocks.forEach(([title, p], i) => {
    h += `<details class="doc" ${i === 0 ? 'open' : ''}><summary><span class="chev">›</span>
      <span class="fname">${esc(title)}</span>
      <button class="copy" data-master="${i}">⧉ copiar</button></summary>
      <div class="codewrap"><pre>${hlPlaceholders(fillAgentPrompt(p))}</pre></div></details>`;
  });
  el.innerHTML = h;
  el.querySelectorAll<HTMLButtonElement>('[data-master]').forEach((b) =>
    b.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const idx = +(b.dataset.master || 0);
      copyText(fillAgentPrompt(blocks[idx][1]), b);
    })
  );
}

export function renderKick(): void {
  const el = $('#kick');
  if (!el) return;
  const name = project.projectName ? ' · ' + project.projectName : '';
  let h = `<p style="font-family:var(--sans);font-weight:700;font-size:16px;margin-bottom:14px">Protocolo paso a paso${esc(name)}</p>`;
  DATA.kickoff.forEach((blk, i) => {
    const [time, num, title, mode, groups] = blk;
    let body = '';
    groups.forEach(([gh, items]) => {
      body += `<div class="mini" style="margin-top:14px"><span>${esc(gh.replace(/^\/\/\s*/, ''))}</span></div><ul class="checks">`;
      items.forEach((it) => {
        body += `<li><input type="checkbox"><span>${esc(it)}</span></li>`;
      });
      body += `</ul>`;
    });
    h += `<details class="ko" ${i === 0 ? 'open' : ''}><summary>
      <span class="time">${esc(time)}</span>
      <span class="ttl">${esc(num)} · ${esc(title)}</span>
      <span class="mode">${esc(mode)}</span><span class="chev">›</span></summary>
      <div class="ko-body">${body}</div></details>`;
  });
  el.innerHTML = h;
}

export function updateCounter(): void {
  const tot = DATA.fields.length;
  const filled = DATA.fields.filter((f) => (project[f.key] ?? '').toString().trim()).length;
  const fillc = $('#fillc');
  if (fillc) fillc.textContent = `${filled}/${tot}`;

  const totalAgents = DATA.agents.length + project.activeSpecialists.length;
  const activeHooks = getActiveHooks().length;

  const stAgents = $('#stAgents');
  const bAgents = $('#bAgents');
  const stHooks = $('#stHooks');
  const bHooks = $('#bHooks');
  if (stAgents) stAgents.textContent = String(totalAgents);
  if (bAgents) bAgents.textContent = String(totalAgents);
  if (stHooks) stHooks.textContent = String(activeHooks);
  if (bHooks) bHooks.textContent = String(activeHooks);
}

export function renderContextStrip(): void {
  const el = $('#ctxStrip');
  if (!el) return;
  const arch = ARCHETYPES[project.archetype] || ARCHETYPES.custom;
  const tier = BACKEND_TIERS[project.backendTier] || BACKEND_TIERS.sqlite_turso;
  const bMode = project.budgetMode || 'free_no_pause';
  const modePill =
    bMode === 'coolify_selfhosted'
      ? '🐳 Coolify / VPS'
      : bMode === 'paid_pro'
        ? '💳 Cloud Pro'
        : '💸 100% Free';
  const modeClass =
    bMode === 'coolify_selfhosted' ? 'accent' : bMode === 'paid_pro' ? 'pro' : 'free';
  const warnSupabase = bMode === 'free_no_pause' && !tier.freeSafe;

  el.innerHTML = `
    <span class="ctx-pill accent">${arch.emoji} ${esc(arch.label.split('(')[0].trim())}</span>
    <span class="ctx-pill ${modeClass}">${modePill}</span>
    <span class="ctx-pill ${warnSupabase ? 'warn' : ''}">${tier.emoji} ${esc(tier.label.split('(')[0].trim())}</span>
    <span class="ctx-pill">🛡️ ${project.gateGuardLevel.toUpperCase()}</span>
    ${project.includeAdminPanel ? '<span class="ctx-pill accent">🔐 /admin ON</span>' : ''}
    ${project.includeCraftAnythingMcp ? '<span class="ctx-pill accent">🦀 Craft MCP</span>' : ''}
    <span class="ctx-pill">🤖 ${project.activeSpecialists.length} especialistas</span>
  `;
}

let raf: number | null = null;
export function onChange(): void {
  if (raf) cancelAnimationFrame(raf);
  raf = requestAnimationFrame(() => {
    renderContextStrip();
    renderDocs();
    renderAgents();
    renderGateGuardTab();
    renderMaster();
    renderKick();
    updateCounter();
  });
}

export function renderAll(): void {
  renderForm();
  renderContextStrip();
  renderDocs();
  renderAgents();
  renderGateGuardTab();
  renderMaster();
  renderKick();
  updateCounter();
}
