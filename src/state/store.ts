import baseDataJson from '../data/baseData.json';
import { ARCHETYPES } from '../data/archetypes';
import { BACKEND_TIERS } from '../data/backendTiers';
import type { ProjectExamplePreset } from '../data/examples';
import { SPECIALIST_LIBRARY } from '../data/specialists';
import type {
  ArchetypeKey,
  BackendTierKey,
  BaseData,
  BudgetMode,
  GateGuardLevel,
  ProjectState
} from '../types';
import { slugify } from '../utils/templates';

export const DATA = baseDataJson as unknown as BaseData;
export const today = new Date().toISOString().slice(0, 10);

export let project: ProjectState = createDefaultProject();

export function createDefaultProject(): ProjectState {
  return {
    ...DATA.defaults,
    archetype: 'custom',
    activeSpecialists: ['tdd-test-architect', 'build-error-resolver', 'code-simplifier'],
    gateGuardLevel: 'standard',
    backendTier: 'sqlite_turso',
    budgetMode: 'free_no_pause',
    includeAdminPanel: false,
    includeCraftAnythingMcp: false
  };
}

export function loadExampleProject(): void {
  project = {
    ...DATA.defaults,
    ...(DATA.example || {}),
    archetype: 'custom',
    activeSpecialists: ['tdd-test-architect', 'build-error-resolver', 'code-simplifier'],
    gateGuardLevel: 'standard',
    backendTier: 'sqlite_turso',
    budgetMode: 'free_no_pause',
    includeAdminPanel: false,
    includeCraftAnythingMcp: false
  };
}

export function loadPresetExample(preset: ProjectExamplePreset): void {
  const tier = BACKEND_TIERS[preset.backendTier];
  const filteredSpecs = tier?.agentsToDisable
    ? preset.activeSpecialists.filter((id) => !tier.agentsToDisable.includes(id))
    : [...preset.activeSpecialists];

  project = {
    ...DATA.defaults,
    ...preset.fields,
    archetype: preset.archetype,
    backendTier: preset.backendTier,
    budgetMode: tier?.freeSafe === false ? 'paid_pro' : 'free_no_pause',
    gateGuardLevel: preset.gateGuardLevel,
    activeSpecialists: filteredSpecs,
    includeAdminPanel: ['saas_b2b', 'ecommerce', 'wordpress_site'].includes(preset.archetype),
    includeCraftAnythingMcp: preset.archetype === 'wordpress_site'
  };
}

export function resetProjectState(): void {
  project = createDefaultProject();
}

export function setBackendTier(bk: BackendTierKey): void {
  project.backendTier = bk;
  const tier = BACKEND_TIERS[bk];
  if (tier) {
    project.stack = tier.defaultStack;
    if (tier.agentsToDisable) {
      project.activeSpecialists = project.activeSpecialists.filter(
        (id) => !tier.agentsToDisable.includes(id)
      );
    }
  }
}

export function setBudgetMode(mode: BudgetMode): void {
  project.budgetMode = mode;
  if (mode === 'free_no_pause' && project.backendTier === 'supabase') {
    setBackendTier('convex');
  }
}

export function setArchetype(archKey: ArchetypeKey, updateInputs = true): void {
  const arch = ARCHETYPES[archKey] || ARCHETYPES.custom;
  project.archetype = archKey;
  if (arch.defaultSquad) {
    project.activeSpecialists = [...arch.defaultSquad];
  }
  if (arch.gateGuard) {
    project.gateGuardLevel = arch.gateGuard;
  }
  if (arch.defaultBackend && BACKEND_TIERS[arch.defaultBackend]) {
    let targetBackend = arch.defaultBackend;
    if (project.budgetMode === 'free_no_pause' && targetBackend === 'supabase') {
      targetBackend = archKey === 'ecommerce' ? 'sqlite_turso' : 'convex';
    }
    setBackendTier(targetBackend);
  }
  if (updateInputs) {
    if (arch.defaultPlatform) project.platform = arch.defaultPlatform;
    if (arch.defaultRisks && !project.risks) project.risks = arch.defaultRisks;
    if (arch.defaultEntities && !project.entities) project.entities = arch.defaultEntities;
    if (arch.defaultRoles && !project.roles) project.roles = arch.defaultRoles;
    if (arch.defaultSensitiveData && !project.sensitiveData)
      project.sensitiveData = arch.defaultSensitiveData;
    if (arch.defaultUser && !project.user) project.user = arch.defaultUser;
    if (arch.defaultUserLevel && !project.userLevel) project.userLevel = arch.defaultUserLevel;
    if (arch.defaultFrequency && !project.frequency) project.frequency = arch.defaultFrequency;
    if (arch.defaultMainAction && !project.mainAction) project.mainAction = arch.defaultMainAction;
    if (arch.defaultVolume && !project.volume) project.volume = arch.defaultVolume;
  }
}

