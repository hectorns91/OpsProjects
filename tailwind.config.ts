import type { Config } from 'tailwindcss';
import portalPreset from '@vsbs/portal-ui/tailwind-preset';

export default {
  presets: [portalPreset as Config],
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
    // El paquete publica `dist`, no `src`: escaneamos la salida compilada
    // para que Tailwind genere las clases de los primitivos.
    'node_modules/@vsbs/portal-ui/dist/**/*.{js,mjs}',
  ],
} satisfies Config;
