import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vitest/config';

const currentDirectory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = resolve(currentDirectory, '..');

export default defineConfig({
  root: repositoryRoot,
  plugins: [vue()],
  test: {
    environment: 'jsdom',
    include: ['tests/T*.spec.js'],
    // SIN TESTS TODAVÍA: el tester crea los archivos de la tarea en su commit.
    passWithNoTests: true,
  },
});
