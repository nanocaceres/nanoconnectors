import baseDataJson from '../data/baseData.json';
import { ARCHETYPES } from '../data/archetypes';
import { BACKEND_TIERS } from '../data/backendTiers';
import { HOOK_CATALOG } from '../data/hooks';
import { SPECIALIST_LIBRARY } from '../data/specialists';
import { project, today } from '../state/store';
import type { ArchetypeKey, BaseData, CoreAgent, HookRule, SpecialistAgent } from '../types';

const BASE_DATA = baseDataJson as unknown as BaseData;
const LIST_FIELDS = new Set(BASE_DATA.tokens.filter((t) => t.isList && t.field).map((t) => t.field!));

export function esc(s?: string): string {
  return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function hlPlaceholders(text: string): string {
  return esc(text).replace(/\[[^\]\n]{1,60}\]/g, (m) => `<span class="ph">${m}</span>`);
}

export function slugify(s?: string): string {
  const norm = (s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  return (
    norm
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase() || 'proyecto'
  );
}

export function listJoin(v: string): string {
  return v
    .split(/\r?\n|,/)
    .map((x) => x.trim())
    .filter(Boolean)
    .join(', ');
}

export function buildTokens(): Record<string, string> {
  const m: Record<string, string> = {};
  for (const t of BASE_DATA.tokens) {
    if (t.token === 'SLUG') {
      m.SLUG = slugify(project.projectName);
      continue;
    }
    if (t.token === 'DATE') {
      m.DATE = today;
      continue;
    }
    const raw = t.field ? (project[t.field] ?? '').toString().trim() : '';
    const v = t.field && LIST_FIELDS.has(t.field) && raw ? listJoin(raw) : raw;
    m[t.token] = v || '_(pendiente)_';
  }
  return m;
}

export function tokenRaw(): Record<string, string> {
  const m = buildTokens();
  const r: Record<string, string> = {};
  for (const k in m) r[k] = m[k] === '_(pendiente)_' ? '' : m[k];
  return r;
}

export function fillDoc(tpl: string): string {
  const m = buildTokens();
  return tpl.replace(/\{\{([A-Z_]+)\}\}/g, (_, k) => (k in m ? m[k] : `{{${k}}}`));
}

export function fillAgentPrompt(prompt: string): string {
  const r = tokenRaw();
  let out = fillDoc(prompt);
  for (const ph in BASE_DATA.agentReplacements) {
    const val = r[BASE_DATA.agentReplacements[ph]];
    if (val) out = out.split(ph).join(val);
  }
  out = out.split('[USUARIO]').join(project.user || 'el usuario');
  out = out.split('[PROBLEMA]').join(project.problem || 'el problema principal');
  out = out.split('[ENTIDADES]').join(project.entities || 'las entidades principales');
  out = out.split('[ROLES]').join(project.roles || 'los roles de usuario');
  out = out.split('[COLOR_PRIMARY]').join(project.colorPrimary || '#00f0ff');
  return out;
}

export function getActiveHooks(): HookRule[] {
  const lvl = project.gateGuardLevel;
  const arch = project.archetype;
  const tier = BACKEND_TIERS[project.backendTier] || BACKEND_TIERS.supabase;
  const disabledHooks = tier.hooksToDisable || [];
  return HOOK_CATALOG.filter((h) => {
    if (disabledHooks.includes(h.id)) return false;
    if (lvl === 'relaxed' && h.level !== 'relaxed') return false;
    if (lvl === 'standard' && h.level === 'strict') return false;
    if (!h.archetypes.includes('all') && !h.archetypes.includes(arch)) return false;
    return true;
  });
}

export function generateHooksJson(): string {
  const hooks = getActiveHooks();
  const preToolHooks = hooks.map((h) => ({
    matcher: h.matcher,
    hooks: [
      {
        type: 'command',
        command: h.command,
        timeout: 10
      }
    ]
  }));

  return JSON.stringify(
    {
      $schema: 'https://opencode.ai/hooks.json',
      version: '1.0',
      generator: 'nanoconnectors',
      gateGuard: {
        level: project.gateGuardLevel,
        archetype: project.archetype,
        backendTier: project.backendTier
      },
      hooks: {
        PreToolUse: preToolHooks
      }
    },
    null,
    2
  );
}

export function getArchetypePrinciples(archKey: ArchetypeKey): string {
  const bTier = project.backendTier || 'supabase';
  let dataRule =
    '5. **Seguridad y Datos Sagrados**: Políticas RLS activas por rol ({ROLES}) y protección para {SENSITIVE_DATA}.';
  if (bTier === 'none') {
    dataRule =
      '5. **Integridad de Datos**: Cero almacenamiento persistente. Validación estricta con Zod en servidor y rate-limiting en formularios.';
  } else if (bTier === 'sqlite_turso') {
    dataRule =
      '5. **Esquema Tipado Edge**: Esquema Drizzle como única fuente de verdad; migraciones versionadas y autorización controlada en aplicación.';
  } else if (bTier === 'convex') {
    dataRule =
      '5. **Mutaciones Transaccionales Convex**: Todo acceso valida argumentos con `v`, verifica sesión en `ctx.auth` y evita condiciones de carrera.';
  } else if (bTier === 'postgres_prisma') {
    dataRule =
      '5. **Modelado Relacional Estricto**: Modelos Prisma tipados; transacciones atómicas para operaciones críticas y validación de permisos por rol.';
  } else if (bTier === 'wordpress') {
    dataRule =
      '5. **Seguridad WordPress & Nonces**: Cero consultas directas sin sanitizar. Verificación obligatoria de nonces y capabilities de usuario para {{ROLES}}.';
  }

  if (archKey === 'wordpress_site') {
    return '1. **Bloques Nativos & FSE First**: Prioriza bloques Gutenberg nativos y theme.json antes de recurrir a PHP custom.\n2. **Sanitización Innegociable**: Toda salida visual usa esc_html / esc_attr / wp_kses; toda entrada se sanitiza.\n3. **Cero Plugins Inflados**: La funcionalidad se resuelve en el tema o en plugins ligeros específicos.\n4. **La Spec Manda**: Las secciones replicadas deben corresponder exactamente a los requisitos de la spec.\n5. **Mobile-First & Taste Anti-Slop**: Inspección con DevTools MCP en 1440/1024/768/390px; cero texto cliché.\n6. **Autoadministrable por el Cliente**: Toda sección debe poder editarse en wp-admin sin romper el diseño.';
  }
  if (archKey === 'landing_brand') {
    return '1. **Dirección de Arte Anti-Slop & Velocidad**: Una sección por pantalla (1440x900), cero copy genérico y Core Web Vitals en verde (LCP < 2.5s, CLS < 0.1).\n2. **Física de Movimiento (Emil Craft)**: Entradas con ease-out, popovers desde scale(0.95) y duración <200ms; solo transform/opacity.\n3. **La Spec Manda**: Prohibido agregar secciones o llamadas a la acción que no estén en la spec activa.\n4. **Semántica SEO**: Un único <h1>, marcado schema.org y textos en español claro.\n5. **Verificación MCP**: Antes de aprobar una tarea, se inspecciona con Chrome DevTools MCP en 1440, 1024, 768 y 390px.\n6. **Simplicidad**: Menos código es más velocidad. Cero librerías pesadas innecesarias.';
  }
  if (archKey === 'social_network') {
    return '1. **Privacidad y Control de Acceso**: Ningún registro de usuario, mensaje privado o post se consulta sin control estricto de permisos.\n2. **Limpieza de Recursos Realtime**: Toda suscripción WebSocket / Realtime debe liberarse obligatoriamente al desmontar el componente.\n3. **Feeds Paginados por Cursor**: Prohibidas las consultas masivas sin límite ni cursor.\n4. **La Spec Manda**: Todo flujo de interacción debe estar especificado en formato EARS antes de tocar código.\n5. **Tests Primero (TDD)**: Las reglas de relaciones y privacidad se prueban con tests en rojo antes de escribir código.\n6. **Datos Sensibles**: Protección máxima a [DATOS_SENSIBLES]; cero exposición en clientes.';
  }
  if (archKey === 'saas_b2b') {
    return `1. **Aislamiento Multi-Tenant Estricto**: Ninguna consulta o Server Action puede omitir el filtro por \`organization_id\`.\n2. **Lógica de Negocio Desacoplada**: Las reglas de cálculo y autorización viven en funciones puras testeables, nunca en la UI.\n3. **La Spec Manda**: No se admiten cambios de esquema o de endpoints sin spec y plan aprobados.\n4. **TDD Obligatorio**: Toda Server Action debe contar con tests unitarios pasando en verde.\n${dataRule}\n6. **Manejo de Errores Tipados**: Respuestas tipadas con Zod y mensajes claros en español.`;
  }
  return `1. **Simplicidad y Stack Fijo**: Se construye sobre {STACK}. Prohibido añadir librerías sin justificación.\n2. **La Spec Manda (Spec-Anchored)**: Nada se implementa si no está en la spec activa (specs/NNN-*/spec.md).\n3. **Lógica Separada de Interfaz**: Las reglas de negocio de {ENTITIES} viven en funciones puras/servidor.\n4. **Tests como Puerta (TDD)**: Toda lógica se prueba antes de darse por válida. Prohibido avanzar en rojo.\n${dataRule}\n6. **Idioma y UX**: Código en inglés; interfaz, mensajes y documentación en español claro.`;
}

export function getAdaptedDocTemplate(docPath: string, rawTemplate: string): string {
  const arch = ARCHETYPES[project.archetype] || ARCHETYPES.custom;
  const tier = BACKEND_TIERS[project.backendTier] || BACKEND_TIERS.supabase;
  let tpl = rawTemplate;

  if (docPath === 'AGENTS.md') {
    const squadList = project.activeSpecialists
      .map((sid) => {
        const sp = SPECIALIST_LIBRARY.find((x) => x.id === sid);
        return sp ? `- **${sp.emoji} ${sp.name}** (\`@${sp.id}\`): ${sp.tagline}` : `- \`@${sid}\``;
      })
      .join('\n');
    const budgetLabel =
      project.budgetMode === 'paid_pro'
        ? 'Cloud Pro / Producción'
        : project.budgetMode === 'coolify_selfhosted'
          ? 'Coolify Self-Hosted (Docker en Proxmox / VPS propio)'
          : 'Cloud 100% Free (Sin Suspensiones por Inactividad)';
    tpl = tpl.replace(
      '- **Stack:** {{STACK}}',
      `- **Stack:** {{STACK}}\n- **Despliegue / Presupuesto:** ${budgetLabel}`
    );
    tpl += `\n## Squad de Especialistas Activos (Arquetipo: ${arch.label})\n${squadList}\n`;
    const frontendRelay = ['taste-art-director', 'ui-motion-designer', 'copy-seo-strategist', 'lighthouse-qa'].filter((id) =>
      project.activeSpecialists.includes(id)
    );
    if (frontendRelay.length >= 2) {
      tpl += `\n### Orden de Relevo Frontend (Sin Solapamiento)\n${frontendRelay.map((id, i) => `${i + 1}. \`@${id}\``).join(' ➔ ')}\n`;
    }
    tpl += `\n## Guardarraíles GateGuard (Nivel: ${project.gateGuardLevel.toUpperCase()})\n- Hooks de control activo en \`.opencode/hooks/hooks.json\`.\n\n## Motor de Persistencia (Tier: ${tier.label})\n- **Presupuesto:** ${budgetLabel}\n- **Stack de datos:** ${tier.shortTag}\n`;

    if (project.backendTier === 'none') {
      tpl = tpl.replace(
        'RLS obligatoria en Supabase desde el inicio para los roles: {{ROLES}}.',
        'Arquitectura sin base de datos persistente. Validación Zod y envíos transaccionales.'
      );
    } else if (project.backendTier === 'sqlite_turso') {
      tpl = tpl
        .replace('snake_case en BD (Supabase)', 'snake_case en BD (Turso SQLite / Drizzle)')
        .replace(
          'RLS obligatoria en Supabase desde el inicio para los roles: {{ROLES}}.',
          'Esquema tipado con Drizzle ORM en src/db/schema.ts; control de roles en middleware.'
        );
    } else if (project.backendTier === 'convex') {
      tpl = tpl
        .replace('snake_case en BD (Supabase)', 'camelCase en Convex (convex/schema.ts)')
        .replace(
          'RLS obligatoria en Supabase desde el inicio para los roles: {{ROLES}}.',
          'Verificación de identidad y roles ({{ROLES}}) dentro de cada query/mutation de Convex.'
        );
    } else if (project.backendTier === 'postgres_prisma') {
      tpl = tpl
        .replace('snake_case en BD (Supabase)', 'camelCase / snake_case en PostgreSQL (Neon/Prisma)')
        .replace(
          'RLS obligatoria en Supabase desde el inicio para los roles: {{ROLES}}.',
          'Modelos relacionales en prisma/schema.prisma con migraciones dev versionadas.'
        );
    } else if (project.backendTier === 'wordpress') {
      tpl = tpl
        .replace('snake_case en BD (Supabase)', 'snake_case con prefijo de tema en PHP; BEM en CSS de bloques')
        .replace(
          'RLS obligatoria en Supabase desde el inicio para los roles: {{ROLES}}.',
          'Capacidades y roles nativos de WordPress (current_user_can); nonces obligatorios en formularios.'
        );
    }

    if (project.includeAdminPanel) {
      if (project.backendTier === 'wordpress') {
        tpl += `\n## Panel de Administración (/wp-admin)\n- Toda edición de contenido y servicios para el cliente vive en \`/wp-admin\` mediante Bloques Gutenberg y campos ACF sincronizados en \`acf-json/\`.\n`;
      } else {
        tpl += `\n## Panel de Administración (/admin)\n- Ruta protegida \`src/app/admin/\` dentro del mismo proyecto para editar {{ENTITIES}}.\n- **Regla de seguridad:** Proteger \`/admin/*\` en \`src/middleware.ts\` y revalidar sesión/rol en cada Server Action o mutación.\n`;
      }
    }
    if (project.includeCraftAnythingMcp) {
      tpl += `\n## MCP Craft Anything (Clean-Room Study & Verify)\n- Servidor MCP \`craft-anything-cli mcp\` configurado en \`opencode.json\` y \`antigravity_mcp.json\`.\n- Úsalo en fase de análisis para inspeccionar webs de referencia y en \`/sdd-validate\` para verificar paridad visual en 1440px, 1024px, 768px y 390px.\n`;
    }
    tpl += `\n## Auditoría Continua por Fase (Checkpoints)\n- Al terminar CADA tarea (\`T1\`, \`T2\`, ...), antes de marcar \`[x]\` en \`tasks.md\`: ejecuta los hooks de \`.opencode/hooks/hooks.json\`, verifica que no haya secretos ni paquetes vulnerables (\`npm audit\`) y actualiza \`MEMORY.md\`.\n`;
  }

  if (docPath === 'docs/constitution.md') {
    tpl =
      `# Constitución — {PROJECT_NAME} (Arquetipo: ${arch.label} · Backend: ${tier.shortTag})\n\nPrincipios innegociables. Toda spec, plan y tarea debe cumplirlos sin excepción.\n\n` +
      getArchetypePrinciples(project.archetype);
  }

  if (docPath === 'specs/001-mvp/tasks.md' && tier.t1Template) {
    tpl = tpl.replace(
      /- \[ \] \*\*T1\. Esquema SQL y Políticas RLS\.\*\* \*\(RF-2, RF-5\)\*\n  Hecho cuando: La migración para `\{\{ENTITIES\}\}` corre sin errores y las políticas RLS bloquean accesos no autorizados entre `\{\{ROLES\}\}`\./,
      `- [ ] **${tier.t1Template}`
    );
    if (project.includeAdminPanel) {
      if (project.backendTier === 'wordpress') {
        tpl += `\n- [ ] **T6. Panel editable en /wp-admin con campos ACF y permisos por rol.** *(RF-ADMIN)*\n  Hecho cuando: El editor de contenido puede actualizar textos, precios y {{ENTITIES}} desde \`/wp-admin\` sin tocar código ni romper el layout.\n`;
      } else {
        tpl += `\n- [ ] **T6. Panel Admin protegido (/admin) y CRUD de contenido.** *(RF-ADMIN)*\n  Hecho cuando: \`src/middleware.ts\` bloquea accesos sin sesión, \`src/app/login/page.tsx\` autentica al administrador y \`src/app/admin/page.tsx\` permite editar {{ENTITIES}} con tests en verde.\n`;
      }
    }
  }

  if (docPath === 'specs/001-mvp/plan.md') {
    if (project.backendTier === 'none') {
      tpl = tpl.replace(
        '- `supabase/migrations/001_init.sql`: Creación de tablas ({{ENTITIES}}) y políticas RLS para {{ROLES}}. *(Cubre RF-2, RF-5)*\n- `src/lib/supabase/`: Clientes de Supabase para servidor y navegador.',
        '- `src/lib/email.ts`: Cliente de despacho transaccional (Resend/Formspree).\n- `src/lib/rate-limit.ts`: Control de rate-limiting en memoria/edge.'
      );
      tpl = tpl.replace(
        '- **RLS en base de datos:** Garantiza la protección de {{SENSITIVE_DATA}} incluso si falla una validación en el cliente.',
        '- **Zero-DB Architecture:** Sin persistencia de base de datos; la información se valida con Zod y se envía directamente al canal del cliente.'
      );
    } else if (project.backendTier === 'sqlite_turso') {
      tpl = tpl.replace(
        '- `supabase/migrations/001_init.sql`: Creación de tablas ({{ENTITIES}}) y políticas RLS para {{ROLES}}. *(Cubre RF-2, RF-5)*\n- `src/lib/supabase/`: Clientes de Supabase para servidor y navegador.',
        '- `src/db/schema.ts`: Definición de tablas Drizzle para {{ENTITIES}} y relaciones.\n- `src/db/client.ts`: Cliente Turso LibSQL (@libsql/client) y conexión Drizzle.'
      );
      tpl = tpl.replace(
        '- **RLS en base de datos:** Garantiza la protección de {{SENSITIVE_DATA}} incluso si falla una validación en el cliente.',
        '- **Drizzle ORM en el Edge:** Tipado estricto end-to-end con SQLite y migraciones controladas por código.'
      );
    } else if (project.backendTier === 'convex') {
      tpl = tpl.replace(
        '- `supabase/migrations/001_init.sql`: Creación de tablas ({{ENTITIES}}) y políticas RLS para {{ROLES}}. *(Cubre RF-2, RF-5)*\n- `src/lib/supabase/`: Clientes de Supabase para servidor y navegador.',
        '- `convex/schema.ts`: Definición reactiva de tablas e índices para {{ENTITIES}}.\n- `convex/functions.ts`: Queries y mutations transaccionales ACID para {{MAIN_ACTION}}.'
      );
      tpl = tpl.replace(
        '- **RLS en base de datos:** Garantiza la protección de {{SENSITIVE_DATA}} incluso si falla una validación en el cliente.',
        '- **Convex Reactive BaaS:** Mutaciones ACID en TypeScript, sincronización en vivo y plan gratuito sin suspensión por inactividad.'
      );
    } else if (project.backendTier === 'postgres_prisma') {
      tpl = tpl.replace(
        '- `supabase/migrations/001_init.sql`: Creación de tablas ({{ENTITIES}}) y políticas RLS para {{ROLES}}. *(Cubre RF-2, RF-5)*\n- `src/lib/supabase/`: Clientes de Supabase para servidor y navegador.',
        '- `prisma/schema.prisma`: Modelos relacionales para {{ENTITIES}} con claves foráneas.\n- `src/lib/prisma.ts`: Instancia singleton de PrismaClient para prevención de connection pooling exhaust.'
      );
      tpl = tpl.replace(
        '- **RLS en base de datos:** Garantiza la protección de {{SENSITIVE_DATA}} incluso si falla una validación en el cliente.',
        '- **Prisma ORM & PostgreSQL (Neon):** Consultas tipadas, migraciones declarativas y branching de base de datos serverless.'
      );
    } else if (project.backendTier === 'wordpress') {
      tpl = tpl.replace(
        '- `supabase/migrations/001_init.sql`: Creación de tablas ({{ENTITIES}}) y políticas RLS para {{ROLES}}. *(Cubre RF-2, RF-5)*\n- `src/lib/supabase/`: Clientes de Supabase para servidor y navegador.',
        '- `theme.json`: Configuración central de diseño FSE (paleta {{COLOR_PRIMARY}}, fuentes y espaciado).\n- `functions.php`: Registro de CPTs para {{ENTITIES}}, soporte de tema y encolado de scripts.\n- `templates/`: Plantillas HTML de bloques para {{MAIN_ACTION}}.'
      );
      tpl = tpl.replace(
        '- **RLS en base de datos:** Garantiza la protección de {{SENSITIVE_DATA}} incluso si falla una validación en el cliente.',
        '- **Seguridad Nativa WordPress:** Verificación estricta de nonces con wp_verify_nonce(), comprobación de roles con current_user_can() y sanitización de metadatos.'
      );
    }

    if (project.includeAdminPanel && project.backendTier !== 'wordpress') {
      tpl = tpl.replace(
        '## 2. Decisiones técnicas justificadas',
        '- `src/middleware.ts`: Protección de rutas `/admin/*` redirigiendo a `/login` si no hay sesión válida. *(Cubre RF-ADMIN)*\n- `src/app/login/page.tsx`: Acceso seguro para el dueño/administrador.\n- `src/app/admin/page.tsx`: Panel editable para gestionar {{ENTITIES}} sin tocar código. *(Cubre RF-ADMIN)*\n\n## 2. Decisiones técnicas justificadas'
      );
    }
  }

  if (docPath === 'specs/001-mvp/spec.md') {
    if (project.backendTier === 'none') {
      tpl = tpl.replace(
        '- **RF-5:** EL SISTEMA debe restringir el acceso a {{SENSITIVE_DATA}} mediante políticas RLS según el rol ({{ROLES}}).',
        '- **RF-5:** EL SISTEMA debe procesar y entregar la información de {{MAIN_ACTION}} sin persistencia estática en base de datos, garantizando rate-limiting y sanitización con Zod.'
      );
    } else if (
      project.backendTier === 'sqlite_turso' ||
      project.backendTier === 'postgres_prisma' ||
      project.backendTier === 'convex'
    ) {
      tpl = tpl.replace(
        '- **RF-5:** EL SISTEMA debe restringir el acceso a {{SENSITIVE_DATA}} mediante políticas RLS según el rol ({{ROLES}}).',
        '- **RF-5:** EL SISTEMA debe restringir el acceso a {{SENSITIVE_DATA}} mediante verificación de sesión y roles ({{ROLES}}) en el servidor / mutaciones.'
      );
    } else if (project.backendTier === 'wordpress') {
      tpl = tpl.replace(
        '- **RF-5:** EL SISTEMA debe restringir el acceso a {{SENSITIVE_DATA}} mediante políticas RLS según el rol ({{ROLES}}).',
        '- **RF-5:** EL SISTEMA debe restringir las acciones de edición y acceso a {{SENSITIVE_DATA}} mediante capacidades de WordPress según el rol ({{ROLES}}) y verificación de nonces criptográficos.'
      );
    }

    if (project.includeAdminPanel) {
      const adminRoute = project.backendTier === 'wordpress' ? '/wp-admin' : '/admin';
      tpl = tpl.replace(
        '## Requisitos no funcionales',
        `- **RF-ADMIN:** CUANDO un usuario autenticado con rol autorizado de ({{ROLES}}) accede a \`${adminRoute}\`, EL SISTEMA debe permitir editar los registros de ({{ENTITIES}}) y rechazar cualquier acceso no autenticado.\n\n## Requisitos no funcionales`
      );
    }
  }

  return tpl;
}

