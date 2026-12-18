import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../backend/src/index.js';
import { setupTempData } from './helpers/temp-data.js';

const testDirectory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = resolve(testDirectory, '..');
const realDataDir = join(repositoryRoot, 'data');

const CHALLENGE_ID = 'challenge-t001';
const BASE_CHALLENGE = {
  challengeId: CHALLENGE_ID,
  hashtag: '#reciclatge',
  endDate: '2099-12-31T23:59:59.999Z',
  material: 'aluminio',
  createdBy: 'admin-t001',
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
    videoId: 'video-low',
    challengeId: CHALLENGE_ID,
    companyId: 'UC-alfa',
    title: 'Vídeo pocas visitas',
    url: 'https://www.youtube.com/watch?v=video-low',
    thumbnailUrl: 'https://example.com/video-low.jpg',
    isShort: true,
    publishedAt: '2026-12-10T00:00:00.000Z',
    views: 100,
    likes: 50,
    fetchedAt: '2026-12-11T00:00:00.000Z',
  },
  {
    videoId: 'video-tie-old',
    challengeId: CHALLENGE_ID,
    companyId: 'UC-beta',
    title: 'Vídeo empate antiguo',
    url: 'https://www.youtube.com/watch?v=video-tie-old',
    thumbnailUrl: 'https://example.com/video-tie-old.jpg',
    isShort: false,
    publishedAt: '2026-12-01T00:00:00.000Z',
    views: 500,
    likes: 10,
    fetchedAt: '2026-12-11T00:00:00.000Z',
  },
  {
    videoId: 'video-tie-new',
    challengeId: CHALLENGE_ID,
    companyId: 'UC-huerfana',
    title: 'Vídeo empate nuevo',
    url: 'https://www.youtube.com/watch?v=video-tie-new',
    thumbnailUrl: 'https://example.com/video-tie-new.jpg',
    isShort: true,
    publishedAt: '2026-12-05T00:00:00.000Z',
    views: 500,
    likes: 10,
    fetchedAt: '2026-12-11T00:00:00.000Z',
  },
  {
    videoId: 'video-likes',
    challengeId: CHALLENGE_ID,
    companyId: 'UC-beta',
    title: 'Vídeo más likes',
    url: 'https://www.youtube.com/watch?v=video-likes',
    thumbnailUrl: 'https://example.com/video-likes.jpg',
    isShort: false,
    publishedAt: '2026-11-01T00:00:00.000Z',
    views: 500,
    likes: 99,
    fetchedAt: '2026-12-11T00:00:00.000Z',
  },
  {
    videoId: 'video-top',
    challengeId: CHALLENGE_ID,
    companyId: 'UC-alfa',
    title: 'Vídeo top',
    url: 'https://www.youtube.com/watch?v=video-top',
    thumbnailUrl: 'https://example.com/video-top.jpg',
    isShort: true,
    publishedAt: '2026-12-12T00:00:00.000Z',
    views: 1000,
    likes: 1,
    fetchedAt: '2026-12-13T00:00:00.000Z',
  },
  {
    videoId: 'video-otro-reto',
    challengeId: 'challenge-otro',
    companyId: 'UC-alfa',
    title: 'Vídeo de otro reto',
    url: 'https://www.youtube.com/watch?v=video-otro-reto',
    thumbnailUrl: 'https://example.com/video-otro-reto.jpg',
    isShort: true,
    publishedAt: '2026-12-12T00:00:00.000Z',
    views: 999999,
    likes: 999999,
    fetchedAt: '2026-12-13T00:00:00.000Z',
  },
];

let cleanupTempData = null;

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

function readRealDataSnapshot() {
  const files = ['users.json', 'materials.json', 'challenges.json', 'companies.json', 'videos.json'];
  const snapshot = {};

  for (const name of files) {
    snapshot[name] = readFileSync(join(realDataDir, name), 'utf8');
  }

  return snapshot;
}

