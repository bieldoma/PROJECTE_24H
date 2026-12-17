import { readJson } from '../../config/json-store.js';

const MATERIALS_FILE = 'materials.json';

//=====================
// REPOSITORIO DE MATERIALES
//=====================

export function listMaterials() {
  return readJson(MATERIALS_FILE, []);
}
