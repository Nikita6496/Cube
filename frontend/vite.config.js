import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
    plugins: [vue()],

    server: {
        host: '0.0.0.0',

        proxy: {
            '/api': {
                target: 'http://localhost:3000',
                changeOrigin: true
            },

            '/bookings': {
                target: 'http://localhost:3000',
                changeOrigin: true
            },

            '/halls': {
                target: 'http://localhost:3000',
                changeOrigin: true
            },

            '/entertainments': {
                target: 'http://localhost:3000',
                changeOrigin: true
            }
        }
    }
});