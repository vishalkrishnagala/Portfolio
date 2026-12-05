import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        // three.js lands in its own chunk, which the page only downloads when the browser is idle
        manualChunks: { three: ['three'] }
      }
    }
  }
});
