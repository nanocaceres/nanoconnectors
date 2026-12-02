import type { ArchetypeKey, BackendTierKey, GateGuardLevel } from '../types';

export interface ProjectExamplePreset {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
  archetype: ArchetypeKey;
  backendTier: BackendTierKey;
  gateGuardLevel: GateGuardLevel;
  activeSpecialists: string[];
  fields: {
    projectName: string;
    problem: string;
    mvp: string;
    clientOrPersonal: string;
    deadline: string;
    user: string;
    userLevel: string;
    frequency: string;
    mainAction: string;
    platform: string;
    entities: string;
    roles: string;
    sensitiveData: string;
    volume: string;
    stack: string;
    colorPrimary: string;
    risks: string;
  };
}

export const EXAMPLE_PRESETS: ProjectExamplePreset[] = [
  {
    id: 'portfolio',
    emoji: '✨',
    title: 'Portafolio Editorial',
    subtitle: 'Sin BD · Taste + Emil Motion',
    archetype: 'portfolio',
    backendTier: 'none',
    gateGuardLevel: 'relaxed',
    activeSpecialists: ['taste-art-director', 'ui-motion-designer', 'lighthouse-qa'],
    fields: {
      projectName: 'StudioKova',
      problem: 'Los diseñadores y estudios pierden clientes por portafolios lentos y genéricos sin narrativa de casos.',
      mvp: 'Vitrina minimalista con 4 casos de estudio en MDX, transiciones fluidas y formulario de contacto directo.',
      clientOrPersonal: 'Para mí',
      deadline: '15 días',
      user: 'director creativo o cliente potencial evaluando trabajos desde móvil o laptop',
      userLevel: 'bajo',
      frequency: 'visita de evaluación',
      mainAction: 'explorar un caso de estudio y enviar consulta de proyecto',
      platform: 'ambas',
      entities: 'proyectos, articulos, testimonios, mensajes_contacto',
      roles: 'autor, visitante',
      sensitiveData: 'correos de contacto, token de Resend',
      volume: '~2.000 visitas/mes',
      stack: 'Astro / Next.js 14 + Tailwind CSS + Framer Motion + MDX + Resend',
      colorPrimary: '#f59e0b',
      risks:
        'Imágenes de showcase pesadas afectando LCP (>2.5s)\nAnimaciones bruscas sin ease-out o con layout shift (CLS)\nFormulario de contacto vulnerable a spam automatizado'
    }
  },
  {
    id: 'landing',
    emoji: '🚀',
    title: 'Landing Page SaaS / Marca',
    subtitle: 'Sin BD · Conversión + SEO',
    archetype: 'landing_brand',
    backendTier: 'none',
    gateGuardLevel: 'standard',
    activeSpecialists: ['taste-art-director', 'ui-motion-designer', 'copy-seo-strategist', 'lighthouse-qa'],
    fields: {
      projectName: 'PulseFlow',
      problem: 'Equipos de ventas pierden demos porque la página actual no explica el valor en los primeros 5 segundos.',
      mvp: 'Landing de alta conversión con hero claro, demo interactiva, prueba social y reserva de llamada.',
      clientOrPersonal: 'Para cliente',
      deadline: '10 días',
      user: 'gerente comercial buscando automatizar su embudo desde el teléfono',
      userLevel: 'bajo',
      frequency: 'visita única de campaña',
      mainAction: 'solicitar demo guiada en el formulario principal',
      platform: 'mobile',
      entities: 'leads, testimonios, planes, preguntas_frecuentes',
      roles: 'visitante, admin_marketing',
      sensitiveData: 'emails corporativos y teléfonos de leads, webhook URL',
      volume: '~12.000 visitas/mes, 350 leads/mes',
      stack: 'Next.js 14 + Tailwind CSS + Framer Motion + Zod + Resend + Vercel',
      colorPrimary: '#00f0ff',
      risks:
        'Copy genérico estilo plantilla que reduce la tasa de conversión\nLayout shifts en vista móvil 390px por fuentes web\nEnvíos duplicados al pulsar el CTA varias veces con red lenta'
    }
  },
  {
    id: 'erp',
    emoji: '💼',
    title: 'ERP / Gestión Empresarial',
    subtitle: 'Neon + Prisma · Multi-tenant',
    archetype: 'saas_b2b',
    backendTier: 'postgres_prisma',
    gateGuardLevel: 'strict',
    activeSpecialists: ['rls-privacy-sentinel', 'security-reviewer', 'silent-failure-hunter', 'build-error-resolver'],
    fields: {
      projectName: 'NexaERP',
      problem: 'Pymes distribuidoras controlan inventario, compras y facturación en hojas de cálculo desconectadas.',
      mvp: 'Panel multi-empresa con control de stock en tiempo real, órdenes de compra y emisión de reportes.',
      clientOrPersonal: 'Para cliente',
      deadline: '45 días',
      user: 'jefe de bodega y contador operando en escritorio durante toda la jornada',
      userLevel: 'medio',
      frequency: 'diaria (8 horas al día)',
      mainAction: 'registrar movimiento de inventario y aprobar orden de compra',
      platform: 'desktop',
      entities: 'empresas, usuarios, productos, bodegas, movimientos, ordenes_compra, facturas',
      roles: 'superadmin, admin_empresa, bodeguero, contador',
      sensitiveData: 'RUT/NIF fiscal, costos de compra, márgenes, credenciales API',
      volume: '35 empresas, 45.000 movimientos/mes',
      stack: 'Next.js 14 (App Router) + Neon (PostgreSQL) + Prisma ORM + NextAuth + TanStack Table',
      colorPrimary: '#38bdf8',
      risks:
        'Fuga de datos entre empresas por omitir organization_id en consultas Prisma\nDescuadre de stock ante dos salidas simultáneas sin transacción atómica\nConsultas sin paginación en listados de más de 10.000 SKU'
    }
  },
  {
    id: 'wordpress',
    emoji: '🅿️',
    title: 'Plantilla WordPress FSE',
    subtitle: 'WP Core + ACF · Bloques Gutenberg',
    archetype: 'wordpress_site',
    backendTier: 'wordpress',
    gateGuardLevel: 'standard',
    activeSpecialists: ['wp-theme-architect', 'gutenberg-block-crafter', 'taste-art-director', 'ui-motion-designer'],
    fields: {
      projectName: 'AndesClinicWP',
      problem: 'El cliente necesita rediseñar su web médica con estética moderna sin depender de page builders pesados.',
      mvp: 'Tema de bloques FSE con theme.json, CPT de especialidades/médicos con ACF y agenda de contacto segura.',
      clientOrPersonal: 'Para cliente',
      deadline: '21 días',
      user: 'paciente reservando hora desde móvil y equipo de marketing editando en wp-admin',
      userLevel: 'bajo',
      frequency: 'visitas diarias de pacientes; edición semanal interna',
      mainAction: 'buscar especialidad médica y enviar solicitud de cita',
      platform: 'ambas',
      entities: 'paginas, especialidades_cpt, medicos_cpt, testimonios, leads_citas',
      roles: 'visitante, editor_contenido, administrador',
      sensitiveData: 'datos de contacto de pacientes, wp-admin credentials, app passwords',
      volume: '~18.000 visitas/mes, 80 páginas/CPTs',
      stack: 'WordPress 6.x (FSE Block Theme) + theme.json + Gutenberg + ACF Pro + PHP 8.2',
      colorPrimary: '#3897f0',
      risks:
        'Sobrepeso de plugins de terceros degradando Core Web Vitals en móvil\nCampos ACF renderizados sin esc_html() ni sanitización\nFormularios sin verificación wp_nonce_field() expuestos a CSRF'
    }
  },
  {
    id: 'comunidad',
    emoji: '👥',
    title: 'Comunidad & Mentorías (Criterio IA)',
    subtitle: 'Supabase Realtime + RLS Estricto',
    archetype: 'social_network',
    backendTier: 'supabase',
    gateGuardLevel: 'strict',
    activeSpecialists: ['feed-realtime-architect', 'rls-privacy-sentinel', 'silent-failure-hunter', 'ui-motion-designer'],
    fields: {
      projectName: 'ClubOficios',
      problem: 'Profesionales independientes y aprendices no tienen un espacio privado en vivo para resolver dudas y compartir avances.',
      mvp: 'Feed por categorías paginado por cursor, hilos de comentarios en tiempo real y mensajes directos entre miembros.',
      clientOrPersonal: 'Interno / equipo',
      deadline: '30 días',
      user: 'miembro de la comunidad conectado desde su teléfono en descansos o desde escritorio',
      userLevel: 'medio',
      frequency: 'varias veces al día',
      mainAction: 'publicar avance con foto y responder en tiempo real en el hilo',
      platform: 'ambas',
      entities: 'usuarios, perfiles, canales, publicaciones, comentarios, mensajes_privados',
      roles: 'admin, mentor, miembro_activo',
      sensitiveData: 'mensajes privados (DMs), emails, teléfonos, tokens de sesión',
      volume: '1.500 miembros activos, 12.000 mensajes/mes',
      stack: 'Next.js 14 + Supabase (Auth, RLS, Realtime) + Tailwind CSS + Vercel',
      colorPrimary: '#ff007f',
      risks:
        'Políticas RLS permisivas filtrando mensajes privados entre miembros\nSuscripciones Realtime sin cleanup en unmount provocando fugas de memoria\nFeeds sin paginación por cursor saturando consultas al crecer los hilos'
    }
  }
];
