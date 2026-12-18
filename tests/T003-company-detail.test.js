import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../backend/src/index.js';
import { setupTempData } from './helpers/temp-data.js';
import { createYouTubeMockFetch } from './helpers/youtube-mock.js';

const testDirectory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = resolve(testDirectory, '..');
const realDataDir = join(repositoryRoot, 'data');

const OLD_CHALLENGE_ID = 'challenge-t003-old';
const MID_CHALLENGE_ID = 'challenge-t003-mid';
const NEW_CHALLENGE_ID = 'challenge-t003-new';
const BETA_ONLY_CHALLENGE_ID = 'challenge-t003-beta-only';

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

const OLD_CHALLENGE = {
  challengeId: OLD_CHALLENGE_ID,
  hashtag: '#reciclatge',
  endDate: '2020-01-01T23:59:59.999Z',
  material: 'aluminio',
  createdBy: 'admin-t003',
  createdAt: '2025-01-01T00:00:00.000Z',
  lastSearchAt: null,
};

const MID_CHALLENGE_WINNER = {
  companyId: 'UC-alfa',
  name: 'Alfa Reciclat',
  handle: '@alfa',
  thumbnailUrl: 'https://example.com/alfa.jpg',
  totalViews: 9999,
  totalLikes: 9999,
  videoCount: 9,
  savedAt: '2025-06-02T00:00:00.000Z',
};

const MID_CHALLENGE = {
  challengeId: MID_CHALLENGE_ID,
  hashtag: '#plastico',
  endDate: '2020-02-01T23:59:59.999Z',
  material: 'plástico',
  createdBy: 'admin-t003',
  createdAt: '2025-06-01T00:00:00.000Z',
  lastSearchAt: null,
  winner: MID_CHALLENGE_WINNER,
};

const NEW_CHALLENGE = {
  challengeId: NEW_CHALLENGE_ID,
  hashtag: '#vidre',
  endDate: '2099-12-31T23:59:59.999Z',
  material: 'vidrio',
  createdBy: 'admin-t003',
  createdAt: '2026-01-01T00:00:00.000Z',
  lastSearchAt: null,
};

const BETA_ONLY_CHALLENGE = {
  challengeId: BETA_ONLY_CHALLENGE_ID,
  hashtag: '#cartro',
  endDate: '2099-12-31T23:59:59.999Z',
  material: 'cartón',
  createdBy: 'admin-t003',
  createdAt: '2025-03-01T00:00:00.000Z',
  lastSearchAt: null,
};

const CHALLENGES = [OLD_CHALLENGE, MID_CHALLENGE, NEW_CHALLENGE, BETA_ONLY_CHALLENGE];

const VIDEOS = [
  {
    videoId: 'alfa-new',
    challengeId: NEW_CHALLENGE_ID,
    companyId: 'UC-alfa',
    title: 'Alfa nuevo',
    url: 'https://www.youtube.com/watch?v=alfa-new',
    thumbnailUrl: 'https://example.com/alfa-new.jpg',
    isShort: true,
    publishedAt: '2026-01-02T00:00:00.000Z',
    views: '40',
    likes: '3',
    fetchedAt: '2026-01-03T00:00:00.000Z',
  },
  {
    videoId: 'alfa-mid-1',
    challengeId: MID_CHALLENGE_ID,
    companyId: 'UC-alfa',
    title: 'Alfa medio 1',
    url: 'https://www.youtube.com/watch?v=alfa-mid-1',
    thumbnailUrl: 'https://example.com/alfa-mid-1.jpg',
    isShort: false,
    publishedAt: '2025-06-02T00:00:00.000Z',
    views: 100,
    likes: 5,
    fetchedAt: '2025-06-03T00:00:00.000Z',
  },
  {
    videoId: 'alfa-mid-2',
    challengeId: MID_CHALLENGE_ID,
    companyId: 'UC-alfa',
    title: 'Alfa medio 2',
    url: 'https://www.youtube.com/watch?v=alfa-mid-2',
    thumbnailUrl: 'https://example.com/alfa-mid-2.jpg',
    isShort: true,
    publishedAt: '2025-06-02T00:00:00.000Z',
    views: 50,
    likes: 2,
    fetchedAt: '2025-06-03T00:00:00.000Z',
  },
  {
    videoId: 'alfa-old',
    challengeId: OLD_CHALLENGE_ID,
    companyId: 'UC-alfa',
    title: 'Alfa antiguo',
    url: 'https://www.youtube.com/watch?v=alfa-old',
    thumbnailUrl: 'https://example.com/alfa-old.jpg',
    isShort: true,
    publishedAt: '2019-12-10T00:00:00.000Z',
    views: 250,
    likes: 50,
    fetchedAt: '2019-12-11T00:00:00.000Z',
  },
  {
    videoId: 'alfa-orphan',
    challengeId: 'challenge-inexistente',
    companyId: 'UC-alfa',
    title: 'Vídeo de reto inexistente',
    url: 'https://www.youtube.com/watch?v=alfa-orphan',
    thumbnailUrl: 'https://example.com/alfa-orphan.jpg',
    isShort: false,
    publishedAt: '2026-01-02T00:00:00.000Z',
    views: 999999,
    likes: 999999,
    fetchedAt: '2026-01-03T00:00:00.000Z',
  },
  {
    videoId: 'beta-old-1',
    challengeId: OLD_CHALLENGE_ID,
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
    challengeId: OLD_CHALLENGE_ID,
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
    videoId: 'beta-only',
    challengeId: BETA_ONLY_CHALLENGE_ID,
    companyId: 'UC-beta',
    title: 'Beta solo',
    url: 'https://www.youtube.com/watch?v=beta-only',
    thumbnailUrl: 'https://example.com/beta-only.jpg',
    isShort: true,
    publishedAt: '2025-03-02T00:00:00.000Z',
    views: 10,
    likes: 1,
    fetchedAt: '2025-03-03T00:00:00.000Z',
  },
];

