/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['selector', '[data-theme="dark"]'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'Consolas', 'monospace'],
      },
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        subtle: 'var(--bg-subtle)',
        line: 'var(--border-line)',
        ink: 'var(--text-primary)',
        muted: 'var(--text-muted)',
        accent: 'var(--subject-accent)',
        'accent-soft': 'var(--subject-soft)',
        'accent-border': 'var(--subject-border)',
      },
    },
  },
  plugins: [],
};
