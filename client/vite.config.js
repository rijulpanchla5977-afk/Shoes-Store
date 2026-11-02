import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/api': {
        // PHP backend served by XAMPP at http://localhost/jod-shoes-store/backend-php
        // Change this URL to match your XAMPP htdocs path
        target: 'http://localhost',
        changeOrigin: true,
        rewrite: (path) => '/jod-shoes-store/backend-php' + path,
      },
    },
  },
});