const DETAIL_KEYS = [
  'challenges',
  'companyId',
  'createdAt',
  'description',
  'handle',
  'name',
  'thumbnailUrl',
  'updatedAt',
  'wins',
  'youtubeChannelId',
];

const CHALLENGE_KEYS = [
  'challengeId',
  'createdAt',
  'endDate',
  'hashtag',
  'material',
  'totalLikes',
  'totalViews',
  'videoCount',
  'won',
];

let cleanupTempData = null;

beforeEach(function stubYoutube() {
  vi.stubGlobal('fetch', createYouTubeMockFetch({}));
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

function useCompanyDetailData(overrides = {}) {
  return useTempData({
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

describe('T003 company detail API', function describeCompanyDetailApi() {
  it('T003-GET /api/companies/:id/detail es público y devuelve empresa, retos ordenados con sumas y won', async function returnsCompanyDetail() {
    const dataDir = useCompanyDetailData();
    const app = createApp();

    const response = await request(app).get('/api/companies/UC-alfa/detail');

    expect(response.status).toBe(200);
    expect(Object.keys(response.body).sort()).toEqual(DETAIL_KEYS);
    expect(response.body).toMatchObject({
      companyId: 'UC-alfa',
      youtubeChannelId: 'UC-alfa',
      name: 'Alfa Reciclat',
      handle: '@alfa',
      thumbnailUrl: 'https://example.com/alfa.jpg',
      description: 'Empresa Alfa',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
      wins: 1,
    });
    expect(response.body.challenges).toHaveLength(3);
    for (const challenge of response.body.challenges) {
      expect(Object.keys(challenge).sort()).toEqual(CHALLENGE_KEYS);
    }
    expect(response.body.challenges).toEqual([
      {
        challengeId: NEW_CHALLENGE_ID,
        hashtag: '#vidre',
        material: 'vidrio',
        endDate: '2099-12-31T23:59:59.999Z',
        createdAt: '2026-01-01T00:00:00.000Z',
        totalViews: 40,
        totalLikes: 3,
        videoCount: 1,
        won: false,
      },
      {
        challengeId: MID_CHALLENGE_ID,
        hashtag: '#plastico',
        material: 'plástico',
        endDate: '2020-02-01T23:59:59.999Z',
        createdAt: '2025-06-01T00:00:00.000Z',
        totalViews: 150,
        totalLikes: 7,
        videoCount: 2,
        won: true,
      },
      {
        challengeId: OLD_CHALLENGE_ID,
        hashtag: '#reciclatge',
        material: 'aluminio',
        endDate: '2020-01-01T23:59:59.999Z',
        createdAt: '2025-01-01T00:00:00.000Z',
        totalViews: 250,
        totalLikes: 50,
        videoCount: 1,
        won: false,
      },
    ]);

    // La lógica de ganador de T002 se aplica antes de calcular won: gana Beta (300 > 250).
    const storedOldChallenge = readJsonFromTempData(dataDir, 'challenges.json').find(
      function isOld(challenge) {
        return challenge.challengeId === OLD_CHALLENGE_ID;
      },
    );
    expect(storedOldChallenge.winner).toMatchObject({
      companyId: 'UC-beta',
      totalViews: 300,
      totalLikes: 12,
      videoCount: 2,
    });
  });

  it('T003-GET /api/companies/:id/detail marca won true al ganador de reto acabado guardado y suma sus retos', async function returnsWinnerCompanyDetail() {
    useCompanyDetailData();
    const app = createApp();

    const response = await request(app).get('/api/companies/UC-beta/detail');

    expect(response.status).toBe(200);
    expect(response.body.wins).toBe(1);
    expect(
      response.body.challenges.map(function readChallenge(challenge) {
        return [challenge.challengeId, challenge.won];
      }),
    ).toEqual([
      [BETA_ONLY_CHALLENGE_ID, false],
      [OLD_CHALLENGE_ID, true],
    ]);
    expect(response.body.challenges[0]).toEqual({
      challengeId: BETA_ONLY_CHALLENGE_ID,
      hashtag: '#cartro',
      material: 'cartón',
      endDate: '2099-12-31T23:59:59.999Z',
      createdAt: '2025-03-01T00:00:00.000Z',
      totalViews: 10,
      totalLikes: 1,
      videoCount: 1,
      won: false,
    });
    expect(response.body.challenges[1]).toEqual({
      challengeId: OLD_CHALLENGE_ID,
      hashtag: '#reciclatge',
      material: 'aluminio',
      endDate: '2020-01-01T23:59:59.999Z',
      createdAt: '2025-01-01T00:00:00.000Z',
      totalViews: 300,
      totalLikes: 12,
      videoCount: 2,
      won: true,
    });
  });

  it('T003 aplica la lógica de ganador de T002 al leer el detalle del ganador y persiste winner', async function appliesWinnerLogicOnDetail() {
    const dataDir = useCompanyDetailData({
      'challenges.json': [OLD_CHALLENGE],
      'videos.json': [VIDEOS[3], VIDEOS[5], VIDEOS[6]],
    });
    const app = createApp();

    const response = await request(app).get('/api/companies/UC-beta/detail');

    expect(response.status).toBe(200);
    expect(response.body.wins).toBe(1);
    expect(response.body.challenges).toHaveLength(1);
    expect(response.body.challenges[0]).toMatchObject({
      challengeId: OLD_CHALLENGE_ID,
      totalViews: 300,
      totalLikes: 12,
      videoCount: 2,
      won: true,
    });

    const storedWinner = readJsonFromTempData(dataDir, 'challenges.json')[0].winner;
    expect(storedWinner).toMatchObject({
      companyId: 'UC-beta',
      name: 'Beta Reciclat',
      handle: '@beta',
      totalViews: 300,
      totalLikes: 12,
      videoCount: 2,
    });
  });

  it('T003 empresa sin vídeos devuelve challenges vacío y wins 0', async function returnsEmptyForCompanyWithoutVideos() {
    useCompanyDetailData();
    const app = createApp();

    const response = await request(app).get('/api/companies/UC-gamma/detail');

    expect(response.status).toBe(200);
    expect(Object.keys(response.body).sort()).toEqual(DETAIL_KEYS);
    expect(response.body.companyId).toBe('UC-gamma');
    expect(response.body.wins).toBe(0);
    expect(response.body.challenges).toEqual([]);
  });

  it('T003 empresa inexistente responde 404 NOT_FOUND', async function returnsNotFound() {
    useCompanyDetailData();
    const app = createApp();

    const response = await request(app).get('/api/companies/no-existe/detail');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: {
        code: 'NOT_FOUND',
        message: 'Company not found',
      },
    });
  });

  it('T003 mantiene GET /api/companies/:id sin cambios', async function keepsCompanyByIdEndpoint() {
    useCompanyDetailData();
    const app = createApp();

    const response = await request(app).get('/api/companies/UC-alfa');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(COMPANIES[0]);
  });

  it('T003 no modifica data/ real', async function doesNotTouchRealData() {
    const before = readRealDataSnapshot();
    useCompanyDetailData();
    const app = createApp();

    await request(app).get('/api/companies/UC-alfa/detail');
    await request(app).get('/api/companies/UC-beta/detail');
    await request(app).get('/api/companies/no-existe/detail');

    expect(readRealDataSnapshot()).toEqual(before);
  });
});
