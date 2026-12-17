import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../backend/src/index.js';

describe('T001 scaffold backend', function describeScaffoldBackend() {
  it('responde 404 con el formato de error común', async function respondsNotFoundWithCommonErrorFormat() {
    const response = await request(createApp()).get('/ruta-inexistente');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: {
        code: 'NOT_FOUND',
        message: 'Route not found',
      },
    });
  });
});
