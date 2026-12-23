import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Use relative base or repository base for GitHub Pages compatibility
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
