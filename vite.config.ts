import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Crucial for mobile apps served from file system (Capacitor/Cordova)
  base: './', 
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  }
});