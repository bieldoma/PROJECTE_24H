import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vitest/config';

const currentDirectory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = resolve(currentDirectory, '..');

export default defineConfig({
  root: repositoryRoot,
  // LOS TESTS ESTÁN EN LA RAÍZ: sus imports bare se resuelven desde frontend/node_modules.
  resolve: {
    alias: {
      '@vue/test-utils': resolve(currentDirectory, 'node_modules/@vue/test-utils'),
      pinia: resolve(currentDirectory, 'node_modules/pinia'),
      vue: resolve(currentDirectory, 'node_modules/vue'),
      'vue-router': resolve(currentDirectory, 'node_modules/vue-router'),
    },
  },
  // EN JSDOM LOS ASSETS NO SON NECESARIOS: evitar que el src del logo se convierta en import.
  plugins: [vue({ template: { transformAssetUrls: false } })],
  test: {
    environment: 'jsdom',
    include: ['tests/T*.spec.js'],
  },
});
