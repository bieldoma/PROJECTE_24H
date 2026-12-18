import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createApp } from '../backend/src/index.js';
import { setupTempData } from './helpers/temp-data.js';

const requireFromBackend = createRequire(new URL('../backend/package.json', import.meta.url));
const bcrypt = requireFromBackend('bcrypt');
const jwt = requireFromBackend('jsonwebtoken');

const TEST_JWT_SECRET = 't001-admins-test-secret';
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const ADMIN_ONE = {
  userId: 'admin-t001-one',
  email: 'admin1@example.com',
  passwordHash: 'hash-t001-one',
  createdAt: '2026-12-01T00:00:00.000Z',
};

const ADMIN_TWO = {
  userId: 'admin-t001-two',
  email: 'admin2@example.com',
  passwordHash: 'hash-t001-two',
  createdAt: '2026-12-02T00:00:00.000Z',
};

const ADMIN_KEYS = ['createdAt', 'email', 'userId'];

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
  cleanupTempData = setupTempData({ 'users.json': [ADMIN_ONE], ...initialFiles });
  return process.env.DATA_DIR;
}

function readUsersFromTempData(dataDir) {
  return JSON.parse(readFileSync(join(dataDir, 'users.json'), 'utf8'));
}

function createToken(admin) {
  return jwt.sign({ userId: admin.userId, email: admin.email }, TEST_JWT_SECRET, {
    expiresIn: '24h',
  });
}

