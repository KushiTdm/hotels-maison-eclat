import { defineConfig } from 'vite';
import { resolve } from 'path';

// Application client « Mi estancia » : compilée sous /sejour/ (servie par le Worker
// uniquement aux séjours valides).
export default defineConfig({
  root: resolve(__dirname, 'sejour'),
  base: '/sejour/',
  publicDir: resolve(__dirname, 'sejour/public'),
  build: { outDir: resolve(__dirname, 'dist/sejour'), emptyOutDir: false, assetsDir: 'assets' },
});
