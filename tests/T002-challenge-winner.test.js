import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../backend/src/index.js';
import { setupTempData } from './helpers/temp-data.js';
import { createYouTubeMockFetch } from './helpers/youtube-mock.js';

const testDirectory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = resolve(testDirectory, '..');
const realDataDir = join(repositoryRoot, 'data');
const requireFromBackend = createRequire(new URL('../backend/package.json', import.meta.url));
const jwt = requireFromBackend('jsonwebtoken');

const TEST_JWT_SECRET = 't002-test-secret';
const ADMIN_ID = 'admin-t002';
const ADMIN_EMAIL = 'admin@example.com';
const ADMIN_USER = {
  userId: ADMIN_ID,
  email: ADMIN_EMAIL,
  passwordHash: 'hash-t002',
  createdAt: '2026-12-01T00:00:00.000Z',
};

const FINISHED_CHALLENGE_ID = 'challenge-t002-finished';
const ACTIVE_CHALLENGE_ID = 'challenge-t002-active';

const FINISHED_CHALLENGE = {
  challengeId: FINISHED_CHALLENGE_ID,
  hashtag: '#reciclatge',
  endDate: '2020-01-01T23:59:59.999Z',
  material: 'aluminio',
  createdBy: ADMIN_ID,
  createdAt: '2019-12-01T00:00:00.000Z',
  lastSearchAt: null,
};

const ACTIVE_CHALLENGE = {
  challengeId: ACTIVE_CHALLENGE_ID,
  hashtag: '#reciclatge',
  endDate: '2099-12-31T23:59:59.999Z',
  material: 'aluminio',
  createdBy: ADMIN_ID,
  createdAt: '2026-12-01T00:00:00.000Z',
  lastSearchAt: null,
};

const COMPANIES = [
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
];

const VIDEOS = [
  {
    videoId: 'video-beta-1',
    challengeId: FINISHED_CHALLENGE_ID,
    companyId: 'UC-beta',
    title: 'Beta 1',
    url: 'https://www.youtube.com/watch?v=video-beta-1',
    thumbnailUrl: 'https://example.com/video-beta-1.jpg',
    isShort: true,
    publishedAt: '2026-12-10T00:00:00.000Z',
    views: 150,
    likes: 10,
    fetchedAt: '2026-12-11T00:00:00.000Z',
  },
  {
    videoId: 'video-beta-2',
    challengeId: FINISHED_CHALLENGE_ID,
    companyId: 'UC-beta',
    title: 'Beta 2',
    url: 'https://www.youtube.com/watch?v=video-beta-2',
    thumbnailUrl: 'https://example.com/video-beta-2.jpg',
    isShort: false,
    publishedAt: '2026-12-09T00:00:00.000Z',
    views: 150,
    likes: 2,
    fetchedAt: '2026-12-11T00:00:00.000Z',
  },
  {
    videoId: 'video-alfa-1',
    challengeId: FINISHED_CHALLENGE_ID,
    companyId: 'UC-alfa',
    title: 'Alfa 1',
    url: 'https://www.youtube.com/watch?v=video-alfa-1',
    thumbnailUrl: 'https://example.com/video-alfa-1.jpg',
    isShort: true,
    publishedAt: '2026-12-10T00:00:00.000Z',
    views: 250,
    likes: 50,
    fetchedAt: '2026-12-11T00:00:00.000Z',
  },
  {
    videoId: 'video-other-challenge',
    challengeId: 'challenge-otro',
    companyId: 'UC-alfa',
    title: 'Vídeo de otro reto',
    url: 'https://www.youtube.com/watch?v=video-other-challenge',
    thumbnailUrl: 'https://example.com/video-other-challenge.jpg',
    isShort: false,
    publishedAt: '2026-12-10T00:00:00.000Z',
    views: 999999,
    likes: 999999,
    fetchedAt: '2026-12-11T00:00:00.000Z',
  },
];

const WINNER_KEYS = [
  'companyId',
  'handle',
  'name',
  'savedAt',
  'thumbnailUrl',
  'totalLikes',
  'totalViews',
  'videoCount',
];

let cleanupTempData = null;
let previousJwtSecret;

beforeAll(function saveEnvironment() {
  previousJwtSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = TEST_JWT_SECRET;
});

beforeEach(function stubYoutube() {
  vi.stubGlobal('fetch', createYouTubeMockFetch({}));
});

