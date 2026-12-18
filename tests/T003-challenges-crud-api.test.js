import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createApp } from '../backend/src/index.js';
import { setupTempData } from './helpers/temp-data.js';

const requireFromBackend = createRequire(new URL('../backend/package.json', import.meta.url));
const jwt = requireFromBackend('jsonwebtoken');

const TEST_JWT_SECRET = 't003-challenges-crud-test-secret';
const ADMIN_USER = {
  userId: 'admin-t003',
  email: 'admin@example.com',
  passwordHash: 'hash-t003',
  createdAt: '2026-12-01T00:00:00.000Z',
};
const CHALLENGE_ID = 'challenge-t003';
const OTHER_CHALLENGE_ID = 'challenge-other';
const FUTURE_DATE = '2099-06-30';
const PAST_DATE = '2020-01-01';

const SAVED_WINNER = {
  companyId: 'UC-1',
  name: 'Empresa 1',
  handle: '@empresa1',
  thumbnailUrl: 'https://example.com/uc1.jpg',
  totalViews: 10,
  totalLikes: 1,
  videoCount: 1,
  savedAt: '2026-12-05T00:00:00.000Z',
};

const BASE_CHALLENGE = {
  challengeId: CHALLENGE_ID,
  hashtag: '#reciclatge',
  endDate: '2099-12-31T23:59:59.999Z',
  material: 'aluminio',
  createdBy: ADMIN_USER.userId,
  createdAt: '2026-12-01T00:00:00.000Z',
  lastSearchAt: '2026-12-05T00:00:00.000Z',
  winner: SAVED_WINNER,
};

const OTHER_CHALLENGE = {
  challengeId: OTHER_CHALLENGE_ID,
  hashtag: '#vidre',
  endDate: '2099-01-31T23:59:59.999Z',
  material: 'vidrio',
  createdBy: ADMIN_USER.userId,
  createdAt: '2026-12-02T00:00:00.000Z',
  lastSearchAt: null,
  winner: null,
};