export function getSecurityRuleText(): string {
  if (project.backendTier === 'none') {
    return '# Reglas de Datos y Formularios (Sin BD)\n\n1. Validación Zod server-side obligatoria para cada formulario.\n2. Rate-limiting y sanitización en endpoints de contacto.\n3. Prohibido exponer API keys de despacho (Resend/Sendgrid) en el cliente.';
  }
  if (project.backendTier === 'sqlite_turso') {
    return '# Reglas de Datos (SQLite Edge / Turso + Drizzle)\n\n1. Esquema tipado en `src/db/schema.ts` como única fuente de verdad.\n2. Migraciones con `drizzle-kit push` sin alterar datos en producción.\n3. Autorización de roles ([ROLES]) verificada en Server Actions / API routes.';
  }
  if (project.backendTier === 'convex') {
    return '# Reglas de Datos (Convex BaaS Reactivo)\n\n1. Esquema tipado en `convex/schema.ts`.\n2. Toda query y mutation valida argumentos con `v` y verifica sesión/roles ([ROLES]) en servidor.\n3. Mutaciones transaccionales ACID para evitar duplicados o condiciones de carrera.';
  }
  if (project.backendTier === 'postgres_prisma') {
    return '# Reglas de Datos (PostgreSQL Neon + Prisma)\n\n1. Modelos declarados en `prisma/schema.prisma`.\n2. Migraciones versionadas con `prisma migrate dev`.\n3. Protección de roles ([ROLES]) y aislamiento multi-tenant en consultas Prisma.';
  }
  if (project.backendTier === 'wordpress') {
    return '# Reglas de Desarrollo WordPress (FSE & Seguridad)\n\n1. Todo input de usuario se sanitiza con sanitize_text_field() / sanitize_textarea_field().\n2. Formularios protegidos con wp_nonce_field() y comprobación con wp_verify_nonce().\n3. Verificación de permisos por rol ([ROLES]) con current_user_can() en wp-admin y REST API.';
  }
  return '# Reglas de Seguridad y Datos\n\n1. Datos sensibles a proteger: [DATOS_SENSIBLES].\n2. Políticas RLS obligatorias para los roles: [ROLES].\n3. Prohibido commitear secrets en git.';
}

