import type { Config } from 'tailwindcss';

/* ──────────────────────────────────────────────────────────────────────────
   @vsbs/nocturne-ui — OLED-minimalist Tailwind preset.
   Tokens live as HSL channels in styles.css; this preset binds them to
   Tailwind utilities. The aesthetic: true-black canvas, hairline structure,
   one luminous accent. No drop shadows — elevation is light, not weight.

   Consume it from your app's tailwind.config.ts via `presets: [preset]`, and
   remember to add the package dist to your `content` globs. See the README for
   the full snippet.
   ────────────────────────────────────────────────────────────────────────── */
const preset: Partial<Config> = {
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      fontWeight: {
        normal: '400',
        '450': '450',
        medium: '500',
        '500': '500',
        '550': '550',
        '600': '600',
        semibold: '600',
        bold: '700',
        '700': '700',
      },
      colors: {
        // Canvas + ink
        background: 'hsl(var(--bg))',
        foreground: 'hsl(var(--fg))',
        // Near-black raised surfaces (+ portal-ui-compat nav/elevated)
        surface: {
          1: 'hsl(var(--surface-1))',
          2: 'hsl(var(--surface-2))',
          3: 'hsl(var(--surface-3))',
          nav: 'hsl(var(--surface-nav))',
          elevated: 'hsl(var(--surface-elevated))',
        },
        // Hairline structure — consumed via border-line / divide-line + opacity
        line: 'hsl(var(--line) / <alpha-value>)',
        // Text ramp
        muted: 'hsl(var(--muted))',
        faint: 'hsl(var(--faint))',
        // The single accent (luminous blue) + deep brand navy fill
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          soft: 'hsl(var(--accent) / 0.14)',
          foreground: 'hsl(var(--accent-fg))',
        },
        brand: {
          DEFAULT: 'hsl(var(--brand))',
          foreground: 'hsl(var(--brand-fg))',
        },
        // Functional, tuned to glow on black
        success: 'hsl(var(--success))',
        warning: 'hsl(var(--warning))',
        danger: 'hsl(var(--danger))',
        // ── @vsbs/portal-ui compatibility aliases (map onto the Nocturne palette) ──
        border: 'hsl(var(--border) / <alpha-value>)',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        'muted-foreground': 'hsl(var(--muted-foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
      },
      borderColor: {
        DEFAULT: 'hsl(var(--line) / 0.08)',
      },
      ringColor: {
        DEFAULT: 'hsl(var(--accent))',
      },
      borderRadius: {
        sm: '6px',
        DEFAULT: '10px',
        md: '10px',
        lg: '14px',
        xl: '18px',
        '2xl': '24px',
      },
      opacity: {
        '2': '0.02',
        '4': '0.04',
        '6': '0.06',
        '8': '0.08',
        '12': '0.12',
        '14': '0.14',
        '15': '0.15',
        '18': '0.18',
      },
      spacing: {
        '4.5': '1.125rem',
        '8.5': '2.125rem',
        '9.5': '2.375rem',
        '13': '3.25rem',
        '15': '3.75rem',
        '18': '4.5rem',
      },
      letterSpacing: {
        tightest: '-0.04em',
        // Micro-label tracking. Refined to a modern, restrained spacing — the
        // labels read as deliberate small-caps, not stretched-out mono.
        eyebrow: '0.1em',
      },
      boxShadow: {
        // Restrained accent glow — used only on the active nav + focus, never on cards
        glow: '0 0 0 1px hsl(var(--accent) / 0.4), 0 4px 24px -6px hsl(var(--accent) / 0.45)',
        'glow-sm': '0 0 16px -4px hsl(var(--accent) / 0.55)',
        lift: '0 1px 0 0 hsl(var(--line) / 0.06) inset, 0 20px 40px -24px hsl(0 0% 0% / 0.9)',
      },
      backgroundImage: {
        'accent-line': 'linear-gradient(90deg, transparent, hsl(var(--accent)), transparent)',
        'brand-fade': 'linear-gradient(135deg, hsl(var(--brand)) 0%, hsl(var(--accent)) 100%)',
        'surface-sheen':
          'radial-gradient(120% 140% at 50% -20%, hsl(var(--line) / 0.06), transparent 60%)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.96) translateY(6px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        'pulse-ring': {
          '0%': { boxShadow: '0 0 0 0 hsl(var(--success) / 0.5)' },
          '70%': { boxShadow: '0 0 0 6px hsl(var(--success) / 0)' },
          '100%': { boxShadow: '0 0 0 0 hsl(var(--success) / 0)' },
        },
        spin: { to: { transform: 'rotate(360deg)' } },
      },
      animation: {
        'fade-up': 'fade-up 0.5s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.4s ease-out both',
        'scale-in': 'scale-in 0.18s cubic-bezier(0.22, 1, 0.36, 1) both',
        shimmer: 'shimmer 1.6s infinite',
        'pulse-ring': 'pulse-ring 2.4s ease-out infinite',
        spin: 'spin 0.7s linear infinite',
      },
      transitionTimingFunction: {
        spring: 'cubic-bezier(0.22, 1, 0.36, 1)',
        // portal-ui compatibility
        smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },
  },
};

export default preset;