describe('T001 admins API', function describeAdminsApi() {
  it('T001-GET /api/admins sin token o con token inválido responde 401 UNAUTHORIZED', async function rejectsUnauthorizedList() {
    useTempData();
    const app = createApp();

    const missing = await request(app).get('/api/admins');
    expect(missing.status).toBe(401);
    expect(missing.body).toEqual({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Missing authorization token',
      },
    });

    const invalid = await request(app).get('/api/admins').set('Authorization', 'Bearer no-es-un-jwt');
    expect(invalid.status).toBe(401);
    expect(invalid.body.error.code).toBe('UNAUTHORIZED');

    const unknownUserToken = jwt.sign(
      { userId: 'admin-inexistente', email: 'nadie@example.com' },
      TEST_JWT_SECRET,
      { expiresIn: '24h' },
    );
    const unknownUser = await request(app)
      .get('/api/admins')
      .set('Authorization', `Bearer ${unknownUserToken}`);
    expect(unknownUser.status).toBe(401);
    expect(unknownUser.body.error.code).toBe('UNAUTHORIZED');
  });

  it('T001-GET /api/admins lista sin passwordHash y ordena por createdAt y email', async function listsAdminsWithoutHashes() {
    const users = [
      {
        userId: 'u-zeta',
        email: 'zeta@example.com',
        passwordHash: 'hash-zeta',
        createdAt: '2026-12-02T00:00:00.000Z',
      },
      {
        userId: 'u-beta',
        email: 'beta@example.com',
        passwordHash: 'hash-beta',
        createdAt: '2026-12-01T00:00:00.000Z',
      },
      {
        userId: 'u-alfa',
        email: 'alfa@example.com',
        passwordHash: 'hash-alfa',
        createdAt: '2026-12-01T00:00:00.000Z',
      },
    ];
    useTempData({ 'users.json': users });
    const app = createApp();
    const token = jwt.sign({ userId: 'u-beta', email: 'beta@example.com' }, TEST_JWT_SECRET, {
      expiresIn: '24h',
    });

    const response = await request(app).get('/api/admins').set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(
      response.body.map(function readEmail(admin) {
        return admin.email;
      }),
    ).toEqual(['alfa@example.com', 'beta@example.com', 'zeta@example.com']);
    for (const admin of response.body) {
      expect(Object.keys(admin).sort()).toEqual(ADMIN_KEYS);
      expect(admin.passwordHash).toBeUndefined();
    }
  });

  it('T001-POST /api/admins crea un administrador con UUID y hash bcrypt', async function createsAdmin() {
    const dataDir = useTempData();
    const app = createApp();
    const token = createToken(ADMIN_ONE);

    const response = await request(app)
      .post('/api/admins')
      .set('Authorization', `Bearer ${token}`)
      .send({ email: '  nou@example.com  ', password: 'contrasenya-llarga' });

    expect(response.status).toBe(201);
    expect(Object.keys(response.body).sort()).toEqual(ADMIN_KEYS);
    expect(response.body.email).toBe('nou@example.com');
    expect(response.body.userId).toMatch(UUID_PATTERN);
    expect(new Date(response.body.createdAt).toISOString()).toBe(response.body.createdAt);

    const users = readUsersFromTempData(dataDir);
    expect(users).toHaveLength(2);
    const storedAdmin = users.find(function matchesNewEmail(user) {
      return user.email === 'nou@example.com';
    });
    expect(storedAdmin.userId).toBe(response.body.userId);
    expect(storedAdmin.passwordHash).not.toBe('contrasenya-llarga');
    expect(storedAdmin.passwordHash.startsWith('$2b$10$')).toBe(true);
    expect(bcrypt.compareSync('contrasenya-llarga', storedAdmin.passwordHash)).toBe(true);
  });

  it('T001-POST /api/admins valida email y contraseña con 400 VALIDATION_ERROR', async function rejectsInvalidAdmin() {
    const dataDir = useTempData();
    const app = createApp();
    const token = createToken(ADMIN_ONE);

    const invalidBodies = [
      {},
      { email: 'no-es-un-email', password: 'contrasenya-llarga' },
      { email: '', password: 'contrasenya-llarga' },
      { email: 123, password: 'contrasenya-llarga' },
      { email: 'nou@example.com', password: '1234567' },
      { email: 'nou@example.com' },
      { email: 'nou@example.com', password: 12345678 },
    ];

    for (const body of invalidBodies) {
      const response = await request(app)
        .post('/api/admins')
        .set('Authorization', `Bearer ${token}`)
        .send(body);

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid email or password',
        },
      });
    }

    expect(readUsersFromTempData(dataDir)).toHaveLength(1);
  });

  it('T001-POST /api/admins rechaza email duplicado sin distinguir mayúsculas con 409 EMAIL_ALREADY_EXISTS', async function rejectsDuplicateEmail() {
    const dataDir = useTempData();
    const app = createApp();
    const token = createToken(ADMIN_ONE);

    const response = await request(app)
      .post('/api/admins')
      .set('Authorization', `Bearer ${token}`)
      .send({ email: '  ADMIN1@Example.com  ', password: 'contrasenya-llarga' });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      error: {
        code: 'EMAIL_ALREADY_EXISTS',
        message: 'Email already exists',
      },
    });
    expect(readUsersFromTempData(dataDir)).toHaveLength(1);
  });

  it('T001-POST /api/admins sin token responde 401 UNAUTHORIZED', async function rejectsCreateWithoutToken() {
    const dataDir = useTempData();
    const app = createApp();

    const response = await request(app)
      .post('/api/admins')
      .send({ email: 'nou@example.com', password: 'contrasenya-llarga' });

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHORIZED');
    expect(readUsersFromTempData(dataDir)).toHaveLength(1);
  });

  it('T001-DELETE /api/admins/:userId elimina otro administrador y responde 204', async function deletesAdmin() {
    const dataDir = useTempData({ 'users.json': [ADMIN_ONE, ADMIN_TWO] });
    const app = createApp();
    const token = createToken(ADMIN_ONE);

    const response = await request(app)
      .delete(`/api/admins/${ADMIN_TWO.userId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(204);
    expect(response.text).toBe('');
    expect(
      readUsersFromTempData(dataDir).map(function readId(user) {
        return user.userId;
      }),
    ).toEqual([ADMIN_ONE.userId]);
  });

  it('T001-DELETE /api/admins/:userId inexistente responde 404 NOT_FOUND', async function rejectsMissingAdmin() {
    useTempData();
    const app = createApp();
    const token = createToken(ADMIN_ONE);

    const response = await request(app)
      .delete('/api/admins/no-existe')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: {
        code: 'NOT_FOUND',
        message: 'Administrator not found',
      },
    });
  });

  it('T001-DELETE /api/admins/:userId del propio admin responde 409 CANNOT_DELETE_SELF', async function rejectsSelfDelete() {
    const dataDir = useTempData({ 'users.json': [ADMIN_ONE, ADMIN_TWO] });
    const app = createApp();
    const token = createToken(ADMIN_ONE);

    const response = await request(app)
      .delete(`/api/admins/${ADMIN_ONE.userId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      error: {
        code: 'CANNOT_DELETE_SELF',
        message: 'Cannot delete your own administrator account',
      },
    });
    expect(readUsersFromTempData(dataDir)).toHaveLength(2);
  });

  it('T001-DELETE /api/admins/:userId del último admin responde 409 LAST_ADMIN', async function rejectsLastAdminDelete() {
    const dataDir = useTempData();
    const app = createApp();
    const token = createToken(ADMIN_ONE);

    const response = await request(app)
      .delete(`/api/admins/${ADMIN_ONE.userId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      error: {
        code: 'LAST_ADMIN',
        message: 'Cannot delete the last administrator',
      },
    });
    expect(readUsersFromTempData(dataDir)).toHaveLength(1);
  });

  it('T001-DELETE /api/admins/:userId invalida el token del admin eliminado', async function rejectsDeletedAdminToken() {
    useTempData({ 'users.json': [ADMIN_ONE, ADMIN_TWO] });
    const app = createApp();
    const token = createToken(ADMIN_ONE);
    const deletedToken = createToken(ADMIN_TWO);

    const deleted = await request(app)
      .delete(`/api/admins/${ADMIN_TWO.userId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(deleted.status).toBe(204);

    const afterDelete = await request(app)
      .get('/api/admins')
      .set('Authorization', `Bearer ${deletedToken}`);
    expect(afterDelete.status).toBe(401);
    expect(afterDelete.body.error.code).toBe('UNAUTHORIZED');
  });

  it('T001-POST /api/auth/register sigue bloqueado si ya existe un admin', async function rejectsInitialRegisterWithAdmin() {
    const dataDir = useTempData();
    const app = createApp();

    const response = await request(app)
      .post('/api/auth/register')
      .send({ email: 'otro@example.com', password: 'contrasenya-llarga' });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      error: {
        code: 'ADMIN_ALREADY_EXISTS',
        message: 'Administrator already exists',
      },
    });
    expect(readUsersFromTempData(dataDir)).toHaveLength(1);
  });

});
