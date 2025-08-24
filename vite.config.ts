import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => {
  const isProduction = mode === 'production';
  
  return {
    plugins: [react()],
    optimizeDeps: {
      exclude: ['lucide-react'],
    },
    server: {
      proxy: {
        '/api': {
          target: isProduction 
            ? 'https://helpdesk.nurkamal.com' 
            : 'http://localhost:3001',
          changeOrigin: true,
          secure: isProduction,
        },
        '/php-backend': {
          target: 'http://localhost', // XAMPP Apache
          changeOrigin: true,
          secure: false,
        },
      },
    },
    build: {
      outDir: 'dist',
      sourcemap: !isProduction,
    },
  };
});