describe('T001 challenge videos API', function describeChallengeVideosApi() {
  it('T001-GET /api/challenges/:id/videos es público y devuelve los 12 campos con companyName', async function returnsVideos() {
    useTempData({
      'challenges.json': [BASE_CHALLENGE],
      'companies.json': COMPANIES,
      'videos.json': VIDEOS,
    });
    const app = createApp();

    const response = await request(app).get(`/api/challenges/${CHALLENGE_ID}/videos`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(5);
    expect(Object.keys(response.body[0]).sort()).toEqual(
      [
        'videoId',
        'challengeId',
        'companyId',
        'companyName',
        'title',
        'url',
        'thumbnailUrl',
        'isShort',
        'publishedAt',
        'views',
        'likes',
        'fetchedAt',
      ].sort(),
    );
    expect(response.body[0]).toEqual({
      videoId: 'video-top',
      challengeId: CHALLENGE_ID,
      companyId: 'UC-alfa',
      companyName: 'Alfa Reciclat',
      title: 'Vídeo top',
      url: 'https://www.youtube.com/watch?v=video-top',
      thumbnailUrl: 'https://example.com/video-top.jpg',
      isShort: true,
      publishedAt: '2026-12-12T00:00:00.000Z',
      views: 1000,
      likes: 1,
      fetchedAt: '2026-12-13T00:00:00.000Z',
    });
    expect(
      response.body.map(function readId(video) {
        return video.videoId;
      }),
    ).toEqual(['video-top', 'video-likes', 'video-tie-new', 'video-tie-old', 'video-low']);
  });

  it('T001-GET /api/challenges/:id/videos usa companyName vacío si la empresa no existe', async function usesEmptyCompanyName() {
    useTempData({
      'challenges.json': [BASE_CHALLENGE],
      'companies.json': COMPANIES,
      'videos.json': VIDEOS,
    });
    const app = createApp();

    const response = await request(app).get(`/api/challenges/${CHALLENGE_ID}/videos`);

    expect(response.status).toBe(200);
    const orphan = response.body.find(function isOrphan(video) {
      return video.videoId === 'video-tie-new';
    });
    expect(orphan).toBeDefined();
    expect(orphan.companyId).toBe('UC-huerfana');
    expect(orphan.companyName).toBe('');
  });

  it('T001-GET /api/challenges/:id/videos no ordena mal con views/likes numéricos en texto', async function sortsNumericStrings() {
    useTempData({
      'challenges.json': [BASE_CHALLENGE],
      'companies.json': COMPANIES,
      'videos.json': [
        { ...VIDEOS[0], videoId: 'video-9', views: '9', likes: '1' },
        { ...VIDEOS[0], videoId: 'video-100', views: '100', likes: '1' },
      ],
    });
    const app = createApp();

    const response = await request(app).get(`/api/challenges/${CHALLENGE_ID}/videos`);

    expect(response.status).toBe(200);
    expect(
      response.body.map(function readId(video) {
        return video.videoId;
      }),
    ).toEqual(['video-100', 'video-9']);
  });

  it('T001-GET /api/challenges/:id/videos sin vídeos devuelve 200 []', async function returnsEmptyList() {
    useTempData({
      'challenges.json': [BASE_CHALLENGE],
      'companies.json': COMPANIES,
      'videos.json': [VIDEOS[5]],
    });
    const app = createApp();

    const response = await request(app).get(`/api/challenges/${CHALLENGE_ID}/videos`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it('T001-GET /api/challenges/:id/videos de reto inexistente responde 404 NOT_FOUND', async function returnsNotFound() {
    useTempData({
      'challenges.json': [BASE_CHALLENGE],
      'companies.json': COMPANIES,
      'videos.json': VIDEOS,
    });
    const app = createApp();

    const response = await request(app).get('/api/challenges/no-existe/videos');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: {
        code: 'NOT_FOUND',
        message: 'Challenge not found',
      },
    });
  });

  it('T001 no modifica data/ real', async function doesNotTouchRealData() {
    const before = readRealDataSnapshot();
    useTempData({
      'challenges.json': [BASE_CHALLENGE],
      'companies.json': COMPANIES,
      'videos.json': VIDEOS,
    });
    const app = createApp();

    await request(app).get(`/api/challenges/${CHALLENGE_ID}/videos`);
    await request(app).get('/api/challenges/no-existe/videos');

    expect(readRealDataSnapshot()).toEqual(before);
  });
});