export function applyProjectData(rawObj: Record<string, unknown>): void {
  const clean: Record<string, string> = {};
  const validKeys = new Set(DATA.fields.map((f) => f.key));
  for (const k in rawObj) {
    if (!validKeys.has(k)) continue;
    let val = rawObj[k];
    if (Array.isArray(val)) val = val.join(k === 'risks' ? '\n' : ', ');
    if (val !== null && val !== undefined) clean[k] = String(val).trim();
  }

  const nextProject: ProjectState = {
    ...DATA.defaults,
    ...clean,
    archetype: 'custom',
    activeSpecialists: ['tdd-test-architect', 'build-error-resolver', 'code-simplifier'],
    gateGuardLevel: 'standard',
    backendTier: 'sqlite_turso',
    budgetMode: 'free_no_pause',
    includeAdminPanel: false,
    includeCraftAnythingMcp: false
  };

  if (typeof rawObj.includeAdminPanel === 'boolean') {
    nextProject.includeAdminPanel = rawObj.includeAdminPanel;
  } else if (rawObj.archetype && ['saas_b2b', 'ecommerce', 'wordpress_site'].includes(String(rawObj.archetype))) {
    nextProject.includeAdminPanel = true;
  }

  if (typeof rawObj.includeCraftAnythingMcp === 'boolean') {
    nextProject.includeCraftAnythingMcp = rawObj.includeCraftAnythingMcp;
  } else if (String(rawObj.archetype) === 'wordpress_site') {
    nextProject.includeCraftAnythingMcp = true;
  }

  const rawBudget = rawObj.budgetMode as BudgetMode | undefined;
  if (rawBudget && ['free_no_pause', 'coolify_selfhosted', 'paid_pro'].includes(rawBudget)) {
    nextProject.budgetMode = rawBudget;
  }

  const rawArch = rawObj.archetype as ArchetypeKey | undefined;
  if (rawArch && ARCHETYPES[rawArch]) {
    nextProject.archetype = rawArch;
  }

  if (Array.isArray(rawObj.suggestedSquad) && rawObj.suggestedSquad.length > 0) {
    nextProject.activeSpecialists = (rawObj.suggestedSquad as string[]).filter((id) =>
      SPECIALIST_LIBRARY.some((s) => s.id === id)
    );
  } else if (ARCHETYPES[nextProject.archetype]) {
    nextProject.activeSpecialists = [...ARCHETYPES[nextProject.archetype].defaultSquad];
  }

  const rawGuard = rawObj.gateGuardLevel as GateGuardLevel | undefined;
  if (rawGuard && ['relaxed', 'standard', 'strict'].includes(rawGuard)) {
    nextProject.gateGuardLevel = rawGuard;
  }

  const rawBackend = rawObj.backendTier as BackendTierKey | undefined;
  if (rawBackend && BACKEND_TIERS[rawBackend]) {
    nextProject.backendTier = rawBackend;
  } else if (ARCHETYPES[nextProject.archetype]?.defaultBackend) {
    nextProject.backendTier = ARCHETYPES[nextProject.archetype].defaultBackend;
  }

  if (nextProject.budgetMode === 'free_no_pause' && nextProject.backendTier === 'supabase') {
    nextProject.backendTier = nextProject.archetype === 'ecommerce' ? 'sqlite_turso' : 'convex';
    if (!clean.stack) {
      nextProject.stack = BACKEND_TIERS[nextProject.backendTier].defaultStack;
    }
  }

  const curTier = BACKEND_TIERS[nextProject.backendTier];
  if (curTier && curTier.agentsToDisable) {
    nextProject.activeSpecialists = nextProject.activeSpecialists.filter(
      (id) => !curTier.agentsToDisable.includes(id)
    );
  }

  project = nextProject;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 200);
}

export function exportConfig(): void {
  const slug = slugify(project.projectName);
  downloadBlob(
    new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' }),
    `${slug}.config.json`
  );
}
