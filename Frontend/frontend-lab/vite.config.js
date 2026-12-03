import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { visualizer } from 'rollup-plugin-visualizer';

// Match by file path, so every module of a library lands in the same chunk.
const reactVendor = /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/;
const queryVendor = /node_modules[\\/]@tanstack[\\/]/;

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    visualizer({ filename: 'dist/stats.html', gzipSize: true, open: false }),
  ],
  build: {
    sourcemap: true,
    chunkSizeWarningLimit: 250,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (reactVendor.test(id)) return 'react-vendor';
          if (queryVendor.test(id)) return 'query';
        },
      },
    },
  },
});