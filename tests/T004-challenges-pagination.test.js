import { afterEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../backend/src/index.js';
import { setupTempData } from './helpers/temp-data.js';

function makeChallenge(challengeId, endDate, createdAt = '2026-12-01T00:00:00.000Z', hashtag = '#reciclatge') {
  return {
    challengeId,
    hashtag,
    endDate,
    material: 'aluminio',
    createdBy: 'admin-t004',
    createdAt,
    lastSearchAt: null,
    winner: null,
  };
}

const TWELVE_ACTIVE_CHALLENGES = Array.from({ length: 12 }, function makeActive(_, index) {
  const month = String(index + 1).padStart(2, '0');
  return makeChallenge(
    `c-${month}`,
    `2099-${month}-01T23:59:59.999Z`,
    `2026-12-${String(index + 1).padStart(2, '0')}T00:00:00.000Z`,
  );
});

const ORDERING_CHALLENGES = [
  makeChallenge('e-old', '2020-01-01T23:59:59.999Z'),
  makeChallenge('a-late', '2099-12-31T23:59:59.999Z'),
  makeChallenge('e-tie-old', '2021-01-01T23:59:59.999Z', '2026-12-02T00:00:00.000Z'),
  makeChallenge('tie-older', '2099-03-01T23:59:59.999Z', '2026-12-05T00:00:00.000Z'),
  makeChallenge('a-soon', '2099-01-01T23:59:59.999Z'),
  makeChallenge('tie-b', '2099-04-01T23:59:59.999Z', '2026-12-08T00:00:00.000Z'),
  makeChallenge('e-mid', '2020-06-01T23:59:59.999Z'),
  makeChallenge('a-mid', '2099-06-01T23:59:59.999Z'),
  makeChallenge('tie-newer', '2099-03-01T23:59:59.999Z', '2026-12-10T00:00:00.000Z'),
  makeChallenge('e-tie-new', '2021-01-01T23:59:59.999Z', '2026-12-09T00:00:00.000Z'),
  makeChallenge('tie-a', '2099-04-01T23:59:59.999Z', '2026-12-08T00:00:00.000Z'),
  makeChallenge('e-recent', '2026-12-01T23:59:59.999Z'),
];

const FILTER_CHALLENGES = [
  makeChallenge('r-1', '2099-01-01T23:59:59.999Z', '2026-12-01T00:00:00.000Z', '#reciclatge'),
  makeChallenge('r-2', '2099-02-01T23:59:59.999Z', '2026-12-01T00:00:00.000Z', '#reciclatge'),
  makeChallenge('v-1', '2099-03-01T23:59:59.999Z', '2026-12-01T00:00:00.000Z', '#vidre'),
  makeChallenge('r-3', '2099-04-01T23:59:59.999Z', '2026-12-01T00:00:00.000Z', '#reciclatge'),
  makeChallenge('v-2', '2099-05-01T23:59:59.999Z', '2026-12-01T00:00:00.000Z', '#vidre'),
  makeChallenge('r-4', '2099-06-01T23:59:59.999Z', '2026-12-01T00:00:00.000Z', '#reciclatge'),
  makeChallenge('v-3', '2099-07-01T23:59:59.999Z', '2026-12-01T00:00:00.000Z', '#vidre'),
  makeChallenge('r-5', '2099-08-01T23:59:59.999Z', '2026-12-01T00:00:00.000Z', '#reciclatge'),
];

let cleanupTempData = null;

afterEach(function cleanUp() {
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

function readIds(items) {
  return items.map(function readId(challenge) {
    return challenge.challengeId;
  });
}

describe('T004 paginación y ordenación de retos', function describeChallengesPagination() {
  it('T004-GET /api/challenges usa page=1 y limit=10 por defecto y devuelve metadatos', async function returnsDefaults() {
    useTempData({ 'challenges.json': TWELVE_ACTIVE_CHALLENGES });
    const app = createApp();

    const firstPage = await request(app).get('/api/challenges');

    expect(firstPage.status).toBe(200);
    expect(Object.keys(firstPage.body).sort()).toEqual([
      'items',
      'limit',
      'page',
      'total',
      'totalPages',
    ]);
    expect(firstPage.body.page).toBe(1);
    expect(firstPage.body.limit).toBe(10);
    expect(firstPage.body.total).toBe(12);
    expect(firstPage.body.totalPages).toBe(2);
    expect(readIds(firstPage.body.items)).toEqual([
      'c-01',
      'c-02',
      'c-03',
      'c-04',
      'c-05',
      'c-06',
      'c-07',
      'c-08',
      'c-09',
      'c-10',
    ]);

    const secondPage = await request(app).get('/api/challenges').query({ page: 2 });

    expect(secondPage.status).toBe(200);
    expect(secondPage.body.page).toBe(2);
    expect(secondPage.body.limit).toBe(10);
    expect(secondPage.body.total).toBe(12);
    expect(secondPage.body.totalPages).toBe(2);
    expect(readIds(secondPage.body.items)).toEqual(['c-11', 'c-12']);
  });

  it('T004-GET /api/challenges acepta page y limit personalizados y límites 1 y 50', async function supportsCustomPageAndLimit() {
    useTempData({ 'challenges.json': TWELVE_ACTIVE_CHALLENGES });
    const app = createApp();

    const custom = await request(app).get('/api/challenges').query({ page: 2, limit: 5 });
    expect(custom.status).toBe(200);
    expect(custom.body.page).toBe(2);
    expect(custom.body.limit).toBe(5);
    expect(custom.body.total).toBe(12);
    expect(custom.body.totalPages).toBe(3);
    expect(readIds(custom.body.items)).toEqual(['c-06', 'c-07', 'c-08', 'c-09', 'c-10']);

    const minLimit = await request(app).get('/api/challenges').query({ page: 12, limit: 1 });
    expect(minLimit.status).toBe(200);
    expect(readIds(minLimit.body.items)).toEqual(['c-12']);
    expect(minLimit.body.totalPages).toBe(12);

    const maxLimit = await request(app).get('/api/challenges').query({ page: 1, limit: 50 });
    expect(maxLimit.status).toBe(200);
    expect(maxLimit.body.items).toHaveLength(12);
    expect(maxLimit.body.limit).toBe(50);
    expect(maxLimit.body.totalPages).toBe(1);
  });

  it('T004-GET /api/challenges sin resultados devuelve totalPages 0', async function returnsZeroTotalPages() {
    useTempData({ 'challenges.json': [] });
    const app = createApp();

    const response = await request(app).get('/api/challenges');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      items: [],
      total: 0,
      page: 1,
      limit: 10,
      totalPages: 0,
    });
  });

  it('T004-GET /api/challenges ordena activos por endDate ascendente y caducados por endDate descendente con empates', async function sortsActiveThenExpired() {
    useTempData({ 'challenges.json': ORDERING_CHALLENGES });
    const app = createApp();

    const response = await request(app).get('/api/challenges').query({ limit: 50 });

    expect(response.status).toBe(200);
    expect(response.body.total).toBe(ORDERING_CHALLENGES.length);
    expect(readIds(response.body.items)).toEqual([
      'a-soon',
      'tie-newer',
      'tie-older',
      'tie-a',
      'tie-b',
      'a-mid',
      'a-late',
      'e-recent',
      'e-tie-new',
      'e-tie-old',
      'e-mid',
      'e-old',
    ]);
  });

  it('T004-GET /api/challenges aplica el filtro hashtag antes de paginar', async function filtersBeforePagination() {
    useTempData({ 'challenges.json': FILTER_CHALLENGES });
    const app = createApp();

    const filtered = await request(app)
      .get('/api/challenges')
      .query({ hashtag: '  RECICLATGE  ', page: 2, limit: 2 });

    expect(filtered.status).toBe(200);
    expect(filtered.body.total).toBe(5);
    expect(filtered.body.page).toBe(2);
    expect(filtered.body.limit).toBe(2);
    expect(filtered.body.totalPages).toBe(3);
    expect(readIds(filtered.body.items)).toEqual(['r-3', 'r-4']);

    const withHash = await request(app).get('/api/challenges').query({ hashtag: '#Vidre' });
    expect(withHash.status).toBe(200);
    expect(withHash.body.total).toBe(3);
    expect(readIds(withHash.body.items)).toEqual(['v-1', 'v-2', 'v-3']);

    const noMatch = await request(app).get('/api/challenges').query({ hashtag: 'reciclat' });
    expect(noMatch.status).toBe(200);
    expect(noMatch.body).toEqual({
      items: [],
      total: 0,
      page: 1,
      limit: 10,
      totalPages: 0,
    });
  });

  it('T004-GET /api/challenges rechaza page y limit inválidos con 400 VALIDATION_ERROR', async function rejectsInvalidQueryValues() {
    useTempData({ 'challenges.json': TWELVE_ACTIVE_CHALLENGES });
    const app = createApp();

    const invalidPages = ['0', '-1', 'abc', '1.5', '1e2', ''];
    for (const page of invalidPages) {
      const response = await request(app).get('/api/challenges').query({ page });
      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid page',
        },
      });
    }

    const invalidLimits = ['0', '51', 'abc', '2.5', '-3', ''];
    for (const limit of invalidLimits) {
      const response = await request(app).get('/api/challenges').query({ limit });
      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid limit',
        },
      });
    }

    const repeatedPage = await request(app).get('/api/challenges?page=1&page=2');
    expect(repeatedPage.status).toBe(400);
    expect(repeatedPage.body.error.code).toBe('VALIDATION_ERROR');
  });
});
