# NanoConnectors

Orquestador modular SDD (Spec-Driven Development), Reverse Engineering Web ➔ WordPress (Método REA Clean-Room) y Design-Taste Engineering (**Leonxlnx Taste-Skill** + **Emil Kowalski Motion Craft**).

## Arquitectura Modular

```
nanoconnectors/
├── index.html                  # Shell HTML de NanoConnectors
├── package.json                # Vite + TypeScript + JSZip
├── tsconfig.json               # TypeScript estricto
├── vite.config.ts              # Configuración Vite (base: './' compatible con Tauri)
└── src/
    ├── main.ts                 # Punto de entrada, zoom, tabs y eventos globales
    ├── types/index.ts          # Interfaces TypeScript del sistema
    ├── styles/main.css         # Estilos e interfaz dark-mode
    ├── data/
    │   ├── baseData.json       # Campos, agentes core, pipeline, kickoff y templates SDD
    │   ├── archetypes.ts       # 7 arquetipos (WordPress, Landing, Red Social, SaaS, etc.)
    │   ├── backendTiers.ts     # 5 motores de persistencia (WP, Sin BD, Turso, Supabase, Neon/Prisma)
    │   ├── specialists.ts      # 12 especialistas (incluyendo @taste-art-director y @ui-motion-designer)
    │   └── hooks.ts            # Catálogo GateGuard (incluyendo auditorías Taste-Skill y Motion 60fps)
    ├── skills/
    │   ├── designTaste.ts      # Skill .agents/skills/design-taste/SKILL.md (Leonxlnx 2.5)
    │   └── motionCraft.ts      # Skill .agents/skills/motion-craft/SKILL.md (Emil Kowalski)
    ├── prompts/
    │   └── extractors.ts       # Prompts IA: Opción 1 (Briefing) y Opción 2 (Reverse Web ➔ WP)
    ├── state/store.ts          # Estado reactivo, import/export y calibración de arquetipos
    ├── utils/
    │   ├── templates.ts        # Motor de interpolación de documentos y hooks.json
    │   └── zipBuilder.ts       # Generador de paquetes .zip con skills, reglas y agentes
    └── ui/
        ├── renderers.ts        # Renderizado modular de formulario, docs, squad, hooks y protocolo
        └── modal.ts            # Controlador del modal IA dual (Opción 1 / Opción 2)
```

## Cómo ejecutar en desarrollo (Opción 2)

Requiere **Node.js 18+**:

```bash
cd nanoconnectors
npm install
npm run dev
```

## Cómo empaquetar como Software Desktop (Opción 1 con Tauri 2.0)

```bash
npx @tauri-apps/cli init
npm run tauri dev
```
