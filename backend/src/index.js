import cors from 'cors';
import express from 'express';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

//=====================
// APLICACIÓN
//=====================

export function createApp() {
  const app = express();

  app.use(express.json({ limit: '1mb' }));
  app.use(cors({ origin: process.env.FRONTEND_URL ?? 'http://localhost:5173' }));

  app.use(function handleNotFound(req, res) {
    res.status(404).json({
      error: {
        code: 'NOT_FOUND',
        message: 'Route not found',
      },
    });
  });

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
  const port = Number(process.env.PORT) || 3000;

  createApp().listen(port, function onListening() {
    console.info(`API listening on port ${port}`);
  });
}
