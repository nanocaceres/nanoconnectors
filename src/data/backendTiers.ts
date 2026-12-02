import type { BackendTierConfig, BackendTierKey } from '../types';

export const BACKEND_TIERS: Record<BackendTierKey, BackendTierConfig> = {
  none: {
    key: 'none',
    label: 'Sin BD (Headless / Forms)',
    emoji: '🌐',
    shortTag: 'Forms & Email · Free $0',
    freeSafe: true,
    freeNote: '100% Free sin pausas (Resend / Formspree)',
    description:
      'Sitios estáticos o portfolios con formularios de contacto. Cero SQL, cero migraciones, nunca se suspende.',
    defaultStack: 'Astro / Next.js 14 + Tailwind CSS + Resend / Formspree + Vercel',
    envTemplate: `# Sin BD — Envío de formularios y notificaciones
RESEND_API_KEY=re_123456789
CONTACT_FORM_WEBHOOK=https://formspree.io/f/xxxxxx
NEXT_PUBLIC_SITE_URL=http://localhost:3000
`,
    t1Template: `T1. Validación Zod y Server Action de formulario.* *(RF-2, RF-3)*
  Hecho cuando: El formulario de {{MAIN_ACTION}} valida campos requeridos con esquema Zod en servidor, gestiona rate-limiting y despacha el correo vía Resend/Formspree con tests en verde.`,
    agentsToDisable: ['rls-privacy-sentinel', 'feed-realtime-architect'],
    hooksToDisable: ['gate-strict-rls-check'],
    configFiles: {}
  },
  sqlite_turso: {
    key: 'sqlite_turso',
    label: 'SQLite Edge (Turso + Drizzle)',
    emoji: '⚡',
    shortTag: 'Turso LibSQL + Drizzle · Free $0',
    freeSafe: true,
    freeNote: 'Plan Free activo sin pausas por inactividad',
    description:
      'SQL transaccional ultra-rápido con schema tipado. Ideal para reservas, agendas pymes, MVPs y catálogos sin suspensiones.',
    defaultStack: 'Next.js 14 (App Router) + Turso (LibSQL) + Drizzle ORM + Tailwind + Vercel',
    envTemplate: `# SQLite Edge (Turso) + Drizzle ORM
TURSO_DATABASE_URL=libsql://tu-db.turso.io
TURSO_AUTH_TOKEN=tu-token-aqui
NEXT_PUBLIC_SITE_URL=http://localhost:3000
`,
    t1Template: `T1. Esquema Drizzle y migración SQLite Edge.* *(RF-2)*
  Hecho cuando: El archivo \`src/db/schema.ts\` define las tablas para {{ENTITIES}} (con restricciones UNIQUE/transacciones si hay reservas), corre \`npx drizzle-kit push\` y existe seed inicial.`,
    agentsToDisable: ['rls-privacy-sentinel'],
    hooksToDisable: ['gate-strict-rls-check'],
    configFiles: {
      'drizzle.config.ts': `import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "sqlite",
  driver: "turso",
  dbCredentials: {
    url: process.env.TURSO_DATABASE_URL || "",
    authToken: process.env.TURSO_AUTH_TOKEN || "",
  },
});
`
    }
  },
  convex: {
    key: 'convex',
    label: 'Convex BaaS (Reactivo TS · Sin Pausas)',
    emoji: '🔮',
    shortTag: 'Convex Starter · Free Sin Pausas',
    freeSafe: true,
    freeNote: 'BaaS Free (1M calls/mes) sin suspensión por inactividad',
    description:
      'Alternativa directa a Supabase: BD reactiva, Auth, Storage y mutaciones ACID en TypeScript. No suspende proyectos inactivos.',
    defaultStack: 'Next.js 14 (App Router) + Convex (DB, Auth, Realtime) + Tailwind + Vercel',
    envTemplate: `# Convex BaaS (Sin suspensión por inactividad)
CONVEX_DEPLOYMENT=dev:tu-proyecto
NEXT_PUBLIC_CONVEX_URL=https://tu-proyecto.convex.cloud
`,
    t1Template: `T1. Esquema Convex y mutaciones transaccionales.* *(RF-2)*
  Hecho cuando: \`convex/schema.ts\` define tablas e índices para {{ENTITIES}} y las mutaciones en \`convex/\` validan argumentos con \`v\` y permisos de usuario.`,
    agentsToDisable: ['rls-privacy-sentinel'],
    hooksToDisable: ['gate-strict-rls-check'],
    configFiles: {
      'convex/schema.ts': `import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// Esquema Convex generado por NanoConnectors SDD
// Entidades: {{ENTITIES}}
// Roles: {{ROLES}}
export default defineSchema({
  // TODO: Definir tablas e índices con v.string(), v.number(), etc.
});
`
    }
  },
  postgres_prisma: {
    key: 'postgres_prisma',
    label: 'PostgreSQL Estándar (Neon + Prisma)',
    emoji: '🐘',
    shortTag: 'Neon Auto-Wake + Prisma',
    freeSafe: true,
    freeNote: 'Escala a 0 y despierta solo en <500ms',
    description:
      'Postgres relacional estándar sin vendor lock-in. Despierta automáticamente al recibir visitas; ideal para SaaS B2B y reservas.',
    defaultStack: 'Next.js 14 (App Router) + Neon (Serverless Postgres) + Prisma ORM + NextAuth + Tailwind',
    envTemplate: `# PostgreSQL Serverless (Neon) + Prisma ORM
DATABASE_URL=postgresql://usuario:password@ep-cool-fog-123456.us-east-2.aws.neon.tech/neondb?sslmode=require
NEXTAUTH_SECRET=genera-con-openssl-rand-hex-32
NEXTAUTH_URL=http://localhost:3000
`,
    t1Template: `T1. Modelos Prisma y migración inicial PostgreSQL.* *(RF-2)*
  Hecho cuando: \`prisma/schema.prisma\` modela las entidades ({{ENTITIES}}), la migración \`npx prisma migrate dev --name init\` corre limpia y el cliente Prisma tipado está generado.`,
    agentsToDisable: ['rls-privacy-sentinel'],
    hooksToDisable: ['gate-strict-rls-check'],
    configFiles: {
      'prisma/schema.prisma': `generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// Modelos principales generados por NanoConnectors SDD
// Entidades esperadas: {{ENTITIES}}
// Roles esperados: {{ROLES}}
`
    }
  },
  wordpress: {
    key: 'wordpress',
    label: 'WordPress (MySQL + REST API / WPGraphQL)',
    emoji: '🅿️',
    shortTag: 'WP Core + ACF Engine',
    freeSafe: true,
    freeNote: 'Hosting propio / compartido sin pausas',
    description:
      'CMS líder global. Manejo de contenido visual para el cliente con API REST, theme.json moderno y CPTs.',
    defaultStack: 'WordPress 6.x + MySQL + WP REST API / GraphQL + ACF Pro',
    envTemplate: `# WordPress & Integraciones
WORDPRESS_URL=https://tu-sitio-wordpress.local
WORDPRESS_APP_USER=admin_nanoconnectors
WORDPRESS_APP_PASSWORD=xxxx xxxx xxxx xxxx
NEXT_PUBLIC_WORDPRESS_URL=https://tu-sitio-wordpress.local
ACF_PRO_KEY=
`,
    t1Template: `T1. Configuración de theme.json, CPTs y campos ACF.* *(RF-2)*
  Hecho cuando: El archivo \`theme.json\` define la paleta y tipografías extraídas de la web original, los Custom Post Types están registrados en \`functions.php\` y los campos ACF se exportan en código sincronizable (\`acf-json/\`).`,
    agentsToDisable: ['rls-privacy-sentinel', 'feed-realtime-architect'],
    hooksToDisable: ['gate-strict-rls-check'],
    configFiles: {
      'theme.json': `{
  "$schema": "https://schemas.wp.org/trunk/theme.json",
  "version": 2,
  "settings": {
    "color": {
      "palette": [
        { "slug": "primary", "color": "{{COLOR_PRIMARY}}", "name": "Primary" }
      ]
    }
  }
}
`,
      'style.css': `/*
Theme Name: {{PROJECT_NAME}} (Generado por NanoConnectors SDD)
Description: Tema de bloques generado mediante Clean-Room Reverse Engineering con NanoConnectors.
Version: 1.0.0
Author: NanoConnectors SDD Architect
*/
`
    }
  },
  supabase: {
    key: 'supabase',
    label: 'Supabase BaaS (Postgres + RLS + Realtime)',
    emoji: '🟢',
    shortTag: 'Supabase Pro / BaaS',
    freeSafe: false,
    freeNote: '⚠️ Plan Free pausa tras 7 días inactivo',
    description:
      'Plataforma BaaS completa con Postgres, Auth, RLS y Realtime. Recomendado en plan Pro ($25/mes) o tráfico diario constante.',
    defaultStack: 'Next.js 14 (App Router) + Supabase (Auth, RLS, Realtime) + Tailwind + Vercel',
    envTemplate: `# Supabase BaaS
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key-solo-servidor
`,
    t1Template: `T1. Esquema SQL y Políticas RLS.* *(RF-2, RF-5)*
  Hecho cuando: La migración para \`{{ENTITIES}}\` corre sin errores en Supabase y las políticas RLS bloquean accesos no autorizados entre \`{{ROLES}}\`.`,
    agentsToDisable: [],
    hooksToDisable: [],
    configFiles: {}
  }
};
