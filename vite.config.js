import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2020',
    // CSS is lowered for real browsers (not 'es2020'), so prefixes such as -webkit-background-clip
    // survive: Safari / iPhone need it for the gradient text, or the text colour looks different there.
    cssTarget: ['chrome87', 'edge88', 'firefox78', 'safari13', 'ios13'],
    rollupOptions: {
      output: {
        // three.js lands in its own chunk, which the page only downloads when the browser is idle
        manualChunks: { three: ['three'] }
      }
    }
  }
});
