import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import react from '@astrojs/react';

const isBuild = process.argv.includes('build');

export default defineConfig({
  output: 'static',
  integrations: [
    tailwind(),
    react({
      experimentalReactChildren: true,
    }),
  ],
  vite: {
    cacheDir: isBuild ? 'node_modules/.vite-build' : 'node_modules/.vite',
    resolve: {
      dedupe: ['react', 'react-dom'],
    },
  },
});
