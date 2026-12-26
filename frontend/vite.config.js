import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  // Static, API-less demo (see src/demo): relative paths and a small set of public files.
  ...(mode === 'demo'
    ? { base: './', publicDir: 'demo-public', build: { outDir: 'dist-demo' } }
    : {}),
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
}));

