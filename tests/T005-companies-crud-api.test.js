import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createApp } from '../backend/src/index.js';
import { setupTempData } from './helpers/temp-data.js';

const requireFromBackend = createRequire(new URL('../backend/package.json', import.meta.url));
const jwt = requireFromBackend('jsonwebtoken');

const TEST_JWT_SECRET = 't005-companies-crud-test-secret';
const ADMIN_USER = {
  userId: 'admin-t005',
  email: 'admin@example.com',
  passwordHash: 'hash-t005',
  createdAt: '2026-12-01T00:00:00.000Z',
};

const COMPANY_ALFA = {
  companyId: 'UC-alfa-001',
  youtubeChannelId: 'UC-alfa-001',
  name: 'Aluminio Reciclat',
  handle: '@aluminio',
  thumbnailUrl: 'https://example.com/alfa.jpg',
  description: 'Empresa de aluminio',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

const COMPANY_COBRE = {
  companyId: 'UC-cobre-002',
  youtubeChannelId: 'UC-cobre-002',
  name: 'Cobre Reciclat',
  handle: '@cobre',
  thumbnailUrl: 'https://example.com/cobre.jpg',
  description: 'Empresa de cobre',
  createdAt: '2026-01-02T00:00:00.000Z',
  updatedAt: '2026-01-02T00:00:00.000Z',
};

const COMPANY_KEYS = [
  'companyId',
  'createdAt',
  'description',
  'handle',
  'name',
  'thumbnailUrl',
  'updatedAt',
  'youtubeChannelId',
];

const VIDEOS = [
  {
    videoId: 'v-alfa-1',
    challengeId: 'challenge-1',
    companyId: COMPANY_ALFA.companyId,
    title: 'Vídeo Alfa 1',
    url: 'https://www.youtube.com/watch?v=v-alfa-1',
    thumbnailUrl: '',
    isShort: false,
    publishedAt: '2026-12-10T00:00:00.000Z',
    views: 10,
    likes: 1,
    fetchedAt: '2026-12-11T00:00:00.000Z',
  },
  {
    videoId: 'v-alfa-2',
    challengeId: 'challenge-1',
    companyId: COMPANY_ALFA.companyId,
    title: 'Vídeo Alfa 2',
    url: 'https://www.youtube.com/watch?v=v-alfa-2',
    thumbnailUrl: '',
    isShort: true,
    publishedAt: '2026-12-09T00:00:00.000Z',
    views: 5,
    likes: 2,
    fetchedAt: '2026-12-11T00:00:00.000Z',
  },
  {
    videoId: 'v-cobre-1',
    challengeId: 'challenge-1',
    companyId: COMPANY_COBRE.companyId,
    title: 'Vídeo Cobre 1',
    url: 'https://www.youtube.com/watch?v=v-cobre-1',
    thumbnailUrl: '',
    isShort: false,
    publishedAt: '2026-12-08T00:00:00.000Z',
    views: 99,
    likes: 9,
    fetchedAt: '2026-12-11T00:00:00.000Z',
  },
];

const CHALLENGES = [
  {
    challengeId: 'challenge-1',
    hashtag: '#reciclatge',
    endDate: '2099-12-31T23:59:59.999Z',
    material: 'aluminio',
    createdBy: ADMIN_USER.userId,
    createdAt: '2026-12-01T00:00:00.000Z',
    lastSearchAt: null,
    winner: null,
  },
];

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
  vi.restoreAllMocks();

  if (cleanupTempData !== null) {
    cleanupTempData();
    cleanupTempData = null;
  }
});

function useTempData(initialFiles = {}) {
  cleanupTempData = setupTempData({ 'users.json': [ADMIN_USER], ...initialFiles });
  return process.env.DATA_DIR;
}

function useCompaniesData(overrides = {}) {
  return useTempData({
    'companies.json': [COMPANY_ALFA, COMPANY_COBRE],
    'videos.json': VIDEOS,
    'challenges.json': CHALLENGES,
    ...overrides,
  });
}

function readJsonFromTempData(dataDir, fileName) {
  return JSON.parse(readFileSync(join(dataDir, fileName), 'utf8'));
}

function createAdminToken() {
  return jwt.sign({ userId: ADMIN_USER.userId, email: ADMIN_USER.email }, TEST_JWT_SECRET, {
    expiresIn: '24h',
  });
}

