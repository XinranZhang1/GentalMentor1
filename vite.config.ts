import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    base: './',   // ⚠️ 部署时必须有相对路径
    plugins: [react()],
    define: {
      'process.env': {} // 避免 process.env 报错
    },
    resolve: {
      alias: { '@': path.resolve(__dirname, '.') }
    },
    server: { port: 3000, host: '0.0.0.0' }
  }
});
