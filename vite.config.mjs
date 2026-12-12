import { defineConfig } from 'vite';

export default defineConfig({
  base: process.env.VITE_BASE_PATH || './',
  resolve: {
    alias: [
      {
        find: /^react-native$/,
        replacement: 'react-native-web',
      },
    ],
  },
  build: {
    outDir: 'dist/web',
    emptyOutDir: true,
  },
});
