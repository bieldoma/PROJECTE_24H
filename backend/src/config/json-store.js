import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { getDataDir } from './env.js';

//=====================
// ACCESO A JSON
//=====================

// EL NOMBRE DEBE SER UN ARCHIVO PLANO: impide escribir fuera de DATA_DIR.
function resolveJsonPath(name) {
  if (name.includes('/') || name.includes('\\') || name === '.' || name === '..') {
    throw new Error('Invalid JSON file name');
  }

  return join(getDataDir(), name);
}

export function readJson(name, defaultValue) {
  const filePath = resolveJsonPath(name);

  try {
    const content = readFileSync(filePath, 'utf8');
    return JSON.parse(content);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return defaultValue;
    }

    throw error;
  }
}

export function writeJson(name, data) {
  const filePath = resolveJsonPath(name);
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}