const COMPANIES = [
  {
    companyId: 'UC-1',
    youtubeChannelId: 'UC-1',
    name: 'Empresa 1',
    handle: '@empresa1',
    thumbnailUrl: 'https://example.com/uc1.jpg',
    description: 'Empresa de prova',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

const VIDEOS = [
  {
    videoId: 'v-target-1',
    challengeId: CHALLENGE_ID,
    companyId: 'UC-1',
    title: 'Vídeo 1',
    url: 'https://www.youtube.com/watch?v=v-target-1',
    thumbnailUrl: '',
    isShort: false,
    publishedAt: '2026-12-10T00:00:00.000Z',
    views: 10,
    likes: 1,
    fetchedAt: '2026-12-11T00:00:00.000Z',
  },
  {
    videoId: 'v-target-2',
    challengeId: CHALLENGE_ID,
    companyId: 'UC-1',
    title: 'Vídeo 2',
    url: 'https://www.youtube.com/watch?v=v-target-2',
    thumbnailUrl: '',
    isShort: true,
    publishedAt: '2026-12-09T00:00:00.000Z',
    views: 5,
    likes: 2,
    fetchedAt: '2026-12-11T00:00:00.000Z',
  },
  {
    videoId: 'v-other',
    challengeId: OTHER_CHALLENGE_ID,
    companyId: 'UC-1',
    title: 'Vídeo d’un altre repte',
    url: 'https://www.youtube.com/watch?v=v-other',
    thumbnailUrl: '',
    isShort: false,
    publishedAt: '2026-12-08T00:00:00.000Z',
    views: 99,
    likes: 9,
    fetchedAt: '2026-12-11T00:00:00.000Z',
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

function useChallengeData(overrides = {}) {
  return useTempData({
    'challenges.json': [BASE_CHALLENGE, OTHER_CHALLENGE],
    'companies.json': COMPANIES,
    'videos.json': VIDEOS,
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

describe('T003 edición y borrado de retos', function describeChallengesCrudApi() {
  it('T003-PUT /api/challenges/:id actualiza solo los campos editables y preserva el resto', async function updatesChallenge() {
    const dataDir = useChallengeData();
    const app = createApp();
    const token = createAdminToken();

    const response = await request(app)
      .put(`/api/challenges/${CHALLENGE_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ hashtag: '  NouRepte ', endDate: FUTURE_DATE, material: 'vidrio' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      ...BASE_CHALLENGE,
      hashtag: '#nourepte',
      endDate: `${FUTURE_DATE}T23:59:59.999Z`,
      material: 'vidrio',
    });
    expect(Object.keys(response.body).sort()).toEqual([
      'challengeId',
      'createdAt',
      'createdBy',
      'endDate',
      'hashtag',
      'lastSearchAt',
      'material',
      'winner',
    ]);
    expect(response.body.winner).toEqual(SAVED_WINNER);
    expect(readJsonFromTempData(dataDir, 'challenges.json')).toEqual([
      response.body,
      OTHER_CHALLENGE,
    ]);
    expect(readJsonFromTempData(dataDir, 'videos.json')).toEqual(VIDEOS);
    expect(readJsonFromTempData(dataDir, 'companies.json')).toEqual(COMPANIES);
  });

  it('T003-PUT /api/challenges/:id valida el hashtag', async function rejectsInvalidHashtag() {
    const dataDir = useChallengeData();
    const app = createApp();
    const token = createAdminToken();
    const invalidHashtags = [undefined, '', '   ', 'dos palabras', '#con espacio', 123];

    for (const hashtag of invalidHashtags) {
      const response = await request(app)
        .put(`/api/challenges/${CHALLENGE_ID}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ hashtag, endDate: FUTURE_DATE, material: 'vidrio' });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid hashtag',
        },
      });
    }

    expect(readJsonFromTempData(dataDir, 'challenges.json')[0]).toEqual(BASE_CHALLENGE);
  });

  it('T003-PUT /api/challenges/:id valida la fecha límite', async function rejectsInvalidEndDate() {
    const dataDir = useChallengeData();
    const app = createApp();
    const token = createAdminToken();
    const invalidDates = [
      undefined,
      '2099-12-31T00:00:00.000Z',
      '31-12-2099',
      '2099-02-30',
      PAST_DATE,
    ];

    for (const endDate of invalidDates) {
      const response = await request(app)
        .put(`/api/challenges/${CHALLENGE_ID}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ hashtag: 'reciclatge', endDate, material: 'vidrio' });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid endDate',
        },
      });
    }

    expect(readJsonFromTempData(dataDir, 'challenges.json')[0]).toEqual(BASE_CHALLENGE);
  });

  it('T003-PUT /api/challenges/:id valida el material', async function rejectsInvalidMaterial() {
    const dataDir = useChallengeData();
    const app = createApp();
    const token = createAdminToken();
    const invalidMaterials = [undefined, 'inexistente', 'uranio'];

    for (const material of invalidMaterials) {
      const response = await request(app)
        .put(`/api/challenges/${CHALLENGE_ID}`)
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

    expect(readJsonFromTempData(dataDir, 'challenges.json')[0]).toEqual(BASE_CHALLENGE);
  });

  it('T003-PUT /api/challenges/:id sin token responde 401 UNAUTHORIZED', async function rejectsUpdateWithoutToken() {
    const dataDir = useChallengeData();
    const app = createApp();

    const missing = await request(app)
      .put(`/api/challenges/${CHALLENGE_ID}`)
      .send({ hashtag: 'reciclatge', endDate: FUTURE_DATE, material: 'vidrio' });
    expect(missing.status).toBe(401);
    expect(missing.body).toEqual({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Missing authorization token',
      },
    });

    const invalid = await request(app)
      .put(`/api/challenges/${CHALLENGE_ID}`)
      .set('Authorization', 'Bearer no-es-un-jwt')
      .send({ hashtag: 'reciclatge', endDate: FUTURE_DATE, material: 'vidrio' });
    expect(invalid.status).toBe(401);
    expect(invalid.body.error.code).toBe('UNAUTHORIZED');
    expect(readJsonFromTempData(dataDir, 'challenges.json')[0]).toEqual(BASE_CHALLENGE);
  });

  it('T003-PUT /api/challenges/:id inexistente responde 404 NOT_FOUND', async function rejectsUpdateNotFound() {
    useChallengeData();
    const app = createApp();
    const token = createAdminToken();

    const response = await request(app)
      .put('/api/challenges/no-existe')
      .set('Authorization', `Bearer ${token}`)
      .send({ hashtag: 'reciclatge', endDate: FUTURE_DATE, material: 'vidrio' });

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: {
        code: 'NOT_FOUND',
        message: 'Challenge not found',
      },
    });
  });

  it('T003-DELETE /api/challenges/:id elimina el reto y solo sus vídeos y conserva empresas', async function deletesChallengeAndVideos() {
    const dataDir = useChallengeData();
    const app = createApp();
    const token = createAdminToken();

    const response = await request(app)
      .delete(`/api/challenges/${CHALLENGE_ID}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(204);
    expect(response.text).toBe('');
    expect(readJsonFromTempData(dataDir, 'challenges.json')).toEqual([OTHER_CHALLENGE]);
    expect(readJsonFromTempData(dataDir, 'videos.json')).toEqual([VIDEOS[2]]);
    expect(readJsonFromTempData(dataDir, 'companies.json')).toEqual(COMPANIES);
  });

  it('T003-DELETE /api/challenges/:id sin token responde 401 UNAUTHORIZED', async function rejectsDeleteWithoutToken() {
    const dataDir = useChallengeData();
    const app = createApp();

    const missing = await request(app).delete(`/api/challenges/${CHALLENGE_ID}`);
    expect(missing.status).toBe(401);
    expect(missing.body.error.code).toBe('UNAUTHORIZED');

    const invalid = await request(app)
      .delete(`/api/challenges/${CHALLENGE_ID}`)
      .set('Authorization', 'Bearer no-es-un-jwt');
    expect(invalid.status).toBe(401);
    expect(invalid.body.error.code).toBe('UNAUTHORIZED');
    expect(readJsonFromTempData(dataDir, 'challenges.json')).toEqual([BASE_CHALLENGE, OTHER_CHALLENGE]);
    expect(readJsonFromTempData(dataDir, 'videos.json')).toEqual(VIDEOS);
  });

  it('T003-DELETE /api/challenges/:id inexistente responde 404 NOT_FOUND', async function rejectsDeleteNotFound() {
    const dataDir = useChallengeData();
    const app = createApp();
    const token = createAdminToken();

    const response = await request(app)
      .delete('/api/challenges/no-existe')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: {
        code: 'NOT_FOUND',
        message: 'Challenge not found',
      },
    });
    expect(readJsonFromTempData(dataDir, 'videos.json')).toEqual(VIDEOS);
  });
});
