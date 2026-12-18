import cors from 'cors';
import express from 'express';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { errorHandler } from './config/error-handler.js';
import { getFrontendUrl, getPort } from './config/env.js';
import { HttpError } from './config/http-error.js';
import { adminsRouter } from './modules/auth/admins.route.js';
import { authRouter } from './modules/auth/auth.route.js';
import { challengesRouter } from './modules/challenges/challenges.route.js';
import { companiesRouter } from './modules/companies/companies.route.js';
import { dashboardRouter } from './modules/dashboard/dashboard.route.js';
import { materialsRouter } from './modules/materials/materials.route.js';

//=====================
// APLICACIÓN
//=====================

export function createApp() {
  const app = express();

  app.use(express.json({ limit: '1mb' }));
  app.use(cors({ origin: getFrontendUrl() }));
  app.use('/api', authRouter);
  app.use('/api', adminsRouter);
  app.use('/api', materialsRouter);
  app.use('/api', companiesRouter);
  app.use('/api', challengesRouter);
  app.use('/api', dashboardRouter);

  app.use(function handleNotFound(req, res, next) {
    next(new HttpError(404, 'NOT_FOUND', 'Route not found'));
  });

  app.use(errorHandler);

  return app;
}

//=====================
// ARRANQUE DEL SERVIDOR
//=====================

const currentFilePath = fileURLToPath(import.meta.url);

function isEntryPoint() {
  return process.argv[1] !== undefined && resolve(process.argv[1]) === currentFilePath;
}

// SOLO SE ESCUCHA AL EJECUTAR DIRECTAMENTE: los tests importan createApp sin abrir puerto.
if (isEntryPoint()) {
  const port = getPort();

  createApp().listen(port, function onListening() {
    console.info(`API listening on port ${port}`);
  });
}
