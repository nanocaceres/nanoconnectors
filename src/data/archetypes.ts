import type { ArchetypeConfig, ArchetypeKey } from '../types';

export const ARCHETYPES: Record<ArchetypeKey, ArchetypeConfig> = {
  wordpress_site: {
    key: 'wordpress_site',
    label: 'Sitio Web WordPress (FSE & Bloques)',
    emoji: '🅿️',
    description:
      'Reconstrucción y despliegue sobre WordPress moderno. Tema de Bloques Full-Site Editing (FSE), theme.json, CPTs con ACF Pro y maquetación visual anti-slop con Gutenberg.',
    defaultStack: 'WordPress 6.x (FSE Block Theme) + theme.json + Tailwind/PostCSS + ACF Pro + PHP 8.2',
    defaultPlatform: 'ambas',
    defaultUser: 'visitante del sitio y administrador de marketing editando en wp-admin',
    defaultUserLevel: 'bajo',
    defaultFrequency: 'visitas regulares de clientes; actualización semanal de contenidos',
    defaultMainAction: 'navegar secciones visuales y enviar formulario de contacto o cotización',
    defaultEntities: 'paginas, posts, custom_posts, acf_fields, opciones_tema, leads',
    defaultRoles: 'visitante, editor_contenido, administrador',
    defaultSensitiveData: 'credenciales wp-admin, contraseñas de aplicación (App Passwords), claves API de plugins',
    defaultVolume: '~10.000 visitas/mes, 200 páginas/entradas administradas',
    defaultRisks:
      'Sobrepeso de plugins innecesarios que arruine Core Web Vitals (<70 en móvil)\nCampos ACF sin sanitización en plantillas exponiendo vulnerabilidades XSS\nIncompatibilidad de theme.json ante actualizaciones de WordPress Core',
    defaultSquad: ['wp-theme-architect', 'gutenberg-block-crafter', 'taste-art-director', 'ui-motion-designer'],
    gateGuard: 'standard',
    defaultBackend: 'wordpress'
  },
  landing_brand: {
    key: 'landing_brand',
    label: 'Landing Page / Web de Marca',
    emoji: '🚀',
    description:
      'Sitio de conversión y showcase de producto. Énfasis en dirección de arte editorial (anti-slop), velocidad (<1.5s), microinteracciones físicas y SEO semántico.',
    defaultStack: 'Astro / Next.js 14 + Tailwind CSS + Framer Motion + Resend + Vercel',
    defaultPlatform: 'mobile',
    defaultUser: 'visitante o potencial cliente evaluando el producto desde su teléfono',
    defaultUserLevel: 'bajo',
    defaultFrequency: 'visita única o esporádica',
    defaultMainAction: 'completar formulario de contacto o reservar demo',
    defaultEntities: 'leads, testimonios, features, conversiones',
    defaultRoles: 'visitante, admin_marketing',
    defaultSensitiveData: 'emails y teléfonos de leads, tokens de analítica',
    defaultVolume: '~5.000 visitas/mes, 150 leads/mes',
    defaultRisks:
      'Carga lenta de imágenes afectando el puntaje Lighthouse (<90)\nLayout shifts (CLS) provocados por fuentes externas y animaciones\nFormularios no optimizados para conversión en pantallas de 390px',
    defaultSquad: ['taste-art-director', 'ui-motion-designer', 'copy-seo-strategist', 'lighthouse-qa'],
    gateGuard: 'standard',
    defaultBackend: 'none'
  },
  social_network: {
    key: 'social_network',
    label: 'Red Social / Plataforma Comunitaria',
    emoji: '👥',
    description:
      'Plataforma de interacción multiusuario, perfiles, publicaciones en tiempo real, feeds y mensajería.',
    defaultStack: 'Next.js 14 + Supabase (Auth, RLS, Realtime) + Tailwind + Cloudinary',
    defaultPlatform: 'ambas',
    defaultUser: 'miembro de la comunidad conectado desde móvil o escritorio',
    defaultUserLevel: 'medio',
    defaultFrequency: 'varias veces al día',
    defaultMainAction: 'publicar post con imagen e interactuar con el feed en tiempo real',
    defaultEntities: 'usuarios, perfiles, publicaciones, comentarios, seguidores, notificaciones',
    defaultRoles: 'admin, usuario_verificado, usuario_estandar',
    defaultSensitiveData: 'mensajes privados (DMs), contraseñas, emails, tokens de sesión',
    defaultVolume: '2.000 usuarios activos, 15.000 posts/mes',
    defaultRisks:
      'Políticas RLS mal aplicadas que filtran DMs entre usuarios no autorizados\nCanales WebSocket/Realtime no desconectados al desmontar componentes\nFeeds no paginados por cursor que sobrecargan la memoria y la BD',
    defaultSquad: ['feed-realtime-architect', 'rls-privacy-sentinel', 'silent-failure-hunter', 'ui-motion-designer'],
    gateGuard: 'strict',
    defaultBackend: 'supabase'
  },
  saas_b2b: {
    key: 'saas_b2b',
    label: 'SaaS B2B / Panel de Control',
    emoji: '💼',
    description:
      'Software de gestión multi-tenant, tablas complejas, roles RBAC y lógica de negocio crítica.',
    defaultStack: 'Next.js 14 (App Router) + Neon (PostgreSQL) + Prisma + TanStack Table + Tailwind',
    defaultPlatform: 'desktop',
    defaultUser: 'analista o administrador de operaciones en horario laboral',
    defaultUserLevel: 'medio',
    defaultFrequency: 'diaria (herramienta de trabajo)',
    defaultMainAction: 'filtrar datos masivos y exportar o autorizar operaciones',
    defaultEntities: 'organizaciones, usuarios, suscripciones, facturas, registros, auditorias',
    defaultRoles: 'superadmin, admin_organizacion, analista, miembro',
    defaultSensitiveData: 'RUT/NIF empresa, datos de facturación, tokens API, logs de auditoría',
    defaultVolume: '50 empresas clientes, 30.000 registros/mes',
    defaultRisks:
      'Fuga de datos entre organizaciones (falla de tenant isolation)\nServer Actions ejecutando mutaciones sin verificar rol de organización\nConsultas masivas no paginadas que agotan el pool de conexiones',
    defaultSquad: ['rls-privacy-sentinel', 'security-reviewer', 'silent-failure-hunter'],
    gateGuard: 'strict',
    defaultBackend: 'postgres_prisma'
  },
  ecommerce: {
    key: 'ecommerce',
    label: 'E-Commerce / Tienda Online',
    emoji: '🛍️',
    description:
      'Catálogo de productos, carrito de compras, pasarela de pago (Stripe) y control de pedidos.',
    defaultStack: 'Next.js 14 + Stripe / Shopify + Supabase + Tailwind + Vercel',
    defaultPlatform: 'ambas',
    defaultUser: 'comprador buscando productos desde su teléfono móvil',
    defaultUserLevel: 'bajo',
    defaultFrequency: 'semanal o por impulso',
    defaultMainAction: 'agregar producto al carrito y completar checkout en un clic',
    defaultEntities: 'productos, categorias, carritos, ordenes, pagos, clientes',
    defaultRoles: 'cliente, admin_tienda, despachador',
    defaultSensitiveData: 'datos de tarjetas, direcciones de envío, montos de liquidación',
    defaultVolume: '800 pedidos/mes, 10.000 visitas/mes',
    defaultRisks:
      'Inconsistencia de inventario ante compras concurrentes simultáneas\nWebhooks de pago procesados sin validación criptográfica en el servidor\nFuga de órdenes de compra entre clientes por políticas RLS permisivas',
    defaultSquad: ['taste-art-director', 'copy-seo-strategist', 'security-reviewer', 'lighthouse-qa'],
    gateGuard: 'strict',
    defaultBackend: 'supabase'
  },
  portfolio: {
    key: 'portfolio',
    label: 'Portfolio / Sitio Personal',
    emoji: '✨',
    description:
      'Vitrina visual de proyectos con dirección de arte editorial, blog MDX, experiencia y formulario de contacto directo.',
    defaultStack: 'Astro / Next.js 14 + Tailwind CSS + Framer Motion + MDX + Vercel',
    defaultPlatform: 'ambas',
    defaultUser: 'reclutador o cliente potencial evaluando trayectoria',
    defaultUserLevel: 'bajo',
    defaultFrequency: 'visita de evaluación',
    defaultMainAction: 'revisar casos de estudio y enviar propuesta de contacto',
    defaultEntities: 'proyectos, articulos, habilidades, mensajes_contacto',
    defaultRoles: 'autor, visitante',
    defaultSensitiveData: 'claves API de CMS, emails de remitentes de contacto',
    defaultVolume: '~1.000 visitas/mes',
    defaultRisks:
      'Imágenes del showcase no optimizadas pesando más de 2MB\nFormulario de contacto vulnerable a spam automático\nLayout shifts (CLS) al renderizar fuentes personalizadas',
    defaultSquad: ['taste-art-director', 'ui-motion-designer', 'lighthouse-qa'],
    gateGuard: 'relaxed',
    defaultBackend: 'none'
  },
  custom: {
    key: 'custom',
    label: 'Personalizado (Full Stack)',
    emoji: '⚙️',
    description:
      'Configuración libre adaptada a cualquier caso de uso particular o stack ad-hoc.',
    defaultStack: 'Next.js 14 (App Router) + Turso (LibSQL) + Drizzle ORM + TypeScript + Tailwind',
    defaultPlatform: 'ambas',
    defaultUser: 'usuario principal del sistema',
    defaultUserLevel: 'medio',
    defaultFrequency: 'regular',
    defaultMainAction: 'ejecutar la acción clave del negocio',
    defaultEntities: 'usuarios, transacciones, registros, configuraciones',
    defaultRoles: 'admin, usuario',
    defaultSensitiveData: 'credenciales, llaves de API, datos personales',
    defaultVolume: 'estimado inicial',
    defaultRisks:
      'Pérdida de trazabilidad por falta de tests previos (TDD)\nExposición involuntaria de variables de entorno en el cliente\nDesalineación entre la especificación y el código entregado',
    defaultSquad: ['build-error-resolver', 'code-simplifier'],
    gateGuard: 'standard',
    defaultBackend: 'sqlite_turso'
  }
};
