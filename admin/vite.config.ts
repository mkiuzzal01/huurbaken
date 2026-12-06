import path from 'path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const basePath = process.env.VITE_BASE_PATH ?? '/';
const isSubpathBuild = basePath !== '/';

export default defineConfig({
  base: basePath,
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
  },
  build: {
    outDir: isSubpathBuild ? 'dist/admin' : 'dist',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom', '@tanstack/react-query'],
          charts: ['recharts'],
        },
      },
    },
  },
});
