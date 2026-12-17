import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createApp } from '../backend/src/index.js';
import { setupTempData } from './helpers/temp-data.js';

const testDirectory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = resolve(testDirectory, '..');
const realDataDir = join(repositoryRoot, 'data');
const requireFromBackend = createRequire(new URL('../backend/package.json', import.meta.url));
const bcrypt = requireFromBackend('bcrypt');
const jwt = requireFromBackend('jsonwebtoken');

const TEST_JWT_SECRET = 't004-test-secret';
const OTHER_JWT_SECRET = 'otro-secreto';
const EMAIL = 'admin@example.com';
const PASSWORD = 'super-secreta-123';
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

let cleanupTempData = null;
let previousJwtSecret;

beforeAll(function setupJwtSecret() {
  previousJwtSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = TEST_JWT_SECRET;
});

afterAll(function restoreJwtSecret() {
  if (previousJwtSecret === undefined) {
    delete process.env.JWT_SECRET;
  } else {
    process.env.JWT_SECRET = previousJwtSecret;
  }
});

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

function readUsersFromTempData(dataDir) {
  return JSON.parse(readFileSync(join(dataDir, 'users.json'), 'utf8'));
}

function registerAdmin(app, email = EMAIL, password = PASSWORD) {
  return request(app).post('/api/auth/register').send({ email, password });
}

