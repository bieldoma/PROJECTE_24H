import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../backend/src/index.js';
import { setupTempData } from './helpers/temp-data.js';

const testDirectory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = resolve(testDirectory, '..');
const realDataDir = join(repositoryRoot, 'data');
const requireFromBackend = createRequire(new URL('../backend/package.json', import.meta.url));
const jwt = requireFromBackend('jsonwebtoken');

const TEST_JWT_SECRET = 't001-test-secret';
const ADMIN_ID = 'admin-t001';
const ADMIN_EMAIL = 'admin@example.com';
const ADMIN_USER = {
  userId: ADMIN_ID,
  email: ADMIN_EMAIL,
  passwordHash: 'hash-t001',
  createdAt: '2026-12-01T00:00:00.000Z',
};
const FUTURE_DATE = '2099-12-31';
const EXPECTED_MATERIALS = ['plastic', 'alumini', 'cartró', 'paper'];

let cleanupTempData = null;
let previousJwtSecret;

beforeAll(function saveEnvironment() {
  previousJwtSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = TEST_JWT_SECRET;
});

afterAll(function restoreEnvironment() {
  if (previousJwtSecret === undefined) {
    delete process.env.JWT_SECRET;
  } else {
    process.env.JWT_SECRET = previousJwtSecret;
  }
});

afterEach(function cleanUp() {
  if (cleanupTempData !== null) {
    cleanupTempData();
    cleanupTempData = null;
  }
});

function useTempData(initialFiles = {}) {
  cleanupTempData = setupTempData({ 'users.json': [ADMIN_USER], ...initialFiles });
  return process.env.DATA_DIR;
}

function createAdminToken() {
  return jwt.sign({ userId: ADMIN_ID, email: ADMIN_EMAIL }, TEST_JWT_SECRET, { expiresIn: '24h' });
}

function readRealMaterials() {
  return JSON.parse(readFileSync(join(realDataDir, 'materials.json'), 'utf8'));
}

describe('T001 materiales en catalán', function describeMaterialsCatalogue() {
  it('T001-data/materials.json contiene exactamente plastic, alumini, cartró y paper en orden', function realFileHasExactMaterials() {
    expect(readRealMaterials()).toEqual(EXPECTED_MATERIALS);
  });

  it('T001-GET /api/materials devuelve las cuatro cadenas exactas', async function returnsExactMaterials() {
    const realMaterials = readRealMaterials();
    useTempData({ 'materials.json': realMaterials });
    const app = createApp();

    const response = await request(app).get('/api/materials');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(EXPECTED_MATERIALS);
  });

  it('T001-POST /api/challenges acepta los cuatro materiales y los guarda tal cual', async function acceptsValidMaterials() {
    useTempData({ 'materials.json': readRealMaterials(), 'challenges.json': [] });
    const app = createApp();
    const token = createAdminToken();

    for (const material of EXPECTED_MATERIALS) {
      const response = await request(app)
        .post('/api/challenges')
        .set('Authorization', `Bearer ${token}`)
        .send({ hashtag: 'reciclatge', endDate: FUTURE_DATE, material });

      expect(response.status).toBe(201);
      expect(response.body.material).toBe(material);
    }
  });

  it('T001-POST /api/challenges rechaza materiales inválidos con 400 VALIDATION_ERROR', async function rejectsInvalidMaterials() {
    useTempData({ 'materials.json': readRealMaterials(), 'challenges.json': [] });
    const app = createApp();
    const token = createAdminToken();

    const invalidMaterials = [
      undefined,
      '',
      'plàstic',
      'plastico',
      'Plastic',
      'PLASTIC',
      'aluminio',
      'alumini ',
      'carton',
      'cartró ',
      'paper ',
      'vidrio',
      'plástico',
    ];

    for (const material of invalidMaterials) {
      const response = await request(app)
        .post('/api/challenges')
        .set('Authorization', `Bearer ${token}`)
        .send({ hashtag: 'reciclatge', endDate: FUTURE_DATE, material });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid material',
        },
      });
    }

    const stored = JSON.parse(readFileSync(join(process.env.DATA_DIR, 'challenges.json'), 'utf8'));
    expect(stored).toEqual([]);
  });
});
