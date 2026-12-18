import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { getDataDir, getFrontendUrl, getJwtSecret, getNodeEnv, getPort, getYouTubeApiKey } from '../backend/src/config/env.js';
import { readJson, writeJson } from '../backend/src/config/json-store.js';
import { createUser, findUserByEmail, findUserById, listUsers } from '../backend/src/modules/auth/auth.repo.js';
import { listMaterials } from '../backend/src/modules/materials/materials.repo.js';
import {
  createChallenge,
  findChallengeById,
  listChallenges,
  updateLastSearchAt,
} from '../backend/src/modules/challenges/challenges.repo.js';
import { findCompanyById, listCompanies, upsertCompany } from '../backend/src/modules/companies/companies.repo.js';
import {
  createVideo,
  findVideo,
  listVideosByChallenge,
  updateVideoStats,
} from '../backend/src/modules/youtube/videos.repo.js';
import { setupTempData } from './helpers/temp-data.js';

const testDirectory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = resolve(testDirectory, '..');
const realDataDir = join(repositoryRoot, 'data');
const initialMaterials = ['aluminio', 'plástico', 'vidrio', 'cartón', 'madera', 'metal'];

let cleanupTempData = null;

afterEach(function restoreEnvironment() {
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

describe('T002 json-store y configuración', function describeConfig() {
  it('T002-json-store escribe y lee JSON en DATA_DIR temporal', function writesAndReadsTempJson() {
    const dataDir = useTempData();

    writeJson('prueba.json', { lista: [1, 2, 3] });

    expect(existsSync(join(dataDir, 'prueba.json'))).toBe(true);
    expect(readJson('prueba.json', null)).toEqual({ lista: [1, 2, 3] });
    expect(readJson('no-existe.json', ['por defecto'])).toEqual(['por defecto']);
  });

  it('T002-json-store crea la carpeta si falta y no escribe fuera de DATA_DIR', function createsDirAndRejectsTraversal() {
    const baseDir = useTempData();
    const nestedDir = join(baseDir, 'sub', 'carpeta');
    process.env.DATA_DIR = nestedDir;

    writeJson('anidado.json', [1]);
    expect(existsSync(join(nestedDir, 'anidado.json'))).toBe(true);

    expect(function rejectsWrite() {
      writeJson('../fuera.json', []);
    }).toThrow();
    expect(function rejectsRead() {
      readJson('../fuera.json', null);
    }).toThrow();
    expect(existsSync(join(baseDir, 'sub', 'fuera.json'))).toBe(false);
  });

  it('T002-env lee DATA_DIR en cada llamada y aplica valores por defecto', function readsEnvDefaults() {
    const savedEnv = {
      PORT: process.env.PORT,
      NODE_ENV: process.env.NODE_ENV,
      FRONTEND_URL: process.env.FRONTEND_URL,
      JWT_SECRET: process.env.JWT_SECRET,
      YOUTUBE_API_KEY: process.env.YOUTUBE_API_KEY,
      DATA_DIR: process.env.DATA_DIR,
    };

    try {
      delete process.env.PORT;
      delete process.env.NODE_ENV;
      delete process.env.FRONTEND_URL;
      delete process.env.JWT_SECRET;
      delete process.env.YOUTUBE_API_KEY;
      delete process.env.DATA_DIR;

      expect(getPort()).toBe(3000);
      expect(getNodeEnv()).toBe('development');
      expect(getFrontendUrl()).toBe('http://localhost:5173');
      expect(getJwtSecret()).toBe('');
      expect(getYouTubeApiKey()).toBe('');
      expect(getDataDir()).toBe(join(repositoryRoot, 'data'));

      process.env.PORT = '4100';
      process.env.NODE_ENV = 'test';
      process.env.FRONTEND_URL = 'http://example.test';
      process.env.JWT_SECRET = 'secreto';
      process.env.YOUTUBE_API_KEY = 'clave';

      expect(getPort()).toBe(4100);
      expect(getNodeEnv()).toBe('test');
      expect(getFrontendUrl()).toBe('http://example.test');
      expect(getJwtSecret()).toBe('secreto');
      expect(getYouTubeApiKey()).toBe('clave');

      process.env.DATA_DIR = join(baseTempDir(), 'primero');
      const firstDir = getDataDir();
      process.env.DATA_DIR = join(baseTempDir(), 'segundo');
      const secondDir = getDataDir();

      expect(firstDir).not.toBe(secondDir);
      expect(secondDir).toBe(process.env.DATA_DIR);
    } finally {
      for (const [key, value] of Object.entries(savedEnv)) {
        if (value === undefined) {
          delete process.env[key];
        } else {
          process.env[key] = value;
        }
      }
    }
  });
});

function baseTempDir() {
  return join(repositoryRoot, 'tests', 'tmp-env');
}

describe('T002 repositorios', function describeRepositories() {
  it('T002-auth.repo crea y busca usuarios en DATA_DIR temporal', function usesAuthRepo() {
    const dataDir = useTempData();
    const user = { userId: 'u1', email: 'admin@example.com', passwordHash: 'hash' };

    expect(listUsers()).toEqual([]);
    expect(findUserByEmail('admin@example.com')).toBeNull();
    expect(findUserById('u1')).toBeNull();

    createUser(user);

    expect(listUsers()).toEqual([user]);
    expect(findUserByEmail('admin@example.com')).toEqual(user);
    expect(findUserById('u1')).toEqual(user);
    expect(JSON.parse(readFileSync(join(dataDir, 'users.json'), 'utf8'))).toEqual([user]);
  });

  it('T002-materials.repo lee la lista de materiales de DATA_DIR temporal', function usesMaterialsRepo() {
    useTempData({ 'materials.json': ['hierro', 'cobre'] });

    expect(listMaterials()).toEqual(['hierro', 'cobre']);
  });

  it('T002-challenges.repo crea, busca y actualiza lastSearchAt', function usesChallengesRepo() {
    const dataDir = useTempData();
    const challenge = { challengeId: 'c1', title: 'Reto', lastSearchAt: null };

    expect(listChallenges()).toEqual([]);
    expect(findChallengeById('c1')).toBeNull();

    createChallenge(challenge);

    expect(listChallenges()).toEqual([challenge]);
    expect(findChallengeById('c1')).toEqual(challenge);
    expect(findChallengeById('no-existe')).toBeNull();

    const updated = updateLastSearchAt('c1', '2026-12-17T10:00:00.000Z');

    expect(updated.lastSearchAt).toBe('2026-12-17T10:00:00.000Z');
    expect(updateLastSearchAt('no-existe', '2026-12-17T10:00:00.000Z')).toBeNull();
    expect(JSON.parse(readFileSync(join(dataDir, 'challenges.json'), 'utf8'))[0].lastSearchAt).toBe(
      '2026-12-17T10:00:00.000Z',
    );
  });

  it('T002-companies.repo hace upsert e indica si era nueva', function usesCompaniesRepo() {
    const dataDir = useTempData();
    const company = { companyId: 'co1', name: 'Empresa A' };

    expect(listCompanies()).toEqual([]);
    expect(findCompanyById('co1')).toBeNull();

    const first = upsertCompany(company);
    expect(first.isNew).toBe(true);
    expect(listCompanies()).toEqual([company]);
    expect(findCompanyById('co1')).toEqual(company);

    const updatedCompany = { companyId: 'co1', name: 'Empresa B' };
    const second = upsertCompany(updatedCompany);
    expect(second.isNew).toBe(false);
    expect(listCompanies()).toEqual([updatedCompany]);
    expect(JSON.parse(readFileSync(join(dataDir, 'companies.json'), 'utf8'))).toEqual([updatedCompany]);
  });

  it('T002-videos.repo filtra por reto, busca por videoId+challengeId y actualiza estadísticas', function usesVideosRepo() {
    const dataDir = useTempData();
    const video = {
      videoId: 'v1',
      challengeId: 'c1',
      views: 1,
      likes: 2,
      fetchedAt: '2026-12-17T09:00:00.000Z',
    };

    createVideo(video);
    createVideo({ videoId: 'v2', challengeId: 'c2', views: 0, likes: 0, fetchedAt: null });

    expect(listVideosByChallenge('c1')).toEqual([video]);
    expect(findVideo('v1', 'c1')).toEqual(video);
    expect(findVideo('v1', 'c2')).toBeNull();

    const updated = updateVideoStats('v1', 'c1', {
      views: 10,
      likes: 5,
      fetchedAt: '2026-12-17T11:00:00.000Z',
    });

    expect(updated.views).toBe(10);
    expect(updated.likes).toBe(5);
    expect(updated.fetchedAt).toBe('2026-12-17T11:00:00.000Z');
    expect(updateVideoStats('v1', 'no-existe', { views: 1, likes: 1, fetchedAt: null })).toBeNull();
    expect(JSON.parse(readFileSync(join(dataDir, 'videos.json'), 'utf8'))[0].views).toBe(10);
  });

  it('T002-repositorios no modifican data/ real', function doesNotTouchRealData() {
    const before = readRealDataSnapshot();
    useTempData();

    createUser({ userId: 'tmp', email: 'tmp@example.com', passwordHash: 'x' });
    createChallenge({ challengeId: 'tmp', title: 'Tmp', lastSearchAt: null });
    upsertCompany({ companyId: 'tmp', name: 'Tmp' });
    createVideo({ videoId: 'tmp', challengeId: 'tmp', views: 0, likes: 0, fetchedAt: null });
    writeJson('prueba.json', []);

    const after = readRealDataSnapshot();
    expect(after).toEqual(before);
  });
});

describe('T002 datos iniciales', function describeInitialData() {
  it('T002-datos iniciales de data/ existen y son JSON válido', function validatesInitialData() {
    const emptyFiles = ['users.json', 'challenges.json', 'companies.json', 'videos.json'];

    for (const name of emptyFiles) {
      const filePath = join(realDataDir, name);
      expect(existsSync(filePath)).toBe(true);
      expect(JSON.parse(readFileSync(filePath, 'utf8'))).toEqual([]);
    }

    const materialsPath = join(realDataDir, 'materials.json');
    expect(existsSync(materialsPath)).toBe(true);
    expect(JSON.parse(readFileSync(materialsPath, 'utf8'))).toEqual(initialMaterials);
  });
});
