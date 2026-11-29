import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        chambres: resolve(__dirname, 'chambres.html'),
        contact: resolve(__dirname, 'contact.html'),
        experiences: resolve(__dirname, 'experiences.html'),
        restaurant: resolve(__dirname, 'restaurant.html'),
        spa: resolve(__dirname, 'spa.html'),
        admin: resolve(__dirname, 'admin.html'),
      },
    },
  },
});