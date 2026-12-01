import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const apiProxy = {
    '/enfermagem/api': {
        target: 'http://127.0.0.1:3002',
        changeOrigin: true,
        rewrite: (path: string) =>
            path.replace(/^\/enfermagem/, ''),
    },
};

export default defineConfig({
    base: '/enfermagem/',

    plugins: [react()],

    server: {
        port: 3001,
        strictPort: true,
        open: true,
        proxy: apiProxy,
    },

    preview: {
        host: '127.0.0.1',
        port: 4173,
        strictPort: true,
        proxy: apiProxy,
    },
});