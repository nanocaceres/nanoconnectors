export type GateGuardLevel = 'relaxed' | 'standard' | 'strict';
export type BudgetMode = 'free_no_pause' | 'coolify_selfhosted' | 'paid_pro';
export type BackendTierKey =
  | 'wordpress'
  | 'none'
  | 'sqlite_turso'
  | 'convex'
  | 'supabase'
  | 'postgres_prisma';
export type ArchetypeKey =
  | 'wordpress_site'
  | 'landing_brand'
  | 'social_network'
  | 'saas_b2b'
  | 'ecommerce'
  | 'portfolio'
  | 'custom';

export interface FieldDef {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'select';
  placeholder: string;
  help: string;
  section: string;
  options: string[] | null;
}

export interface TokenDef {
  token: string;
  field: string | null;
  isList?: boolean;
}

export interface DocTemplate {
  path: string;
  template: string;
}

export interface CoreAgent {
  id: string;
  emoji: string;
  name: string;
  group: string;
  level?: string;
  color: string;
  tagline: string;
  restrictions: [string, string][];
  prompt: string;
  output?: string[];
}

export interface SpecialistAgent {
  id: string;
  emoji: string;
  name: string;
  level: string;
  color: string;
  tagline: string;
  restrictions: [string, string][];
  prompt: string;
  output?: string[];
}

export interface ArchetypeConfig {
  key: ArchetypeKey;
  label: string;
  emoji: string;
  description: string;
  defaultStack: string;
  defaultPlatform: string;
  defaultUser: string;
  defaultUserLevel: string;
  defaultFrequency: string;
  defaultMainAction: string;
  defaultEntities: string;
  defaultRoles: string;
  defaultSensitiveData: string;
  defaultVolume: string;
  defaultRisks: string;
  defaultSquad: string[];
  gateGuard: GateGuardLevel;
  defaultBackend: BackendTierKey;
}

export interface BackendTierConfig {
  key: BackendTierKey;
  label: string;
  emoji: string;
  shortTag: string;
  freeSafe: boolean;
  freeNote: string;
  description: string;
  defaultStack: string;
  envTemplate: string;
  t1Template: string;
  agentsToDisable: string[];
  hooksToDisable: string[];
  configFiles: Record<string, string>;
}

export interface HookRule {
  id: string;
  name: string;
  matcher: string;
  level: GateGuardLevel;
  archetypes: string[];
  description: string;
  command: string;
}

export type KickoffGroup = [string, string[]];
export type KickoffBlock = [string, string, string, string, KickoffGroup[]];
export type PipelineStep = [string, string, string, string, string];

export interface BaseData {
  fields: FieldDef[];
  defaults: Record<string, string>;
  example: Record<string, string>;
  agents: CoreAgent[];
  docs: DocTemplate[];
  orchVariants: Record<string, string>;
  masterPrompt: string;
  pipeline: PipelineStep[];
  kickoff: KickoffBlock[];
  tokens: TokenDef[];
  agentReplacements: Record<string, string>;
  aux: Record<string, string>;
}

export interface ProjectState {
  [key: string]: unknown;
  projectName?: string;
  problem?: string;
  mvp?: string;
  clientOrPersonal?: string;
  deadline?: string;
  user?: string;
  userLevel?: string;
  frequency?: string;
  mainAction?: string;
  platform?: string;
  entities?: string;
  roles?: string;
  sensitiveData?: string;
  volume?: string;
  stack?: string;
  colorPrimary?: string;
  risks?: string;
  archetype: ArchetypeKey;
  activeSpecialists: string[];
  gateGuardLevel: GateGuardLevel;
  backendTier: BackendTierKey;
  budgetMode: BudgetMode;
  includeAdminPanel: boolean;
  includeCraftAnythingMcp: boolean;
}
