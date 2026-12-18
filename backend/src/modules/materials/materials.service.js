import { listMaterials } from './materials.repo.js';

//=====================
// SERVICIO DE MATERIALES
//=====================

export function getMaterials() {
  return listMaterials();
}
