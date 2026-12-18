import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../backend/src/index.js';
import { setupTempData } from './helpers/temp-data.js';
import {
  createChannelItem,
  createJsonResponse,
  createSearchItem,
  createVideoItem,
  createYouTubeMockFetch,
} from './helpers/youtube-mock.js';

const testDirectory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = resolve(testDirectory, '..');
const realDataDir = join(repositoryRoot, 'data');
const requireFromBackend = createRequire(new URL('../backend/package.json', import.meta.url));
const jwt = requireFromBackend('jsonwebtoken');

const TEST_JWT_SECRET = 't007-test-secret';
const TEST_API_KEY = 't007-secret-api-key';
const ADMIN_ID = 'admin-t007';
const ADMIN_EMAIL = 'admin@example.com';
const ADMIN_USER = {
  userId: ADMIN_ID,
  email: ADMIN_EMAIL,
  passwordHash: 'hash-t007',
  createdAt: '2026-12-01T00:00:00.000Z',
};
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const FUTURE_DATE = '2099-12-31';
const PAST_DATE = '2020-01-01';
const CREATED_AT = '2026-12-10T00:00:00.000Z';
const PUBLISHED_AT = '2026-12-12T00:00:00.000Z';

const BASE_CHALLENGE = {
  challengeId: 'challenge-t007',
  hashtag: '#reciclatge',
  endDate: '2099-12-31T23:59:59.999Z',
  material: 'aluminio',
  createdBy: ADMIN_ID,
  createdAt: CREATED_AT,
  lastSearchAt: null,
  winner: null,
};

const SAMPLE_CHALLENGES = [
  {
    ...BASE_CHALLENGE,
    challengeId: 'challenge-old',
    hashtag: '#reciclatge',
    createdAt: '2026-12-01T10:00:00.000Z',
  },
  {
    ...BASE_CHALLENGE,
    challengeId: 'challenge-new',
    hashtag: '#reciclatge',
    createdAt: '2026-12-03T10:00:00.000Z',
  },
  {
    ...BASE_CHALLENGE,
    challengeId: 'challenge-glass',
    hashtag: '#vidre',
    createdAt: '2026-12-02T10:00:00.000Z',
  },
];

