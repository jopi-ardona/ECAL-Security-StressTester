import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './': the app works from any address. Hash routes: no server rewrite needed.
export default defineConfig({
    base: './',
    plugins: [react()],
    server: { port: 5202, strictPort: true, host: '127.0.0.1' },
    preview: { port: 5202, strictPort: true, host: '127.0.0.1' },
});
