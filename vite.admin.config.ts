import { defineConfig } from 'vite';
import { resolve } from 'path';

// Espace d'administration : compilé à part sous /admin/ (servi par le Worker
// uniquement aux sessions authentifiées), jamais dans les assets publics.
export default defineConfig({
  root: resolve(__dirname, 'admin'),
  base: '/admin/',
  publicDir: resolve(__dirname, 'admin/public'),
  build: {
    outDir: resolve(__dirname, 'dist/admin'),
    emptyOutDir: false,
    assetsDir: 'assets',
  },
});
