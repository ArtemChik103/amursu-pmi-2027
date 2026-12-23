import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

function swVersionPlugin(): Plugin {
  const version = new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 14);
  return {
    name: 'sw-version-plugin',
    apply: 'build',
    closeBundle() {
      const swPath = path.resolve(__dirname, 'dist/sw.js');
      if (fs.existsSync(swPath)) {
        const content = fs.readFileSync(swPath, 'utf-8');
        fs.writeFileSync(swPath, content.replace(/__SW_VERSION__/g, version), 'utf-8');
      }
    },
  };
}

// Use relative base for GitHub Pages compatibility
export default defineConfig({
  plugins: [react(), swVersionPlugin()],
  base: './',
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/katex')) return 'katex';
          if (id.includes('node_modules/react') || id.includes('node_modules/lucide-react')) return 'vendor';
          if (id.includes('/src/data/math_base.json') || id.includes('/src/data/mathExtra')) return 'bank-math';
          if (id.includes('/src/data/physics_base.json') || id.includes('/src/data/physicsExtra')) return 'bank-physics';
          if (id.includes('/src/data/russian_base.json') || id.includes('/src/data/russianExtra')) return 'bank-russian';
        },
      },
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
