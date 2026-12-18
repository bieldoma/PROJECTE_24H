import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../backend/src/index.js';
import { setupTempData } from './helpers/temp-data.js';

const testDirectory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = resolve(testDirectory, '..');
const realDataDir = join(repositoryRoot, 'data');

let cleanupTempData = null;

afterEach(function restoreEnvironment() {
  vi.restoreAllMocks();

  if (cleanupTempData !== null) {
    cleanupTempData();
    cleanupTempData = null;
  }
});

function useTempData(initialFiles) {
  cleanupTempData = setupTempData(initialFiles);
  return process.env.DATA_DIR;
}

function readRealDataSnapshot() {
  const files = ['users.json', 'materials.json', 'challenges.json', 'companies.json', 'videos.json'];
  const snapshot = {};

  for (const name of files) {
    snapshot[name] = readFileSync(join(realDataDir, name), 'utf8');
  }

  return snapshot;
}

describe('T003 materials API', function describeMaterialsApi() {
  it('T003-get materials devuelve 200 con el array de strings de materials.json', async function returnsMaterials() {
    useTempData({ 'materials.json': ['hierro', 'cobre', 'latón'] });
    const app = createApp();

    const response = await request(app).get('/api/materials');

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body).toEqual(['hierro', 'cobre', 'latón']);
    for (const material of response.body) {
      expect(typeof material).toBe('string');
    }
  });

  it('T003-get materials refleja en la siguiente petición el cambio del archivo', async function reflectsFileChange() {
    const dataDir = useTempData({ 'materials.json': ['aluminio', 'vidrio'] });
    const app = createApp();

    const first = await request(app).get('/api/materials');
    expect(first.status).toBe(200);
    expect(first.body).toEqual(['aluminio', 'vidrio']);

    writeFileSync(join(dataDir, 'materials.json'), `${JSON.stringify(['madera'], null, 2)}\n`, 'utf8');

    const second = await request(app).get('/api/materials');
    expect(second.status).toBe(200);
    expect(second.body).toEqual(['madera']);
  });

  it('T003-sin escritura: POST /api/materials responde 404 con el error común', async function rejectsWrites() {
    useTempData();
    const app = createApp();

    const response = await request(app).post('/api/materials').send({ name: 'oro' });

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: {
        code: 'NOT_FOUND',
        message: 'Route not found',
      },
    });
    expect(response.headers['content-type']).toContain('application/json');
  });

  it('T003-error: un materials.json corrupto responde 500 con el manejador común', async function delegatesToErrorHandler() {
    const dataDir = useTempData();
    writeFileSync(join(dataDir, 'materials.json'), '{ json invalido', 'utf8');
    vi.spyOn(console, 'error').mockImplementation(function ignoreError() {});
    const app = createApp();

    const response = await request(app).get('/api/materials');

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Internal server error',
      },
    });
  });

  it('T003 no modifica data/ real', async function doesNotTouchRealData() {
    const before = readRealDataSnapshot();
    useTempData();
    const app = createApp();

    await request(app).get('/api/materials');

    const after = readRealDataSnapshot();
    expect(after).toEqual(before);
  });
});
