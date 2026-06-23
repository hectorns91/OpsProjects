# Operations Factory

Portal interno para gestionar aplicaciones hechas con *vibe coding*: permite a cualquier
empleado **pedir** una aplicación, al equipo **triar y priorizar** los pedidos, a los
ingenieros **gestionar la entrega** en un Kanban, y al solicitante **validar** el resultado.

Construido sobre el design system corporativo **`@vsbs/portal-ui`** (Verisk) para máxima
consistencia visual: dark-first, azul Verisk, fuente Inter, iconos Lucide.

> **v1 — prototipo frontend.** Datos de ejemplo (mock) en memoria, persistidos en
> `localStorage`. Sin backend ni autenticación: la identidad se simula con un cambiador de
> usuario ("Ver como") en la barra superior.

## Funcionalidades

- **Overview** — KPIs (pedidos, apps en curso/entregadas, tiempo de ciclo, throughput) y
  gráficas (tendencia, distribución por estado/fase, carga por ingeniero) + alertas de
  pedidos/apps estancados.
- **Pedidos** — listado con filtros y formulario guiado de "Nuevo pedido".
- **Triaje** — cola priorizada; aprobar (crea la aplicación en el Kanban), rechazar o pedir info.
- **Kanban** — entrega por fases con *drag & drop*, asignación de ingenieros y detalle con
  comentarios y actividad.
- **Validaciones (UAT)** — el solicitante aprueba o devuelve con feedback.

Tres roles cambian lo que se ve y se puede hacer: **Solicitante**, **Ingeniero**, **Responsable**.

## Cómo ejecutar

Requiere Node ≥ 20 y pnpm.

```bash
pnpm install
pnpm dev        # servidor de desarrollo (Vite)
pnpm build      # build de producción (tsc + vite)
pnpm typecheck  # comprobación de tipos
```

El botón **"Reiniciar datos demo"** (menú de usuario, arriba a la derecha) restaura los
datos de ejemplo.

## Stack

Vite · React 19 · TypeScript · Tailwind 3 · `@vsbs/portal-ui` · React Router · Recharts ·
Zustand (+persist) · @dnd-kit · React Hook Form + Zod.

## Estructura

```
src/
  routes/      Páginas (Overview, Pedidos, NuevoPedido, Triaje, Kanban, Validaciones)
  components/  AppShell, RoleSwitcher, Drawer, Comments, charts, kanban/Board, *Drawer
  domain/      types, lifecycle (transiciones), kpis (cálculos derivados)
  store/       useAppStore (Zustand + persist), seed (datos de ejemplo)
  lib/         format (fechas), ui (mapeo estado→variante), ids
vendor/portal-ui/   Artefacto compilado de @vsbs/portal-ui (consumido vía file:)
```

## Sobre el design system

`@vsbs/portal-ui` no está publicado en un registro, así que se consume como dependencia
`file:` desde `vendor/portal-ui`, que contiene el artefacto compilado (`dist/`, preset de
Tailwind y fuente). Origen: `Platform.Portal.UI/packages/portal-ui`. Para actualizarlo,
recopia ese artefacto en `vendor/portal-ui` y reinstala.

El shell del design system es **desktop-first**: la app está pensada para escritorio (el
contenido es responsive, pero la barra lateral no se auto-oculta en móvil).

## Roadmap (fuera de la v1)

Catálogo de apps entregadas · capacidad de ingenieros · notificaciones (email/Teams) ·
CSAT · búsqueda global · SSO corporativo · backend real con BD (sustituyendo el store mock
por una API, manteniendo la capa de dominio).