describe('T004 auth API', function describeAuthApi() {
  it('T004-register crea el admin con 201, token JWT y hash bcrypt en users.json', async function registersAdmin() {
    const dataDir = useTempData();
    const app = createApp();

    const response = await registerAdmin(app);

    expect(response.status).toBe(201);
    expect(typeof response.body.token).toBe('string');

    const payload = jwt.verify(response.body.token, TEST_JWT_SECRET);
    expect(payload.email).toBe(EMAIL);
    expect(payload.userId).toMatch(UUID_PATTERN);

    const rawUsers = readFileSync(join(dataDir, 'users.json'), 'utf8');
    expect(rawUsers).not.toContain(PASSWORD);

    const users = readUsersFromTempData(dataDir);
    expect(users).toHaveLength(1);
    expect(users[0].userId).toBe(payload.userId);
    expect(users[0].email).toBe(EMAIL);
    expect(users[0].passwordHash).not.toBe(PASSWORD);
    expect(users[0].passwordHash.startsWith('$2')).toBe(true);
    expect(bcrypt.compareSync(PASSWORD, users[0].passwordHash)).toBe(true);
    expect(new Date(users[0].createdAt).toISOString()).toBe(users[0].createdAt);
  });

  it('T004-segundo registro responde 409 ADMIN_ALREADY_EXISTS', async function rejectsSecondAdmin() {
    const dataDir = useTempData();
    const app = createApp();

    const first = await registerAdmin(app);
    expect(first.status).toBe(201);

    const second = await registerAdmin(app, 'otro@example.com', 'otra-clave-123');

    expect(second.status).toBe(409);
    expect(second.body).toEqual({
      error: {
        code: 'ADMIN_ALREADY_EXISTS',
        message: 'Administrator already exists',
      },
    });
    expect(readUsersFromTempData(dataDir)).toHaveLength(1);
  });

  it('T004-validación: email inválido responde 400 VALIDATION_ERROR', async function rejectsInvalidEmail() {
    const dataDir = useTempData();
    const app = createApp();

    const response = await registerAdmin(app, 'no-es-un-email', PASSWORD);

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(readUsersFromTempData(dataDir)).toEqual([]);
  });

  it('T004-validación: password de menos de 8 caracteres responde 400 VALIDATION_ERROR', async function rejectsShortPassword() {
    const dataDir = useTempData();
    const app = createApp();

    const response = await registerAdmin(app, EMAIL, '1234567');

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(readUsersFromTempData(dataDir)).toEqual([]);
  });

  it('T004-login con credenciales incorrectas responde 401 INVALID_CREDENTIALS', async function rejectsInvalidCredentials() {
    useTempData();
    const app = createApp();
    await registerAdmin(app);

    const wrongPassword = await request(app).post('/api/auth/login').send({ email: EMAIL, password: 'otra-clave-123' });
    expect(wrongPassword.status).toBe(401);
    expect(wrongPassword.body).toEqual({
      error: {
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid credentials',
      },
    });

    const unknownEmail = await request(app).post('/api/auth/login').send({ email: 'nadie@example.com', password: PASSWORD });
    expect(unknownEmail.status).toBe(401);
    expect(unknownEmail.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('T004-login correcto responde 200 con un token JWT válido', async function logsInAdmin() {
    useTempData();
    const app = createApp();
    await registerAdmin(app);

    const response = await request(app).post('/api/auth/login').send({ email: EMAIL, password: PASSWORD });

    expect(response.status).toBe(200);
    expect(typeof response.body.token).toBe('string');

    const payload = jwt.verify(response.body.token, TEST_JWT_SECRET);
    expect(payload.email).toBe(EMAIL);
    expect(payload.userId).toMatch(UUID_PATTERN);
  });

  it('T004-GET /api/auth/me con Bearer válido responde 200 con { userId, email }', async function returnsCurrentAdmin() {
    const dataDir = useTempData();
    const app = createApp();
    const registered = await registerAdmin(app);
    const storedUser = readUsersFromTempData(dataDir)[0];

    const response = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${registered.body.token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ userId: storedUser.userId, email: EMAIL });
  });

  it('T004-GET /api/auth/me sin token responde 401 UNAUTHORIZED', async function rejectsMissingToken() {
    useTempData();
    const app = createApp();

    const response = await request(app).get('/api/auth/me');

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHORIZED');
  });

  it('T004-GET /api/auth/me con token inválido o firmado con otro secreto responde 401 UNAUTHORIZED', async function rejectsInvalidToken() {
    useTempData();
    const app = createApp();
    await registerAdmin(app);

    const malformed = await request(app).get('/api/auth/me').set('Authorization', 'Bearer no-es-un-jwt');
    expect(malformed.status).toBe(401);
    expect(malformed.body.error.code).toBe('UNAUTHORIZED');

    const wrongSecretToken = jwt.sign({ userId: 'u1', email: EMAIL }, OTHER_JWT_SECRET, { expiresIn: '24h' });
    const wrongSecret = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${wrongSecretToken}`);
    expect(wrongSecret.status).toBe(401);
    expect(wrongSecret.body.error.code).toBe('UNAUTHORIZED');
  });

  it('T004-GET /api/auth/me con token caducado responde 401 UNAUTHORIZED', async function rejectsExpiredToken() {
    useTempData();
    const app = createApp();
    await registerAdmin(app);

    const expiredToken = jwt.sign({ userId: 'u1', email: EMAIL }, TEST_JWT_SECRET, { expiresIn: '-1s' });
    const response = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${expiredToken}`);

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHORIZED');
  });

  it('T004-JWT caduca a las 24 h y va firmado con JWT_SECRET', async function signsWithSecretAnd24hExpiry() {
    useTempData();
    const app = createApp();

    const response = await registerAdmin(app);
    const token = response.body.token;

    const payload = jwt.verify(token, TEST_JWT_SECRET);
    expect(payload.exp - payload.iat).toBe(24 * 60 * 60);
    expect(function verifiesWithOtherSecret() {
      jwt.verify(token, OTHER_JWT_SECRET);
    }).toThrow();
  });

  it('T004 no modifica data/ real', async function doesNotTouchRealData() {
    const before = readRealDataSnapshot();
    useTempData();
    const app = createApp();

    const registered = await registerAdmin(app);
    await request(app).post('/api/auth/login').send({ email: EMAIL, password: PASSWORD });
    await request(app).get('/api/auth/me').set('Authorization', `Bearer ${registered.body.token}`);

    const after = readRealDataSnapshot();
    expect(after).toEqual(before);
  });
});
