# @vsbs/nocturne-ui

**Verisk Nocturne** — an OLED-minimalist React design system: design tokens, content-agnostic
primitives, a **header-only** layout shell (no sidebar), and dependency-free chart helpers.
Dark-only by design — the aesthetic *is* the absence of light.

## Design constraints (non-negotiable)

- **True OLED black, static** canvas — no background gradients or blooms.
- **Hairline-first elevation** — depth from 1px borders + an inner sheen, never drop shadows.
- **One luminous accent** — colour appears only where it means something (active nav, focus,
  status, the one gauge).
- **Header-only horizontal navigation** — there is no sidebar.

## Install

```bash
npm add @vsbs/nocturne-ui
```

Peer deps: `react >= 18`, `react-dom >= 18`, `tailwindcss >= 3.4`.

Three entry points:

| Entry | Import | Purpose |
|---|---|---|
| `.` | `import { Button } from '@vsbs/nocturne-ui'` | Components, layout shell, types, `cn` (ESM) |
| `./styles.css` | `@import '@vsbs/nocturne-ui/styles.css'` | Design tokens + base styles |
| `./tailwind-preset` | `import preset from '@vsbs/nocturne-ui/tailwind-preset'` | Tailwind preset binding tokens → utilities |

### 1. Global CSS

```css
@import '@vsbs/nocturne-ui/styles.css';

@tailwind base;
@tailwind components;
@tailwind utilities;
```

### 2. Tailwind config

```ts
import type { Config } from 'tailwindcss';
import preset from '@vsbs/nocturne-ui/tailwind-preset';

export default {
  presets: [preset as Config],
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
    'node_modules/@vsbs/nocturne-ui/dist/**/*.{js,mjs}',
  ],
} satisfies Config;
```

### 3. HTML — dark theme + fonts

```html
<html lang="en" class="dark">
  <head>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;450;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
      rel="stylesheet"
    />
  </head>
</html>
```

The package ships **no fonts and no brand asset** — load the three families above, and pass your
own brand mark.

## Header + brand slot

`Header` is brand-agnostic: pass your own lockup via `brand` (a `Logo`, an `<img>`, anything).

```tsx
import { Header, Logo } from '@vsbs/nocturne-ui';
import mark from './assets/my-logo.png';

<Header
  brand={<Logo mark={<img src={mark} alt="" />} title="Acme" subtitle="Console" />}
  items={[{ id: 'overview', label: 'Overview' }]}
  activeId={route}
  onSelect={setRoute}
  user={{ name: 'Jane Doe', email: 'jane@acme.com', role: 'Admin' }}
/>
```

## What's exported

Primitives: `Button`, `Card` (+ parts), `Avatar`, `Badge`, `Tag`, `StatusDot`, `Stat`, `Gauge`,
`AreaChart`, `Input`, `Tabs`, `Spinner`, `Skeleton`, `EmptyState`, `DataTable`, `UserMenu`,
`Logo`. Layout: `Header`, `PageContainer`, `PageHeader`, `SectionLabel`. Utilities: `cn`,
`useClickOutside`. See `src/index.ts` for the full surface.

## Develop

```bash
npm run build       # tsup → dist (ESM + .d.ts + styles.css)
npm run dev         # tsup --watch
npm run typecheck   # tsc --noEmit
```
