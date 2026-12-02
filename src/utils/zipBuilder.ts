import JSZip from 'jszip';
import { BACKEND_TIERS } from '../data/backendTiers';
import { SPECIALIST_LIBRARY } from '../data/specialists';
import { DESIGN_TASTE_SKILL } from '../skills/designTaste';
import { MOTION_CRAFT_SKILL } from '../skills/motionCraft';
import { DATA, downloadBlob, project, today } from '../state/store';
import {
  agentMarkdown,
  fillAgentPrompt,
  generateHooksJson,
  getAdaptedAuxFile,
  getAdaptedDocTemplate,
  getCoolifyDockerfile,
  getSecurityRuleText,
  slugify
} from './templates';

export async function buildZip(): Promise<string> {
  const zip = new JSZip();
  const slug = slugify(project.projectName);
  const root = zip.folder(slug)!;
  const tier = BACKEND_TIERS[project.backendTier] || BACKEND_TIERS.supabase;

  // Documentos base (adaptados al arquetipo y motor de persistencia)
  DATA.docs.forEach((d) => {
    const tpl = getAdaptedDocTemplate(d.path, d.template);
    root.file(d.path, fillAgentPrompt(tpl));
  });

  // Archivos auxiliares con .env.example y MCP adaptados
  for (const n in DATA.aux) {
    if (n === '.env.example') {
      root.file(n, tier.envTemplate);
    } else {
      root.file(n, getAdaptedAuxFile(n, DATA.aux[n]));
    }
  }

  // Archivos de configuración específicos del backend tier
  for (const [cfgPath, cfgContent] of Object.entries(tier.configFiles || {})) {
    root.file(cfgPath, fillAgentPrompt(cfgContent));
  }

  // Dockerfile y .dockerignore para Coolify Self-Hosted
  if (project.budgetMode === 'coolify_selfhosted') {
    root.file('Dockerfile', getCoolifyDockerfile(slug));
    root.file('.dockerignore', `node_modules\n.next\ndist\n.git\n.env\n.env.local\n`);
  }

  // Agentes Core
  const ag = root.folder('docs/agents-reference')!;
  DATA.agents.forEach((a) => ag.file(`${a.id}.md`, agentMarkdown(a)));

  // Especialistas activos en .opencode/agents/
  const opencodeAgents = root.folder('.opencode/agents')!;
  project.activeSpecialists.forEach((sid) => {
    const sp = SPECIALIST_LIBRARY.find((x) => x.id === sid);
    if (sp) {
      const mdContent = `---
description: ${sp.tagline}
mode: subagent
---
${fillAgentPrompt(sp.prompt)}
`;
      opencodeAgents.file(`${sp.id}.md`, mdContent);
      ag.file(`${sp.id}.md`, agentMarkdown(sp));
    }
  });

  // Hooks GateGuard
  const opencodeHooks = root.folder('.opencode/hooks')!;
  opencodeHooks.file('hooks.json', generateHooksJson());

  // Reglas Modulares en .antigravity/rules/
  const antigravityRules = root.folder('.antigravity/rules')!;
  antigravityRules.file(
    '01-sdd-principles.md',
    fillAgentPrompt(
      `# Reglas SDD (Principios)\n\n1. Spec primero, código después.\n2. Requisitos funcionales en EARS.\n3. TDD estricto.`
    )
  );
  antigravityRules.file('02-security-data.md', fillAgentPrompt(getSecurityRuleText()));
  antigravityRules.file(
    '03-stack-standards.md',
    fillAgentPrompt(
      `# Estándares de Stack\n\nStack: [STACK].\nPlataforma: [PLATFORM]. Color: [COLOR_PRIMARY].`
    )
  );

  // Skills de Taste & Motion (Emil Kowalski + Leonxlnx)
  const skillsDir = root.folder('.agents/skills')!;
  if (
    project.activeSpecialists.includes('ui-motion-designer') ||
    ['landing_brand', 'portfolio', 'wordpress_site'].includes(project.archetype)
  ) {
    skillsDir.file('motion-craft/SKILL.md', MOTION_CRAFT_SKILL);
  }
  if (
    project.activeSpecialists.includes('taste-art-director') ||
    ['landing_brand', 'portfolio', 'ecommerce', 'wordpress_site'].includes(project.archetype)
  ) {
    skillsDir.file('design-taste/SKILL.md', DESIGN_TASTE_SKILL);
  }

  // Configuración JSON reimportable
  root.file(
    'project.config.json',
    JSON.stringify(
      {
        ...project,
        exportedAt: today,
        generator: 'nanoconnectors',
        version: '3.0.0'
      },
      null,
      2
    )
  );

  const blob = await zip.generateAsync({ type: 'blob' });
  downloadBlob(blob, `${slug}.zip`);
  return `${slug}.zip`;
}
