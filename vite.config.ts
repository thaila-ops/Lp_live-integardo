import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/enfermagem/',

  plugins: [react()],

  server: {
    port: 3001,
    strictPort: true,
    open: true,

    proxy: {
      '/enfermagem/api': {
        target: 'http://127.0.0.1:3002',
        changeOrigin: true,
        rewrite: (path) =>
          path.replace(/^\/enfermagem/, ''),
      },
    },
  },
});