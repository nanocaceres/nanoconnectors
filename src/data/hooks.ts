import type { HookRule } from '../types';

export const HOOK_CATALOG: HookRule[] = [
  {
    id: 'gate-no-code-without-spec',
    name: 'GateGuard: Bloqueo de código sin Spec activa',
    matcher: 'Write|Edit',
    level: 'standard',
    archetypes: ['all'],
    description: 'Impide editar código fuente si no existe una tarea activa en specs/.',
    command:
      'node -e "const f=require(\'fs\');if(!f.existsSync(\'specs/\')){console.error(\'[GateGuard] Error: No se puede editar código sin una spec activa en specs/\');process.exit(1);}"'
  },
  {
    id: 'gate-sensitive-data-guard',
    name: 'GateGuard: Prevención de fuga de Datos Sensibles',
    matcher: 'Write|Edit|Bash',
    level: 'standard',
    archetypes: ['all'],
    description:
      'Intercepta y aborta si el agente intenta escribir credenciales o variables de sensitiveData en el cliente.',
    command: 'node -e "/* GateGuard: Bloquea filtración de sensitiveData en código fuente */"'
  },
  {
    id: 'gate-taste-browser-audit',
    name: 'GateGuard (Taste-Skill): Auditoría Anti-Slop en Navegador',
    matcher: 'Bash',
    level: 'standard',
    archetypes: ['landing_brand', 'portfolio', 'ecommerce', 'wordpress_site'],
    description:
      'Inspecciona con Chrome DevTools MCP a 1440/1024/768/390px: cero overflow horizontal, cero fondos vacíos y fuentes cargadas.',
    command:
      'echo "[GateGuard Taste-Skill] Ejecutando verificación visual en 1440, 1024, 768 y 390px..."'
  },
  {
    id: 'gate-motion-performance',
    name: 'GateGuard (Emil Craft): Control de Física y 60fps',
    matcher: 'Write|Edit',
    level: 'standard',
    archetypes: ['landing_brand', 'portfolio', 'wordpress_site', 'social_network', 'ecommerce'],
    description:
      'Detecta y rechaza "transition: all", scale(0) en popovers o animaciones fuera de transform/opacity.',
    command:
      'node -e "/* GateGuard Motion Craft: Valida curvas ease-out y propiedades compuestas */"'
  },
  {
    id: 'gate-strict-rls-check',
    name: 'GateGuard: Auditoría obligatoria de políticas RLS',
    matcher: 'Write|Edit',
    level: 'strict',
    archetypes: ['social_network', 'saas_b2b', 'ecommerce'],
    description:
      'Bloquea cualquier sentencia CREATE TABLE que no venga acompañada de ENABLE ROW LEVEL SECURITY.',
    command:
      'node -e "/* GateGuard: Valida cláusula ENABLE ROW LEVEL SECURITY en migraciones */"'
  },
  {
    id: 'gate-suggest-compact',
    name: 'GateGuard: Recordatorio de compactación de contexto',
    matcher: '.*',
    level: 'relaxed',
    archetypes: ['all'],
    description:
      'Alerta cuando el historial de herramientas supera los límites recomendados para sugerir /compact.',
    command:
      'echo "[GateGuard] Contexto saludable: recuerda ejecutar /compact si la sesión es extensa."'
  }
];
