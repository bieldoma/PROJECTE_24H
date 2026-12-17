import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const currentDirectory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = resolve(currentDirectory, '..');

export default defineConfig({
  root: repositoryRoot,
  test: {
    environment: 'node',
    include: ['tests/T*.test.js'],
    // SIN TESTS TODAVÍA: el tester crea los archivos de la tarea en su commit.
    passWithNoTests: true,
  },
});