export function getAdaptedAuxFile(filename: string, rawContent: string): string {
  const filled = fillDoc(rawContent);

  if (filename === '.opencode/commands/sdd-validate.md') {
    let out =
      filled +
      `\n## Auditoría Extra de Seguridad Continua (Obligatoria)\n1. Ejecuta \`npm audit --audit-level=high\` (si hay \`package-lock.json\`).\n2. Verifica cero secretos/tokens hardcodeados y controles anti-IDOR en rutas/mutaciones.\n3. Ejecuta los checks activos de \`.opencode/hooks/hooks.json\`.\n`;
    if (project.includeCraftAnythingMcp) {
      out += `4. Usa el MCP **craft-anything** para comparar paridad estructural y visual en 1440px, 1024px, 768px y 390px antes de emitir el veredicto.\n`;
    }
    return out;
  }

  if (!project.includeCraftAnythingMcp) return filled;

  if (filename === 'opencode.json') {
    try {
      const parsed = JSON.parse(filled);
      parsed.mcp = parsed.mcp || {};
      parsed.mcp['craft-anything'] = {
        type: 'local',
        command: ['craft-anything-cli', 'mcp']
      };
      return JSON.stringify(parsed, null, 2) + '\n';
    } catch {
      return filled;
    }
  }

  if (filename === 'antigravity_mcp.json') {
    try {
      const parsed = JSON.parse(filled);
      parsed.mcpServers = parsed.mcpServers || {};
      parsed.mcpServers['craft-anything'] = {
        command: 'craft-anything-cli',
        args: ['mcp']
      };
      return JSON.stringify(parsed, null, 2) + '\n';
    } catch {
      return filled;
    }
  }

  return filled;
}

export function getCoolifyDockerfile(slug: string): string {
  if (project.backendTier === 'wordpress') {
    return `FROM wordpress:6-php8.2-apache\nCOPY . /var/www/html/wp-content/themes/${slug}/\n`;
  }
  return `FROM node:22-alpine AS base
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
`;
}

export function agentMarkdown(a: CoreAgent | SpecialistAgent): string {
  const r = (a.restrictions || []).map(([t, x]) => (t === 'x' ? '- ✗ ' : '- ✓ ') + x).join('\n');
  const o = (a.output || []).map((x) => '- ' + x).join('\n');
  return `# ${a.emoji} ${a.name} · ${a.level || 'Subagent'}\n\n> ${a.tagline}\n\n## Restricciones\n${r}\n\n## Prompt\n\`\`\`text\n${fillAgentPrompt(a.prompt)}\n\`\`\`\n\n## Output esperado\n${o}\n`;
}

export function allDocsMarkdown(): string {
  return BASE_DATA.docs
    .map((d) => `<!-- ${d.path} -->\n` + fillAgentPrompt(getAdaptedDocTemplate(d.path, d.template)))
    .join('\n\n\n');
}