const RANKING_COMPANIES = [
  {
    companyId: 'UC-alfa',
    youtubeChannelId: 'UC-alfa',
    name: 'Alfa Reciclat',
    handle: '@alfa',
    thumbnailUrl: 'https://example.com/alfa.jpg',
    description: 'Empresa Alfa',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    companyId: 'UC-beta',
    youtubeChannelId: 'UC-beta',
    name: 'Beta Reciclat',
    handle: '@beta',
    thumbnailUrl: 'https://example.com/beta.jpg',
    description: 'Empresa Beta',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    companyId: 'UC-acero',
    youtubeChannelId: 'UC-acero',
    name: 'Acero Reciclat',
    handle: '@acero',
    thumbnailUrl: 'https://example.com/acero.jpg',
    description: 'Empresa Acero',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    companyId: 'UC-delta',
    youtubeChannelId: 'UC-delta',
    name: 'Delta Reciclat',
    handle: '@delta',
    thumbnailUrl: 'https://example.com/delta.jpg',
    description: 'Empresa Delta',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

const RANKING_VIDEOS = [
  {
    videoId: 'video-alfa-1',
    challengeId: 'challenge-t007',
    companyId: 'UC-alfa',
    title: 'Alfa 1',
    url: 'https://www.youtube.com/watch?v=video-alfa-1',
    thumbnailUrl: 'https://example.com/video-alfa-1.jpg',
    isShort: true,
    publishedAt: PUBLISHED_AT,
    views: 100,
    likes: 5,
    fetchedAt: CREATED_AT,
  },
  {
    videoId: 'video-alfa-2',
    challengeId: 'challenge-t007',
    companyId: 'UC-alfa',
    title: 'Alfa 2',
    url: 'https://www.youtube.com/watch?v=video-alfa-2',
    thumbnailUrl: 'https://example.com/video-alfa-2.jpg',
    isShort: false,
    publishedAt: PUBLISHED_AT,
    views: 50,
    likes: 5,
    fetchedAt: CREATED_AT,
  },
  {
    videoId: 'video-beta-1',
    challengeId: 'challenge-t007',
    companyId: 'UC-beta',
    title: 'Beta 1',
    url: 'https://www.youtube.com/watch?v=video-beta-1',
    thumbnailUrl: 'https://example.com/video-beta-1.jpg',
    isShort: true,
    publishedAt: PUBLISHED_AT,
    views: 150,
    likes: 2,
    fetchedAt: CREATED_AT,
  },
  {
    videoId: 'video-acero-1',
    challengeId: 'challenge-t007',
    companyId: 'UC-acero',
    title: 'Acero 1',
    url: 'https://www.youtube.com/watch?v=video-acero-1',
    thumbnailUrl: 'https://example.com/video-acero-1.jpg',
    isShort: true,
    publishedAt: PUBLISHED_AT,
    views: 150,
    likes: 10,
    fetchedAt: CREATED_AT,
  },
  {
    videoId: 'video-delta-1',
    challengeId: 'challenge-t007',
    companyId: 'UC-delta',
    title: 'Delta 1',
    url: 'https://www.youtube.com/watch?v=video-delta-1',
    thumbnailUrl: 'https://example.com/video-delta-1.jpg',
    isShort: false,
    publishedAt: PUBLISHED_AT,
    views: 200,
    likes: 1,
    fetchedAt: CREATED_AT,
  },
  {
    videoId: 'video-other-challenge',
    challengeId: 'challenge-other',
    companyId: 'UC-delta',
    title: 'Otro reto',
    url: 'https://www.youtube.com/watch?v=video-other-challenge',
    thumbnailUrl: 'https://example.com/video-other.jpg',
    isShort: false,
    publishedAt: PUBLISHED_AT,
    views: 999999,
    likes: 999999,
    fetchedAt: CREATED_AT,
  },
];

let cleanupTempData = null;
let previousJwtSecret;
let previousApiKey;

beforeAll(function saveEnvironment() {
  previousJwtSecret = process.env.JWT_SECRET;
  previousApiKey = process.env.YOUTUBE_API_KEY;
  process.env.JWT_SECRET = TEST_JWT_SECRET;
});

beforeEach(function setApiKey() {
  process.env.YOUTUBE_API_KEY = TEST_API_KEY;
});

afterAll(function restoreEnvironment() {
  if (previousJwtSecret === undefined) {
    delete process.env.JWT_SECRET;
  } else {
    process.env.JWT_SECRET = previousJwtSecret;
  }

  if (previousApiKey === undefined) {
    delete process.env.YOUTUBE_API_KEY;
  } else {
    process.env.YOUTUBE_API_KEY = previousApiKey;
  }
});

afterEach(function cleanUp() {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();

  if (cleanupTempData !== null) {
    cleanupTempData();
    cleanupTempData = null;
  }
});

function useTempData(initialFiles) {
  cleanupTempData = setupTempData({ 'users.json': [ADMIN_USER], ...initialFiles });
  return process.env.DATA_DIR;
}

function createAdminToken() {
  return jwt.sign({ userId: ADMIN_ID, email: ADMIN_EMAIL }, TEST_JWT_SECRET, { expiresIn: '24h' });
}

function readJsonFromTempData(dataDir, fileName) {
  return JSON.parse(readFileSync(join(dataDir, fileName), 'utf8'));
}

function readRealDataSnapshot() {
  const files = ['users.json', 'materials.json', 'challenges.json', 'companies.json', 'videos.json'];
  const snapshot = {};

  for (const name of files) {
    snapshot[name] = readFileSync(join(realDataDir, name), 'utf8');
  }

  return snapshot;
}

function stubYouTubeFetch(options) {
  const fetchImpl = createYouTubeMockFetch(options);
  vi.stubGlobal('fetch', fetchImpl);
  return fetchImpl;
}

function useChallenge(overrides = {}) {
  const challenge = { ...BASE_CHALLENGE, ...overrides };
  const dataDir = useTempData({ 'challenges.json': [challenge] });
  return { challenge, dataDir };
}

function createSingleVideoFixture() {
  return {
    searchItems: [createSearchItem({ videoId: 'video-1', channelId: 'UC-1', publishedAt: PUBLISHED_AT })],
    videoItems: [
      createVideoItem({
        videoId: 'video-1',
        channelId: 'UC-1',
        publishedAt: PUBLISHED_AT,
        viewCount: '120',
        likeCount: '10',
      }),
    ],
    channelItems: [createChannelItem({ channelId: 'UC-1', name: 'Empresa 1', handle: '@empresa1' })],
  };
}

describe('T007 challenges API', function describeChallengesApi() {
  it('T007-POST /api/challenges con admin crea reto 201 normalizando hashtag, endDate y campos', async function createsChallenge() {
    const dataDir = useTempData();
    const app = createApp();
    const token = createAdminToken();

    const response = await request(app)
      .post('/api/challenges')
      .set('Authorization', `Bearer ${token}`)
      .send({ hashtag: '  Reciclatge  ', endDate: FUTURE_DATE, material: 'aluminio' });

    expect(response.status).toBe(201);
    const challenge = response.body;
    expect(challenge.challengeId).toMatch(UUID_PATTERN);
    expect(challenge.hashtag).toBe('#reciclatge');
    expect(challenge.endDate).toBe('2099-12-31T23:59:59.999Z');
    expect(challenge.material).toBe('aluminio');
    expect(challenge.createdBy).toBe(ADMIN_ID);
    expect(new Date(challenge.createdAt).toISOString()).toBe(challenge.createdAt);
    expect(challenge.lastSearchAt).toBeNull();
    expect(challenge.winner).toBeNull();
    expect(Object.keys(challenge).sort()).toEqual([
      'challengeId',
      'createdAt',
      'createdBy',
      'endDate',
      'hashtag',
      'lastSearchAt',
      'material',
      'winner',
    ]);

    expect(readJsonFromTempData(dataDir, 'challenges.json')).toEqual([challenge]);
  });

  it('T007-POST /api/challenges normaliza hashtag con # y mayúsculas y acepta endDate de hoy', async function normalizesHashtagAndToday() {
    useTempData();
    const app = createApp();
    const token = createAdminToken();
    const today = new Date().toISOString().slice(0, 10);

    const withHash = await request(app)
      .post('/api/challenges')
      .set('Authorization', `Bearer ${token}`)
      .send({ hashtag: '  #Vidre  ', endDate: today, material: 'vidrio' });
    expect(withHash.status).toBe(201);
    expect(withHash.body.hashtag).toBe('#vidre');
    expect(withHash.body.endDate).toBe(`${today}T23:59:59.999Z`);

    const withoutHash = await request(app)
      .post('/api/challenges')
      .set('Authorization', `Bearer ${token}`)
      .send({ hashtag: 'PLASTICO', endDate: FUTURE_DATE, material: 'plástico' });
    expect(withoutHash.status).toBe(201);
    expect(withoutHash.body.hashtag).toBe('#plastico');
  });

  it('T007-POST /api/challenges sin token admin responde 401 UNAUTHORIZED', async function rejectsCreateWithoutAdmin() {
    const dataDir = useTempData();
    const app = createApp();

    const missing = await request(app)
      .post('/api/challenges')
      .send({ hashtag: 'reciclatge', endDate: FUTURE_DATE, material: 'aluminio' });
    expect(missing.status).toBe(401);
    expect(missing.body).toEqual({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Missing authorization token',
      },
    });

    const invalid = await request(app)
      .post('/api/challenges')
      .set('Authorization', 'Bearer no-es-un-jwt')
      .send({ hashtag: 'reciclatge', endDate: FUTURE_DATE, material: 'aluminio' });
    expect(invalid.status).toBe(401);
    expect(invalid.body.error.code).toBe('UNAUTHORIZED');

    expect(readJsonFromTempData(dataDir, 'challenges.json')).toEqual([]);
  });

  it('T007-POST /api/challenges valida hashtag obligatorio, vacío o con espacios', async function rejectsInvalidHashtags() {
    const dataDir = useTempData();
    const app = createApp();
    const token = createAdminToken();

    const invalidBodyBases = [
      {},
      { hashtag: '' },
      { hashtag: '   ' },
      { hashtag: 'dos palabras' },
      { hashtag: '#con espacio' },
      { hashtag: 123 },
    ];

    for (const body of invalidBodyBases) {
      const response = await request(app)
        .post('/api/challenges')
        .set('Authorization', `Bearer ${token}`)
        .send({ endDate: FUTURE_DATE, material: 'aluminio', ...body });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid hashtag',
        },
      });
    }

    expect(readJsonFromTempData(dataDir, 'challenges.json')).toEqual([]);
  });

  it('T007-POST /api/challenges valida endDate obligatoria, formato, fecha real y no pasada', async function rejectsInvalidEndDates() {
    const dataDir = useTempData({ 'challenges.json': [] });
    const app = createApp();
    const token = createAdminToken();

    const invalidDates = [undefined, '2099-12-31T00:00:00.000Z', '31-12-2099', '2099-02-30', PAST_DATE];

    for (const endDate of invalidDates) {
      const response = await request(app)
        .post('/api/challenges')
        .set('Authorization', `Bearer ${token}`)
        .send({ hashtag: 'reciclatge', endDate, material: 'aluminio' });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid endDate',
        },
      });
    }

    expect(readJsonFromTempData(dataDir, 'challenges.json')).toEqual([]);
  });

  it('T007-POST /api/challenges valida material obligatorio y existente en materials.json', async function rejectsInvalidMaterial() {
    const dataDir = useTempData({ 'challenges.json': [] });
    const app = createApp();
    const token = createAdminToken();

    const invalidMaterials = [undefined, 'inexistente', 'uranio'];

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

    expect(readJsonFromTempData(dataDir, 'challenges.json')).toEqual([]);
  });

  it('T007-GET /api/challenges devuelve todos ordenados por createdAt descendente', async function listsChallengesSorted() {
    useTempData({ 'challenges.json': SAMPLE_CHALLENGES });
    const app = createApp();

    const response = await request(app).get('/api/challenges');

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ total: 3, page: 1, limit: 10, totalPages: 1 });
    expect(
      response.body.items.map(function readId(challenge) {
        return challenge.challengeId;
      }),
    ).toEqual(['challenge-new', 'challenge-glass', 'challenge-old']);
    expect(response.body.items[0]).toEqual(SAMPLE_CHALLENGES[1]);
  });

  it('T007-GET /api/challenges?hashtag filtra por hashtag normalizado exacto y orden descendente', async function filtersByHashtag() {
    useTempData({ 'challenges.json': SAMPLE_CHALLENGES });
    const app = createApp();

    const normalized = await request(app).get('/api/challenges').query({ hashtag: '  RECICLATGE  ' });
    expect(normalized.status).toBe(200);
    expect(normalized.body).toMatchObject({ total: 2, page: 1, limit: 10, totalPages: 1 });
    expect(
      normalized.body.items.map(function readId(challenge) {
        return challenge.challengeId;
      }),
    ).toEqual(['challenge-new', 'challenge-old']);

    const withHash = await request(app).get('/api/challenges').query({ hashtag: '#Vidre' });
    expect(withHash.status).toBe(200);
    expect(withHash.body).toMatchObject({ total: 1, page: 1, limit: 10, totalPages: 1 });
    expect(
      withHash.body.items.map(function readId(challenge) {
        return challenge.challengeId;
      }),
    ).toEqual(['challenge-glass']);

    const partial = await request(app).get('/api/challenges').query({ hashtag: 'reciclat' });
    expect(partial.status).toBe(200);
    expect(partial.body).toEqual({ items: [], total: 0, page: 1, limit: 10, totalPages: 0 });
  });

  it('T007-GET /api/challenges/:challengeId devuelve el detalle del reto', async function returnsChallengeDetail() {
    useTempData({ 'challenges.json': SAMPLE_CHALLENGES });
    const app = createApp();

    const response = await request(app).get('/api/challenges/challenge-old');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(SAMPLE_CHALLENGES[0]);
  });

  it('T007-GET /api/challenges/:challengeId inexistente responde 404 NOT_FOUND', async function returnsChallengeNotFound() {
    useTempData({ 'challenges.json': SAMPLE_CHALLENGES });
    const app = createApp();

    const response = await request(app).get('/api/challenges/no-existe');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: {
        code: 'NOT_FOUND',
        message: 'Challenge not found',
      },
    });
  });

  it('T007-POST /api/challenges/:challengeId/search sin admin responde 401 UNAUTHORIZED', async function rejectsSearchWithoutAdmin() {
    useChallenge();
    const app = createApp();
    const fetchImpl = stubYouTubeFetch(createSingleVideoFixture());

    const response = await request(app).post('/api/challenges/challenge-t007/search');

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Missing authorization token',
      },
    });
    expect(fetchImpl.requests).toHaveLength(0);
  });

  it('T007-POST /api/challenges/:challengeId/search de reto inexistente responde 404 NOT_FOUND', async function returnsSearchNotFound() {
    useTempData({ 'challenges.json': [] });
    const app = createApp();
    const token = createAdminToken();

    const response = await request(app)
      .post('/api/challenges/no-existe/search')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: {
        code: 'NOT_FOUND',
        message: 'Challenge not found',
      },
    });
  });

  it('T007-POST /api/challenges/:challengeId/search con YouTube mockeado devuelve contadores y actualiza lastSearchAt', async function searchesChallenge() {
    const { dataDir } = useChallenge();
    const app = createApp();
    const token = createAdminToken();
    const fetchImpl = stubYouTubeFetch(createSingleVideoFixture());
    const startedAt = Date.now();

    const response = await request(app)
      .post('/api/challenges/challenge-t007/search')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ videosFound: 1, newVideos: 1, newCompanies: 1 });
    expect(fetchImpl.requests.map(function readResource(item) { return item.resource; })).toEqual([
      'search',
      'videos',
      'channels',
    ]);
    expect(fetchImpl.requests[0].params.q).toBe('#reciclatge');

    const storedChallenges = readJsonFromTempData(dataDir, 'challenges.json');
    expect(storedChallenges).toHaveLength(1);
    const lastSearchAt = storedChallenges[0].lastSearchAt;
    expect(typeof lastSearchAt).toBe('string');
    expect(new Date(lastSearchAt).toISOString()).toBe(lastSearchAt);
    expect(new Date(lastSearchAt).getTime()).toBeGreaterThanOrEqual(startedAt - 1000);
    expect(readJsonFromTempData(dataDir, 'videos.json')).toHaveLength(1);
    expect(readJsonFromTempData(dataDir, 'companies.json')).toHaveLength(1);
  });

  it('T007-POST /api/challenges/:challengeId/search sin resultados devuelve ceros y actualiza lastSearchAt', async function searchesWithoutResults() {
    const { dataDir } = useChallenge();
    const app = createApp();
    const token = createAdminToken();
    const fetchImpl = stubYouTubeFetch({});

    const response = await request(app)
      .post('/api/challenges/challenge-t007/search')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ videosFound: 0, newVideos: 0, newCompanies: 0 });
    expect(fetchImpl.requests).toHaveLength(1);
    expect(fetchImpl.requests[0].resource).toBe('search');
    expect(readJsonFromTempData(dataDir, 'videos.json')).toEqual([]);
    expect(readJsonFromTempData(dataDir, 'companies.json')).toEqual([]);
    expect(readJsonFromTempData(dataDir, 'challenges.json')[0].lastSearchAt).not.toBeNull();
  });

  it('T007-POST /api/challenges/:challengeId/search propaga 502 YOUTUBE_API_ERROR', async function propagatesYoutubeError() {
    const { dataDir } = useChallenge();
    const app = createApp();
    const token = createAdminToken();
    const failingFetch = vi.fn(function quotaFetch() {
      return Promise.resolve(createJsonResponse({ error: { code: 403 } }, { ok: false, status: 403 }));
    });
    vi.stubGlobal('fetch', failingFetch);

    const response = await request(app)
      .post('/api/challenges/challenge-t007/search')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(502);
    expect(response.body).toEqual({
      error: {
        code: 'YOUTUBE_API_ERROR',
        message: 'YouTube API request failed',
      },
    });
    expect(failingFetch).toHaveBeenCalledTimes(1);
    expect(readJsonFromTempData(dataDir, 'challenges.json')[0].lastSearchAt).toBeNull();
    expect(readJsonFromTempData(dataDir, 'videos.json')).toEqual([]);
  });

  it('T007-POST /api/challenges/:challengeId/search sin YOUTUBE_API_KEY propaga 500 CONFIG_ERROR', async function propagatesConfigError() {
    delete process.env.YOUTUBE_API_KEY;
    useChallenge();
    const app = createApp();
    const token = createAdminToken();
    const fetchImpl = stubYouTubeFetch(createSingleVideoFixture());

    const response = await request(app)
      .post('/api/challenges/challenge-t007/search')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      error: {
        code: 'CONFIG_ERROR',
        message: 'YouTube API key is not configured',
      },
    });
    expect(fetchImpl.requests).toHaveLength(0);
  });

  it('T007-GET /api/challenges/:challengeId/ranking inexistente responde 404 NOT_FOUND', async function returnsRankingNotFound() {
    useTempData({ 'challenges.json': [] });
    const app = createApp();

    const response = await request(app).get('/api/challenges/no-existe/ranking');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: {
        code: 'NOT_FOUND',
        message: 'Challenge not found',
      },
    });
  });

  it('T007-GET /api/challenges/:challengeId/ranking agrega por empresa, ordena y asigna position', async function returnsRanking() {
    useTempData({
      'challenges.json': [BASE_CHALLENGE],
      'companies.json': RANKING_COMPANIES,
      'videos.json': RANKING_VIDEOS,
    });
    const app = createApp();

    const response = await request(app).get('/api/challenges/challenge-t007/ranking');

    expect(response.status).toBe(200);
    expect(response.body).toEqual([
      {
        position: 1,
        companyId: 'UC-delta',
        name: 'Delta Reciclat',
        handle: '@delta',
        thumbnailUrl: 'https://example.com/delta.jpg',
        totalViews: 200,
        totalLikes: 1,
        videoCount: 1,
      },
      {
        position: 2,
        companyId: 'UC-acero',
        name: 'Acero Reciclat',
        handle: '@acero',
        thumbnailUrl: 'https://example.com/acero.jpg',
        totalViews: 150,
        totalLikes: 10,
        videoCount: 1,
      },
      {
        position: 3,
        companyId: 'UC-alfa',
        name: 'Alfa Reciclat',
        handle: '@alfa',
        thumbnailUrl: 'https://example.com/alfa.jpg',
        totalViews: 150,
        totalLikes: 10,
        videoCount: 2,
      },
      {
        position: 4,
        companyId: 'UC-beta',
        name: 'Beta Reciclat',
        handle: '@beta',
        thumbnailUrl: 'https://example.com/beta.jpg',
        totalViews: 150,
        totalLikes: 2,
        videoCount: 1,
      },
    ]);
    expect(Object.keys(response.body[0]).sort()).toEqual([
      'companyId',
      'handle',
      'name',
      'position',
      'thumbnailUrl',
      'totalLikes',
      'totalViews',
      'videoCount',
    ]);
  });

  it('T007-GET /api/challenges/:challengeId/ranking sin vídeos devuelve array vacío', async function returnsEmptyRanking() {
    useTempData({
      'challenges.json': [BASE_CHALLENGE],
      'companies.json': RANKING_COMPANIES,
      'videos.json': [],
    });
    const app = createApp();

    const response = await request(app).get('/api/challenges/challenge-t007/ranking');

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it('T007 no modifica data/ real', async function doesNotTouchRealData() {
    const before = readRealDataSnapshot();
    useTempData({
      'challenges.json': [BASE_CHALLENGE],
      'companies.json': RANKING_COMPANIES,
      'videos.json': RANKING_VIDEOS,
    });
    const app = createApp();
    const token = createAdminToken();
    stubYouTubeFetch(createSingleVideoFixture());

    await request(app).get('/api/challenges');
    await request(app).get('/api/challenges/challenge-t007');
    await request(app).get('/api/challenges/challenge-t007/ranking');
    await request(app)
      .post('/api/challenges/challenge-t007/search')
      .set('Authorization', `Bearer ${token}`);
    await request(app)
      .post('/api/challenges')
      .set('Authorization', `Bearer ${token}`)
      .send({ hashtag: 'Nou', endDate: FUTURE_DATE, material: 'aluminio' });

    const after = readRealDataSnapshot();
    expect(after).toEqual(before);
  });
});
