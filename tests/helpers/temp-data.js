import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const INITIAL_FILES = {
  'users.json': [],
  'materials.json': ['aluminio', 'plástico', 'vidrio', 'cartón', 'madera', 'metal'],
  'challenges.json': [],
  'companies.json': [],
  'videos.json': [],
};

export function setupTempData(initialFiles = {}) {
  const dataDir = mkdtempSync(join(tmpdir(), 'projecte-24h-'));
  const files = { ...INITIAL_FILES, ...initialFiles };

  for (const [name, content] of Object.entries(files)) {
    writeFileSync(join(dataDir, name), `${JSON.stringify(content, null, 2)}\n`, 'utf8');
  }

  // SE CONSERVA EL VALOR ANTERIOR: los tests pueden ejecutarse con un DATA_DIR propio.
  const previousDataDir = process.env.DATA_DIR;
  process.env.DATA_DIR = dataDir;

  return function cleanupTempData() {
    if (previousDataDir === undefined) {
      delete process.env.DATA_DIR;
    } else {
      process.env.DATA_DIR = previousDataDir;
    }

    rmSync(dataDir, { recursive: true, force: true });
  };
}
