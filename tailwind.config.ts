import type { Config } from 'tailwindcss';
import nocturnePreset from '@vsbs/nocturne-ui/tailwind-preset';

export default {
  presets: [nocturnePreset as Config],
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
    // El paquete publica `dist`, no `src`: escaneamos la salida compilada
    // para que Tailwind genere las clases de los primitivos.
    'node_modules/@vsbs/nocturne-ui/dist/**/*.{js,mjs}',
  ],
} satisfies Config;
