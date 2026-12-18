import { readFileSync } from 'node:fs';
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

const TEST_JWT_SECRET = 't004-test-secret';
const ADMIN_ID = 'admin-t004';
const ADMIN_EMAIL = 'admin@example.com';
const ADMIN_USER = {
  userId: ADMIN_ID,
  email: ADMIN_EMAIL,
  passwordHash: 'hash-t004',
  createdAt: '2026-12-01T00:00:00.000Z',
};

const OLD_FINISHED_ID = 'challenge-t004-old-finished';
const MID_FINISHED_ID = 'challenge-t004-mid-finished';
const NEW_FINISHED_ID = 'challenge-t004-new-finished';
const OLD_ACTIVE_ID = 'challenge-t004-old-active';
const NEW_ACTIVE_ID = 'challenge-t004-new-active';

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
  {
    companyId: 'UC-gamma',
    youtubeChannelId: 'UC-gamma',
    name: 'Gamma Reciclat',
    handle: '@gamma',
    thumbnailUrl: 'https://example.com/gamma.jpg',
    description: 'Empresa Gamma',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

const OLD_FINISHED_CHALLENGE = {
  challengeId: OLD_FINISHED_ID,
  hashtag: '#reciclatge',
  endDate: '2020-01-01T23:59:59.999Z',
  material: 'aluminio',
  createdBy: ADMIN_ID,
  createdAt: '2025-01-01T00:00:00.000Z',
  lastSearchAt: null,
  winner: null,
};

// Reto acabado con ganador ya guardado: no se recalcula.
const MID_FINISHED_WINNER = {
  companyId: 'UC-alfa',
  name: 'Alfa Reciclat',
  handle: '@alfa',
  thumbnailUrl: 'https://example.com/alfa.jpg',
  totalViews: 999999,
  totalLikes: 999999,
  videoCount: 99,
  savedAt: '2025-06-02T00:00:00.000Z',
};

const MID_FINISHED_CHALLENGE = {
  challengeId: MID_FINISHED_ID,
  hashtag: '#plastico',
  endDate: '2020-02-01T23:59:59.999Z',
  material: 'plástico',
  createdBy: ADMIN_ID,
  createdAt: '2025-06-01T00:00:00.000Z',
  lastSearchAt: null,
  winner: MID_FINISHED_WINNER,
};

// Reto acabado sin vídeos: winner queda null.
const NEW_FINISHED_CHALLENGE = {
  challengeId: NEW_FINISHED_ID,
  hashtag: '#vidre',
  endDate: '2020-03-01T23:59:59.999Z',
  material: 'vidrio',
  createdBy: ADMIN_ID,
  createdAt: '2025-09-01T00:00:00.000Z',
  lastSearchAt: null,
};

const OLD_ACTIVE_CHALLENGE = {
  challengeId: OLD_ACTIVE_ID,
  hashtag: '#cartro',
  endDate: '2098-12-31T23:59:59.999Z',
  material: 'cartón',
  createdBy: ADMIN_ID,
  createdAt: '2025-03-01T00:00:00.000Z',
  lastSearchAt: null,
};

const NEW_ACTIVE_CHALLENGE = {
  challengeId: NEW_ACTIVE_ID,
  hashtag: '#fusta',
  endDate: '2099-12-31T23:59:59.999Z',
  material: 'madera',
  createdBy: ADMIN_ID,
  createdAt: '2026-01-01T00:00:00.000Z',
  lastSearchAt: null,
};

const CHALLENGES = [
  OLD_FINISHED_CHALLENGE,
  MID_FINISHED_CHALLENGE,
  NEW_FINISHED_CHALLENGE,
  OLD_ACTIVE_CHALLENGE,
  NEW_ACTIVE_CHALLENGE,
];

const VIDEOS = [
  {
    videoId: 'alfa-old-1',
    challengeId: OLD_FINISHED_ID,
    companyId: 'UC-alfa',
    title: 'Alfa antiguo 1',
    url: 'https://www.youtube.com/watch?v=alfa-old-1',
    thumbnailUrl: 'https://example.com/alfa-old-1.jpg',
    isShort: true,
    publishedAt: '2019-12-10T00:00:00.000Z',
    views: 250,
    likes: 50,
    fetchedAt: '2019-12-11T00:00:00.000Z',
  },
  {
    videoId: 'beta-old-1',
    challengeId: OLD_FINISHED_ID,
    companyId: 'UC-beta',
    title: 'Beta antiguo 1',
    url: 'https://www.youtube.com/watch?v=beta-old-1',
    thumbnailUrl: 'https://example.com/beta-old-1.jpg',
    isShort: true,
    publishedAt: '2019-12-10T00:00:00.000Z',
    views: 150,
    likes: 10,
    fetchedAt: '2019-12-11T00:00:00.000Z',
  },
  {
    videoId: 'beta-old-2',
    challengeId: OLD_FINISHED_ID,
    companyId: 'UC-beta',
    title: 'Beta antiguo 2',
    url: 'https://www.youtube.com/watch?v=beta-old-2',
    thumbnailUrl: 'https://example.com/beta-old-2.jpg',
    isShort: false,
    publishedAt: '2019-12-09T00:00:00.000Z',
    views: 150,
    likes: 2,
    fetchedAt: '2019-12-11T00:00:00.000Z',
  },
  {
    videoId: 'gamma-mid-1',
    challengeId: MID_FINISHED_ID,
    companyId: 'UC-gamma',
    title: 'Gamma medio 1',
    url: 'https://www.youtube.com/watch?v=gamma-mid-1',
    thumbnailUrl: 'https://example.com/gamma-mid-1.jpg',
    isShort: false,
    publishedAt: '2020-01-15T00:00:00.000Z',
    views: 10,
    likes: 1,
    fetchedAt: '2020-01-16T00:00:00.000Z',
  },
  {
    videoId: 'alfa-active-1',
    challengeId: NEW_ACTIVE_ID,
    companyId: 'UC-alfa',
    title: 'Alfa activo 1',
    url: 'https://www.youtube.com/watch?v=alfa-active-1',
    thumbnailUrl: 'https://example.com/alfa-active-1.jpg',
    isShort: true,
    publishedAt: '2026-01-02T00:00:00.000Z',
    views: 40,
    likes: 3,
    fetchedAt: '2026-01-03T00:00:00.000Z',
  },
];

const TOP_LEVEL_KEYS = ['activeChallenges', 'counts', 'finishedChallenges'];
const COUNTS_KEYS = ['activeChallenges', 'challenges', 'companies', 'finishedChallenges'];
const CHALLENGE_KEYS = [
  'challengeId',
  'createdAt',
  'createdBy',
  'endDate',
  'hashtag',
  'lastSearchAt',
  'material',
  'winner',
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
  cleanupTempData = setupTempData(initialFiles);
  return process.env.DATA_DIR;
}

function useDashboardData(overrides = {}) {
  return useTempData({
    'users.json': [ADMIN_USER],
    'challenges.json': CHALLENGES,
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

describe('T004 dashboard API', function describeDashboardApi() {
  it('T004-GET /api/dashboard admin devuelve contadores, activos y acabados ordenados con ganador', async function returnsDashboard() {
    const dataDir = useDashboardData();
    const app = createApp();

    const response = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${createAdminToken()}`);

    expect(response.status).toBe(200);
    expect(Object.keys(response.body).sort()).toEqual(TOP_LEVEL_KEYS);
    expect(Object.keys(response.body.counts).sort()).toEqual(COUNTS_KEYS);
    expect(response.body.counts).toEqual({
      challenges: 5,
      activeChallenges: 2,
      finishedChallenges: 3,
      companies: 3,
    });

    expect(response.body.activeChallenges.map(function readId(challenge) {
      return challenge.challengeId;
    })).toEqual([NEW_ACTIVE_ID, OLD_ACTIVE_ID]);

    expect(response.body.finishedChallenges.map(function readId(challenge) {
      return challenge.challengeId;
    })).toEqual([NEW_FINISHED_ID, MID_FINISHED_ID, OLD_FINISHED_ID]);

    for (const challenge of [...response.body.activeChallenges, ...response.body.finishedChallenges]) {
      expect(Object.keys(challenge).sort()).toEqual(CHALLENGE_KEYS);
    }

    const [newActive, oldActive] = response.body.activeChallenges;
    expect(newActive).toEqual({ ...NEW_ACTIVE_CHALLENGE, winner: null });
    expect(oldActive).toEqual({ ...OLD_ACTIVE_CHALLENGE, winner: null });

    const [newFinished, midFinished, oldFinished] = response.body.finishedChallenges;
    expect(newFinished).toEqual({ ...NEW_FINISHED_CHALLENGE, winner: null });
    // El ganador ya guardado se devuelve tal cual (no se recalcula con los vídeos actuales).
    expect(midFinished).toEqual({ ...MID_FINISHED_CHALLENGE, winner: MID_FINISHED_WINNER });
    expect(oldFinished.winner).toMatchObject({
      companyId: 'UC-beta',
      name: 'Beta Reciclat',
      handle: '@beta',
      thumbnailUrl: 'https://example.com/beta.jpg',
      totalViews: 300,
      totalLikes: 12,
      videoCount: 2,
    });
    expect(oldFinished).toEqual({ ...OLD_FINISHED_CHALLENGE, winner: oldFinished.winner });
    expect(Number.isFinite(new Date(oldFinished.winner.savedAt).getTime())).toBe(true);

    // La lógica de ganador de T002 persiste solo el del reto acabado sin ganador.
    const storedChallenges = readJsonFromTempData(dataDir, 'challenges.json');
    const storedOldFinished = storedChallenges.find(function isOldFinished(challenge) {
      return challenge.challengeId === OLD_FINISHED_ID;
    });
    const storedNewActive = storedChallenges.find(function isNewActive(challenge) {
      return challenge.challengeId === NEW_ACTIVE_ID;
    });
    expect(storedOldFinished.winner).toEqual(oldFinished.winner);
    expect(storedNewActive.winner ?? null).toBeNull();
  });

  it('T004-GET /api/dashboard con datos vacíos devuelve contadores a cero y listas vacías', async function returnsEmptyDashboard() {
    useDashboardData({ 'challenges.json': [], 'companies.json': [], 'videos.json': [] });
    const app = createApp();

    const response = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${createAdminToken()}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      counts: {
        challenges: 0,
        activeChallenges: 0,
        finishedChallenges: 0,
        companies: 0,
      },
      activeChallenges: [],
      finishedChallenges: [],
    });
  });

  it('T004-GET /api/dashboard sin token responde 401 UNAUTHORIZED', async function rejectsMissingToken() {
    useDashboardData();
    const app = createApp();

    const response = await request(app).get('/api/dashboard');

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Missing authorization token',
      },
    });
  });

  it('T004-GET /api/dashboard con token inválido o no admin responde 401 UNAUTHORIZED', async function rejectsInvalidToken() {
    useDashboardData();
    const app = createApp();

    const malformed = await request(app).get('/api/dashboard').set('Authorization', 'Bearer no-es-un-jwt');
    expect(malformed.status).toBe(401);
    expect(malformed.body.error.code).toBe('UNAUTHORIZED');

    const wrongSecretToken = jwt.sign(
      { userId: 'user-no-admin', email: 'user@example.com' },
      'otro-secreto',
      { expiresIn: '1h' },
    );
    const wrongSecret = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${wrongSecretToken}`);
    expect(wrongSecret.status).toBe(401);
    expect(wrongSecret.body.error.code).toBe('UNAUTHORIZED');

    const expiredToken = jwt.sign(
      { userId: ADMIN_ID, email: ADMIN_EMAIL },
      TEST_JWT_SECRET,
      { expiresIn: -60 },
    );
    const expired = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${expiredToken}`);
    expect(expired.status).toBe(401);
    expect(expired.body.error.code).toBe('UNAUTHORIZED');
  });

  it('T004 no modifica data/ real', async function doesNotTouchRealData() {
    const before = readRealDataSnapshot();
    useDashboardData();
    const app = createApp();

    await request(app).get('/api/dashboard');
    await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${createAdminToken()}`);

    expect(readRealDataSnapshot()).toEqual(before);
  });
});
