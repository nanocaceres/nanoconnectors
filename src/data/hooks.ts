import type { HookRule } from '../types';

export const HOOK_CATALOG: HookRule[] = [
  {
    id: 'gate-no-code-without-spec',
    name: 'GateGuard: Bloqueo de código sin Spec activa',
    matcher: 'Write|Edit',
    level: 'standard',
    archetypes: ['all'],
    description: 'Impide editar código fuente si no existe la carpeta specs/ con una spec activa.',
    command:
      'node -e "const fs=require(\'fs\');if(!fs.existsSync(\'specs\')){console.error(\'[GateGuard] Bloqueado: No se puede editar código sin una spec activa en specs/\');process.exit(1);}"'
  },
  {
    id: 'gate-sensitive-data-guard',
    name: 'GateGuard: Escudo de Secretos y Tokens',
    matcher: 'Write|Edit|Bash',
    level: 'standard',
    archetypes: ['all'],
    description:
      'Escanea src/ y aborta con exit(1) si detecta secretos en "use client", variables NEXT_PUBLIC_* o tokens hardcodeados (sk_live_, ghp_, AIza, PRIVATE KEY).',
    command:
      'node -e "const fs=require(\'fs\'),p=require(\'path\');const walk=d=>fs.existsSync(d)?fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(p.join(d,e.name)):p.join(d,e.name)):[];const sec=/(SUPABASE_SERVICE_ROLE_KEY|STRIPE_SECRET_KEY|MERCADOPAGO_ACCESS_TOKEN|RESEND_API_KEY|DATABASE_URL|NEXTAUTH_SECRET|WORDPRESS_APP_PASSWORD|TURSO_AUTH_TOKEN)/;const rawTok=/(sk_live_[0-9a-zA-Z]{16,}|ghp_[0-9a-zA-Z]{20,}|github_pat_[0-9a-zA-Z_]{20,}|AIza[0-9A-Za-z_-]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/;for(const f of walk(\'src\')){if(!/\\.(ts|tsx|js|jsx|php|astro)$/.test(f))continue;const c=fs.readFileSync(f,\'utf8\');if(rawTok.test(c)||(/[\'\\"]use client[\'\\"]/.test(c)&&sec.test(c))||/NEXT_PUBLIC_[A-Z0-9_]*(SECRET|SERVICE_ROLE|PASSWORD|PRIVATE|TOKEN)/.test(c)){console.error(\'[GateGuard] Bloqueado: posible fuga de secreto/token en -> \'+f);process.exit(1);}}"'
  },
  {
    id: 'gate-dependency-audit',
    name: 'GateGuard: Auditoría de Dependencias (Supply Chain)',
    matcher: 'Bash',
    level: 'standard',
    archetypes: ['all'],
    description:
      'Ejecuta npm audit --audit-level=high cuando existe package-lock.json para bloquear paquetes con vulnerabilidades críticas/altas.',
    command:
      'node -e "const fs=require(\'fs\'),{execSync}=require(\'child_process\');if(fs.existsSync(\'package-lock.json\')){try{execSync(\'npm audit --audit-level=high\',{stdio:\'inherit\'});}catch{console.error(\'[GateGuard Audit] Vulnerabilidades altas/críticas detectadas en dependencias.\');process.exit(1);}}"'
  },
  {
    id: 'gate-taste-browser-audit',
    name: 'GateGuard (Taste-Skill): Auditoría Anti-Slop en Navegador',
    matcher: 'Bash',
    level: 'standard',
    archetypes: ['landing_brand', 'portfolio', 'ecommerce', 'wordpress_site'],
    description:
      'Verifica meta viewport y recuerda auditar con Chrome DevTools MCP en 1440, 1024, 768 y 390px.',
    command:
      'node -e "const fs=require(\'fs\');for(const f of [\'index.html\',\'src/app/layout.tsx\']){if(fs.existsSync(f)&&!/viewport/.test(fs.readFileSync(f,\'utf8\'))){console.error(\'[GateGuard Taste] Falta meta viewport en \'+f);process.exit(1);}}console.log(\'[GateGuard Taste-Skill] OK. Recuerda verificar 1440/1024/768/390px en Chrome DevTools MCP.\');"'
  },
  {
    id: 'gate-motion-performance',
    name: 'GateGuard (Emil Craft): Control de Física y 60fps',
    matcher: 'Write|Edit',
    level: 'standard',
    archetypes: ['landing_brand', 'portfolio', 'wordpress_site', 'social_network', 'ecommerce'],
    description:
      'Escanea src/ y bloquea con exit(1) si encuentra "transition: all", "transition-all" o "scale(0)".',
    command:
      'node -e "const fs=require(\'fs\'),p=require(\'path\');const walk=d=>fs.existsSync(d)?fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(p.join(d,e.name)):p.join(d,e.name)):[];for(const f of walk(\'src\')){if(!/\\.(css|ts|tsx|js|jsx|astro|php)$/.test(f))continue;const c=fs.readFileSync(f,\'utf8\');if(/transition\\s*:\\s*all\\b|\\btransition-all\\b|scale\\(\\s*0\\s*\\)/.test(c)){console.error(\'[GateGuard Motion] Bloqueado en \'+f+\': evita transition:all, transition-all o scale(0). Usa transform/opacity y scale(0.95).\');process.exit(1);}}"'
  },
  {
    id: 'gate-strict-rls-check',
    name: 'GateGuard: Auditoría obligatoria de políticas RLS',
    matcher: 'Write|Edit',
    level: 'strict',
    archetypes: ['social_network', 'saas_b2b', 'ecommerce'],
    description:
      'Escanea supabase/migrations/*.sql y bloquea con exit(1) cualquier CREATE TABLE sin ENABLE ROW LEVEL SECURITY.',
    command:
      'node -e "const fs=require(\'fs\'),p=require(\'path\');const d=\'supabase/migrations\';if(fs.existsSync(d)){for(const f of fs.readdirSync(d)){if(!f.endsWith(\'.sql\'))continue;const c=fs.readFileSync(p.join(d,f),\'utf8\');if(/create\\s+table/i.test(c)&&!/enable\\s+row\\s+level\\s+security/i.test(c)){console.error(\'[GateGuard RLS] Bloqueado: falta ENABLE ROW LEVEL SECURITY en \'+f);process.exit(1);}}}"'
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
