import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const T = 'http://localhost:3000';
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [react()],
  server: { host: true, port: 5173, proxy: { '/api': T, '/assets': T, '/spec': T } },
  build: { outDir: 'dist', emptyOutDir: true, assetsDir: 'assets-', chunkSizeWarningLimit: 900 },
});