describe('T005 CRUD de empresas', function describeCompaniesCrudApi() {
  it('T005-POST /api/companies crea una empresa con valores por defecto y campos opcionales', async function createsCompany() {
    const dataDir = useCompaniesData({ 'companies.json': [COMPANY_ALFA] });
    const app = createApp();
    const token = createAdminToken();

    const minimal = await request(app)
      .post('/api/companies')
      .set('Authorization', `Bearer ${token}`)
      .send({ companyId: 'UC-nova-001', name: 'Nova Empresa' });

    expect(minimal.status).toBe(201);
    expect(Object.keys(minimal.body).sort()).toEqual(COMPANY_KEYS);
    expect(minimal.body).toMatchObject({
      companyId: 'UC-nova-001',
      youtubeChannelId: 'UC-nova-001',
      name: 'Nova Empresa',
      handle: '',
      description: '',
      thumbnailUrl: '',
    });
    expect(new Date(minimal.body.createdAt).toISOString()).toBe(minimal.body.createdAt);
    expect(new Date(minimal.body.updatedAt).toISOString()).toBe(minimal.body.updatedAt);

    const complete = await request(app)
      .post('/api/companies')
      .set('Authorization', `Bearer ${token}`)
      .send({
        companyId: 'UC-nova-002',
        name: 'Empresa Completa',
        handle: '@completa',
        description: 'Descripció completa',
        thumbnailUrl: 'https://example.com/completa.jpg',
      });

    expect(complete.status).toBe(201);
    expect(complete.body).toMatchObject({
      companyId: 'UC-nova-002',
      youtubeChannelId: 'UC-nova-002',
      name: 'Empresa Completa',
      handle: '@completa',
      description: 'Descripció completa',
      thumbnailUrl: 'https://example.com/completa.jpg',
    });

    const stored = readJsonFromTempData(dataDir, 'companies.json');
    expect(stored).toEqual([COMPANY_ALFA, minimal.body, complete.body]);
  });

  it('T005-POST /api/companies rechaza companyId duplicado con 409 COMPANY_ALREADY_EXISTS', async function rejectsDuplicateCompany() {
    const dataDir = useCompaniesData();
    const app = createApp();
    const token = createAdminToken();

    const response = await request(app)
      .post('/api/companies')
      .set('Authorization', `Bearer ${token}`)
      .send({ companyId: COMPANY_ALFA.companyId, name: 'Duplicada' });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      error: {
        code: 'COMPANY_ALREADY_EXISTS',
        message: 'Company already exists',
      },
    });
    expect(readJsonFromTempData(dataDir, 'companies.json')).toEqual([COMPANY_ALFA, COMPANY_COBRE]);
  });

  it('T005-POST /api/companies valida companyId, name y opcionales', async function validatesCreateBody() {
    const dataDir = useCompaniesData();
    const app = createApp();
    const token = createAdminToken();

    const invalidCompanyIds = [undefined, '', '   ', 123];
    for (const companyId of invalidCompanyIds) {
      const response = await request(app)
        .post('/api/companies')
        .set('Authorization', `Bearer ${token}`)
        .send({ companyId, name: 'Empresa' });
      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid companyId',
        },
      });
    }

    const invalidNames = [undefined, '', '   ', 123];
    for (const name of invalidNames) {
      const response = await request(app)
        .post('/api/companies')
        .set('Authorization', `Bearer ${token}`)
        .send({ companyId: 'UC-valida', name });
      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid name',
        },
      });
    }

    const invalidHandle = await request(app)
      .post('/api/companies')
      .set('Authorization', `Bearer ${token}`)
      .send({ companyId: 'UC-valida', name: 'Empresa', handle: 123 });
    expect(invalidHandle.status).toBe(400);
    expect(invalidHandle.body.error.code).toBe('VALIDATION_ERROR');

    expect(readJsonFromTempData(dataDir, 'companies.json')).toEqual([COMPANY_ALFA, COMPANY_COBRE]);
  });

  it('T005-PUT /api/companies/:id edita campos y conserva companyId, youtubeChannelId y createdAt', async function updatesCompany() {
    const dataDir = useCompaniesData();
    const app = createApp();
    const token = createAdminToken();

    const updated = await request(app)
      .put(`/api/companies/${COMPANY_ALFA.companyId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Aluminio Nou',
        handle: '@nou',
        description: 'Nova descripció',
        thumbnailUrl: 'https://example.com/nou.jpg',
      });

    expect(updated.status).toBe(200);
    expect(updated.body).toMatchObject({
      companyId: COMPANY_ALFA.companyId,
      youtubeChannelId: COMPANY_ALFA.youtubeChannelId,
      name: 'Aluminio Nou',
      handle: '@nou',
      description: 'Nova descripció',
      thumbnailUrl: 'https://example.com/nou.jpg',
      createdAt: COMPANY_ALFA.createdAt,
    });
    expect(new Date(updated.body.updatedAt).toISOString()).toBe(updated.body.updatedAt);

    const partial = await request(app)
      .put(`/api/companies/${COMPANY_ALFA.companyId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ description: 'Només descripció' });

    expect(partial.status).toBe(200);
    expect(partial.body).toMatchObject({
      companyId: COMPANY_ALFA.companyId,
      youtubeChannelId: COMPANY_ALFA.youtubeChannelId,
      name: 'Aluminio Nou',
      handle: '@nou',
      description: 'Només descripció',
      thumbnailUrl: 'https://example.com/nou.jpg',
      createdAt: COMPANY_ALFA.createdAt,
    });
    expect(readJsonFromTempData(dataDir, 'companies.json')).toEqual([partial.body, COMPANY_COBRE]);
  });

  it('T005-PUT /api/companies/:id valida name y opcionales y responde 404 si no existe', async function validatesUpdateAndMissing() {
    const dataDir = useCompaniesData();
    const app = createApp();
    const token = createAdminToken();

    const invalidNames = ['', '   ', 123];
    for (const name of invalidNames) {
      const response = await request(app)
        .put(`/api/companies/${COMPANY_ALFA.companyId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ name });
      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid name',
        },
      });
    }

    const invalidHandle = await request(app)
      .put(`/api/companies/${COMPANY_ALFA.companyId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ handle: 123 });
    expect(invalidHandle.status).toBe(400);
    expect(invalidHandle.body.error.code).toBe('VALIDATION_ERROR');
    expect(readJsonFromTempData(dataDir, 'companies.json')).toEqual([COMPANY_ALFA, COMPANY_COBRE]);

    const missing = await request(app)
      .put('/api/companies/UC-no-existe')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Nova' });
    expect(missing.status).toBe(404);
    expect(missing.body).toEqual({
      error: {
        code: 'NOT_FOUND',
        message: 'Company not found',
      },
    });
  });

  it('T005-DELETE /api/companies/:id elimina la empresa y sus vídeos y conserva el resto', async function deletesCompanyAndVideos() {
    const dataDir = useCompaniesData();
    const app = createApp();
    const token = createAdminToken();

    const response = await request(app)
      .delete(`/api/companies/${COMPANY_ALFA.companyId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(204);
    expect(response.text).toBe('');
    expect(readJsonFromTempData(dataDir, 'companies.json')).toEqual([COMPANY_COBRE]);
    expect(readJsonFromTempData(dataDir, 'videos.json')).toEqual([VIDEOS[2]]);
    expect(readJsonFromTempData(dataDir, 'challenges.json')).toEqual(CHALLENGES);
  });

  it('T005-DELETE /api/companies/:id inexistente responde 404 NOT_FOUND', async function rejectsMissingDelete() {
    const dataDir = useCompaniesData();
    const app = createApp();
    const token = createAdminToken();

    const response = await request(app)
      .delete('/api/companies/UC-no-existe')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: {
        code: 'NOT_FOUND',
        message: 'Company not found',
      },
    });
    expect(readJsonFromTempData(dataDir, 'companies.json')).toEqual([COMPANY_ALFA, COMPANY_COBRE]);
    expect(readJsonFromTempData(dataDir, 'videos.json')).toEqual(VIDEOS);
  });

  it('T005-POST, PUT y DELETE sin token responden 401 UNAUTHORIZED', async function rejectsRoutesWithoutToken() {
    const dataDir = useCompaniesData();
    const app = createApp();

    const post = await request(app)
      .post('/api/companies')
      .send({ companyId: 'UC-nova', name: 'Nova' });
    expect(post.status).toBe(401);
    expect(post.body).toEqual({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Missing authorization token',
      },
    });

    const put = await request(app)
      .put(`/api/companies/${COMPANY_ALFA.companyId}`)
      .send({ name: 'Canvi' });
    expect(put.status).toBe(401);
    expect(put.body.error.code).toBe('UNAUTHORIZED');

    const del = await request(app).delete(`/api/companies/${COMPANY_ALFA.companyId}`);
    expect(del.status).toBe(401);
    expect(del.body.error.code).toBe('UNAUTHORIZED');

    const invalidToken = await request(app)
      .delete(`/api/companies/${COMPANY_ALFA.companyId}`)
      .set('Authorization', 'Bearer no-es-un-jwt');
    expect(invalidToken.status).toBe(401);

    expect(readJsonFromTempData(dataDir, 'companies.json')).toEqual([COMPANY_ALFA, COMPANY_COBRE]);
    expect(readJsonFromTempData(dataDir, 'videos.json')).toEqual(VIDEOS);
  });

  it('T005-las rutas públicas GET de empresas siguen funcionando sin token', async function keepsPublicGets() {
    useCompaniesData();
    const app = createApp();

    const list = await request(app).get('/api/companies');
    expect(list.status).toBe(200);
    expect(list.body).toEqual([COMPANY_ALFA, COMPANY_COBRE]);

    const detail = await request(app).get(`/api/companies/${COMPANY_ALFA.companyId}`);
    expect(detail.status).toBe(200);
    expect(detail.body).toEqual(COMPANY_ALFA);

    const fullDetail = await request(app).get(`/api/companies/${COMPANY_ALFA.companyId}/detail`);
    expect(fullDetail.status).toBe(200);
    expect(fullDetail.body.companyId).toBe(COMPANY_ALFA.companyId);
    expect(Array.isArray(fullDetail.body.challenges)).toBe(true);
  });
});