afterAll(function restoreEnvironment() {
  if (previousJwtSecret === undefined) {
    delete process.env.JWT_SECRET;
  } else {
    process.env.JWT_SECRET = previousJwtSecret;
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

function useFinishedData(overrides = {}) {
  return useTempData({
    'challenges.json': [FINISHED_CHALLENGE],
    'companies.json': COMPANIES,
    'videos.json': VIDEOS,
    ...overrides,
  });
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

function createAdminToken() {
  return jwt.sign({ userId: ADMIN_ID, email: ADMIN_EMAIL }, TEST_JWT_SECRET, { expiresIn: '1h' });
}

function expectWinnerFromBeta(winner) {
  expect(winner).toMatchObject({
    companyId: 'UC-beta',
    name: 'Beta Reciclat',
    handle: '@beta',
    thumbnailUrl: 'https://example.com/beta.jpg',
    totalViews: 300,
    totalLikes: 12,
    videoCount: 2,
  });
  expect(Object.keys(winner).sort()).toEqual(WINNER_KEYS);
  expect(typeof winner.savedAt).toBe('string');
  expect(new Date(winner.savedAt).toISOString()).toBe(winner.savedAt);
}

describe('T002 challenge winner', function describeChallengeWinner() {
  it('T002-GET /api/challenges/:id de reto acabado con vídeos guarda winner, lo persiste y lo devuelve', async function savesWinnerOnDetail() {
    const dataDir = useFinishedData();
    const app = createApp();
    const startedAt = Date.now();

    const response = await request(app).get(`/api/challenges/${FINISHED_CHALLENGE_ID}`);

    expect(response.status).toBe(200);
    expect(response.body.challengeId).toBe(FINISHED_CHALLENGE_ID);
    expectWinnerFromBeta(response.body.winner);

    const savedAtMs = new Date(response.body.winner.savedAt).getTime();
    expect(savedAtMs).toBeGreaterThanOrEqual(startedAt - 1000);
    expect(savedAtMs).toBeLessThanOrEqual(Date.now() + 1000);

    const storedChallenges = readJsonFromTempData(dataDir, 'challenges.json');
    expect(storedChallenges).toHaveLength(1);
    expect(storedChallenges[0]).toEqual({
      ...FINISHED_CHALLENGE,
      winner: response.body.winner,
    });
  });

  it('T002-GET /api/challenges/:id/ranking de reto acabado guarda winner sin modificar el ranking', async function savesWinnerOnRanking() {
    const dataDir = useFinishedData();
    const app = createApp();

    const ranking = await request(app).get(`/api/challenges/${FINISHED_CHALLENGE_ID}/ranking`);

    expect(ranking.status).toBe(200);
    expect(ranking.body).toEqual([
      {
        position: 1,
        companyId: 'UC-beta',
        name: 'Beta Reciclat',
        handle: '@beta',
        thumbnailUrl: 'https://example.com/beta.jpg',
        totalViews: 300,
        totalLikes: 12,
        videoCount: 2,
      },
      {
        position: 2,
        companyId: 'UC-alfa',
        name: 'Alfa Reciclat',
        handle: '@alfa',
        thumbnailUrl: 'https://example.com/alfa.jpg',
        totalViews: 250,
        totalLikes: 50,
        videoCount: 1,
      },
    ]);

    const storedWinner = readJsonFromTempData(dataDir, 'challenges.json')[0].winner;
    expectWinnerFromBeta(storedWinner);
    expect(storedWinner.companyId).toBe(ranking.body[0].companyId);

    const detail = await request(app).get(`/api/challenges/${FINISHED_CHALLENGE_ID}`);
    expect(detail.status).toBe(200);
    expect(detail.body.winner).toEqual(storedWinner);

    const secondRanking = await request(app).get(`/api/challenges/${FINISHED_CHALLENGE_ID}/ranking`);
    expect(secondRanking.status).toBe(200);
    expect(secondRanking.body).toEqual(ranking.body);
    expect(readJsonFromTempData(dataDir, 'challenges.json')[0].winner).toEqual(storedWinner);
  });

  it('T002-GET /api/challenges de reto acabado guarda winner en el listado', async function savesWinnerOnListing() {
    const dataDir = useFinishedData();
    const app = createApp();

    const response = await request(app).get('/api/challenges');

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ total: 1, page: 1, limit: 10, totalPages: 1 });
    expect(response.body.items).toHaveLength(1);
    expect(response.body.items[0].challengeId).toBe(FINISHED_CHALLENGE_ID);
    expectWinnerFromBeta(response.body.items[0].winner);
    expect(readJsonFromTempData(dataDir, 'challenges.json')[0].winner).toEqual(
      response.body.items[0].winner,
    );
  });

  it('T002 no recalcula winner tras modificar los vídeos y mantiene el persistido', async function doesNotRecalculateWinner() {
    const dataDir = useFinishedData();
    const app = createApp();

    const firstRead = await request(app).get(`/api/challenges/${FINISHED_CHALLENGE_ID}`);
    expect(firstRead.status).toBe(200);
    expectWinnerFromBeta(firstRead.body.winner);
    const savedWinner = firstRead.body.winner;

    const updatedVideos = [
      { ...VIDEOS[2], views: 100000, likes: 1 },
      { ...VIDEOS[0], views: 10, likes: 0 },
    ];
    writeFileSync(join(dataDir, 'videos.json'), `${JSON.stringify(updatedVideos, null, 2)}\n`, 'utf8');

    const ranking = await request(app).get(`/api/challenges/${FINISHED_CHALLENGE_ID}/ranking`);
    expect(ranking.status).toBe(200);
    expect(ranking.body[0].companyId).toBe('UC-alfa');
    expect(ranking.body[0].totalViews).toBe(100000);

    const secondRead = await request(app).get(`/api/challenges/${FINISHED_CHALLENGE_ID}`);
    expect(secondRead.status).toBe(200);
    expect(secondRead.body.winner).toEqual(savedWinner);
    expect(readJsonFromTempData(dataDir, 'challenges.json')[0].winner).toEqual(savedWinner);
  });

  it('T002 reto acabado sin vídeos deja winner en null y no guarda ganador', async function keepsNullWithoutVideos() {
    const dataDir = useFinishedData({ 'videos.json': [VIDEOS[3]] });
    const app = createApp();

    const response = await request(app).get(`/api/challenges/${FINISHED_CHALLENGE_ID}`);

    expect(response.status).toBe(200);
    expect(response.body.winner).toBeNull();
    expect(readJsonFromTempData(dataDir, 'challenges.json')[0].winner ?? null).toBeNull();

    const ranking = await request(app).get(`/api/challenges/${FINISHED_CHALLENGE_ID}/ranking`);
    expect(ranking.status).toBe(200);
    expect(ranking.body).toEqual([]);
    expect(readJsonFromTempData(dataDir, 'challenges.json')[0].winner ?? null).toBeNull();
  });

  it('T002 reto activo mantiene winner null y no guarda ganador', async function keepsActiveWinnerNull() {
    const dataDir = useTempData({
      'challenges.json': [ACTIVE_CHALLENGE],
      'companies.json': COMPANIES,
      'videos.json': VIDEOS,
    });
    const app = createApp();

    const response = await request(app).get(`/api/challenges/${ACTIVE_CHALLENGE_ID}`);

    expect(response.status).toBe(200);
    expect(response.body.winner).toBeNull();
    expect(readJsonFromTempData(dataDir, 'challenges.json')[0].winner ?? null).toBeNull();

    const ranking = await request(app).get(`/api/challenges/${ACTIVE_CHALLENGE_ID}/ranking`);
    expect(ranking.status).toBe(200);
    expect(ranking.body).toEqual([]);
    expect(readJsonFromTempData(dataDir, 'challenges.json')[0].winner ?? null).toBeNull();
  });

  it('T002-POST /api/challenges crea el reto con winner null', async function createsChallengeWithNullWinner() {
    const dataDir = useTempData({ 'challenges.json': [] });
    const app = createApp();
    const token = createAdminToken();

    const response = await request(app)
      .post('/api/challenges')
      .set('Authorization', `Bearer ${token}`)
      .send({ hashtag: 'reciclatge', endDate: '2099-12-31', material: 'aluminio' });

    expect(response.status).toBe(201);
    expect(response.body.winner).toBeNull();

    const storedChallenges = readJsonFromTempData(dataDir, 'challenges.json');
    expect(storedChallenges).toHaveLength(1);
    expect(storedChallenges[0].winner).toBeNull();
  });

  it('T002 no modifica data/ real', async function doesNotTouchRealData() {
    const before = readRealDataSnapshot();
    useFinishedData();
    const app = createApp();

    await request(app).get(`/api/challenges/${FINISHED_CHALLENGE_ID}`);
    await request(app).get(`/api/challenges/${FINISHED_CHALLENGE_ID}/ranking`);
    await request(app).get('/api/challenges');

    expect(readRealDataSnapshot()).toEqual(before);
  });
});
