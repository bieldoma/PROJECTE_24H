import { dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

//=====================
// CONFIGURACIÓN
//=====================

const configDirectory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = resolve(configDirectory, '../../..');
const defaultDataDir = join(repositoryRoot, 'data');

export function getPort() {
  return Number(process.env.PORT) || 3000;
}

export function getNodeEnv() {
  return process.env.NODE_ENV || 'development';
}

export function getFrontendUrl() {
  return process.env.FRONTEND_URL || 'http://localhost:5173';
}

export function getJwtSecret() {
  return process.env.JWT_SECRET ?? '';
}

export function getYouTubeApiKey() {
  return process.env.YOUTUBE_API_KEY ?? '';
}

// SE LEE EN CADA LLAMADA: los tests cambian DATA_DIR entre casos.
export function getDataDir() {
  const configuredDataDir = process.env.DATA_DIR;

  if (!configuredDataDir) {
    return defaultDataDir;
  }

  if (isAbsolute(configuredDataDir)) {
    return configuredDataDir;
  }

  return resolve(repositoryRoot, configuredDataDir);
}
