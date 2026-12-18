import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../backend/src/index.js';
import { setupTempData } from './helpers/temp-data.js';

const testDirectory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = resolve(testDirectory, '..');
const realDataDir = join(repositoryRoot, 'data');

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

const COMPANY_ZINC = {
  companyId: 'UC-zinc-003',
  youtubeChannelId: 'UC-zinc-003',
  name: 'Zinc Reciclat',
  handle: '@zinc',
  thumbnailUrl: 'https://example.com/zinc.jpg',
  description: 'Empresa de zinc',
  createdAt: '2026-01-03T00:00:00.000Z',
  updatedAt: '2026-01-03T00:00:00.000Z',
};

const SAMPLE_COMPANIES = [COMPANY_ZINC, COMPANY_ALFA, COMPANY_COBRE];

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

describe('T005 companies API', function describeCompaniesApi() {
  it('T005-GET /api/companies sin q devuelve todas ordenadas por name ascendente', async function listsAllSorted() {
    useTempData({ 'companies.json': SAMPLE_COMPANIES });
    const app = createApp();

    const response = await request(app).get('/api/companies');

    expect(response.status).toBe(200);
    expect(response.body).toEqual([COMPANY_ALFA, COMPANY_COBRE, COMPANY_ZINC]);
  });

  it('T005-GET /api/companies?q filtra por name case-insensitive y coincidencia parcial', async function filtersByPartialCaseInsensitive() {
    useTempData({ 'companies.json': SAMPLE_COMPANIES });
    const app = createApp();

    const caseInsensitive = await request(app).get('/api/companies').query({ q: 'RECICLAT' });
    expect(caseInsensitive.status).toBe(200);
    expect(caseInsensitive.body.map(function companyName(company) { return company.name; })).toEqual([
      'Aluminio Reciclat',
      'Cobre Reciclat',
      'Zinc Reciclat',
    ]);

    const partial = await request(app).get('/api/companies').query({ q: 'cobre' });
    expect(partial.status).toBe(200);
    expect(partial.body).toEqual([COMPANY_COBRE]);

    const partialCase = await request(app).get('/api/companies').query({ q: 'IcLaT' });
    expect(partialCase.status).toBe(200);
    expect(partialCase.body).toEqual([COMPANY_ALFA, COMPANY_COBRE, COMPANY_ZINC]);
  });

  it('T005-GET /api/companies?q sin coincidencias devuelve array vacío', async function returnsEmptyOnNoMatch() {
    useTempData({ 'companies.json': SAMPLE_COMPANIES });
    const app = createApp();

    const response = await request(app).get('/api/companies').query({ q: 'inexistente' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it('T005-GET /api/companies?q ordena el resultado filtrado por name ascendente', async function sortsFilteredResults() {
    const orderedMatch = { ...COMPANY_COBRE, companyId: 'UC-a-001', name: 'Acero Reciclat' };
    useTempData({ 'companies.json': [COMPANY_ZINC, orderedMatch, COMPANY_ALFA] });
    const app = createApp();

    const response = await request(app).get('/api/companies').query({ q: 'reciclat' });

    expect(response.status).toBe(200);
    expect(response.body.map(function companyName(company) { return company.name; })).toEqual([
      'Acero Reciclat',
      'Aluminio Reciclat',
      'Zinc Reciclat',
    ]);
  });

  it('T005-GET /api/companies/:companyId devuelve el detalle de la empresa', async function returnsCompanyDetail() {
    useTempData({ 'companies.json': SAMPLE_COMPANIES });
    const app = createApp();

    const response = await request(app).get('/api/companies/UC-cobre-002');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(COMPANY_COBRE);
    expect(Object.keys(response.body).sort()).toEqual([
      'companyId',
      'createdAt',
      'description',
      'handle',
      'name',
      'thumbnailUrl',
      'updatedAt',
      'youtubeChannelId',
    ]);
  });

  it('T005-GET /api/companies/:companyId inexistente responde 404 NOT_FOUND', async function returnsNotFound() {
    useTempData({ 'companies.json': SAMPLE_COMPANIES });
    const app = createApp();

    const response = await request(app).get('/api/companies/no-existe');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: {
        code: 'NOT_FOUND',
        message: 'Company not found',
      },
    });
  });

  it('T005 no modifica data/ real', async function doesNotTouchRealData() {
    const before = readRealDataSnapshot();
    useTempData({ 'companies.json': SAMPLE_COMPANIES });
    const app = createApp();

    await request(app).get('/api/companies');
    await request(app).get('/api/companies').query({ q: 'cobre' });
    await request(app).get('/api/companies/UC-cobre-002');
    await request(app).get('/api/companies/no-existe');

    const after = readRealDataSnapshot();
    expect(after).toEqual(before);
  });
});
