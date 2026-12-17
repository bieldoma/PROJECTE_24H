import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const currentDirectory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = resolve(currentDirectory, '..');

export default defineConfig({
  root: repositoryRoot,
  // LOS TESTS ESTÁN EN LA RAÍZ: sus imports bare se resuelven desde backend/node_modules.
  resolve: {
    alias: {
      supertest: resolve(currentDirectory, 'node_modules/supertest'),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/T*.test.js'],
  },
});
